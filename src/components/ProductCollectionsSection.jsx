import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRODUCT_COLLECTIONS } from '../data/skylarkData.js';
import './collections.css';

gsap.registerPlugin(ScrollTrigger);

const TOTAL = PRODUCT_COLLECTIONS.length;
const HEADING_WORDS = ['Everything', 'Your', 'Space', 'Needs.'];

export default function ProductCollectionsSection() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const watermarkRef = useRef(null);
  const progressBarRef = useRef(null);
  const sepLineRef = useRef(null);
  const headingWordsRef = useRef([]);
  const labelRef = useRef(null);
  const descRef = useRef(null);
  const cardSlotRefs = useRef([]);
  const cardPerspectiveRefs = useRef([]);
  const cardHoverRefs = useRef([]);
  const imageParallaxRefs = useRef([]);
  const scrollTriggerRef = useRef(null);
  const travelInfoRef = useRef({ maxTravel: 0, startOffset: 0, cardCenters: [] });

  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!section || !track || !stage) return;

    const mm = gsap.matchMedia();

    // ---------------------------------------------------------
    // Reduced Motion: Clean accessible static responsive grid
    // ---------------------------------------------------------
    mm.add('(prefers-reduced-motion: reduce)', () => {
      setReducedMotion(true);
      return () => setReducedMotion(false);
    });

    // ---------------------------------------------------------
    // Desktop / Tablet / Mobile: Pinned Curved 3D Exhibition
    // ---------------------------------------------------------
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const isMobile = window.innerWidth < 768;
      const isTablet = window.innerWidth >= 768 && window.innerWidth < 1200;

      const slots = cardSlotRefs.current.filter(Boolean);
      const perspCards = cardPerspectiveRefs.current.filter(Boolean);
      const parallaxImgs = imageParallaxRefs.current.filter(Boolean);

      // Compute exact horizontal offsets so Card 01 AND Card 10 both reach exact center
      const computeMeasurements = () => {
        const vw = stage.clientWidth || window.innerWidth;
        const firstSlot = slots[0];
        const lastSlot = slots[slots.length - 1];
        if (!firstSlot || !lastSlot) return { startX: 0, endX: 0, maxTravel: 0, centers: [] };

        const centers = slots.map((el) => el.offsetLeft + el.offsetWidth * 0.5);
        const startX = vw * 0.5 - centers[0];
        const endX = vw * 0.5 - centers[centers.length - 1];
        const maxTravel = Math.max(0, startX - endX);
        travelInfoRef.current = { startX, endX, maxTravel, cardCenters: centers, vw };
        return { startX, endX, maxTravel, centers, vw };
      };

      // Continuously position all 10 cards in curved 3D perspective based on progress
      let lastActiveIdx = -1;
      const applyGalleryState = (progress) => {
        const p = Math.max(0, Math.min(1, progress));
        const { startX, endX, cardCenters, vw } = travelInfoRef.current;
        if (!cardCenters || cardCenters.length === 0) return;

        const currentTrackX = startX + (endX - startX) * p;
        track.style.transform = `translate3d(${currentTrackX.toFixed(2)}px, 0, 0)`;

        // Subtle counter-drift on giant background watermark
        if (watermarkRef.current) {
          watermarkRef.current.style.transform = `translate3d(${(-p * 140).toFixed(1)}px, 0, 0)`;
        }

        // Smooth scaleX progress bar
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${Math.max(0.03, p).toFixed(4)})`;
        }

        const viewCenter = vw * 0.5;
        const maxDist = Math.max(vw * 0.58, 360);
        let closestIdx = 0;
        let closestAbs = Infinity;

        for (let i = 0; i < perspCards.length; i++) {
          const cardEl = perspCards[i];
          const imgEl = parallaxImgs[i];
          if (!cardEl) continue;

          const cardScreenX = cardCenters[i] + currentTrackX;
          const rawNorm = (cardScreenX - viewCenter) / maxDist; // -1 (left) .. 0 (center) .. +1 (right)
          const clamped = Math.max(-1.6, Math.min(1.6, rawNorm));
          const abs = Math.abs(clamped);

          if (abs < closestAbs) {
            closestAbs = abs;
            closestIdx = i;
          }

          // Responsive 3D depth tuning
          const maxRotY = isMobile ? 9 : isTablet ? 15 : 22;
          const minScale = isMobile ? 0.91 : isTablet ? 0.84 : 0.81;
          const centerScale = isMobile ? 1.0 : 1.05;
          const maxZ = isMobile ? -40 : -125;
          const centerZ = isMobile ? 10 : 38;

          // Continuous mathematical curve — never jerky class snaps
          const rotY = Math.max(-24, Math.min(24, -clamped * maxRotY * 0.92));
          const scale =
            abs <= 1
              ? centerScale - (centerScale - minScale) * Math.pow(abs, 0.9)
              : Math.max(0.78, minScale - (abs - 1) * 0.06);
          const tz = centerZ + (maxZ - centerZ) * Math.min(1.15, abs);
          const brightness = Math.max(0.74, 1 - Math.min(1, abs) * 0.24);
          const zIdx = Math.round(30 - abs * 12);

          cardEl.style.transform = `translate3d(0, 0, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          cardEl.style.filter = `brightness(${brightness.toFixed(3)})`;
          cardEl.style.zIndex = String(Math.max(1, zIdx));

          // Independent internal image parallax (moves slightly slower than card)
          if (imgEl) {
            const imgShiftX = -clamped * (isMobile ? 2.8 : 5.2); // percent
            const imgScale = 1.03 + Math.min(1, abs) * 0.095; // 1.03 center -> 1.125 sides
            imgEl.style.transform = `translate3d(${imgShiftX.toFixed(2)}%, 0, 0) scale(${imgScale.toFixed(4)})`;
          }
        }

        // Toggle visual focus class directly on DOM (zero React re-renders!)
        for (let i = 0; i < perspCards.length; i++) {
          perspCards[i].classList.toggle('is-focused', i === closestIdx);
        }

        // Only update React counter state when the focused card index actually changes
        if (closestIdx !== lastActiveIdx) {
          lastActiveIdx = closestIdx;
          setActiveIndex(closestIdx);
        }
      };

      computeMeasurements();
      applyGalleryState(0);

      // Non-blocking entrance animation as the user approaches the section
      const entranceTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          once: true,
        },
      });

      if (labelRef.current) {
        entranceTl.fromTo(
          labelRef.current,
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' },
          0
        );
      }

      const validWords = headingWordsRef.current.filter(Boolean);
      if (validWords.length > 0) {
        entranceTl.fromTo(
          validWords,
          { yPercent: 110 },
          { yPercent: 0, duration: 0.8, stagger: 0.06, ease: 'power4.out' },
          0.06
        );
      }

      if (descRef.current) {
        entranceTl.fromTo(
          descRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' },
          0.18
        );
      }

      if (sepLineRef.current) {
        entranceTl.fromTo(
          sepLineRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.85, ease: 'power3.out' },
          0.2
        );
      }

      // Main pinned vertical-to-horizontal scroll choreography
      const st = ScrollTrigger.create({
        trigger: section,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        refreshPriority: 5,
        scrub: 0.8,
        start: 'top top',
        end: () => {
          const { maxTravel } = computeMeasurements();
          const multiplier = isMobile ? 1.15 : 1.2;
          return `+=${Math.round(Math.max(maxTravel * multiplier, window.innerHeight * 1.6))}`;
        },
        invalidateOnRefresh: true,
        onUpdate: (self) => applyGalleryState(self.progress),
        onRefresh: (self) => {
          computeMeasurements();
          applyGalleryState(self.progress);
        },
      });
      scrollTriggerRef.current = st;

      // Paint pin-spacer warm ivory so fast scroll overshoot never flashes dark
      if (st.spacer) st.spacer.style.backgroundColor = '#F8F7F2';

      // Refresh measurements cleanly on resize / orientation change (debounced)
      let resizeTimer = null;
      const onResize = () => {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          computeMeasurements();
          st.refresh();
          applyGalleryState(st.progress);
        }, 120);
      };
      window.addEventListener('resize', onResize, { passive: true });
      document.fonts?.ready?.then(() => {
        computeMeasurements();
        ScrollTrigger.refresh();
      });

      // Ensure clicking any #collections anchor lands cleanly at Card 01 / 10 (st.start)
      const onAnchorClick = (e) => {
        const link = e.target.closest?.('a[href="#collections"]');
        if (!link || !scrollTriggerRef.current) return;
        e.preventDefault();
        window.scrollTo({ top: scrollTriggerRef.current.start, behavior: 'smooth' });
      };
      document.addEventListener('click', onAnchorClick);

      return () => {
        document.removeEventListener('click', onAnchorClick);
        if (resizeTimer) clearTimeout(resizeTimer);
        window.removeEventListener('resize', onResize);
        scrollTriggerRef.current = null;
      };
    });

    return () => mm.revert();
  }, []);

  // Desktop cursor-responsive 3D tilt inside isolated hover wrapper
  const handleCardPointerMove = (idx, e) => {
    const hoverEl = cardHoverRefs.current[idx];
    if (!hoverEl || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const rect = hoverEl.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rotY = nx * 7; // ±3.5°
    const rotX = -ny * 7; // ±3.5°
    hoverEl.style.transition = 'transform 0.14s ease-out, border-color 0.45s ease, box-shadow 0.55s ease';
    hoverEl.style.transform = `translate3d(0, -6px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
  };

  const handleCardPointerLeave = (idx) => {
    const hoverEl = cardHoverRefs.current[idx];
    if (!hoverEl) return;
    hoverEl.style.transition =
      'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.45s ease, box-shadow 0.55s ease';
    hoverEl.style.transform = 'translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg)';
  };

  // Scroll cleanly to a specific card's vertical scroll trigger position
  const scrollToCard = (targetIdx) => {
    const st = scrollTriggerRef.current;
    if (!st) return;
    const clampedIdx = Math.max(0, Math.min(TOTAL - 1, targetIdx));
    const targetProgress = TOTAL > 1 ? clampedIdx / (TOTAL - 1) : 0;
    const targetScrollY = st.start + (st.end - st.start) * targetProgress;
    window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
  };

  // ---------------------------------------------------------
  // Reduced Motion Fallback Layout
  // ---------------------------------------------------------
  if (reducedMotion) {
    return (
      <section
        id="collections"
        className="text-[#191919] py-section-mobile lg:py-section-desktop"
        style={{ backgroundColor: '#F8F7F2' }}
      >
        <div className="max-w-[1600px] mx-auto px-page-margin-mobile lg:px-page-margin-desktop">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg mb-gutter-2xl border-b border-[rgba(30,25,20,0.12)] pb-gutter-lg">
            <div>
              <span className="font-label text-label-sm uppercase tracking-[0.2em] text-[#CB8905] block mb-gutter-sm">
                Our Collections
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-[#191919]">
                Everything Your Space Needs.
              </h2>
            </div>
            <p className="font-body text-body-sm text-[#68645D] max-w-sm">
              Ten integrated material divisions. Sample catalog structure—inventory specifications
              and brands available on enquiry.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-gutter-xl gap-y-gutter-2xl">
            {PRODUCT_COLLECTIONS.map((item) => (
              <a
                key={item.num}
                href="#contact"
                className="group block border border-[rgba(30,25,20,0.12)] bg-[#171512] text-pure-white overflow-hidden"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-gutter-md">
                  <span className="font-label text-label-sm text-[#CB8905]">{item.num}</span>
                  <h3 className="font-headline text-title-lg mt-1">{item.title}</h3>
                  <p className="font-body text-body-sm text-pure-white/75 mt-1">{item.desc}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="collections"
      className="collections-blueprint-bg relative w-full h-[100svh] min-h-[600px] overflow-x-clip overflow-y-hidden flex flex-col justify-between pt-24 pb-6 lg:pb-8 text-[#191919]"
      style={{ backgroundColor: '#F8F7F2' }}
    >
      {/* Subtle Architectural Outlined Watermark */}
      <div
        ref={watermarkRef}
        aria-hidden="true"
        className="collections-watermark pointer-events-none select-none absolute top-1/2 left-0 -translate-y-1/2 whitespace-nowrap font-display font-bold uppercase tracking-[0.12em] text-[15vw] leading-none will-change-transform z-0"
      >
        SKYLARK STRUCTURES
      </div>

      {/* TOP AREA: Stationary Editorial Header */}
      <div className="relative z-10 w-full max-w-[1600px] mx-auto px-page-margin-mobile lg:px-page-margin-desktop">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-gutter-lg pb-4 lg:pb-5">
          <div>
            <span
              ref={labelRef}
              className="font-label text-label-sm uppercase tracking-[0.2em] text-[#CB8905] block mb-1.5"
            >
              Our Collections
            </span>
            <h2 className="font-headline text-[clamp(1.75rem,3.4vw,3.1rem)] leading-[1.06] tracking-tight text-[#191919] flex flex-wrap gap-x-[0.24em]">
              {HEADING_WORDS.map((word, idx) => (
                <span key={word} className="inline-block overflow-hidden">
                  <span
                    ref={(el) => {
                      headingWordsRef.current[idx] = el;
                    }}
                    className="inline-block will-change-transform"
                  >
                    {word}
                  </span>
                </span>
              ))}
            </h2>
          </div>
        </div>

        {/* Thin Architectural Separator Line */}
        <div
          ref={sepLineRef}
          className="h-px w-full origin-left bg-[rgba(30,25,20,0.14)] will-change-transform"
        />
      </div>

      {/* MIDDLE AREA: Edge-to-Edge Curved 3D Horizontal Product Exhibition */}
      <div
        ref={stageRef}
        className="collections-perspective-stage relative z-10 flex-1 w-full flex items-center overflow-visible py-3 lg:py-5"
      >
        <div
          ref={trackRef}
          className="flex flex-nowrap items-center gap-4 md:gap-7 lg:gap-9 will-change-transform"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {PRODUCT_COLLECTIONS.map((item, idx) => (
            <div
              key={item.num}
              ref={(el) => {
                cardSlotRefs.current[idx] = el;
              }}
              className="shrink-0 w-[78vw] sm:w-[44vw] md:w-[36vw] lg:w-[clamp(320px,27vw,490px)] h-[46svh] sm:h-[50svh] lg:h-[56vh] max-h-[580px] min-h-[300px]"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Layer 2: Scroll-driven 3D Perspective Transform */}
              <div
                ref={(el) => {
                  cardPerspectiveRefs.current[idx] = el;
                }}
                className="collections-card-3d w-full h-full will-change-transform"
              >
                {/* Layer 3: Isolated Hover 3D Tilt & Gold Border Wrapper */}
                <a
                  href="#contact"
                  ref={(el) => {
                    cardHoverRefs.current[idx] = el;
                  }}
                  onPointerMove={(e) => handleCardPointerMove(idx, e)}
                  onPointerLeave={() => handleCardPointerLeave(idx)}
                  onFocus={() => scrollToCard(idx)}
                  className="collections-card-hover group block w-full h-full overflow-hidden bg-[#171512] rounded-[2px] relative focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#CB8905] focus-visible:outline-offset-2"
                >
                  {/* Layer 4: Independent Internal Image Parallax */}
                  <div className="absolute inset-0 overflow-hidden bg-[#171512]">
                    <div
                      ref={(el) => {
                        imageParallaxRefs.current[idx] = el;
                      }}
                      className="w-full h-full will-change-transform"
                    >
                      <img
                        src={item.img}
                        alt={item.title}
                        loading={idx < 4 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="collections-card-zoom w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>

                  {/* Subtle architectural bottom readability gradient */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#171512]/90 via-[#171512]/42 to-transparent pointer-events-none"
                  />

                  {/* Subtle top vignette for number & arrow clarity */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#171512]/55 to-transparent pointer-events-none"
                  />

                  {/* Top Row: Minimal Number + Diagonal Arrow */}
                  <div className="absolute top-4 left-4 right-4 lg:top-5 lg:left-5 lg:right-5 flex items-center justify-between z-10 pointer-events-none">
                    <span className="font-label text-label-sm tracking-[0.18em] text-[#F8F7F2]/95">
                      {item.num}
                    </span>
                    <span className="collections-card-arrow w-9 h-9 rounded-full border border-[#F8F7F2]/40 flex items-center justify-center text-[#F8F7F2]">
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        arrow_outward
                      </span>
                    </span>
                  </div>

                  {/* Bottom Area: Title, Description & Champagne-Gold CTA */}
                  <div className="absolute bottom-5 left-5 right-5 lg:bottom-6 lg:left-6 lg:right-6 z-10 flex flex-col gap-1.5 pointer-events-none">
                    <h3 className="font-headline text-[clamp(1.25rem,1.8vw,1.75rem)] leading-tight text-[#F8F7F2] tracking-tight">
                      {item.title}
                    </h3>
                    <p className="collections-card-desc font-body text-body-sm text-[#F8F7F2]/80 line-clamp-2">
                      {item.desc}
                    </p>
                    <span className="mt-2 font-label text-label-sm uppercase tracking-[0.16em] text-[#CB8905]">
                      <span className="collections-explore-underline">Explore Collection</span>
                    </span>
                  </div>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
