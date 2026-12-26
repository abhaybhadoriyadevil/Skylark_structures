import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const LAYER_URLS = [
  './footer-layers/a.webp',
  './footer-layers/b.webp',
  './footer-layers/c.webp',
  './footer-layers/d.webp',
  './footer-layers/e.webp',
  './footer-layers/f.webp',
];

/**
 * Scroll-controlled 6-layer golden-hour construction parallax scene.
 * Pinned on BOTH desktop and mobile with full multi-speed parallax, fading growing
 * circular logo, rising building + crane, and all 4 workers completely visible.
 */
export default function FooterParallax() {
  const sectionRef = useRef(null);
  const layerARef = useRef(null);
  const layerBRef = useRef(null);
  const layerCRef = useRef(null);
  const layerDRef = useRef(null);
  const layerFRef = useRef(null);
  const layerERef = useRef(null);
  const glowRef = useRef(null);
  const logoRef = useRef(null);

  useLayoutEffect(() => {
    let loaded = 0;
    LAYER_URLS.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        loaded += 1;
        if (loaded === LAYER_URLS.length) ScrollTrigger.refresh();
      };
      img.src = src;
    });

    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    const buildParallax = (isDesktop) => {
      const tl = gsap.timeline({
        scrollTrigger: isDesktop
          ? {
              trigger: section,
              pin: true,
              pinSpacing: true,
              anticipatePin: 1,
              refreshPriority: 1,
              start: 'top top',
              end: '+=180%',
              scrub: 0.6,
              invalidateOnRefresh: true,
            }
          : {
              // Mobile/tablet: edge-to-edge landscape band (zero empty black void, full multi-speed motion)
              trigger: section,
              pin: false,
              pinSpacing: false,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
      });

      if (isDesktop) {
        const spacer = tl.scrollTrigger?.spacer;
        if (spacer) spacer.style.backgroundColor = '#100D0B';
      }

      // Distinct speeds per depth plane on ALL screen sizes (reversible on scroll up)
      tl.fromTo(
        layerARef.current,
        { scale: 1.0, yPercent: 0 },
        { scale: isDesktop ? 1.08 : 1.06, yPercent: -2, duration: 1.0, ease: 'none' },
        0
      );

      tl.fromTo(
        glowRef.current,
        { opacity: 0.35, scale: 0.96 },
        { opacity: 0.85, scale: 1.18, duration: 1.0, ease: 'none' },
        0
      );

      tl.fromTo(
        layerBRef.current,
        { scale: 1.0 },
        { scale: 1.12, duration: 1.0, ease: 'none' },
        0
      );

      // Circular logo grows from small to big while fading out smoothly
      tl.fromTo(
        logoRef.current,
        { yPercent: 4, scale: isDesktop ? 0.72 : 0.78, opacity: 1 },
        { yPercent: -12, scale: isDesktop ? 1.72 : 1.45, opacity: 0, duration: 0.72, ease: 'power1.out' },
        0
      );

      // Building + tower crane grows larger as user scrolls down
      tl.fromTo(
        layerCRef.current,
        { scale: isDesktop ? 0.88 : 0.9, yPercent: 4 },
        { scale: isDesktop ? 1.38 : 1.24, yPercent: -2, duration: 1.0, ease: 'power1.out' },
        0
      );

      // Foreground rocks expand gently from bottom
      tl.fromTo(
        layerERef.current,
        { scale: 1.0 },
        { scale: isDesktop ? 1.16 : 1.12, duration: 0.72, ease: 'none' },
        0
      );

      // Both worker groups sweep outward smoothly while staying 100% visible
      tl.fromTo(
        layerDRef.current,
        { xPercent: 0, scale: 0.96 },
        { xPercent: isDesktop ? -14 : -10, scale: 1.1, duration: 0.88, ease: 'none' },
        0
      );

      tl.fromTo(
        layerFRef.current,
        { xPercent: 0, scale: 0.96 },
        { xPercent: isDesktop ? 16 : 12, scale: 1.12, duration: 0.8, ease: 'none' },
        0
      );
    };

    // Separate media-query scopes so resizing between desktop and mobile cleanly removes the pin spacer
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      buildParallax(true);
    });

    mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      buildParallax(false);
    });

    const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 200);

    return () => {
      clearTimeout(refreshTimer);
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="footer-parallax"
      aria-label="Skylark Structures Golden-Hour Construction Panorama"
      className="relative w-full h-[320px] sm:h-[440px] lg:h-screen lg:min-h-[540px] overflow-hidden select-none"
      style={{ backgroundColor: '#100D0B' }}
    >
      {/* Responsive inner stage: full-bleed on desktop, crisp unclipped 4:5/16:10 frame centered on mobile */}
      <div className="relative w-full h-full overflow-hidden">
        {/* Layer 1: Golden Sunset, Mountains & Distant City Skyline (a.webp) */}
        <img
          ref={layerARef}
          src="./footer-layers/a.webp"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-center will-change-transform pointer-events-none"
          style={{ filter: 'brightness(0.96) saturate(0.92)' }}
        />

        {/* Subtle Champagne Gold atmospheric horizon bloom */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse at 50% 56%, rgba(212, 175, 55, 0.22) 0%, rgba(232, 165, 80, 0.12) 30%, rgba(121, 80, 43, 0.06) 54%, transparent 74%)',
          }}
        />

        {/* Layer 2: Midground Terrain & Landscape (b.webp) */}
        <img
          ref={layerBRef}
          src="./footer-layers/b.webp"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-x-0 bottom-0 w-full h-full object-cover object-bottom origin-bottom will-change-transform pointer-events-none"
        />

        {/* Circular Framed Transparent Company Logo (grows & fades on scroll) */}
        <div
          ref={logoRef}
          aria-hidden="true"
          className="absolute inset-x-0 top-[20%] sm:top-[16%] lg:top-[14%] flex justify-center pointer-events-none select-none will-change-transform"
        >
          <div
            className="w-16 h-16 sm:w-28 sm:h-28 lg:w-52 lg:h-52 rounded-full border-2 border-[#CB8905]/90 bg-[#100D0B]/20 backdrop-blur-[2px] p-2.5 sm:p-4 lg:p-6 flex items-center justify-center"
            style={{
              boxShadow:
                '0 0 0 6px rgba(212, 175, 55, 0.14), 0 18px 48px rgba(16, 13, 11, 0.35)',
            }}
          >
            <img
              src="./images/skylark-logo-transparent.png"
              alt="Skylark Structures Constructions"
              draggable={false}
              className="w-full h-full object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
            />
          </div>
        </div>

        {/* Layer 3: Modern Building Under Construction with Tower Crane (c.webp) */}
        <div className="absolute inset-0 flex items-end justify-center pointer-events-none overflow-hidden">
          <img
            ref={layerCRef}
            src="./footer-layers/c.webp"
            alt=""
            aria-hidden="true"
            draggable={false}
            className="w-[82%] sm:w-[70%] lg:w-[50%] max-w-[960px] h-auto object-contain origin-bottom mb-[6%] sm:mb-[7%] lg:mb-[8vh] will-change-transform"
            style={{
              filter: 'drop-shadow(0 20px 45px rgba(16, 13, 11, 0.42))',
            }}
          />
        </div>

        {/* Layer 4: Foreground Rocks & Vegetation (e.webp) */}
        <img
          ref={layerERef}
          src="./footer-layers/e.webp"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-x-0 bottom-0 w-full h-auto object-contain object-bottom origin-bottom will-change-transform pointer-events-none"
        />

        {/* Layer 5: Left-Side Construction Workers (d.webp) */}
        <img
          ref={layerDRef}
          src="./footer-layers/d.webp"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute bottom-0 lg:bottom-[2vh] left-[-2%] sm:left-[1%] lg:left-[3%] w-[40%] sm:w-[34%] lg:w-[29%] max-w-[500px] h-auto object-contain origin-bottom-left will-change-transform pointer-events-none"
          style={{
            filter: 'drop-shadow(0 10px 24px rgba(16, 13, 11, 0.55))',
          }}
        />

        {/* Layer 6: Right-Side Construction Workers (f.webp) */}
        <img
          ref={layerFRef}
          src="./footer-layers/f.webp"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute bottom-0 lg:bottom-[2vh] right-[-2%] sm:right-[1%] lg:right-[3%] w-[40%] sm:w-[34%] lg:w-[29%] max-w-[500px] h-auto object-contain origin-bottom-right will-change-transform pointer-events-none"
          style={{
            filter: 'drop-shadow(0 10px 24px rgba(16, 13, 11, 0.55))',
          }}
        />

        {/* Top seamless fade from Contact section */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-20 sm:h-24 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, #17191B 0%, rgba(23, 25, 27, 0.42) 45%, transparent 100%)',
          }}
        />

        {/* Soft bottom edge fade directly into Footer */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-10 sm:h-14 pointer-events-none"
          style={{
            background: 'linear-gradient(to top, rgba(16, 13, 11, 0.65) 0%, transparent 100%)',
          }}
        />
      </div>
    </section>
  );
}
