import { useEffect, useRef } from 'react';

/**
 * Reusable cursor-proximity variable-font kinetic typography component.
 * Dynamically interpolates `wght`, `wdth`, `slnt`, `scaleX`, and `scaleY` per character
 * using a single requestAnimationFrame loop with zero React re-renders on pointer move.
 */
export default function InteractiveStretchText({
  lines = ["LET'S BUILD", 'SOMETHING.'],
  minWeight = 150,
  maxWeight = 900,
  minWidth = 95,
  maxWidth = 135,
  radius = 350,
  smoothing = 0.15,
  italic = true,
  className = '',
}) {
  const containerRef = useRef(null);
  const charRefs = useRef([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const chars = charRefs.current.filter(Boolean);
    if (chars.length === 0) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const slant = italic ? -10 : 0;

    // Rest state for every character
    const states = chars.map((el) => ({
      el,
      cx: 0,
      cy: 0,
      weight: minWeight,
      width: minWidth,
      scaleX: 1,
      scaleY: 1,
    }));

    const applyCharStyle = (s) => {
      const wght = s.weight.toFixed(1);
      const wdth = s.width.toFixed(1);
      s.el.style.fontVariationSettings = `"wght" ${wght}, "wdth" ${wdth}, "slnt" ${slant}`;
      s.el.style.transform = `scale(${s.scaleX.toFixed(3)}, ${s.scaleY.toFixed(3)})`;
    };

    // Set initial thin appearance
    states.forEach(applyCharStyle);
    if (prefersReduced) return;

    // Cache stable rest centers — never read DOM inside the RAF loop
    const measureCenters = () => {
      states.forEach((s) => {
        s.el.style.fontVariationSettings = `"wght" ${minWeight}, "wdth" ${minWidth}, "slnt" ${slant}`;
        s.el.style.transform = 'scale(1, 1)';
      });
      const rectList = states.map((s) => s.el.getBoundingClientRect());
      states.forEach((s, i) => {
        const r = rectList[i];
        s.cx = r.left + r.width * 0.5;
        s.cy = r.top + r.height * 0.5;
        applyCharStyle(s);
      });
    };

    let fontsReady = false;
    document.fonts?.ready?.then(() => {
      fontsReady = true;
      measureCenters();
    });
    measureCenters();

    let pointerActive = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let inViewport = true;
    let rafId = null;
    let lastTime = performance.now();

    const startLoop = () => {
      if (rafId !== null || !inViewport) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const tick = (now) => {
      rafId = null;
      if (!inViewport) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const effectiveRadius =
        window.innerWidth < 768
          ? Math.max(150, window.innerWidth * 0.42)
          : Math.min(radius, window.innerWidth * 0.28);
      // Faster responsive follow while hovering, softer elastic settle when leaving
      const baseLerp = pointerActive ? smoothing : smoothing * 0.65;
      const alpha = 1 - Math.pow(1 - baseLerp, dt * 60);

      let maxDelta = 0;

      for (let i = 0; i < states.length; i++) {
        const s = states[i];
        let intensity = 0;

        if (pointerActive) {
          const dx = pointerX - s.cx;
          const dy = pointerY - s.cy;
          const dist = Math.hypot(dx, dy);
          const prox = Math.max(0, 1 - dist / effectiveRadius);
          // Smoothstep falloff across neighbouring characters
          intensity = prox * prox * (3 - 2 * prox);
        }

        const targetWeight = minWeight + intensity * (maxWeight - minWeight);
        const targetWidth = minWidth + intensity * (maxWidth - minWidth);
        const targetScaleX = 1 + intensity * 0.1;
        const targetScaleY = 1 + intensity * 0.12;

        const dw = targetWeight - s.weight;
        const dwd = targetWidth - s.width;
        const dsx = targetScaleX - s.scaleX;
        const dsy = targetScaleY - s.scaleY;

        s.weight += dw * alpha;
        s.width += dwd * alpha;
        s.scaleX += dsx * alpha;
        s.scaleY += dsy * alpha;

        maxDelta = Math.max(maxDelta, Math.abs(dw), Math.abs(dwd), Math.abs(dsx * 100), Math.abs(dsy * 100));
        applyCharStyle(s);
      }

      // Stop loop once fully settled back to rest state
      if (pointerActive || maxDelta > 0.15) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const updatePointer = (x, y) => {
      if (!pointerActive && fontsReady) measureCenters();
      pointerActive = true;
      pointerX = x;
      pointerY = y;
      startLoop();
    };

    const onPointerMove = (e) => updatePointer(e.clientX, e.clientY);
    const onPointerEnter = (e) => updatePointer(e.clientX, e.clientY);
    const onPointerLeave = () => {
      pointerActive = false;
      startLoop();
    };

    let releaseTimer = null;

    // Touch & tap proximity support: hold the expanded wave briefly after a tap so it's clearly visible on mobile
    const onPointerDown = (e) => {
      if (releaseTimer) {
        clearTimeout(releaseTimer);
        releaseTimer = null;
      }
      updatePointer(e.clientX, e.clientY);
    };
    const onTouchStart = (e) => {
      if (releaseTimer) {
        clearTimeout(releaseTimer);
        releaseTimer = null;
      }
      const t = e.touches[0];
      if (t) updatePointer(t.clientX, t.clientY);
    };
    const onTouchMove = (e) => {
      if (releaseTimer) {
        clearTimeout(releaseTimer);
        releaseTimer = null;
      }
      const t = e.touches[0];
      if (t) updatePointer(t.clientX, t.clientY);
    };
    const onTouchEnd = () => {
      if (releaseTimer) clearTimeout(releaseTimer);
      releaseTimer = setTimeout(() => {
        releaseTimer = null;
        pointerActive = false;
        startLoop();
      }, 900);
    };

    // Re-measure positions on scroll (since viewport rects shift) & resize
    let scrollTimer = null;
    const onScroll = () => {
      if (scrollTimer) return;
      scrollTimer = setTimeout(() => {
        scrollTimer = null;
        if (inViewport) measureCenters();
      }, 120);
    };

    const ro = new ResizeObserver(() => measureCenters());
    ro.observe(container);

    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              inViewport = entries[0]?.isIntersecting ?? true;
              if (inViewport) {
                measureCenters();
                if (pointerActive) startLoop();
              } else if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
              }
            },
            { threshold: 0 }
          )
        : null;
    io?.observe(container);

    container.addEventListener('pointerdown', onPointerDown, { passive: true });
    container.addEventListener('pointerenter', onPointerEnter, { passive: true });
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });
    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: true });
    container.addEventListener('touchend', onTouchEnd, { passive: true });
    container.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (scrollTimer) clearTimeout(scrollTimer);
      if (releaseTimer) clearTimeout(releaseTimer);
      ro.disconnect();
      io?.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointerenter', onPointerEnter);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchend', onTouchEnd);
      container.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('scroll', onScroll);
    };
  }, [lines, minWeight, maxWeight, minWidth, maxWidth, radius, smoothing, italic]);

  let globalCharIndex = 0;

  return (
    <div
      ref={containerRef}
      className={`select-none cursor-default overflow-hidden ${className}`}
      style={{ fontFamily: '"Roboto Flex", sans-serif' }}
      aria-label={lines.join(' ')}
    >
      {lines.map((line, lineIdx) => (
        <div
          key={`${line}-${lineIdx}`}
          className="flex flex-nowrap items-baseline whitespace-nowrap leading-[0.86] tracking-[-0.03em] uppercase"
          aria-hidden="true"
        >
          {Array.from(line).map((char, charIdx) => {
            if (char === ' ') {
              return (
                <span key={`sp-${lineIdx}-${charIdx}`} className="inline-block w-[0.22em]">
                  &nbsp;
                </span>
              );
            }
            const refIdx = globalCharIndex++;
            return (
              <span
                key={`ch-${lineIdx}-${charIdx}`}
                ref={(el) => {
                  charRefs.current[refIdx] = el;
                }}
                className="inline-block origin-center will-change-[transform,font-variation-settings]"
                style={{
                  fontVariationSettings: `"wght" ${minWeight}, "wdth" ${minWidth}, "slnt" ${
                    italic ? -10 : 0
                  }`,
                }}
              >
                {char}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
