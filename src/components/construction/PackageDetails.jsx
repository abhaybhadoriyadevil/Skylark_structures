import { useState } from 'react';
import packagesData from '../../data/constructionPackages.json';
import { formatINR } from '../../utils/calculateConstructionCost.js';
import SpecificationAccordion from './SpecificationAccordion.jsx';
import { generatePackageBrochurePDF } from '../../utils/generateEstimatePDF.js';

export default function PackageDetails({
  pkg,
  onCompareThisPackage,
  onCalculateCost,
}) {
  const [downloading, setDownloading] = useState(false);
  const isInteriors = pkg.categoryId === 'construction-with-interiors';

  const handleDownloadBrochure = async () => {
    if (packagesData.meta.brochurePath) {
      const a = document.createElement('a');
      a.href = packagesData.meta.brochurePath;
      a.download = '';
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }
    setDownloading(true);
    try {
      await generatePackageBrochurePDF(pkg.id);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Top Selected Package Card */}
      <div className="bg-pure-white border border-natural-concrete rounded-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_6px_28px_rgba(23,25,27,0.06)]">
        <div className="lg:col-span-5 relative min-h-[260px] bg-architectural-black">
          <img
            src={pkg.image}
            alt={pkg.imageAlt}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-architectural-black/70 via-transparent to-transparent"
          />
          <div className="absolute top-4 left-4">
            <span
              className={`px-3 py-1 rounded-full font-label text-[10px] uppercase tracking-[0.16em] ${
                isInteriors
                  ? 'bg-brand-yellow text-architectural-black font-semibold'
                  : 'bg-architectural-black/90 text-pure-white border border-white/20'
              }`}
            >
              {isInteriors ? 'Construction with Interiors' : 'Construction Only'}
            </span>
          </div>
          <span className="absolute bottom-3 left-4 font-label text-[10px] uppercase tracking-wider text-pure-white/80">
            Representative architectural imagery
          </span>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-light-outline-variant">
              <div>
                <span className="font-label text-[10px] uppercase tracking-[0.2em] text-[#CB8905] font-semibold">
                  Selected Package
                </span>
                <h3 className="font-headline text-[2rem] sm:text-[2.4rem] leading-tight font-semibold text-architectural-black mt-1">
                  {pkg.name}
                </h3>
                <p className="font-body text-body-md text-graphite-grey mt-1">
                  {pkg.shortDescription}
                </p>
              </div>
              <div className="sm:text-right shrink-0">
                <span className="font-label text-[10px] uppercase tracking-[0.16em] text-graphite-grey block">
                  Bangalore Published Rate
                </span>
                <div className="flex sm:justify-end items-baseline gap-1 mt-1">
                  <span className="font-display text-[2.2rem] leading-none font-bold text-architectural-black tabular-nums">
                    {formatINR(pkg.ratePerSqft)}
                  </span>
                  <span className="font-label text-label-sm text-graphite-grey">/sqft*</span>
                </div>
              </div>
            </div>

            {/* Main Benefits */}
            <div className="pt-5">
              <span className="font-label text-[10px] uppercase tracking-[0.18em] text-graphite-grey block mb-3">
                Key Package Benefits
              </span>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pkg.benefits.map((b) => (
                  <li
                    key={b}
                    className="flex items-start gap-2 font-body text-body-sm text-architectural-black/90 leading-snug"
                  >
                    <span
                      className="material-symbols-outlined text-[16px] text-[#CB8905] shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      verified
                    </span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Core Allowances Strip */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-light-outline-variant">
              <div className="bg-warm-ivory p-3 rounded-sm border border-light-outline-variant">
                <span className="font-label text-[10px] uppercase tracking-wider text-graphite-grey block">
                  Floor Height
                </span>
                <span className="font-headline text-title-md text-architectural-black font-semibold mt-0.5 block">
                  {pkg.allowances.floorToFloor}
                </span>
              </div>
              <div className="bg-warm-ivory p-3 rounded-sm border border-light-outline-variant">
                <span className="font-label text-[10px] uppercase tracking-wider text-graphite-grey block">
                  Sump Limit
                </span>
                <span className="font-headline text-title-md text-architectural-black font-semibold mt-0.5 block">
                  {(pkg.allowances.sumpLitres / 1000).toFixed(0)}k L
                </span>
              </div>
              <div className="bg-warm-ivory p-3 rounded-sm border border-light-outline-variant">
                <span className="font-label text-[10px] uppercase tracking-wider text-graphite-grey block">
                  Attached Bath CP
                </span>
                <span className="font-headline text-title-md text-architectural-black font-semibold mt-0.5 block tabular-nums">
                  {formatINR(pkg.allowances.attachedBathCpLimit)}
                </span>
              </div>
              <div className="bg-warm-ivory p-3 rounded-sm border border-light-outline-variant">
                <span className="font-label text-[10px] uppercase tracking-wider text-graphite-grey block">
                  Waterproofing
                </span>
                <span className="font-headline text-title-md text-architectural-black font-semibold mt-0.5 block">
                  {pkg.allowances.waterproofingIncluded ? 'Included' : 'At actuals'}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onCalculateCost}
              className="inline-flex items-center justify-center gap-2 bg-brand-yellow text-architectural-black px-6 py-3 rounded-full font-label text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-secondary-gold transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                calculate
              </span>
              <span>Calculate Construction Cost</span>
            </button>
            <button
              type="button"
              onClick={onCompareThisPackage}
              className="inline-flex items-center justify-center gap-2 border border-architectural-black text-architectural-black px-6 py-3 rounded-full font-label text-[11px] uppercase tracking-[0.14em] font-medium hover:bg-architectural-black hover:text-pure-white transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                compare_arrows
              </span>
              <span>Compare This Package</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadBrochure}
              disabled={downloading}
              className="inline-flex items-center justify-center gap-2 border border-natural-concrete bg-warm-ivory text-architectural-black px-5 py-3 rounded-full font-label text-[11px] uppercase tracking-[0.14em] font-medium hover:border-[#CB8905] transition-colors disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[16px] text-[#CB8905]" aria-hidden="true">
                download
              </span>
              <span>{downloading ? 'Preparing PDF...' : 'Download Package Brochure'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Detailed Specifications */}
      <div>
        <div className="mb-4">
          <span className="font-label text-[11px] uppercase tracking-[0.2em] text-[#CB8905] font-semibold">
            Item-by-Item Specification Sheet
          </span>
          <h3 className="font-headline text-headline-md-mobile sm:text-headline-md text-architectural-black mt-1">
            {pkg.name} Detailed Specifications
          </h3>
          <p className="font-body text-body-sm text-graphite-grey mt-1">
            Every material, brand, allowance, dimension, limit, and condition extracted from the
            Skylark Package Comparison Chart (1899 onwards).
          </p>
        </div>

        <SpecificationAccordion
          categories={packagesData.specificationCategories}
          packageId={pkg.id}
        />
      </div>

      {/* Applicable Conditions & Warranty Quick Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-pure-white border border-natural-concrete rounded-sm p-6">
          <h4 className="font-headline text-title-md text-architectural-black mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#CB8905] text-[20px]" aria-hidden="true">
              verified_user
            </span>
            <span>Warranty &amp; Guarantee</span>
          </h4>
          <ul className="flex flex-col gap-2 font-body text-body-sm text-graphite-grey">
            {packagesData.terms.warrantyAndGuarantee.map((w) => (
              <li key={w} className="flex items-start gap-2">
                <span className="text-[#CB8905] font-bold">•</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-pure-white border border-natural-concrete rounded-sm p-6">
          <h4 className="font-headline text-title-md text-architectural-black mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#CB8905] text-[20px]" aria-hidden="true">
              gavel
            </span>
            <span>Key Exclusions &amp; Conditions</span>
          </h4>
          <ul className="flex flex-col gap-2 font-body text-body-sm text-graphite-grey">
            <li className="flex items-start gap-2">
              <span className="text-[#CB8905] font-bold">•</span>
              <span>{packagesData.meta.pricingDisclaimer}</span>
            </li>
            {packagesData.terms.exclusionsAndIncidentals.slice(0, 4).map((ex) => (
              <li key={ex} className="flex items-start gap-2">
                <span className="text-[#CB8905] font-bold">•</span>
                <span>{ex}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
