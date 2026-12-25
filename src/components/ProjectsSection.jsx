import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECT_SHOWCASES } from '../data/skylarkData.js';

gsap.registerPlugin(ScrollTrigger);

// Each item has a distinct placement, size, reveal anchor origin, and scroll range.
// Editorial copy sits naturally inside the open negative space beside each image (zero overlap).
const PORTFOLIO_ITEMS = [
  {
    num: '01',
    category: 'Residential',
    title: PROJECT_SHOWCASES.Residential.title,
    desc: 'A cantilevered stone-and-timber villa anchored around a quiet reflection pool, engineered for golden-hour daylight and effortless indoor-outdoor living.',
    meta: 'Private Villa • Turnkey Execution',
    img: PROJECT_SHOWCASES.Residential.img,
    alt: 'Contemporary luxury villa exterior at sunset',
    origin: [100, 0, 0, 100], // Opens from bottom-right corner
    start: 'top 95%',
    end: 'top 35%',
    imageSide: 'left',
    widthClass: 'md:w-[48%] lg:w-[46%]',
    rowPadClass: 'md:pl-[0%] md:pr-[6%]',
  },
  {
    num: '02',
    category: 'Commercial',
    title: PROJECT_SHOWCASES.Commercial.title,
    desc: 'Double-height glazing framed by warm limestone fins and dark anodized steel—creating an unmistakable architectural presence after dusk.',
    meta: 'Flagship Showroom • Facade & MEP',
    img: PROJECT_SHOWCASES.Commercial.img,
    alt: 'Modern luxury commercial showroom facade at twilight',
    origin: [0, 100, 100, 0], // Opens from top-left corner
    start: 'top 92%',
    end: 'top 30%',
    imageSide: 'right',
    widthClass: 'md:w-[54%] lg:w-[52%]',
    rowPadClass: 'md:pl-[6%] md:pr-[0%]',
  },
  {
    num: '03',
    category: 'Interiors',
    title: PROJECT_SHOWCASES.Interiors.title,
    desc: 'Fluted walnut millwork, honed travertine marble, and recessed linear cove lighting balanced into calm, timeless residential spaces.',
    meta: 'Bespoke Interiors • Material Curation',
    img: PROJECT_SHOWCASES.Interiors.img,
    alt: 'Warm luxury living and dining interior',
    origin: [0, 0, 100, 100], // Opens from top-right corner
    start: 'top 95%',
    end: 'top 38%',
    imageSide: 'left',
    widthClass: 'md:w-[44%] lg:w-[42%]',
    rowPadClass: 'md:pl-[10%] md:pr-[2%]',
  },
  {
    num: '04',
    category: 'Renovation',
    title: PROJECT_SHOWCASES.Renovation.title,
    desc: 'Structural retrofitting paired with warm oak joinery and expansive glazing—transforming an existing shell into a refined modern penthouse.',
    meta: 'Penthouse Remodel • Structural Upgrade',
    img: PROJECT_SHOWCASES.Renovation.img,
    alt: 'Transformed modern penthouse living space',
    origin: [100, 100, 0, 0], // Opens from bottom-left corner
    start: 'top 90%',
    end: 'top 32%',
    imageSide: 'right',
    widthClass: 'md:w-[50%] lg:w-[48%]',
    rowPadClass: 'md:pl-[2%] md:pr-[8%]',
  },
];

function applyRevealState(mask, img, copy, origin, progress) {
  const p = Math.max(0, Math.min(1, progress));
  const inv = 1 - p;

  // Clip-path window opens from anchor corner to full frame (inset 0% 0% 0% 0%).
  // Reverse scroll smoothly shrinks it back toward the anchor.
  const t = (origin[0] * inv).toFixed(2);
  const r = (origin[1] * inv).toFixed(2);
  const b = (origin[2] * inv).toFixed(2);
  const l = (origin[3] * inv).toFixed(2);
  mask.style.clipPath = `inset(${t}% ${r}% ${b}% ${l}%)`;
  mask.style.webkitClipPath = `inset(${t}% ${r}% ${b}% ${l}%)`;

  // Synchronized subtle zoom-out as window opens (1.18 -> 1.0)
  const scale = (1 + 0.18 * inv).toFixed(4);
  img.style.transform = `scale(${scale})`;

  // Side text smoothly appears alongside the opening image
  if (copy) {
    const cp = Math.max(0, Math.min(1, (p - 0.15) / 0.65));
    copy.style.opacity = cp.toFixed(3);
    copy.style.transform = `translate3d(0, ${((1 - cp) * 20).toFixed(1)}px, 0)`;
  }
}

