import { useState } from 'react';
import ProductShowcase3D from './three/ProductShowcase3D.jsx';
import { SHOWCASE_DIVISIONS } from '../data/skylarkData.js';

export default function ProductShowcasesSection() {
  const [activeKey, setActiveKey] = useState('paint');
  const current = SHOWCASE_DIVISIONS.find((d) => d.key === activeKey) || SHOWCASE_DIVISIONS[0];

  return (
    <section
      id="product-showcases"
      className="bg-obsidian-surface text-pure-white py-section-mobile lg:py-section-desktop border-y border-dark-outline"
    >
      <div className="max-w-[1600px] mx-auto px-page-margin-mobile lg:px-page-margin-desktop">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-dark-outline pb-gutter-lg mb-gutter-2xl">
          <div>
            <span className="font-label text-label-md uppercase tracking-widest text-brand-yellow block mb-gutter-xs">
              MATERIAL SYSTEMS
            </span>
            <h2 className="font-headline text-headline-md-mobile lg:text-headline-md text-pure-white">
              Interactive 3D Product Divisions
            </h2>
          </div>
          <div className="flex flex-wrap gap-gutter-xs" role="tablist" aria-label="Product Showcases">
            {SHOWCASE_DIVISIONS.map((div) => {
              const isActive = div.key === activeKey;
              return (
                <button
                  key={div.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveKey(div.key)}
                  className={`px-gutter-md py-gutter-sm font-label text-label-sm uppercase transition-colors ${
                    isActive
                      ? 'bg-brand-yellow text-architectural-black'
                      : 'border border-dark-outline text-pure-white hover:border-brand-yellow'
                  }`}
                >
                  {div.tab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <span className="font-label text-label-md uppercase tracking-widest text-brand-yellow">
              {current.label}
            </span>
            <h3 className="font-display text-display-lg-mobile lg:text-display-lg text-pure-white text-balance">
              {current.heading}
            </h3>
            <p className="font-body text-body-lg text-dark-on-surface-variant">{current.desc}</p>
            <div className="pt-gutter-sm">
              <a
                href="#contact"
                className="inline-flex items-center gap-gutter-sm bg-brand-yellow text-architectural-black px-gutter-lg py-gutter-md font-label text-label-lg uppercase tracking-widest hover:bg-secondary-gold transition-colors"
              >
                <span>Explore Collection</span>
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  arrow_outward
                </span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 relative bg-architectural-black border border-dark-outline overflow-hidden">
            <ProductShowcase3D division={activeKey} />
            <span className="absolute bottom-3 left-4 font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant pointer-events-none">
              Drag to Rotate • Procedural 3D Preview
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
