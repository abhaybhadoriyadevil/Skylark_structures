import { useEffect, useRef, useState } from 'react';
import { SERVICES_LIST } from '../../data/services.js';
import useLiquidHover from '../../hooks/useLiquidHover.js';
import LiquidImagePreview from './LiquidImagePreview.jsx';
import ServiceCursor from './ServiceCursor.jsx';
import './services.css';

export default function Services() {
  const sectionRef = useRef(null);
  const listRef = useRef(null);
  const previewRef = useRef(null);
  const lastPointerYRef = useRef(-1);
  const [activeId, setActiveId] = useState(null);
  const [mobileOpenId, setMobileOpenId] = useState(null);
  const { hasFinePointer, reducedMotion, canUseWebGL, isTablet } = useLiquidHover();

  // Keep velocity responsive when scrolling inside #services, and immediately dismiss
  // the floating preview if scrolling moves the pointer outside the service list!
  useEffect(() => {
    if (!hasFinePointer || reducedMotion) return;
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      const listEl = listRef.current;
      if (listEl && lastPointerYRef.current >= 0) {
        const rect = listEl.getBoundingClientRect();
        const py = lastPointerYRef.current;
        if (py < rect.top || py > rect.bottom) {
          setActiveId(null);
          previewRef.current?.deactivate(true);
          return;
        }
      }
      previewRef.current?.updateScrollDelta(dy);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [hasFinePointer, reducedMotion]);

  const handleRowEnter = (svc, e) => {
    if (!hasFinePointer || reducedMotion) return;
    lastPointerYRef.current = e.clientY;
    setActiveId(svc.num);
    previewRef.current?.activate(svc, e.clientX, e.clientY);
  };

  const handleListMove = (e) => {
    if (!hasFinePointer || reducedMotion) return;
    lastPointerYRef.current = e.clientY;
    previewRef.current?.updatePointer(e.clientX, e.clientY);
  };

  const handleSectionLeave = () => {
    if (!hasFinePointer || reducedMotion) return;
    setActiveId(null);
    previewRef.current?.deactivate(false);
  };

  const toggleMobilePreview = (e, num) => {
    e.preventDefault();
    e.stopPropagation();
    setMobileOpenId((prev) => (prev === num ? null : num));
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      onPointerLeave={handleSectionLeave}
      className="bg-architectural-black text-pure-white py-8 sm:py-10 lg:py-12 overflow-x-clip relative"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-page-margin-mobile lg:px-page-margin-desktop">
        <div className="mb-4 sm:mb-6 lg:mb-7 flex flex-col md:flex-row md:items-end justify-between gap-1.5 sm:gap-gutter-md">
          <h2 className="font-headline text-[1.45rem] leading-tight sm:text-headline-md-mobile lg:text-headline-md text-pure-white text-balance">
            Beyond Materials. <span className="text-brand-yellow">We Build.</span>
          </h2>
          <p className="font-label text-[10px] sm:text-label-sm uppercase tracking-wider sm:tracking-widest text-dark-on-surface-variant">
            <span className="hidden sm:inline">Hover to Preview • </span>08 Disciplines
          </p>
        </div>

        <div
          ref={listRef}
          onPointerMove={handleListMove}
          className={`services-list border-t border-dark-outline divide-y divide-dark-outline ${
            activeId ? 'has-active' : ''
          }`}
        >
          {SERVICES_LIST.map((svc) => {
            const isActive = activeId === svc.num;
            const isMobileOpen = mobileOpenId === svc.num;

            return (
              <div
                key={svc.num}
                className={`service-row ${isActive ? 'is-active' : ''}`}
                onPointerEnter={(e) => handleRowEnter(svc, e)}
              >
                <div className="flex items-center justify-between gap-2 lg:block">
                  <a
                    href="#contact"
                    className="flex-1 py-3 sm:py-3.5 lg:py-4 flex items-center gap-3 lg:grid lg:grid-cols-12 lg:gap-gutter-sm min-w-0"
                  >
                    <span className="service-num shrink-0 lg:col-span-2 font-label text-[11px] lg:text-label-sm tracking-widest text-brand-yellow">
                      {svc.num}
                    </span>
                    <h3 className="service-title flex-1 min-w-0 truncate lg:col-span-8 lg:text-center font-headline text-[15px] sm:text-body-lg lg:text-title-md tracking-tight text-pure-white">
                      {svc.title}
                    </h3>
                    <span className="service-cta hidden lg:flex lg:col-span-2 items-center justify-end gap-gutter-xs font-label text-label-sm uppercase tracking-widest text-pure-white/90">
                      <span>View Service</span>
                      <span
                        className="service-arrow material-symbols-outlined text-body-sm"
                        aria-hidden="true"
                      >
                        arrow_outward
                      </span>
                    </span>
                  </a>

                  {/* Compact mobile action icons (zero extra row height) */}
                  {!hasFinePointer && (
                    <div className="flex items-center gap-1.5 shrink-0 lg:hidden">
                      <button
                        type="button"
                        onClick={(e) => toggleMobilePreview(e, svc.num)}
                        aria-expanded={isMobileOpen}
                        aria-label={isMobileOpen ? 'Hide preview' : `Preview ${svc.title}`}
                        className="w-8 h-8 inline-flex items-center justify-center border border-dark-outline text-brand-yellow"
                      >
                        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                          {isMobileOpen ? 'expand_less' : 'image'}
                        </span>
                      </button>
                      <a
                        href="#contact"
                        aria-label={`View ${svc.title}`}
                        className="w-8 h-8 inline-flex items-center justify-center text-pure-white/80"
                      >
                        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                          arrow_outward
                        </span>
                      </a>
                    </div>
                  )}
                </div>

                {/* Collapsible mobile preview image */}
                {!hasFinePointer && (
                  <div className={`mobile-service-preview ${isMobileOpen ? 'is-open' : ''}`}>
                    <div>
                      <img
                        src={svc.image}
                        alt={svc.alt}
                        loading="lazy"
                        className="w-full aspect-[16/9] object-cover mb-3"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Shared WebGL Liquid Distortion Preview (or CSS fallback if WebGL unavailable) */}
      {hasFinePointer && !reducedMotion && (
        <LiquidImagePreview
          ref={previewRef}
          webglEnabled={canUseWebGL}
          isTablet={isTablet}
          sectionRef={sectionRef}
        />
      )}

      {/* Subtle golden custom cursor follower strictly inside #services */}
      <ServiceCursor
        active={hasFinePointer && !reducedMotion}
        sectionRef={sectionRef}
        isHoveringRow={Boolean(activeId)}
      />
    </section>
  );
}
