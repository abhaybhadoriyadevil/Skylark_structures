import packagesData from '../../data/constructionPackages.json';
import { formatINR } from '../../utils/calculateConstructionCost.js';

export default function PackageSelector({
  selectedPackageId,
  onSelect,
  compact = false,
  showKeyBenefits = false,
}) {
  return (
    <div className="flex flex-col gap-6">
      {packagesData.categories.map((cat) => {
        const pkgs = packagesData.packages.filter((p) => p.categoryId === cat.id);
        return (
          <div key={cat.id} className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-label text-[11px] uppercase tracking-[0.18em] text-[#CB8905] font-semibold">
                {cat.label}
              </h3>
              {!compact && (
                <span className="font-body text-[12px] text-graphite-grey hidden sm:inline">
                  {cat.description}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {pkgs.map((pkg) => {
                const isSelected = pkg.id === selectedPackageId;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelect(pkg.id)}
                    className={`group text-left p-4 rounded-sm border transition-all duration-200 flex flex-col gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CB8905] ${
                      isSelected
                        ? 'bg-architectural-black text-pure-white border-[#CB8905] shadow-[0_10px_24px_rgba(23,25,27,0.18)] ring-1 ring-[#CB8905]'
                        : 'bg-pure-white text-architectural-black border-natural-concrete hover:border-[#CB8905]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-headline text-[1.05rem] font-semibold block leading-tight">
                          {pkg.name}
                        </span>
                        <span
                          className={`font-body text-[12px] block mt-0.5 ${
                            isSelected ? 'text-pure-white/75' : 'text-graphite-grey'
                          }`}
                        >
                          {pkg.shortDescription}
                        </span>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-brand-yellow border-[#CB8905] text-architectural-black'
                            : 'border-natural-concrete text-transparent group-hover:border-[#CB8905]'
                        }`}
                        aria-hidden="true"
                      >
                        <span className="material-symbols-outlined text-[13px]">check</span>
                      </span>
                    </div>

                    <div
                      className={`pt-2 border-t flex items-baseline gap-1 ${
                        isSelected ? 'border-white/15' : 'border-light-outline-variant'
                      }`}
                    >
                      <span className="font-display text-[1.35rem] font-bold tabular-nums leading-none">
                        {formatINR(pkg.ratePerSqft)}
                      </span>
                      <span
                        className={`font-label text-[11px] ${
                          isSelected ? 'text-pure-white/70' : 'text-graphite-grey'
                        }`}
                      >
                        /sqft*
                      </span>
                    </div>

                    {showKeyBenefits && (
                      <ul
                        className={`mt-1 flex flex-col gap-1 text-[11.5px] leading-snug ${
                          isSelected ? 'text-pure-white/85' : 'text-graphite-grey'
                        }`}
                      >
                        {pkg.highlights.slice(0, 2).map((h) => (
                          <li key={h} className="flex items-start gap-1.5">
                            <span
                              className="material-symbols-outlined text-[13px] text-[#CB8905] shrink-0 mt-0.5"
                              aria-hidden="true"
                            >
                              check
                            </span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
