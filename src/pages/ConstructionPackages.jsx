import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import packagesData from '../data/constructionPackages.json';
import pricingRules from '../data/pricingRules.json';
import { calculateConstructionCost, getPackageById } from '../utils/calculateConstructionCost.js';
import { generateEstimatePDF, generatePackageBrochurePDF } from '../utils/generateEstimatePDF.js';
import { buildWhatsAppUrl } from '../utils/generateWhatsAppMessage.js';
import { buildHomeUrl, buildPackagesUrl, navigateTo } from '../utils/navigation.js';
import PackageSelector from '../components/construction/PackageSelector.jsx';
import PackageDetails from '../components/construction/PackageDetails.jsx';
import PackageComparison from '../components/construction/PackageComparison.jsx';
import CostCalculator from '../components/construction/CostCalculator.jsx';
import QuoteEnquiry from '../components/construction/QuoteEnquiry.jsx';

const STORAGE_KEY = 'skylark_cost_calculator_v1';

const DEFAULT_CALC_STATE = {
  selectedPackageId: 'skyline',
  location: 'Bangalore',
  plotArea: '1200',
  plotUnit: 'sqft',
  projectType: 'individual-house',
  floorPreset: 'g2',
  customFloorCount: 3,
  floorAreasRaw: ['1200', '1200', '1200'],
  requirements: {
    bedrooms: 3,
    kitchens: 1,
    attachedBathrooms: 2,
    commonBathrooms: 1,
    parkingRequired: true,
    basementRequired: false,
    liftRequired: false,
    premiumElevationRequired: false,
    additionalInteriorWork: false,
    additionalWaterproofing: false,
    homeAutomation: false,
    additionalElectricalPoints: false,
    largerSump: false,
    materialUpgrades: false,
  },
};

function loadSavedCalcState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CALC_STATE;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_CALC_STATE;
    const validPkg = packagesData.packages.some((p) => p.id === parsed.selectedPackageId)
      ? parsed.selectedPackageId
      : DEFAULT_CALC_STATE.selectedPackageId;
    const floorAreasRaw =
      Array.isArray(parsed.floorAreasRaw) && parsed.floorAreasRaw.length >= 1 && parsed.floorAreasRaw.length <= pricingRules.maxCustomFloors
        ? parsed.floorAreasRaw.map((v) => String(v ?? ''))
        : DEFAULT_CALC_STATE.floorAreasRaw;
    return {
      ...DEFAULT_CALC_STATE,
      ...parsed,
      selectedPackageId: validPkg,
      floorAreasRaw,
      requirements: {
        ...DEFAULT_CALC_STATE.requirements,
        ...(parsed.requirements || {}),
      },
    };
  } catch {
    return DEFAULT_CALC_STATE;
  }
}

