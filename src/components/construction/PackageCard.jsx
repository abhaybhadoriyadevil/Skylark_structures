import { formatINR } from '../../utils/calculateConstructionCost.js';

export default function PackageCard({ pkg, onViewDetails, onCalculateCost }) {
  const isInteriors = pkg.categoryId === 'construction-with-interiors';

  return (
    <article className="pkg-card group h-full flex flex-col bg-pure-white border border-natural-concrete hover:border-[#CB8905] transition-all duration-300 rounded-sm overflow-hidden shadow-[0_2px_12px_rgba(23,25,27,0.04)] hover:shadow-[0_14px_32px_rgba(23,25,27,0.1)]">
      {/* Representative Architectural / Interior Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-architectural-black shrink-0">
        <img
          src={pkg.image}
          alt={pkg.imageAlt}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-architectural-black/75 via-architectural-black/15 to-transparent pointer-events-none"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`px-2.5 py-1 rounded-full font-label text-[10px] uppercase tracking-[0.14em] ${
              isInteriors
                ? 'bg-brand-yellow text-architectural-black font-semibold'
                : 'bg-architectural-black/90 text-pure-white border border-pure-white/20'
            }`}
          >
            {isInteriors ? 'With Interiors' : 'Construction Only'}
          </span>
        </div>
        <span className="absolute bottom-2 right-2.5 font-label text-[9px] uppercase tracking-wider text-pure-white/75">
          Representative imagery
        </span>
      </div>

      {/* Card Body */}
      <div className="flex-1 flex flex-col p-5 lg:p-6">
        <div className="flex items-start justify-between gap-2 pb-4 border-b border-light-outline-variant">
          <div>
            <h3 className="font-headline text-[1.35rem] leading-tight font-semibold text-architectural-black">
              {pkg.name}
            </h3>
            <p className="font-body text-body-sm text-graphite-grey mt-1">
              {pkg.shortDescription}
            </p>
          </div>
        </div>

        {/* Starting Price */}
        <div className="py-4">
          <span className="font-label text-[10px] uppercase tracking-[0.16em] text-graphite-grey block">
            Starting From (Bangalore)
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="font-display text-[1.85rem] leading-none font-bold text-architectural-black tabular-nums">
              {formatINR(pkg.ratePerSqft)}
            </span>
            <span className="font-label text-label-sm text-graphite-grey">/sqft*</span>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 flex flex-col gap-2 mt-auto">
          <button
            type="button"
            onClick={() => onCalculateCost(pkg.id)}
            className="w-full inline-flex items-center justify-center gap-2 bg-brand-yellow text-architectural-black px-4 py-2.5 rounded-full font-label text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-secondary-gold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CB8905]"
          >
            <span>Calculate Cost</span>
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              calculate
            </span>
          </button>
          <button
            type="button"
            onClick={() => onViewDetails(pkg.id)}
            className="w-full inline-flex items-center justify-center gap-1.5 border border-architectural-black/25 text-architectural-black px-4 py-2.5 rounded-full font-label text-[11px] uppercase tracking-[0.14em] font-medium hover:border-architectural-black hover:bg-architectural-black hover:text-pure-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-architectural-black"
          >
            <span>View Details</span>
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              arrow_outward
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
