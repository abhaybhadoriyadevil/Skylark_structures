import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Clean Google Street View–style interactive 360° interior panorama viewer.
 * Drag to look around 360°, hold Ctrl/Cmd + scroll to zoom.
 */
export default function Panorama360Section() {
  const sectionRef = useRef(null);
  const viewerRef = useRef(null);
  const canvasWrapRef = useRef(null);

  const [hasInteracted, setHasInteracted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const wrap = canvasWrapRef.current;
    const section = sectionRef.current;
    if (!wrap || !section) return;

    const scene = new THREE.Scene();
    const w = wrap.clientWidth || window.innerWidth;
    const h = wrap.clientHeight || 560;

    const camera = new THREE.PerspectiveCamera(72, w / h, 0.1, 120);
    camera.position.set(0, 0, 0.01);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    wrap.appendChild(renderer.domElement);

    // Full true 360° x 180° equirectangular sphere (2:1 image = 1774x887)
    // Lets the user look freely in every direction — including straight up to the roof and down to the floor.
    const geometry = new THREE.SphereGeometry(50, 64, 48);
    geometry.scale(-1, 1, 1);

    const texLoader = new THREE.TextureLoader();
    const texture = texLoader.load('./images/villa-atrium-full-360.webp', () => {
      texture.needsUpdate = true;
      setIsLoaded(true);
    });
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;

    const material = new THREE.MeshBasicMaterial({ map: texture });
    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    let lon = 0;
    let lat = 0;
    let targetLon = 0;
    let targetLat = 0;
    let fov = 72;
    let targetFov = 72;

    let pointerDown = false;
    let downX = 0;
    let downY = 0;
    let downLon = 0;
    let downLat = 0;

    let inViewport = true;
    let rafId = null;

    const onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      pointerDown = true;
      setIsDragging(true);
      setHasInteracted(true);
      downX = e.clientX;
      downY = e.clientY;
      downLon = targetLon;
      downLat = targetLat;
      wrap.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!pointerDown) return;
      const sensitivity = (fov / 72) * 0.18;
      targetLon = (downX - e.clientX) * sensitivity + downLon;
      targetLat = (e.clientY - downY) * sensitivity + downLat;
      targetLat = Math.max(-85, Math.min(85, targetLat));
    };

    const onPointerUp = (e) => {
      pointerDown = false;
      setIsDragging(false);
      wrap.releasePointerCapture?.(e.pointerId);
    };

    const onWheel = (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      targetFov = Math.max(42, Math.min(90, targetFov + e.deltaY * 0.04));
    };

    wrap.addEventListener('pointerdown', onPointerDown);
    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerup', onPointerUp);
    wrap.addEventListener('pointercancel', onPointerUp);
    wrap.addEventListener('wheel', onWheel, { passive: false });

    const ro = new ResizeObserver(() => {
      const nw = wrap.clientWidth || window.innerWidth;
      const nh = wrap.clientHeight || 560;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(wrap);

    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              inViewport = entries[0]?.isIntersecting ?? true;
              if (inViewport && rafId === null) {
                rafId = requestAnimationFrame(animate);
              } else if (!inViewport && rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
              }
            },
            { threshold: 0 }
          )
        : null;
    io?.observe(section);

    const target = new THREE.Vector3();
    const animate = () => {
      if (!inViewport) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(animate);

      if (!pointerDown) {
        targetLon += 0.05;
      }

      lon += (targetLon - lon) * 0.1;
      lat += (targetLat - lat) * 0.1;
      fov += (targetFov - fov) * 0.12;

      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }

      const clampedLat = Math.max(-85, Math.min(85, lat));
      const phi = THREE.MathUtils.degToRad(90 - clampedLat);
      const theta = THREE.MathUtils.degToRad(lon);

      target.x = 50 * Math.sin(phi) * Math.cos(theta);
      target.y = 50 * Math.cos(phi);
      target.z = 50 * Math.sin(phi) * Math.sin(theta);

      camera.lookAt(target);
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
      wrap.removeEventListener('pointerdown', onPointerDown);
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerup', onPointerUp);
      wrap.removeEventListener('pointercancel', onPointerUp);
      wrap.removeEventListener('wheel', onWheel);
      texture.dispose();
      material.dispose();
      geometry.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === wrap) {
        wrap.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="virtual-tour"
      aria-label="360 Degree Interior Virtual Tour"
      className="bg-warm-ivory text-architectural-black py-12 lg:py-16 border-b border-natural-concrete"
    >
      <div className="max-w-[1600px] mx-auto px-page-margin-mobile lg:px-page-margin-desktop">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 lg:mb-8">
          <h2 className="font-headline text-headline-md-mobile lg:text-headline-md text-architectural-black">
            Step Inside. 360° Interior View.
          </h2>
          <span className="font-label text-label-sm uppercase tracking-widest text-graphite-grey">
            Drag to Look Around • Luxe Villa Atrium
          </span>
        </div>

        {/* Clean Interactive 360° WebGL Panorama */}
        <div
          ref={viewerRef}
          className="relative w-full h-[58vh] min-h-[380px] max-h-[680px] bg-architectural-black border border-natural-concrete overflow-hidden select-none"
        >
          <div
            ref={canvasWrapRef}
            className={`w-full h-full touch-pan-y ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          />

          {!isLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-architectural-black pointer-events-none">
              <span className="font-label text-label-sm uppercase tracking-widest text-brand-yellow">
                Loading 360° View...
              </span>
            </div>
          )}

          {/* Prominent Centered Drag Hint (fades out after first drag) */}
          {isLoaded && (
            <div
              aria-hidden="true"
              className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-500 ${
                hasInteracted ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <div className="inline-flex flex-col items-center gap-2 bg-architectural-black/72 backdrop-blur-md text-pure-white px-5 py-3.5 sm:px-6 sm:py-4 border border-brand-yellow/60 shadow-[0_12px_36px_rgba(0,0,0,0.4)]">
                <div className="flex items-center gap-2.5 drag-hint-nudge">
                  <span className="material-symbols-outlined text-brand-yellow text-[18px]">
                    west
                  </span>
                  <span className="material-symbols-outlined text-brand-yellow text-[26px]">
                    pan_tool
                  </span>
                  <span className="material-symbols-outlined text-brand-yellow text-[18px]">
                    east
                  </span>
                </div>
                <span className="font-label text-[11px] sm:text-label-sm uppercase tracking-[0.2em] whitespace-nowrap">
                  Drag to Look Around · 360°
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
