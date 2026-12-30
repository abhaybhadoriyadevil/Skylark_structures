import { useState, useEffect } from 'react';
import {
  LOGO_SRC,
  MEGA_MENU_CATEGORIES,
  FEATURED_SHOWROOM_IMG,
} from '../data/skylarkData.js';
import { buildHomeUrl, buildPackagesUrl, navigateTo } from '../utils/navigation.js';

export default function Navbar({ activePage = 'home' }) {
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleHashClick = (e, hash) => {
    closeAll();
    if (activePage !== 'home') {
      e.preventDefault();
      navigateTo(buildHomeUrl(hash));
    }
  };

  const handlePackagesClick = (e) => {
    e.preventDefault();
    closeAll();
    navigateTo(buildPackagesUrl());
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const closeAll = () => {
    setMegaOpen(false);
    setMobileOpen(false);
  };

  return (
    <>
      <header
        id="main-navbar"
        className={`fixed top-0 left-0 right-0 z-40 text-pure-white transition-colors duration-surface-enter ${
          megaOpen || activePage === 'packages'
            ? 'bg-architectural-black/95 backdrop-blur-md border-b border-dark-outline shadow-sm'
            : 'bg-gradient-to-b from-architectural-black/65 via-architectural-black/25 to-transparent border-0'
        }`}
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-page-margin-mobile lg:px-page-margin-desktop h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-gutter-lg">
          {/* Left: Skylark Structures Logo */}
          <a
            href="#skylark-construction-experience"
            onClick={(e) => handleHashClick(e, '#skylark-construction-experience')}
            className="flex items-center gap-gutter-sm shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-yellow"
          >
            <img
              src="./images/skylark-logo-transparent.png"
              alt="Skylark Structures Constructions"
              className="h-10 sm:h-12 w-auto object-contain drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
            />
            <span className="hidden sm:flex flex-col">
              <span className="font-headline text-body-sm font-semibold tracking-tight text-pure-white leading-none">
                SKYLARK STRUCTURES
              </span>
              <span className="font-label text-label-sm text-brand-yellow uppercase tracking-widest mt-1">
                Constructions
              </span>
            </span>
          </a>

          {/* Center: Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-gutter-xl drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]"
          >
            <a
              href="#skylark-construction-experience"
              onClick={(e) => handleHashClick(e, '#skylark-construction-experience')}
              className={`relative py-2 font-body text-body-sm font-semibold text-pure-white border-b-2 transition-colors duration-state-change ${
                activePage === 'home'
                  ? 'border-brand-yellow'
                  : 'border-transparent hover:border-brand-yellow hover:text-brand-yellow'
              }`}
            >
              Home
            </a>
            <div className="relative">
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-controls="products-mega-menu"
                onClick={() => setMegaOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 py-2 font-body text-body-sm font-semibold text-pure-white/95 hover:text-brand-yellow border-b-2 border-transparent hover:border-brand-yellow transition-colors duration-state-change"
              >
                <span>Products</span>
                <span
                  className={`material-symbols-outlined text-body-md transition-transform ${
                    megaOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>
            </div>
            <a
              href="#services"
              onClick={(e) => handleHashClick(e, '#services')}
              className="py-2 font-body text-body-sm font-semibold text-pure-white/95 hover:text-brand-yellow border-b-2 border-transparent hover:border-brand-yellow transition-colors duration-state-change"
            >
              Construction
            </a>
            <a
              href="/construction-packages"
              onClick={handlePackagesClick}
              className={`py-2 font-body text-body-sm font-semibold border-b-2 transition-colors duration-state-change ${
                activePage === 'packages'
                  ? 'text-brand-yellow border-brand-yellow'
                  : 'text-pure-white/95 border-transparent hover:text-brand-yellow hover:border-brand-yellow'
              }`}
            >
              Packages
            </a>
            <a
              href="#projects"
              onClick={(e) => handleHashClick(e, '#projects')}
              className="py-2 font-body text-body-sm font-semibold text-pure-white/95 hover:text-brand-yellow border-b-2 border-transparent hover:border-brand-yellow transition-colors duration-state-change"
            >
              Projects
            </a>
            <a
              href="#about"
              onClick={(e) => handleHashClick(e, '#about')}
              className="py-2 font-body text-body-sm font-semibold text-pure-white/95 hover:text-brand-yellow border-b-2 border-transparent hover:border-brand-yellow transition-colors duration-state-change"
            >
              About Us
            </a>
          </nav>

          {/* Right: Contact & Get a Quote CTA */}
          <div className="flex items-center gap-gutter-md">
            <a
              href="#contact"
              onClick={(e) => handleHashClick(e, activePage === 'packages' ? '#quotation-enquiry' : '#contact')}
              className="hidden md:inline-block font-body text-body-sm font-semibold text-pure-white/95 hover:text-brand-yellow drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] transition-colors duration-state-change"
            >
              Contact
            </a>
            <a
              href={activePage === 'packages' ? '#calculator' : '#contact'}
              onClick={(e) => {
                if (activePage === 'packages') {
                  e.preventDefault();
                  closeAll();
                  document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  handleHashClick(e, '#contact');
                }
              }}
              className="group inline-flex items-center gap-1.5 sm:gap-gutter-sm bg-light-primary text-light-on-primary px-4 py-2 sm:px-5 lg:px-6 sm:py-2.5 lg:py-3 rounded-full font-label text-[11px] sm:text-label-lg uppercase tracking-wider sm:tracking-widest whitespace-nowrap shrink-0 transition-colors duration-state-change hover:bg-secondary-gold"
            >
              <span>Get a Quote</span>
              <span
                className="material-symbols-outlined text-body-sm sm:text-body-md transition-transform duration-state-change group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              >
                arrow_outward
              </span>
            </a>

            <button
              type="button"
              aria-label="Open menu"
              aria-controls="mobile-drawer"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
              className="xl:hidden inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full border border-pure-white/30 bg-architectural-black/25 text-pure-white hover:border-brand-yellow transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                menu
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Products Mega Menu */}
        {megaOpen && (
          <div
            id="products-mega-menu"
            className="border-t border-dark-outline bg-architectural-black text-pure-white"
          >
            <div className="max-w-[1600px] mx-auto px-page-margin-desktop py-gutter-xl grid grid-cols-12 gap-gutter-xl">
              <div className="col-span-8 grid grid-cols-2 gap-x-gutter-xl gap-y-gutter-md">
                {MEGA_MENU_CATEGORIES.map((item) => (
                  <a
                    key={item.num}
                    href="#collections"
                    onClick={(e) => handleHashClick(e, '#collections')}
                    className="group flex items-center justify-between py-gutter-sm border-b border-dark-outline hover:border-brand-yellow transition-colors"
                  >
                    <span className="flex items-center gap-gutter-md">
                      <span
                        className="material-symbols-outlined text-brand-yellow"
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span className="font-body text-body-md">{item.label}</span>
                    </span>
                    <span
                      className="material-symbols-outlined text-body-sm text-muted-text group-hover:text-brand-yellow"
                      aria-hidden="true"
                    >
                      arrow_outward
                    </span>
                  </a>
                ))}
              </div>
              <div className="col-span-4 border-l border-dark-outline pl-gutter-xl flex flex-col justify-between gap-gutter-md">
                <div>
                  <span className="font-label text-label-sm uppercase text-brand-yellow tracking-widest">
                    Featured Showroom
                  </span>
                  <h3 className="font-headline text-title-lg text-pure-white mt-gutter-xs">
                    Architectural Materials
                  </h3>
                  <p className="font-body text-body-sm text-dark-on-surface-variant mt-gutter-xs">
                    Explore 10 complete building material categories curated for structural
                    integrity and luxury finishes.
                  </p>
                </div>
                <img
                  src={FEATURED_SHOWROOM_IMG}
                  alt="Architectural hardware and electrical fixtures"
                  className="w-full h-40 object-cover border border-dark-outline"
                />
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Compact Mobile Slide-Over Menu (not full-screen) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          {/* Dimmed backdrop — tap outside to close */}
          <div
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-architectural-black/55 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <div
            id="mobile-drawer"
            className="absolute top-3 right-3 w-[min(82vw,290px)] max-h-[calc(100svh-24px)] bg-architectural-black text-pure-white border border-dark-outline shadow-2xl p-4 flex flex-col gap-3 overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-dark-outline">
              <span className="font-headline text-body-sm font-semibold tracking-tight text-pure-white whitespace-nowrap">
                SKYLARK STRUCTURES
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center w-8 h-8 shrink-0 border border-dark-outline text-pure-white hover:border-brand-yellow transition-colors"
              >
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-2.5 py-2">
              <a
                href="#skylark-construction-experience"
                onClick={(e) => handleHashClick(e, '#skylark-construction-experience')}
                className="font-headline text-body-md font-semibold text-brand-yellow py-1"
              >
                Home
              </a>
              <a
                href="/construction-packages"
                onClick={handlePackagesClick}
                className="font-headline text-body-md font-semibold text-pure-white hover:text-brand-yellow py-1"
              >
                Packages
              </a>
              <details className="border-b border-dark-outline pb-2">
                <summary className="font-headline text-body-md font-semibold text-pure-white cursor-pointer list-none flex items-center justify-between py-1">
                  <span>Products</span>
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    expand_more
                  </span>
                </summary>
                <div className="grid grid-cols-1 gap-1.5 pt-2 pl-3 font-body text-body-sm text-dark-on-surface-variant">
                  {MEGA_MENU_CATEGORIES.map((item) => (
                    <a
                      key={item.num}
                      href="#collections"
                      onClick={(e) => handleHashClick(e, '#collections')}
                      className="hover:text-brand-yellow"
                    >
                      {item.num}. {item.label}
                    </a>
                  ))}
                </div>
              </details>
              <a
                href="#services"
                onClick={(e) => handleHashClick(e, '#services')}
                className="font-headline text-body-md font-semibold text-pure-white py-1"
              >
                Construction
              </a>
              <a
                href="#collections"
                onClick={(e) => handleHashClick(e, '#collections')}
                className="font-headline text-body-md font-semibold text-pure-white py-1"
              >
                Interiors
              </a>
              <a
                href="#projects"
                onClick={(e) => handleHashClick(e, '#projects')}
                className="font-headline text-body-md font-semibold text-pure-white py-1"
              >
                Projects
              </a>
              <a
                href="#about"
                onClick={(e) => handleHashClick(e, '#about')}
                className="font-headline text-body-md font-semibold text-pure-white py-1"
              >
                About Us
              </a>
              <a
                href="#contact"
                onClick={(e) => handleHashClick(e, activePage === 'packages' ? '#quotation-enquiry' : '#contact')}
                className="font-headline text-body-md font-semibold text-pure-white py-1"
              >
                Contact
              </a>
            </nav>
            <a
              href={activePage === 'packages' ? '#calculator' : '#contact'}
              onClick={(e) => {
                if (activePage === 'packages') {
                  e.preventDefault();
                  closeAll();
                  document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  handleHashClick(e, '#contact');
                }
              }}
              className="w-full inline-flex items-center justify-center gap-2 bg-brand-yellow text-architectural-black py-2.5 rounded-full font-label text-label-sm uppercase tracking-widest mt-1"
            >
              <span>Get a Quote</span>
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                arrow_outward
              </span>
            </a>
          </div>
        </div>
      )}
    </>
  );
}
