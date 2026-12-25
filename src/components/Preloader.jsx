import { useEffect, useState } from 'react';
import './preloader.css';

const LOGO_URL = './images/skylark-logo-transparent.png';

// Module-level guard: plays once per full document load / reload, never on internal route changes.
let hasPlayedThisLoad = false;

export default function Preloader() {
  const [visible, setVisible] = useState(() => !hasPlayedThisLoad);
  const [ready, setReady] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    hasPlayedThisLoad = true;

    // Lock background scrolling while the preloader is active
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

    let started = false;
    let exitTimer;
    let removeTimer;
    let safetyTimer;

    const beginSequence = () => {
      if (started) return;
      started = true;
      clearTimeout(safetyTimer);

      setReady(true);

      const fadeStartMs = prefersReduced ? 350 : 2450;
      const unmountMs = prefersReduced ? 650 : 3050;

      exitTimer = setTimeout(() => {
        setExiting(true);
      }, fadeStartMs);

      removeTimer = setTimeout(() => {
        restoreScroll();
        setVisible(false);
      }, unmountMs);
    };

    // Preload the logo so the reveal starts smoothly; fallback if network is slow
    const img = new Image();
    img.src = LOGO_URL;
    if (img.complete) {
      requestAnimationFrame(beginSequence);
    } else {
      img.onload = () => requestAnimationFrame(beginSequence);
      img.onerror = beginSequence;
      safetyTimer = setTimeout(beginSequence, 1200);
    }

    // Hard timeout guarantee so slow connections never trap the user
    const hardTimeout = setTimeout(() => {
      setExiting(true);
      restoreScroll();
      setVisible(false);
    }, 4500);

    return () => {
      clearTimeout(exitTimer);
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
    </div>
  );
}
