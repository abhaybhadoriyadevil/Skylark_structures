import { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import packagesData from '../../data/constructionPackages.json';
import PackageCard from './PackageCard.jsx';
import { buildPackagesUrl, navigateTo } from '../../utils/navigation.js';

export default function HomePackagesSection() {
  const [activeCategory, setActiveCategory] = useState('construction-only');
  const [mobileIndex, setMobileIndex] = useState(0);
  const gridRef = useRef(null);
  const carouselRef = useRef(null);

  const filteredPackages = useMemo(
    () => packagesData.packages.filter((pkg) => pkg.categoryId === activeCategory),
    [activeCategory]
  );

  // Subtle staggered card entrance when switching categories
  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !gridRef.current) return;

    const cards = gridRef.current.querySelectorAll('.pkg-card');
    if (!cards.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [activeCategory]);

  // Reset mobile scroll position on category switch
  useEffect(() => {
    setMobileIndex(0);
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }, [activeCategory]);

  const handleViewDetails = (packageId) => {
    navigateTo(buildPackagesUrl({ packageId }));
  };

  const handleCalculateCost = (packageId) => {
    navigateTo(buildPackagesUrl({ packageId, section: 'calculator' }));
  };

  const handleExploreAll = () => {
    navigateTo(buildPackagesUrl());
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || !el.firstElementChild) return;
    const cardW = el.firstElementChild.getBoundingClientRect().width + 16;
    const idx = Math.round(el.scrollLeft / cardW);
    setMobileIndex(Math.min(filteredPackages.length - 1, Math.max(0, idx)));
  };

  const scrollToSlide = (idx) => {
    const el = carouselRef.current;
    if (!el || !el.children[idx]) return;
    el.children[idx].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    setMobileIndex(idx);
  };

  return (
    <section
      id="construction-packages"
      aria-labelledby="construction-packages-heading"
      className="bg-warm-ivory text-architectural-black py-16 sm:py-20 lg:py-24 border-t border-natural-concrete overflow-x-clip"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-page-margin-mobile lg:px-page-margin-desktop">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 lg:pb-10 border-b border-natural-concrete">
          <div className="max-w-2xl">
            <span className="font-label text-[11px] sm:text-label-sm uppercase tracking-[0.22em] text-[#CB8905] font-semibold block mb-2.5">
              CONSTRUCTION PACKAGES
            </span>
            <h2
              id="construction-packages-heading"
              className="font-headline text-[1.85rem] leading-[1.12] sm:text-headline-md lg:text-[2.75rem] lg:leading-[1.08] tracking-tight text-architectural-black text-balance"
            >
              Build Your Dream. Choose Your Standard.
            </h2>
            <p className="font-body text-body-sm sm:text-body-md text-graphite-grey text-pretty mt-3.5 leading-relaxed">
              Explore our thoughtfully designed construction packages, from essential residential
              construction to luxury living with premium interiors. Find the perfect balance of
              quality, design and budget.
            </p>
          </div>

          {/* Selectable Category Tabs */}
          <div
            role="tablist"
            aria-label="Construction package categories"
            className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto p-1 bg-pure-white border border-natural-concrete rounded-2xl sm:rounded-full self-start lg:self-end shrink-0"
          >
            {packagesData.categories.map((cat) => {
              const selected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 sm:px-5 py-2.5 rounded-xl sm:rounded-full font-label text-[10px] sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.12em] leading-tight text-center sm:whitespace-nowrap transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#CB8905] ${
                    selected
                      ? 'bg-architectural-black text-pure-white shadow-sm'
                      : 'text-graphite-grey hover:text-architectural-black'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cards Container: Desktop 4-col grid / Mobile swipeable carousel */}
        <div ref={gridRef} className="pt-8 lg:pt-10">
          {/* Desktop & Tablet Grid */}
          <div className="hidden md:grid md:grid-cols-2 xl:grid-cols-4 gap-5 lg:gap-6 items-stretch">
            {filteredPackages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                onViewDetails={handleViewDetails}
                onCalculateCost={handleCalculateCost}
              />
            ))}
          </div>

          {/* Mobile Swipeable Carousel */}
          <div className="md:hidden">
            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {filteredPackages.map((pkg) => (
                <div key={pkg.id} className="snap-start shrink-0 w-[86vw] max-w-[360px]">
                  <PackageCard
                    pkg={pkg}
                    onViewDetails={handleViewDetails}
                    onCalculateCost={handleCalculateCost}
                  />
                </div>
              ))}
            </div>

            {/* Carousel Controls */}
            <div className="flex items-center justify-center gap-3 mt-4">
              <button
                type="button"
                aria-label="Previous package"
                onClick={() => scrollToSlide(Math.max(0, mobileIndex - 1))}
                disabled={mobileIndex === 0}
                className="w-9 h-9 rounded-full border border-natural-concrete bg-pure-white flex items-center justify-center text-architectural-black disabled:opacity-35"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chevron_left
                </span>
              </button>
              <div className="flex items-center gap-1.5">
                {filteredPackages.map((pkg, idx) => (
                  <button
                    key={pkg.id}
                    type="button"
                    aria-label={`View ${pkg.name}`}
                    onClick={() => scrollToSlide(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === mobileIndex ? 'w-6 bg-[#CB8905]' : 'w-1.5 bg-natural-concrete'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Next package"
                onClick={() => scrollToSlide(Math.min(filteredPackages.length - 1, mobileIndex + 1))}
                disabled={mobileIndex === filteredPackages.length - 1}
                className="w-9 h-9 rounded-full border border-natural-concrete bg-pure-white flex items-center justify-center text-architectural-black disabled:opacity-35"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom CTA & Disclaimer */}
        <div className="mt-10 lg:mt-12 flex flex-col items-center text-center gap-4">
          <button
            type="button"
            onClick={handleExploreAll}
            className="inline-flex items-center justify-center gap-2.5 bg-architectural-black text-pure-white px-7 sm:px-9 py-3.5 rounded-full font-label text-[11px] sm:text-label-sm uppercase tracking-[0.16em] font-medium hover:bg-[#CB8905] hover:text-architectural-black transition-colors duration-200 shadow-[0_6px_20px_rgba(23,25,27,0.14)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CB8905]"
          >
            <span>Explore &amp; Compare All Packages</span>
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>

          <p className="font-body text-[12px] sm:text-body-sm text-graphite-grey max-w-2xl">
            * {packagesData.meta.pricingDisclaimer} Published rates apply to Bangalore. Images shown
            are representative architectural imagery.
          </p>
        </div>
      </div>
    </section>
  );
}
