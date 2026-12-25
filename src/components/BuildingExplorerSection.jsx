import { useState, useCallback } from 'react';
import BuildingExplorer3D from './three/BuildingExplorer3D.jsx';
import { EXPLORER_LAYERS } from '../data/skylarkData.js';

const LAYER_KEYS = Object.keys(EXPLORER_LAYERS);

export default function BuildingExplorerSection() {
  const [activeLayer, setActiveLayer] = useState('Foundation');
  const [exploded, setExploded] = useState(true);

  const handleSelectLayer = useCallback((key) => {
    if (EXPLORER_LAYERS[key]) setActiveLayer(key);
  }, []);

  const current = EXPLORER_LAYERS[activeLayer];

  return (
    <section
      id="building-explorer-section"
      className="bg-warm-ivory text-architectural-black py-section-mobile lg:py-section-desktop border-b border-natural-concrete"
    >
      <div className="max-w-[1600px] mx-auto px-page-margin-mobile lg:px-page-margin-desktop">
        <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-gutter-lg mb-gutter-2xl items-end">
          <div className="col-span-4 md:col-span-6 lg:col-span-7">
            <span className="font-label text-label-md uppercase tracking-widest text-graphite-grey block mb-gutter-sm">
              01 / DISCOVER SKYLARK
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-architectural-black text-balance">
              Explore Every Detail.
            </h2>
          </div>
          <div className="col-span-4 md:col-span-6 lg:col-span-5">
            <p className="font-body text-body-md lg:text-body-lg text-graphite-grey text-pretty">
              Drag to orbit, scroll to zoom, or click any structural layer in 3D below to inspect
              Skylark specifications.
            </p>
          </div>
        </div>

        {/* Desktop: 65% Interactive 3D Building Explorer / 35% Info Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          <div className="lg:col-span-8 flex flex-col">
            <div className="w-full min-h-[380px] lg:min-h-[560px] bg-architectural-black border border-natural-concrete relative overflow-hidden">
              <BuildingExplorer3D
                activeLayer={activeLayer}
                onSelectLayer={handleSelectLayer}
                exploded={exploded}
              />

              {/* Explode / Assemble Toggle & Hint */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                <span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant bg-architectural-black/80 px-gutter-sm py-1 border border-dark-outline">
                  3D View • Drag to Orbit • Click Layer
                </span>
                <button
                  type="button"
                  onClick={() => setExploded((prev) => !prev)}
                  className="pointer-events-auto inline-flex items-center gap-gutter-xs bg-brand-yellow text-architectural-black px-gutter-md py-gutter-xs font-label text-label-sm uppercase tracking-widest hover:bg-secondary-gold transition-colors"
                >
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    {exploded ? 'layers_clear' : 'layers'}
                  </span>
                  <span>{exploded ? 'Assemble' : 'Explode'}</span>
                </button>
              </div>
            </div>

            {/* Accessible Layer Selector Tabs */}
            <div
              className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-gutter-xs mt-gutter-md"
              role="tablist"
              aria-label="Building Layers"
            >
              {LAYER_KEYS.map((key) => {
                const isActive = key === activeLayer;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveLayer(key)}
                    className={`border px-gutter-sm py-gutter-sm font-label text-label-sm uppercase text-left transition-colors ${
                      isActive
                        ? 'border-architectural-black bg-architectural-black text-brand-yellow'
                        : 'border-natural-concrete bg-pure-white text-architectural-black hover:border-architectural-black'
                    }`}
                  >
                    {key}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 35% Information Panel */}
          <aside className="lg:col-span-4 bg-pure-white border border-natural-concrete p-gutter-xl flex flex-col justify-between gap-gutter-xl">
            <div>
              <div className="flex items-center justify-between border-b border-natural-concrete pb-gutter-md mb-gutter-lg">
                <span className="font-label text-label-md uppercase text-graphite-grey">
                  {current.code}
                </span>
                <span
                  className="w-3 h-3 rounded-full bg-brand-yellow border border-architectural-black"
                  aria-hidden="true"
                />
              </div>
              <h3 className="font-headline text-headline-md-mobile lg:text-headline-md text-architectural-black mb-gutter-md">
                {activeLayer}
              </h3>
              <p className="font-body text-body-md text-graphite-grey mb-gutter-lg">{current.desc}</p>
              <span className="font-label text-label-sm uppercase text-graphite-grey block mb-gutter-sm">
                Related Products
              </span>
              <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-architectural-black">
                {current.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-gutter-sm border-b border-light-outline-variant pb-gutter-xs"
                  >
                    <span className="w-1.5 h-1.5 bg-brand-yellow" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-natural-concrete">
              <a
                href="#collections"
                className="w-full inline-flex items-center justify-between bg-brand-yellow text-architectural-black px-gutter-lg py-gutter-md font-label text-label-lg uppercase tracking-widest hover:bg-secondary-gold transition-colors"
              >
                <span>Explore Collection</span>
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  arrow_outward
                </span>
              </a>
              <a
                href="#contact"
                className="w-full inline-flex items-center justify-between border border-architectural-black text-architectural-black px-gutter-lg py-gutter-md font-label text-label-lg uppercase tracking-widest hover:bg-architectural-black hover:text-pure-white transition-colors"
              >
                <span>Request Quote</span>
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  arrow_outward
                </span>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
