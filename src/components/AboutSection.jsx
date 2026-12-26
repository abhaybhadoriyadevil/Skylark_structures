import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STATS } from '../data/skylarkData.js';

gsap.registerPlugin(ScrollTrigger);

function parseStat(valueStr) {
  const match = String(valueStr).match(/^(\d+)(.*)$/);
  if (!match) return { target: null, suffix: '' };
  return { target: Number(match[1]), suffix: match[2] || '' };
}

export default function AboutSection() {
  const statsRef = useRef(null);

  useEffect(() => {
    const container = statsRef.current;
    if (!container) return;

    const valueEls = Array.from(container.querySelectorAll('.stat-counter'));
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    const activeTweens = [];

    const killTweens = () => {
      activeTweens.forEach((t) => t.kill());
      activeTweens.length = 0;
    };

    const resetCounters = () => {
      killTweens();
      valueEls.forEach((el) => {
        el.textContent = `0${el.dataset.suffix || ''}`;
      });
    };

    const playCounters = () => {
      killTweens();
      valueEls.forEach((el, idx) => {
        const target = Number(el.dataset.target || 0);
        const suffix = el.dataset.suffix || '';
        const counter = { val: 0 };
        el.textContent = `0${suffix}`;

        const tw = gsap.to(counter, {
          val: target,
          duration: 1.4,
          delay: idx * 0.08,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = `${Math.round(counter.val)}${suffix}`;
          },
        });
        activeTweens.push(tw);
      });
    };

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: 'top 85%',
      end: 'bottom 15%',
      onEnter: playCounters,
      onEnterBack: playCounters,
      onLeave: resetCounters,
      onLeaveBack: resetCounters,
    });

    return () => {
      killTweens();
      trigger.kill();
    };
  }, []);

  return (
    <section
      id="about"
      className="bg-warm-ivory text-architectural-black pt-10 lg:pt-14 pb-0 overflow-hidden"
    >
      <div className="max-w-[1600px] mx-auto px-page-margin-mobile lg:px-page-margin-desktop">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          {/* Left Side: Heading, Description & Animated Counter Stats */}
          <div className="lg:col-span-6 flex flex-col gap-6 lg:gap-8 lg:pb-14">
            <div>
              <h2 className="font-headline text-[1.75rem] leading-tight lg:text-headline-md text-architectural-black text-balance mb-3 lg:mb-4">
                Building More Than Structures.
              </h2>
              <p className="font-body text-body-sm lg:text-body-md text-graphite-grey text-pretty max-w-xl">
                Skylark Structures Constructions unites structural engineering, curated architectural
                materials, and bespoke interior execution under one accountable roof—delivering spaces
                built to endure.
              </p>
            </div>

            <div
              ref={statsRef}
              className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-natural-concrete pt-5"
            >
              {STATS.map((stat) => {
                const { target, suffix } = parseStat(stat.value);
                return (
                  <div key={stat.label} className="border-b border-natural-concrete pb-3">
                    <span
                      className="stat-counter font-display text-[1.75rem] leading-tight sm:text-headline-md lg:text-[2.5rem] lg:leading-[1.1] text-architectural-black tabular-nums"
                      data-target={target ?? ''}
                      data-suffix={suffix}
                    >
                      {stat.value}
                    </span>
                    <p className="font-label text-[10px] leading-snug tracking-wider sm:text-label-sm uppercase text-graphite-grey mt-gutter-xs">
                      {stat.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Side: Transparent Luxury Villa Model Presentation */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end items-end">
            <img
              src="./images/Luxury%20Villa%20Model%20Presentation.png"
              alt="Architect presenting a luxury villa scale model to clients"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="w-full max-w-[540px] lg:max-w-[680px] h-auto object-contain select-none drop-shadow-[0_18px_36px_rgba(23,25,27,0.12)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
