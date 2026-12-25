import { useEffect, useState } from 'react';
import './preloader.css';

const LOGO_URL = './images/skylark-logo-transparent.png';

// Critical website assets preloaded in the background while the logo animates
// so scrolling through every section is smooth and lag-free right away.
const CRITICAL_IMAGES = [
  './images/Golden%20Metallic%203D%20Building%20Logo.png',
  './images/showroom-banner.webp',
  './images/villa-atrium-full-360.webp',
  './footer-layers/a.webp',
  './footer-layers/b.webp',
  './footer-layers/c.webp',
  './footer-layers/d.webp',
  './footer-layers/e.webp',
  './footer-layers/f.webp',
  './images/projects/project-residential.webp',
  './images/projects/project-commercial.webp',
  './images/projects/project-interiors.webp',
  './images/projects/project-renovation.webp',
  './images/collections/01-construction-materials.webp',
  './images/collections/02-paints-waterproofing.webp',
  './images/collections/03-hardware-tools.webp',
  './images/collections/04-electrical-solutions.webp',
  './images/collections/05-plumbing-solutions.webp',
  './images/collections/06-flooring-tiles.webp',
  './images/collections/07-ceiling-solutions.webp',
  './images/collections/08-bathroom-fittings.webp',
  './images/collections/09-interior-products.webp',
  './images/collections/10-exterior-products.webp',
];

// Keyframes across the 360-frame hero sequence so initial scrubbing never lags
const HERO_KEYFRAMES = [1, 16, 32, 48, 64, 80, 96, 120, 144, 168, 192, 216, 240, 264, 288, 312, 336, 360].map(
  (n) => `./frames/frame_${String(n).padStart(4, '0')}.webp`
);

const PRELOAD_QUEUE = [...CRITICAL_IMAGES, ...HERO_KEYFRAMES];

// Module-level guard: plays once per full document load / reload, never on internal route changes.
let hasPlayedThisLoad = false;

export default function Preloader() {
  const [visible, setVisible] = useState(() => !hasPlayedThisLoad);
  const [ready, setReady] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;
    hasPlayedThisLoad = true;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const restoreScroll = () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let cancelled = false;
    let started = false;
    let animDone = false;
    let assetsDone = false;
    let exitStarted = false;

    let animTimer;
    let removeTimer;
    let safetyTimer;
    let hardTimeout;

    const tryExit = () => {
      if (cancelled || exitStarted || !animDone || !assetsDone) return;
      exitStarted = true;
      clearTimeout(hardTimeout);
      setProgress(100);
      setExiting(true);

      removeTimer = setTimeout(() => {
        if (cancelled) return;
        restoreScroll();
        setVisible(false);
      }, prefersReduced ? 280 : 620);
    };

    const preloadAssets = () => {
      if (prefersReduced) {
        assetsDone = true;
        setProgress(100);
        tryExit();
        return;
      }

      let doneCount = 0;
      const total = PRELOAD_QUEUE.length;

      const onAssetSettled = () => {
        if (cancelled) return;
        doneCount += 1;
        setProgress(Math.min(100, Math.round((doneCount / total) * 100)));
        if (doneCount >= total) {
          assetsDone = true;
          tryExit();
        }
      };

      // Load images into browser cache & decode them off the main thread where supported
      PRELOAD_QUEUE.forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {}).finally(onAssetSettled);
          } else {
            onAssetSettled();
          }
        };
        img.onerror = onAssetSettled;
        img.src = src;
      });
    };

    const beginSequence = () => {
      if (cancelled || started) return;
      started = true;
      clearTimeout(safetyTimer);
      setReady(true);

      // Start background image preloading immediately while the logo builds
      preloadAssets();

      // Minimum time so the full logo construction + light sweep always completes smoothly
      const minAnimMs = prefersReduced ? 450 : 2800;
      animTimer = setTimeout(() => {
        animDone = true;
        tryExit();
      }, minAnimMs);
    };

    // Load the logo first so the reveal starts crisp; fallback if slow
    const logoImg = new Image();
    logoImg.src = LOGO_URL;
    if (logoImg.complete) {
      requestAnimationFrame(beginSequence);
    } else {
      logoImg.onload = () => requestAnimationFrame(beginSequence);
      logoImg.onerror = beginSequence;
      safetyTimer = setTimeout(beginSequence, 1200);
    }

    // Hard timeout guarantee (8.5s max) so slow connections never trap the user on the loader
    hardTimeout = setTimeout(() => {
      animDone = true;
      assetsDone = true;
      tryExit();
    }, 8500);

    return () => {
      cancelled = true;
      clearTimeout(animTimer);
      clearTimeout(removeTimer);
      clearTimeout(safetyTimer);
      clearTimeout(hardTimeout);
      restoreScroll();
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`skylark-preloader${ready ? ' is-animating' : ''}${exiting ? ' is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Skylark Structures"
    >
      <div className="skylark-preloader-center">
        <div className="skylark-preloader-stage">
          <img
            src={LOGO_URL}
            alt="Skylark Structures Constructions"
            draggable={false}
            className="skylark-logo-layer skylark-layer-building"
          />
          <img
            src={LOGO_URL}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="skylark-logo-layer skylark-layer-wordmark"
          />
          <img
            src={LOGO_URL}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="skylark-logo-layer skylark-layer-subtext"
          />
          <div
            className="skylark-logo-sweep"
            aria-hidden="true"
            style={{
              WebkitMaskImage: `url(${LOGO_URL})`,
              maskImage: `url(${LOGO_URL})`,
            }}
          />
        </div>

        {/* Subtle golden hairline progress bar tracking background asset preload */}
        <div className="skylark-preloader-bar" aria-hidden="true">
          <div
            className="skylark-preloader-bar-fill"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
      </div>
    </div>
  );
}
