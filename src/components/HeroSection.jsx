import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ScrollSequenceCanvas from './three/ScrollSequenceCanvas.jsx';

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const progressRef = useRef(0);
  const introRef = useRef(null);
  const finalRef = useRef(null);
  const gradientRef = useRef(null);

  useLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    // Ensure clean top hero state on hard reload (avoids mid-pin black screen from scroll restoration)
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const applyOverlayDOM = (p) => {
      const introOp = p <= 0.14 ? Math.max(0, 1 - p / 0.14) : 0;
      const finalOp = p >= 0.82 ? Math.min(1, Math.max(0, (p - 0.82) / 0.14)) : 0;
      const gradOp = Math.max(introOp, finalOp);

      if (introRef.current) {
        introRef.current.style.opacity = introOp.toFixed(3);
        introRef.current.style.pointerEvents = introOp > 0.05 ? 'auto' : 'none';
        introRef.current.style.visibility = introOp > 0.005 ? 'visible' : 'hidden';
      }
      if (finalRef.current) {
        finalRef.current.style.opacity = finalOp.toFixed(3);
        finalRef.current.style.pointerEvents = finalOp > 0.05 ? 'auto' : 'none';
        finalRef.current.style.visibility = finalOp > 0.005 ? 'visible' : 'hidden';
      }
      if (gradientRef.current) {
        gradientRef.current.style.opacity = gradOp.toFixed(3);
      }
    };

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      progressRef.current = 1;
      applyOverlayDOM(1);
      return;
    }

    applyOverlayDOM(0);

    // Use raw scrub: true + single-stage exponential smoothing inside ScrollSequenceCanvas
    // so there is zero double-scrub lag and zero React re-renders during scroll!
    const trigger = ScrollTrigger.create({
      trigger: el,
      pin: true,
      pinSpacing: true,
      anticipatePin: 1,
      refreshPriority: 10,
      start: 'top top',
      end: () => (window.innerWidth >= 1024 ? '+=720%' : '+=520%'),
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        progressRef.current = p;
        // Draw canvas + update text overlays in the EXACT SAME tick (zero blink/desync!)
        canvasRef.current?.drawProgress(p);
        applyOverlayDOM(p);
      },
      onRefresh: (self) => {
        const p = self.progress;
        progressRef.current = p;
        canvasRef.current?.drawProgress(p);
        applyOverlayDOM(p);
      },
    });
    if (trigger.spacer) trigger.spacer.style.backgroundColor = '#17191B';

    return () => {
      trigger.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="skylark-construction-experience"
      aria-label="Skylark 60fps Scroll Construction Journey"
      className="relative w-full h-[100svh] min-h-screen bg-architectural-black text-pure-white overflow-hidden pt-20 flex flex-col justify-between"
    >
      {/* Layer 01: GPU-predecoded 60fps Scroll Sequence Canvas */}
      <ScrollSequenceCanvas ref={canvasRef} progressRef={progressRef} />

      {/* Layer 02: Subtle warm ambient light boost so the hero reads bright and inviting */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 65% 38%, rgba(255, 224, 130, 0.14) 0%, rgba(255, 248, 225, 0.06) 40%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      {/* Layer 03: Lightened left readability gradient (pure scroll-driven opacity, no CSS transition blink) */}
      <div
        ref={gradientRef}
        className="absolute inset-0 pointer-events-none bg-gradient-to-r from-architectural-black/55 via-architectural-black/20 to-transparent lg:w-1/2"
        aria-hidden="true"
      />

      {/* Subtle bottom vignette */}
      <div
        className="absolute inset-x-0 bottom-0 h-28 pointer-events-none bg-gradient-to-t from-architectural-black/60 to-transparent"
        aria-hidden="true"
      />

      {/* Layer 04: Hero Typography & Completion Reveal */}
      <div className="relative z-10 max-w-[1600px] w-full mx-auto px-5 sm:px-page-margin-mobile lg:px-page-margin-desktop flex-1 flex items-center py-8 lg:py-gutter-2xl pointer-events-none">
        <div className="relative w-full lg:w-5/12 max-w-xl">
          {/* Initial Hero Overlay */}
          <div
            ref={introRef}
            className="flex flex-col gap-3 sm:gap-gutter-lg pointer-events-auto will-change-[opacity]"
          >
            <h1 className="font-display text-[1.95rem] leading-[1.06] sm:text-[2.8rem] lg:text-display-xl text-pure-white text-balance drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
              From Foundation to Finish.
            </h1>

            <p className="font-body text-[13px] leading-relaxed sm:text-body-md lg:text-body-lg text-pure-white/90 max-w-xs sm:max-w-prose text-pretty drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
              Materials, craftsmanship and design. Everything your vision needs, under one roof.
            </p>

            <div className="flex flex-wrap items-center gap-2 sm:gap-gutter-md pt-1.5 lg:pt-gutter-sm">
              <a
                href="#collections"
                className="inline-flex items-center gap-1.5 sm:gap-gutter-sm bg-brand-yellow text-architectural-black px-3.5 py-2 sm:px-5 sm:py-3 lg:px-gutter-lg lg:py-gutter-md rounded-none font-label text-[10px] sm:text-label-sm lg:text-label-lg uppercase tracking-wider sm:tracking-widest whitespace-nowrap transition-colors duration-state-change hover:bg-secondary-gold"
              >
                <span>Explore Products</span>
                <span className="material-symbols-outlined text-body-sm lg:text-body-md" aria-hidden="true">
                  arrow_outward
                </span>
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 sm:gap-gutter-sm border border-pure-white/60 bg-architectural-black/35 backdrop-blur-sm text-pure-white px-3.5 py-2 sm:px-5 sm:py-3 lg:px-gutter-lg lg:py-gutter-md rounded-none font-label text-[10px] sm:text-label-sm lg:text-label-lg uppercase tracking-wider sm:tracking-widest whitespace-nowrap transition-colors duration-state-change hover:border-brand-yellow hover:text-brand-yellow"
              >
                <span>Start Your Project</span>
              </a>
            </div>
          </div>

          {/* Final Completion Overlay (stacked cleanly in exact same slot) */}
          <div
            ref={finalRef}
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex flex-col gap-3 sm:gap-gutter-lg will-change-[opacity]"
            style={{ opacity: 0, visibility: 'hidden', pointerEvents: 'none' }}
          >
            <h2 className="font-display text-[1.75rem] leading-[1.08] sm:text-[2.5rem] lg:text-display-lg text-pure-white text-balance drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
              Your Vision. Built Into Reality.
            </h2>
            <p className="font-body text-[13px] leading-relaxed sm:text-body-md lg:text-body-lg text-pure-white/90 max-w-xs sm:max-w-prose text-pretty drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
              From raw foundation to completed architectural residence—every structural layer, system,
              and luxury finish delivered under one roof.
            </p>
            <div className="flex flex-wrap items-center gap-2 sm:gap-gutter-md pt-1.5 lg:pt-gutter-sm">
              <a
                href="#collections"
                className="inline-flex items-center gap-1.5 sm:gap-gutter-sm bg-brand-yellow text-architectural-black px-3.5 py-2 sm:px-5 sm:py-3 lg:px-gutter-lg lg:py-gutter-md rounded-none font-label text-[10px] sm:text-label-sm lg:text-label-lg uppercase tracking-wider sm:tracking-widest whitespace-nowrap hover:bg-secondary-gold transition-colors"
              >
                <span>Explore Our Products</span>
                <span className="material-symbols-outlined text-body-sm lg:text-body-md" aria-hidden="true">
                  arrow_outward
                </span>
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 sm:gap-gutter-sm border border-pure-white/60 bg-architectural-black/35 backdrop-blur-sm text-pure-white px-3.5 py-2 sm:px-5 sm:py-3 lg:px-gutter-lg lg:py-gutter-md rounded-none font-label text-[10px] sm:text-label-sm lg:text-label-lg uppercase tracking-wider sm:tracking-widest whitespace-nowrap hover:border-brand-yellow hover:text-brand-yellow transition-colors"
              >
                <span>Request a Consultation</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