export default function ConstructionPackages({ initialPackageId = null, initialSection = null }) {
  const heroRef = useRef(null);

  const [calcState, setCalcState] = useState(() => {
    const saved = loadSavedCalcState();
    if (initialPackageId && packagesData.packages.some((p) => p.id === initialPackageId)) {
      return { ...saved, selectedPackageId: initialPackageId };
    }
    return saved;
  });

  const [comparedIds, setComparedIds] = useState(() => {
    const first =
      initialPackageId && packagesData.packages.some((p) => p.id === initialPackageId)
        ? initialPackageId
        : 'daybreak';
    const defaults = [first, 'skyline', 'zenith-living', 'infinity'];
    return Array.from(new Set(defaults)).slice(0, 4).length >= 2
      ? Array.from(new Set(defaults)).slice(0, 4)
      : ['daybreak', 'skyline', 'zenith-living', 'infinity'];
  });

  const [customer, setCustomer] = useState({ name: '', phone: '', email: '', notes: '' });
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingBrochure, setDownloadingBrochure] = useState(false);
  const [pdfNotice, setPdfNotice] = useState(null);

  // Sync URL query param changes (e.g. direct navigation or browser back/forward)
  useEffect(() => {
    if (initialPackageId && packagesData.packages.some((p) => p.id === initialPackageId)) {
      setCalcState((prev) => ({ ...prev, selectedPackageId: initialPackageId }));
      setComparedIds((prev) =>
        prev.includes(initialPackageId)
          ? prev
          : [initialPackageId, ...prev.slice(0, 3)]
      );
    }
  }, [initialPackageId]);

  // Persist calculator selections to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(calcState));
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  }, [calcState]);

  // Subtle hero entrance animation respecting prefers-reduced-motion
  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cp-hero-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, ease: 'power2.out', clearProps: 'transform' }
      );
    }, heroRef);
    return () => ctx.revert();
  }, []);

  // Scroll to requested section on initial mount/route param update
  useEffect(() => {
    if (!initialSection) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    const targetId =
      initialSection === 'calculator'
        ? 'calculator'
        : initialSection === 'compare'
          ? 'compare'
          : initialSection === 'details'
            ? 'package-details'
            : initialSection;
    const timer = setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
    return () => clearTimeout(timer);
  }, [initialSection]);

  // Page title
  useEffect(() => {
    const pkg = getPackageById(calcState.selectedPackageId);
    document.title = `${pkg.name} & Construction Packages — Skylark Structures`;
    return () => {
      document.title = 'Skylark Structures Constructions — From Foundation to Finish';
    };
  }, [calcState.selectedPackageId]);

  const selectedPackage = useMemo(
    () => getPackageById(calcState.selectedPackageId),
    [calcState.selectedPackageId]
  );

  const estimate = useMemo(
    () =>
      calculateConstructionCost({
        selectedPackage,
        location: calcState.location,
        plotArea: calcState.plotArea,
        plotUnit: calcState.plotUnit,
        projectType: calcState.projectType,
        floorAreas: calcState.floorAreasRaw,
        requirements: calcState.requirements,
      }),
    [selectedPackage, calcState]
  );

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl({ estimate, customer }),
    [estimate, customer]
  );

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectPackage = (pkgId) => {
    setCalcState((prev) => ({ ...prev, selectedPackageId: pkgId }));
    window.history.replaceState({}, '', buildPackagesUrl({ packageId: pkgId }));
  };

  const handleCompareThisPackage = () => {
    setComparedIds((prev) =>
      prev.includes(selectedPackage.id)
        ? prev
        : [selectedPackage.id, ...prev.slice(0, 3)]
    );
    scrollToSection('compare');
  };

  const handleDownloadEstimate = async () => {
    setDownloadingPdf(true);
    setPdfNotice(null);
    try {
      const fileName = await generateEstimatePDF({ estimate, customer });
      setPdfNotice(`Downloaded ${fileName}`);
    } catch {
      setPdfNotice('Could not generate the PDF. Please try again.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadAllBrochure = async () => {
    if (packagesData.meta.brochurePath) {
      const a = document.createElement('a');
      a.href = packagesData.meta.brochurePath;
      a.download = '';
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }
    setDownloadingBrochure(true);
    try {
      await generatePackageBrochurePDF(null);
    } finally {
      setDownloadingBrochure(false);
    }
  };

  return (
    <div className="bg-warm-ivory text-architectural-black min-h-screen">
      {/* 1. Architectural Hero Section */}
      <section
        ref={heroRef}
        className="relative bg-architectural-black text-pure-white pt-28 sm:pt-32 lg:pt-36 pb-16 sm:pb-20 overflow-hidden"
      >
        <img
          src="./images/packages/packages-hero.png"
          alt="Modern luxury villa architecture at dusk — representative imagery"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-65 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-architectural-black/75 via-architectural-black/45 to-architectural-black/20 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-architectural-black/80 via-transparent to-architectural-black/25 pointer-events-none"
        />

        <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-page-margin-mobile lg:px-page-margin-desktop">
          <div className="cp-hero-reveal flex flex-wrap items-center gap-3 mb-6">
            <button
              type="button"
              onClick={() => navigateTo(buildHomeUrl('#construction-packages'))}
              className="inline-flex items-center gap-1.5 font-label text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-pure-white/75 hover:text-[#F5D77A] transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to Home</span>
            </button>
            <span className="text-pure-white/30">/</span>
            <span className="font-label text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#F5D77A]">
              Construction Packages · Bangalore
            </span>
          </div>

          <h1 className="cp-hero-reveal font-display text-[2.1rem] leading-[1.08] sm:text-[3rem] lg:text-[4rem] font-bold tracking-tight text-pure-white max-w-4xl text-balance">
            Exceptional Construction. Transparent Pricing.
          </h1>
          <p className="cp-hero-reveal font-body text-body-md sm:text-body-lg text-pure-white/80 max-w-2xl mt-4 leading-relaxed">
            Choose from eight thoughtfully designed construction packages tailored to your
            lifestyle, requirements and budget.
          </p>

          <div className="cp-hero-reveal flex flex-wrap gap-3 mt-8">
            <button
              type="button"
              onClick={() => scrollToSection('compare')}
              className="inline-flex items-center justify-center gap-2 bg-brand-yellow text-architectural-black px-7 py-3.5 rounded-full font-label text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-secondary-gold transition-colors"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                compare_arrows
              </span>
              <span>Compare Packages</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('calculator')}
              className="inline-flex items-center justify-center gap-2 border border-pure-white/40 text-pure-white px-7 py-3.5 rounded-full font-label text-[11px] uppercase tracking-[0.16em] font-medium hover:border-[#CB8905] hover:text-[#F5D77A] transition-colors"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                calculate
              </span>
              <span>Estimate Your Construction Cost</span>
            </button>
          </div>

          {/* Section Quick Navigation */}
          <nav
            aria-label="Packages page sections"
            className="cp-hero-reveal mt-10 pt-6 border-t border-white/15 flex flex-wrap gap-x-6 gap-y-2 font-label text-[10.5px] uppercase tracking-[0.14em] text-pure-white/70"
          >
            {[
              { id: 'select-package', label: '01 Packages' },
              { id: 'package-details', label: '02 Specifications' },
              { id: 'compare', label: '03 Compare' },
              { id: 'calculator', label: '04 Cost Calculator' },
              { id: 'warranty-terms', label: '05 Warranty & Terms' },
              { id: 'brochure', label: '06 Brochure' },
              { id: 'quotation-enquiry', label: '07 Enquiry' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="hover:text-[#F5D77A] transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </section>

      {/* 2. Construction Package Selection */}
      <section id="select-package" className="py-12 sm:py-16 border-b border-natural-concrete scroll-mt-20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-page-margin-mobile lg:px-page-margin-desktop">
          <div className="mb-8">
            <span className="font-label text-[11px] uppercase tracking-[0.22em] text-[#CB8905] font-semibold">
              01 / Choose Your Standard
            </span>
            <h2 className="font-headline text-headline-md-mobile sm:text-headline-md text-architectural-black mt-1">
              Select a Construction Package
            </h2>
            <p className="font-body text-body-sm text-graphite-grey mt-2">
              {packagesData.meta.pricingDisclaimer} Published rates are for Bangalore.
            </p>
          </div>
          <PackageSelector
            selectedPackageId={selectedPackage.id}
            onSelect={handleSelectPackage}
          />
        </div>
      </section>

      {/* 3. Detailed Package Specifications */}
      <section id="package-details" className="py-12 sm:py-16 border-b border-natural-concrete scroll-mt-20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-page-margin-mobile lg:px-page-margin-desktop">
          <PackageDetails
            pkg={selectedPackage}
            onCompareThisPackage={handleCompareThisPackage}
            onCalculateCost={() => scrollToSection('calculator')}
          />
        </div>
      </section>

      {/* 4. Interactive Package Comparison */}
      <section id="compare" className="py-12 sm:py-16 bg-pure-white border-b border-natural-concrete scroll-mt-20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-page-margin-mobile lg:px-page-margin-desktop">
          <div className="mb-8 max-w-3xl">
            <span className="font-label text-[11px] uppercase tracking-[0.22em] text-[#CB8905] font-semibold">
              03 / Side-by-Side Comparison
            </span>
            <h2 className="font-headline text-headline-md-mobile sm:text-headline-md text-architectural-black mt-1">
              Compare 2 to 4 Packages
            </h2>
            <p className="font-body text-body-sm text-graphite-grey mt-2">
              Inspect exact differences across brands, allowances, finishes, limits, and
              conditions. All values are sourced directly from the 12-page Skylark Package
              Comparison Chart (₹1,899/sqft onwards).
            </p>
          </div>
          <PackageComparison
            comparedIds={comparedIds}
            onChangeComparedIds={setComparedIds}
            selectedPackageId={selectedPackage.id}
            onSelectPackage={(pkgId) => {
              handleSelectPackage(pkgId);
              scrollToSection('package-details');
            }}
          />
        </div>
      </section>

      {/* 5. Construction Cost Estimation Calculator */}
      <section id="calculator" className="py-12 sm:py-16 border-b border-natural-concrete scroll-mt-20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-page-margin-mobile lg:px-page-margin-desktop">
          <div className="mb-8 max-w-3xl">
            <span className="font-label text-[11px] uppercase tracking-[0.22em] text-[#CB8905] font-semibold">
              04 / Preliminary Estimator
            </span>
            <h2 className="font-headline text-headline-md-mobile sm:text-headline-md text-architectural-black mt-1">
              Construction Cost Estimation Calculator
            </h2>
            <p className="font-body text-body-sm text-graphite-grey mt-2">
              Estimate your base construction cost using floor-wise built-up areas and review every
              package inclusion against your requirements.
            </p>
            {pdfNotice && (
              <p className="mt-3 inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-full px-4 py-1.5 font-body text-[12px]">
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">check_circle</span>
                <span>{pdfNotice}</span>
              </p>
            )}
          </div>

          <CostCalculator
            state={calcState}
            onChangeState={setCalcState}
            estimate={estimate}
            onDownloadEstimate={handleDownloadEstimate}
            onRequestQuote={() => scrollToSection('quotation-enquiry')}
            whatsappUrl={whatsappUrl}
            downloadingPdf={downloadingPdf}
          />
        </div>
      </section>

      {/* 6, 7 & 8. Customization, Warranty, Exclusions & Terms */}
      <section id="warranty-terms" className="py-12 sm:py-16 bg-pure-white border-b border-natural-concrete scroll-mt-20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-page-margin-mobile lg:px-page-margin-desktop">
          <div className="mb-8 max-w-3xl">
            <span className="font-label text-[11px] uppercase tracking-[0.22em] text-[#CB8905] font-semibold">
              05 / Transparency &amp; Safeguards
            </span>
            <h2 className="font-headline text-headline-md-mobile sm:text-headline-md text-architectural-black mt-1">
              Warranty, Customisation &amp; Exclusions
            </h2>
            <p className="font-body text-body-sm text-graphite-grey mt-2">
              Published terms from page 12 of the Skylark Package Comparison Chart (Bangalore).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Elevation & Government Liaison */}
            <div className="bg-warm-ivory border border-natural-concrete rounded-sm p-6 flex flex-col gap-5">
              <div>
                <h3 className="font-headline text-title-md text-architectural-black mb-2">
                  Elevation
                </h3>
                <ul className="space-y-2 font-body text-body-sm text-graphite-grey">
                  {packagesData.terms.elevation.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#CB8905] font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-4 border-t border-natural-concrete">
                <h3 className="font-headline text-title-md text-architectural-black mb-2">
                  Government Liaison
                </h3>
                <ul className="space-y-2 font-body text-body-sm text-graphite-grey">
                  {packagesData.terms.governmentLiaison.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#CB8905] font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-4 border-t border-natural-concrete">
                <h3 className="font-headline text-title-md text-architectural-black mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#CB8905] text-[20px]" aria-hidden="true">
                    verified_user
                  </span>
                  <span>Warranty &amp; Guarantee</span>
                </h3>
                <ul className="space-y-2 font-body text-body-sm text-architectural-black/90">
                  {packagesData.terms.warrantyAndGuarantee.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#CB8905] font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Customisation & Exclusions */}
            <div className="bg-warm-ivory border border-natural-concrete rounded-sm p-6 flex flex-col gap-5">
              <div>
                <h3 className="font-headline text-title-md text-architectural-black mb-2">
                  Customisation: Charged Additionally
                </h3>
                <ul className="space-y-1.5 font-body text-[13px] text-graphite-grey">
                  {packagesData.terms.customizationChargedAdditionally.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#CB8905] font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-4 border-t border-natural-concrete">
                <h3 className="font-headline text-title-md text-architectural-black mb-2">
                  Exclusions &amp; Incidentals
                </h3>
                <ul className="space-y-1.5 font-body text-[13px] text-graphite-grey">
                  {packagesData.terms.exclusionsAndIncidentals.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#CB8905] font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <p className="mt-6 p-4 bg-[#FFFDF7] border border-[#CB8905]/40 rounded-sm font-body text-body-sm text-architectural-black/85">
            {packagesData.meta.genericDisclaimer}
          </p>
        </div>
      </section>

      {/* 9. Download Package Brochure */}
      <section id="brochure" className="py-12 sm:py-14 border-b border-natural-concrete scroll-mt-20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-page-margin-mobile lg:px-page-margin-desktop">
          <div className="bg-pure-white border border-natural-concrete rounded-sm p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="font-label text-[11px] uppercase tracking-[0.22em] text-[#CB8905] font-semibold">
                06 / Offline Reference
              </span>
              <h2 className="font-headline text-title-lg sm:text-headline-md text-architectural-black mt-1">
                Download Package Specification Brochure
              </h2>
              <p className="font-body text-body-sm text-graphite-grey mt-2 leading-relaxed">
                Export a complete printable PDF specification sheet generated directly from the
                Skylark Package Comparison Chart (₹1,899/sqft onwards) covering all eight packages,
                brands, allowances, limits, and conditions.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadAllBrochure}
              disabled={downloadingBrochure}
              className="inline-flex items-center justify-center gap-2 bg-brand-yellow text-architectural-black px-7 py-3.5 rounded-full font-label text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-secondary-gold transition-colors shrink-0 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                download
              </span>
              <span>
                {downloadingBrochure
                  ? 'Preparing Brochure...'
                  : 'Download All-Packages PDF'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 10. Contact & Quotation Enquiry */}
      <section
        id="quotation-enquiry"
        className="bg-architectural-black text-pure-white py-14 sm:py-20 border-t border-brand-yellow scroll-mt-20"
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-page-margin-mobile lg:px-page-margin-desktop">
          <QuoteEnquiry
            customer={customer}
            onChangeCustomer={setCustomer}
            estimate={estimate}
            whatsappUrl={whatsappUrl}
            onDownloadEstimate={handleDownloadEstimate}
            downloadingPdf={downloadingPdf}
          />
        </div>
      </section>
    </div>
  );
}
