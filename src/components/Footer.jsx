import { CONTACT_INFO } from '../data/skylarkData.js';
import InstagramIcon from './InstagramIcon.jsx';
import ThreadsIcon from './ThreadsIcon.jsx';
import { buildHomeUrl, isPackagesPath, navigateTo } from '../utils/navigation.js';

export default function Footer() {
  const handleFooterClick = (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor || !isPackagesPath()) return;
    e.preventDefault();
    const hash = anchor.getAttribute('href');
    navigateTo(buildHomeUrl(hash));
  };

  return (
    <footer
      onClick={handleFooterClick}
      className="bg-pure-white text-architectural-black border-t border-natural-concrete relative overflow-hidden flex flex-col justify-between"
    >
      <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-page-margin-mobile lg:px-page-margin-desktop pt-10 pb-8 sm:pt-12 lg:pt-14 lg:pb-10 flex-1 flex flex-col justify-between gap-6 sm:gap-8 lg:gap-10 relative z-10">
        {/* Logo & Link Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 sm:gap-gutter-xl pb-4 lg:pb-6">
          <div className="lg:col-span-4 flex flex-col gap-3 sm:gap-gutter-md">
            <a href="#skylark-construction-experience" className="flex items-center gap-2.5 sm:gap-gutter-sm self-start">
              <img
                src="./images/Golden%20Metallic%203D%20Building%20Logo.png"
                alt="Skylark Structures Constructions"
                className="h-10 sm:h-14 w-auto object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(23,25,27,0.22)]"
              />
              <span className="flex flex-col leading-none">
                <span className="font-headline text-[15px] sm:text-title-md font-bold tracking-tight text-architectural-black uppercase whitespace-nowrap">
                  Skylark Structures
                </span>
                <span className="font-label text-[9px] sm:text-label-sm uppercase tracking-[0.2em] text-architectural-black/75 mt-1">
                  Constructions
                </span>
              </span>
            </a>
            <p className="font-body text-[13px] sm:text-body-md text-architectural-black/80 max-w-sm leading-relaxed">
              From Foundation to Finish. Integrated architectural construction, building materials,
              and interior solutions.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={CONTACT_INFO.instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Skylark Structures on Instagram"
                title={`Instagram (${CONTACT_INFO.instagramHandle})`}
                className="group inline-flex items-center justify-center rounded-[11px] sm:rounded-[12px] shadow-[0_8px_20px_rgba(214,36,159,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:shadow-[0_12px_26px_rgba(214,36,159,0.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-yellow"
              >
                <InstagramIcon badge={true} className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
              </a>
              <a
                href={CONTACT_INFO.threadsHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Skylark Structures on Threads"
                title={`Threads (${CONTACT_INFO.threadsHandle})`}
                className="group inline-flex items-center justify-center rounded-[11px] sm:rounded-[12px] shadow-[0_8px_20px_rgba(17,18,20,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:shadow-[0_12px_26px_rgba(17,18,20,0.42)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-yellow"
              >
                <ThreadsIcon badge={true} className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
              </a>
            </div>
          </div>
          <div className="lg:col-span-2 flex flex-col gap-1.5 sm:gap-gutter-sm">
            <span className="font-label text-[10px] sm:text-label-sm uppercase font-semibold tracking-widest text-architectural-black mb-0.5 sm:mb-1">
              Quick Links
            </span>
            <a
              href="#skylark-construction-experience"
              className="font-body text-[13px] sm:text-body-md text-architectural-black/80 hover:text-architectural-black transition-colors"
            >
              Home
            </a>
            <a
              href="#collections"
              className="font-body text-[13px] sm:text-body-md text-architectural-black/80 hover:text-architectural-black transition-colors"
            >
              All Products
            </a>
            <a
              href="#projects"
              className="font-body text-[13px] sm:text-body-md text-architectural-black/80 hover:text-architectural-black transition-colors"
            >
              Projects
            </a>
            <a
              href="#about"
              className="font-body text-[13px] sm:text-body-md text-architectural-black/80 hover:text-architectural-black transition-colors"
            >
              About Us
            </a>
          </div>
          <div className="lg:col-span-3 flex flex-col gap-1.5 sm:gap-gutter-sm">
            <span className="font-label text-[10px] sm:text-label-sm uppercase font-semibold tracking-widest text-architectural-black mb-0.5 sm:mb-1">
              Services
            </span>
            <a
              href="#services"
              className="font-body text-[13px] sm:text-body-md text-architectural-black/80 hover:text-architectural-black transition-colors"
            >
              Residential &amp; Commercial
            </a>
            <a
              href="#services"
              className="font-body text-[13px] sm:text-body-md text-architectural-black/80 hover:text-architectural-black transition-colors"
            >
              Interior &amp; Exterior Design
            </a>
            <a
              href="#services"
              className="font-body text-[13px] sm:text-body-md text-architectural-black/80 hover:text-architectural-black transition-colors"
            >
              Turnkey Construction
            </a>
          </div>
          <div className="lg:col-span-3 flex flex-col gap-1.5 sm:gap-gutter-sm">
            <span className="font-label text-[10px] sm:text-label-sm uppercase font-semibold tracking-widest text-architectural-black mb-0.5 sm:mb-1">
              Contact
            </span>
            <a
              href={CONTACT_INFO.phoneHref}
              className="font-body text-[13px] sm:text-body-md text-architectural-black/80 hover:text-architectural-black transition-colors w-fit"
            >
              {CONTACT_INFO.phoneDisplay}
            </a>
            <a
              href={CONTACT_INFO.altPhoneHref}
              className="font-body text-[13px] sm:text-body-md text-architectural-black/80 hover:text-architectural-black transition-colors w-fit"
            >
              {CONTACT_INFO.altPhoneDisplay}
            </a>
            <a
              href={CONTACT_INFO.emailHref}
              className="font-body text-[13px] sm:text-body-md text-architectural-black/80 hover:text-architectural-black transition-colors w-fit break-all sm:break-normal"
            >
              {CONTACT_INFO.email}
            </a>
            <span className="font-body text-[13px] sm:text-body-md text-architectural-black/80">
              {CONTACT_INFO.address}
            </span>
            <a
              href="#skylark-construction-experience"
              className="inline-flex items-center gap-gutter-xs font-label text-[10px] sm:text-label-sm uppercase font-semibold tracking-widest text-architectural-black hover:opacity-70 transition-opacity mt-2 sm:mt-gutter-md"
            >
              <span>Back to Top</span>
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                north
              </span>
            </a>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-4 sm:pt-gutter-lg border-t border-architectural-black/20 flex flex-wrap items-center justify-between gap-2 sm:gap-gutter-md font-label text-[10px] sm:text-label-sm text-architectural-black/80">
          <span>© 2026 Skylark Structures Constructions. All rights reserved.</span>
          <div className="flex gap-gutter-lg pr-0 sm:pr-28">
            <a href="#contact" className="hover:text-architectural-black transition-colors">
              Privacy Policy
            </a>
            <a href="#contact" className="hover:text-architectural-black transition-colors">
              Terms &amp; Conditions
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