export default function ProjectsSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const items = Array.from(section.querySelectorAll('.project-item'));
    const triggers = [];

    if (reducedMotion) {
      items.forEach((project, idx) => {
        const mask = project.querySelector('.image-mask');
        const img = project.querySelector('img');
        const copy = project.querySelector('.project-side-copy');
        if (mask && img) applyRevealState(mask, img, copy, PORTFOLIO_ITEMS[idx].origin, 1);
      });
      return;
    }

    // Set initial frame state (open slightly at 0 only when completely below viewport)
    items.forEach((project, idx) => {
      const cfg = PORTFOLIO_ITEMS[idx];
      const mask = project.querySelector('.image-mask');
      const img = project.querySelector('img');
      const copy = project.querySelector('.project-side-copy');
      if (!mask || !img || !cfg) return;

      const trig = ScrollTrigger.create({
        trigger: project,
        start: cfg.start,
        end: cfg.end,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          applyRevealState(mask, img, copy, cfg.origin, self.progress);
        },
        onRefresh: (self) => {
          applyRevealState(mask, img, copy, cfg.origin, self.progress);
        },
      });

      // Immediately sync to current scroll position on mount
      applyRevealState(mask, img, copy, cfg.origin, trig.progress);
      triggers.push(trig);
    });

    // Re-measure after pin spacers (e.g. HeroSection) finish laying out
    const refreshRaf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250);

    return () => {
      cancelAnimationFrame(refreshRaf);
      clearTimeout(refreshTimer);
      triggers.forEach((t) => t.kill());
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="bg-warm-ivory text-architectural-black py-section-mobile lg:py-section-desktop border-b border-natural-concrete overflow-x-clip"
    >
      <div className="max-w-[1600px] mx-auto px-page-margin-mobile lg:px-page-margin-desktop">
        {/* Section Heading */}
        <div className="mb-gutter-2xl lg:mb-24">
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-architectural-black">
            Structures That Speak.
          </h2>
        </div>

        {/* Asymmetric Non-Overlapping Gallery — Each row pairs an opening image with text in the open space */}
        <div className="flex flex-col gap-20 lg:gap-28">
          {PORTFOLIO_ITEMS.map((item) => {
            const isRight = item.imageSide === 'right';

            return (
              <article
                key={item.num}
                className={`project-item flex flex-col ${
                  isRight ? 'md:flex-row-reverse' : 'md:flex-row'
                } items-center gap-gutter-xl lg:gap-16 ${item.rowPadClass}`}
              >
                {/* Reserved 16:10 Image Window — opens smoothly from its unique corner */}
                <div className={`w-full ${item.widthClass} shrink-0`}>
                  <div className="image-mask w-full aspect-[16/10] overflow-hidden bg-natural-concrete/40 will-change-[clip-path]">
                    <img
                      src={item.img}
                      alt={item.alt}
                      loading="eager"
                      decoding="async"
                      className="w-full h-full block object-cover object-center will-change-transform"
                    />
                  </div>
                </div>

                {/* Editorial copy placed cleanly inside the open side space */}
                <div
                  className={`project-side-copy flex-1 flex flex-col gap-gutter-md will-change-[transform,opacity] ${
                    isRight ? 'md:items-end md:text-right' : 'md:items-start md:text-left'
                  }`}
                >
                  <span className="font-label text-label-sm uppercase tracking-widest text-graphite-grey">
                    {item.category}
                  </span>

                  <h3 className="font-headline text-headline-md-mobile lg:text-headline-md text-architectural-black text-balance">
                    {item.title}
                  </h3>

                  <p className="font-body text-body-md lg:text-body-lg text-graphite-grey max-w-md text-pretty">
                    {item.desc}
                  </p>

                  <span className="font-label text-label-sm uppercase tracking-widest text-graphite-grey/80 pt-gutter-xs border-t border-natural-concrete">
                    {item.meta}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
