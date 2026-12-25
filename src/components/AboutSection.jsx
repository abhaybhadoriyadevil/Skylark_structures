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
      className="bg-warm-ivory text-architectural-black py-section-mobile lg:py-section-desktop"
    >
      <div className="max-w-[1600px] mx-auto px-page-margin-mobile lg:px-page-margin-desktop">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-2xl">
          <div className="lg:col-span-6">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-architectural-black text-balance mb-gutter-lg">
              Building More Than Structures.
            </h2>
            <p className="font-body text-body-lg text-graphite-grey text-pretty">
              Skylark Structures Constructions unites structural engineering, curated architectural
              materials, and bespoke interior execution under one accountable roof—delivering spaces
              built to endure.
            </p>
          </div>
          <div
            ref={statsRef}
            className="lg:col-span-6 grid grid-cols-2 gap-gutter-lg border-t lg:border-t-0 lg:border-l border-natural-concrete pt-gutter-lg lg:pt-0 lg:pl-gutter-2xl"
          >
            {STATS.map((stat) => {
              const { target, suffix } = parseStat(stat.value);
              return (
                <div key={stat.label} className="border-b border-natural-concrete pb-gutter-md">
                  <span
                    className="stat-counter font-display text-[2rem] leading-tight sm:text-headline-md lg:text-headline-lg text-architectural-black tabular-nums"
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
      </div>
    </section>
  );
}
