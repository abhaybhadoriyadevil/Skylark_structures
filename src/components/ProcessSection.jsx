import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROCESS_STEPS } from '../data/skylarkData.js';
import './processSection.css';

gsap.registerPlugin(ScrollTrigger);

const HEADING_WORDS = ['From', 'Idea', 'to', 'Reality.'];

export default function ProcessSection() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const hProgressLineRef = useRef(null);
  const vProgressLineRef = useRef(null);
  const wordRefs = useRef([]);
  const stepRefs = useRef([]);
  const markerScrollRefs = useRef([]);
  const markerRingRefs = useRef([]);
  const numRefs = useRef([]);
  const titleRefs = useRef([]);
  const descRefs = useRef([]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;
    if (!section || !grid) return;

    const mm = gsap.matchMedia();

    const buildTimeline = ({ isDesktop }) => {
      const progressLine = isDesktop ? hProgressLineRef.current : vProgressLineRef.current;
      const otherLine = isDesktop ? vProgressLineRef.current : hProgressLineRef.current;
      if (!progressLine) return undefined;

      // Reset inline transforms on the inactive orientation's line
      if (otherLine) {
        gsap.set(otherLine, { clearProps: 'transform' });
      }

      const words = wordRefs.current.filter(Boolean);
      const steps = stepRefs.current.filter(Boolean);
      const markers = markerScrollRefs.current.filter(Boolean);
      const rings = markerRingRefs.current.filter(Boolean);
      const nums = numRefs.current.filter(Boolean);
      const titles = titleRefs.current.filter(Boolean);
      const descs = descRefs.current.filter(Boolean);

      // Measure actual marker positions relative to the track width (desktop) or height (mobile)
      const trackRect = grid.getBoundingClientRect();
      const trackSpan = isDesktop ? trackRect.width : trackRect.height;

      const markerRatios = markers.map((marker, idx) => {
        if (!trackSpan) return idx / Math.max(1, markers.length - 1);
        const mRect = marker.getBoundingClientRect();
        const center = isDesktop
          ? mRect.left + mRect.width / 2 - trackRect.left
          : mRect.top + mRect.height / 2 - trackRect.top;
        return gsap.utils.clamp(0.01, 0.94, center / trackSpan);
      });

      // Timeline pacing constants (relative units inside the scrubbed master timeline)
      const LINE_START = 0.4;
      const LINE_DUR = isDesktop ? 6.8 : 6.6;
      const stepActivateTimes = markerRatios.map((r) => LINE_START + r * LINE_DUR);

      const updateRevealedAttributes = (currentTime) => {
        steps.forEach((stepEl, i) => {
          const revealed = currentTime >= stepActivateTimes[i];
          if (revealed) {
            if (stepEl.getAttribute('data-revealed') !== 'true') {
              stepEl.setAttribute('data-revealed', 'true');
            }
          } else if (stepEl.hasAttribute('data-revealed')) {
            stepEl.removeAttribute('data-revealed');
          }
        });
      };

      const tl = gsap.timeline({
        onUpdate: () => updateRevealedAttributes(tl.time()),
        scrollTrigger: {
          trigger: section,
          start: isDesktop ? 'top 80%' : 'top 76%',
          end: isDesktop ? 'bottom 48%' : 'bottom 78%',
          scrub: isDesktop ? 0.35 : 0.3,
          pin: false,
          invalidateOnRefresh: true,
          markers: false,
        },
      });

      // 1. Heading word-by-word masked reveal (0% → ~10%)
      tl.fromTo(
        words,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.08,
          ease: 'power3.out',
        },
        0
      );

      // 2. Progressive golden timeline line drawn linearly across the track
      if (isDesktop) {
        tl.fromTo(
          progressLine,
          { scaleX: 0 },
          { scaleX: 1, duration: LINE_DUR, ease: 'none' },
          LINE_START
        );
      } else {
        tl.fromTo(
          progressLine,
          { scaleY: 0 },
          { scaleY: 1, duration: LINE_DUR, ease: 'none' },
          LINE_START
        );
      }

      // 3. Sequential step activations precisely synced with DOM-measured marker positions
      steps.forEach((_, i) => {
        const at = stepActivateTimes[i];
        const marker = markers[i];
        const ring = rings[i];
        const num = nums[i];
        const title = titles[i];
        const desc = descs[i];

        const stepTl = gsap.timeline();

        // Square marker: fill gold, border dark, rotate 0 → 90°, scale 0.8 → 1.4 → 1
        if (marker) {
          stepTl.fromTo(
            marker,
            {
              backgroundColor: '#F7F5F0',
              borderColor: 'rgba(89, 89, 89, 0.35)',
              rotation: 0,
            },
            {
              backgroundColor: '#CB8905',
              borderColor: '#17191B',
              rotation: 90,
              duration: 0.45,
              ease: 'power2.out',
            },
            0
          );

          stepTl.fromTo(
            marker,
            { scale: 0.8 },
            { scale: 1.4, duration: 0.225, ease: 'power2.out' },
            0
          );
          stepTl.to(
            marker,
            { scale: 1, duration: 0.225, ease: 'power2.inOut' },
            0.225
          );
        }

        // Subtle expanding & fading golden outline ring
        if (ring) {
          stepTl.fromTo(
            ring,
            { scale: 1, opacity: 0.65 },
            { scale: 2.3, opacity: 0, duration: 0.48, ease: 'power2.out' },
            0
          );
        }

        // Step number (01–05): fade, rise, tighten letter-spacing
        if (num) {
          stepTl.fromTo(
            num,
            { opacity: 0, y: 12, letterSpacing: '2.5px' },
            {
              opacity: 1,
              y: 0,
              letterSpacing: '1.25px',
              duration: 0.35,
              ease: 'power3.out',
            },
            0.06
          );
        }

        // Step title: masked upward reveal (+ subtle X slide on mobile)
        if (title) {
          stepTl.fromTo(
            title,
            { yPercent: 110, x: isDesktop ? 0 : 12, opacity: 0 },
            {
              yPercent: 0,
              x: 0,
              opacity: 1,
              duration: 0.5,
              ease: 'power3.out',
            },
            0.14
          );
        }

        // Description: soft fade + rise (+ subtle X slide on mobile)
        if (desc) {
          stepTl.fromTo(
            desc,
            { opacity: 0, y: isDesktop ? 18 : 10, x: isDesktop ? 0 : 12 },
            {
              opacity: 1,
              y: 0,
              x: 0,
              duration: 0.55,
              ease: 'power2.out',
            },
            0.24
          );
        }

        tl.add(stepTl, at);
      });

      // Ensure final timeline settles cleanly at >= LINE_START + LINE_DUR
      updateRevealedAttributes(tl.time());

      return () => {
        steps.forEach((stepEl) => stepEl.removeAttribute('data-revealed'));
      };
    };

    // Respect prefers-reduced-motion: show completed static state
    mm.add('(prefers-reduced-motion: reduce)', () => {
      stepRefs.current.filter(Boolean).forEach((el) => el.setAttribute('data-revealed', 'true'));
      return () => {
        stepRefs.current.filter(Boolean).forEach((el) => el.removeAttribute('data-revealed'));
      };
    });

    // Desktop: 5-column horizontal blueprint timeline
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      return buildTimeline({ isDesktop: true });
    });

    // Tablet & Mobile: vertical blueprint timeline along the left edge
    mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      return buildTimeline({ isDesktop: false });
    });

    // Recalculate once webfonts finish loading so measurements stay accurate
    let isDisposed = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!isDisposed) ScrollTrigger.refresh();
      });
    }

    return () => {
      isDisposed = true;
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="process"
      className="scroll-mt-20 bg-warm-ivory text-architectural-black py-10 lg:py-16 border-b border-natural-concrete"
    >
      <div className="max-w-[1600px] mx-auto px-page-margin-mobile lg:px-page-margin-desktop">
        <div className="mb-6 lg:mb-8">
          <h2 className="font-headline text-[1.75rem] leading-tight lg:text-headline-md text-architectural-black flex flex-wrap gap-x-[0.26em]">
            {HEADING_WORDS.map((word, idx) => (
              <span key={word} className="inline-block overflow-hidden align-bottom py-[0.04em] -my-[0.04em]">
                <span
                  ref={(el) => {
                    wordRefs.current[idx] = el;
                  }}
                  className="inline-block will-change-transform"
                >
                  {word}
                </span>
              </span>
            ))}
          </h2>
        </div>

        <div
          ref={gridRef}
          className="process-grid relative grid grid-cols-1 lg:grid-cols-5 gap-4 lg:gap-gutter-xl"
        >
          {/* Desktop Horizontal Lines: base warm-grey + progressive golden line */}
          <div
            className="hidden lg:block absolute top-4 left-0 right-0 h-px bg-graphite-grey/20 pointer-events-none"
            aria-hidden="true"
          />
          <div
            ref={hProgressLineRef}
            className="hidden lg:block absolute top-4 left-0 right-0 h-px bg-brand-yellow origin-left will-change-transform pointer-events-none"
            aria-hidden="true"
          />

          {/* Mobile / Tablet Vertical Lines: base warm-grey + progressive golden line */}
          <div
            className="lg:hidden absolute top-0 bottom-0 left-0 w-px bg-graphite-grey/20 pointer-events-none"
            aria-hidden="true"
          />
          <div
            ref={vProgressLineRef}
            className="lg:hidden absolute top-0 bottom-0 left-0 w-px bg-brand-yellow origin-top will-change-transform pointer-events-none"
            aria-hidden="true"
          />

          {PROCESS_STEPS.map((step, idx) => (
            <div
              key={step.num}
              ref={(el) => {
                stepRefs.current[idx] = el;
              }}
              className="process-step relative pt-gutter-lg pl-gutter-lg lg:pl-0"
            >
              {/* Square Marker: outer hover wrapper keeps transform independent from scroll */}
              <span
                className="process-marker-hover absolute -left-[4.5px] top-[29px] lg:static lg:left-auto lg:top-auto block w-2.5 h-2.5 lg:mb-3 lg:-mt-[21px] z-10 pointer-events-none"
                aria-hidden="true"
              >
                <span
                  ref={(el) => {
                    markerScrollRefs.current[idx] = el;
                  }}
                  className="relative block w-full h-full bg-brand-yellow border border-architectural-black will-change-transform"
                >
                  <span
                    ref={(el) => {
                      markerRingRefs.current[idx] = el;
                    }}
                    className="absolute inset-0 border border-brand-yellow opacity-0 pointer-events-none will-change-transform"
                  />
                </span>
              </span>

              <div className="process-step-inner">
                <span
                  ref={(el) => {
                    numRefs.current[idx] = el;
                  }}
                  className="inline-block font-label text-label-md text-graphite-grey will-change-transform"
                >
                  <span className="process-num-hover">{step.num}</span>
                </span>

                <div className="overflow-hidden mt-gutter-xs pb-[3px]">
                  <h3
                    ref={(el) => {
                      titleRefs.current[idx] = el;
                    }}
                    className="font-headline text-title-md text-architectural-black will-change-transform"
                  >
                    <span className="process-title-hover">{step.title}</span>
                  </h3>
                </div>

                <p
                  ref={(el) => {
                    descRefs.current[idx] = el;
                  }}
                  className="font-body text-body-sm text-graphite-grey mt-gutter-xs will-change-transform"
                >
                  <span className="process-desc-hover">{step.desc}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
