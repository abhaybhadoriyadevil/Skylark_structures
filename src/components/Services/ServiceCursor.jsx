import { useEffect, useRef } from 'react';
import { LIQUID_CONFIG } from '../../data/services.js';

/**
 * Subtle golden circular cursor follower active strictly inside the Services section.
 * Disabled on touch devices and when prefers-reduced-motion is enabled.
 */
export default function ServiceCursor({ active, sectionRef, isHoveringRow }) {
  const ringRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    const ring = ringRef.current;
    const dot = dotRef.current;
    const section = sectionRef?.current;
    if (!ring || !dot || !section || !active) return;

    let visible = false;
    let targetX = -100;
    let targetY = -100;
    let currX = -100;
    let currY = -100;
    let rafId = null;

    const animate = () => {
      rafId = null;
      currX += (targetX - currX) * LIQUID_CONFIG.cursorSmoothing;
      currY += (targetY - currY) * LIQUID_CONFIG.cursorSmoothing;

      ring.style.transform = `translate3d(${currX}px, ${currY}px, 0) translate(-50%, -50%)`;
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;

      if (visible || Math.hypot(targetX - currX, targetY - currY) > 0.5) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const start = () => {
      if (rafId === null) rafId = requestAnimationFrame(animate);
    };

    const onMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        currX = targetX;
        currY = targetY;
        ring.style.opacity = '1';
        dot.style.opacity = '1';
      }
      start();
    };

    const onLeave = () => {
      visible = false;
      ring.style.opacity = '0';
      dot.style.opacity = '0';
    };

    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
    };
  }, [active, sectionRef]);

  if (!active) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`service-cursor-ring ${isHoveringRow ? 'is-expanded' : ''}`}
        style={{
          width: `${LIQUID_CONFIG.cursorDiameter}px`,
          height: `${LIQUID_CONFIG.cursorDiameter}px`,
        }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="service-cursor-dot"
        style={{
          width: `${LIQUID_CONFIG.cursorDotSize}px`,
          height: `${LIQUID_CONFIG.cursorDotSize}px`,
        }}
      />
    </>
  );
}
