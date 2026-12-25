import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

/**
 * Synchronous, zero-lag scroll-scrubbed image sequence canvas.
 * - Pre-decodes all frames to GPU-ready ImageBitmaps (zero decode stutter)
 * - Exposes drawProgress(p) so HeroSection updates canvas + text overlays in the EXACT SAME tick
 * - Zero trailing inertia frames when scrolling stops (1:1 instant lock)
 * - Instant native first-frame <img> poster prevents any blank/black flash on reload
 */
const ScrollSequenceCanvas = forwardRef(function ScrollSequenceCanvas({ progressRef }, ref) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const drawFnRef = useRef(() => {});

  useImperativeHandle(ref, () => ({
    drawProgress: (p) => drawFnRef.current(p),
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let cancelled = false;
    let totalFrames = 360;
    let ext = '.webp';
    const frames = new Map();
    const loadingSet = new Set();
    let loadedCount = 0;
    let lastDrawnIdx = -1;

    const getFrameUrl = (idx) => {
      const num = String(idx + 1).padStart(4, '0');
      return `./frames/frame_${num}${ext}`;
    };

    const drawCover = (img) => {
      if (!img) return;
      const iw = img.width || img.naturalWidth;
      const ih = img.height || img.naturalHeight;
      if (!iw || !ih) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;
      ctx.drawImage(img, dx, dy, dw, dh);
    };

    const findNearestLoaded = (targetIdx) => {
      if (frames.has(targetIdx)) return frames.get(targetIdx);
      for (let d = 1; d < totalFrames; d++) {
        if (targetIdx - d >= 0 && frames.has(targetIdx - d)) return frames.get(targetIdx - d);
        if (targetIdx + d < totalFrames && frames.has(targetIdx + d)) return frames.get(targetIdx + d);
      }
      return null;
    };

    const drawAtProgress = (rawP, force = false) => {
      const p = Math.max(0, Math.min(1, rawP));
      const idx = Math.max(0, Math.min(totalFrames - 1, Math.round(p * (totalFrames - 1))));
      if (!force && idx === lastDrawnIdx) return;
      const img = findNearestLoaded(idx);
      if (img) {
        drawCover(img);
        lastDrawnIdx = idx;
      }
    };

    drawFnRef.current = (p) => drawAtProgress(p, false);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = wrap.clientWidth || window.innerWidth;
      const h = wrap.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      lastDrawnIdx = -1;
      drawAtProgress(progressRef?.current ?? 0, true);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const loadFrame = async (idx) => {
      if (cancelled || idx < 0 || idx >= totalFrames || frames.has(idx) || loadingSet.has(idx)) {
        return;
      }
      loadingSet.add(idx);
      const url = getFrameUrl(idx);
      try {
        if (typeof createImageBitmap === 'function') {
          const res = await fetch(url);
          if (!res.ok) throw new Error('fetch failed');
          const blob = await res.blob();
          const bitmap = await createImageBitmap(blob);
          if (cancelled) {
            bitmap.close?.();
            return;
          }
          frames.set(idx, bitmap);
        } else {
          await new Promise((resolve, reject) => {
            const img = new Image();
            img.decoding = 'async';
            img.src = url;
            img.onload = () => {
              frames.set(idx, img);
              resolve();
            };
            img.onerror = reject;
          });
        }
        loadedCount += 1;
        // Re-blit immediately if the newly loaded frame is closer to current scroll position
        const currentIdx = Math.round((progressRef?.current ?? 0) * (totalFrames - 1));
        if (loadedCount === 1 || Math.abs(idx - currentIdx) <= 2) {
          drawAtProgress(progressRef?.current ?? 0, true);
        }
      } catch {
        // Skip failed frame silently
      } finally {
        loadingSet.delete(idx);
      }
    };

    const startPreload = async () => {
      try {
        const res = await fetch('./frames/manifest.json');
        if (res.ok) {
          const manifest = await res.json();
          if (manifest.totalFrames) totalFrames = manifest.totalFrames;
          if (manifest.ext) ext = manifest.ext;
        }
      } catch {
        // Use defaults
      }
      if (cancelled) return;

      // 1. Frame 0 & final frame first so BOTH ends (entering from top or bottom!) are instant
      await Promise.all([loadFrame(0), loadFrame(totalFrames - 1)]);
      if (cancelled) return;

      // 2. Evenly spaced keyframes for instant scrubbing everywhere
      const keyframes = [];
      for (let i = 8; i < totalFrames - 1; i += 8) keyframes.push(i);
      const BATCH = 6;
      for (let i = 0; i < keyframes.length; i += BATCH) {
        if (cancelled) return;
        await Promise.all(keyframes.slice(i, i + BATCH).map(loadFrame));
      }

      // 3. Stream remaining frames into GPU-ready ImageBitmaps
      const remaining = [];
      for (let i = 1; i < totalFrames - 1; i++) {
        if (!frames.has(i)) remaining.push(i);
      }
      for (let i = 0; i < remaining.length; i += BATCH) {
        if (cancelled) return;
        await Promise.all(remaining.slice(i, i + BATCH).map(loadFrame));
      }
    };

    startPreload();

    // Subtle pointer parallax running only while pointer actually moves (zero idle overhead)
    let pointerX = 0;
    let pointerY = 0;
    let smoothPX = 0;
    let smoothPY = 0;
    let pRaf = null;

    const tickPointer = () => {
      pRaf = null;
      smoothPX += (pointerX - smoothPX) * 0.08;
      smoothPY += (pointerY - smoothPY) * 0.08;
      const tx = (-smoothPX * 6).toFixed(2);
      const ty = (-smoothPY * 4).toFixed(2);
      canvas.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1.045)`;
      if (Math.hypot(pointerX - smoothPX, pointerY - smoothPY) > 0.005) {
        pRaf = requestAnimationFrame(tickPointer);
      }
    };

    const onPointerMove = (e) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
      if (pRaf === null) pRaf = requestAnimationFrame(tickPointer);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      cancelled = true;
      if (pRaf !== null) cancelAnimationFrame(pRaf);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      drawFnRef.current = () => {};
      frames.forEach((bmp) => {
        if (bmp && typeof bmp.close === 'function') bmp.close();
      });
      frames.clear();
    };
  }, [progressRef]);

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0 w-full h-full overflow-hidden bg-architectural-black pointer-events-none"
      aria-hidden="true"
    >
      {/* Instant native first-frame poster — prevents blank/black flash on reload */}
      <img
        src="./frames/frame_0001.webp"
        alt=""
        decoding="sync"
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          transform: 'scale(1.045)',
          filter: 'brightness(1.18) contrast(1.05) saturate(1.06)',
        }}
      />
      <canvas
        ref={canvasRef}
        className="relative w-full h-full block will-change-transform"
        style={{
          transformOrigin: 'center center',
          transform: 'translate3d(0, 0, 0) scale(1.045)',
          filter: 'brightness(1.18) contrast(1.05) saturate(1.06)',
        }}
      />
    </div>
  );
});

export default ScrollSequenceCanvas;
