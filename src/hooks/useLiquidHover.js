import { useEffect, useState } from 'react';

function detectWebGL() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Detects pointer capability (mouse vs touch), reduced motion preference, and WebGL support.
 */
export default function useLiquidHover() {
  const [capabilities, setCapabilities] = useState({
    hasFinePointer: true,
    reducedMotion: false,
    webglSupported: true,
    isTablet: false,
  });

  useEffect(() => {
    const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const webgl = detectWebGL();

    const update = () => {
      setCapabilities({
        hasFinePointer: fineMq.matches,
        reducedMotion: motionMq.matches,
        webglSupported: webgl,
        isTablet: window.innerWidth >= 768 && window.innerWidth < 1200,
      });
    };

    update();
    fineMq.addEventListener?.('change', update);
    motionMq.addEventListener?.('change', update);
    window.addEventListener('resize', update, { passive: true });

    return () => {
      fineMq.removeEventListener?.('change', update);
      motionMq.removeEventListener?.('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const canUseWebGL =
    capabilities.hasFinePointer && !capabilities.reducedMotion && capabilities.webglSupported;

  return { ...capabilities, canUseWebGL };
}
