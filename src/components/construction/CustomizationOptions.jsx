import StatusBadge from './StatusBadge.jsx';

const ADDON_TOGGLES = [
  { key: 'parkingRequired', label: 'Parking Area & EV Point', icon: 'local_parking' },
  { key: 'basementRequired', label: 'Basement & Retaining Walls', icon: 'foundation' },
  { key: 'liftRequired', label: 'Lift Provision & Installation', icon: 'elevator' },
  { key: 'premiumElevationRequired', label: 'Premium Elevation Details', icon: 'architecture' },
  { key: 'additionalInteriorWork', label: 'Additional Interior Woodwork', icon: 'chair' },
  { key: 'additionalWaterproofing', label: 'Additional Waterproofing', icon: 'water_drop' },
  { key: 'homeAutomation', label: 'Home Automation', icon: 'smart_home' },
  { key: 'additionalElectricalPoints', label: 'Additional Electrical Points', icon: 'bolt' },
  { key: 'largerSump', label: 'Larger Underground Sump', icon: 'propane_tank' },
  { key: 'materialUpgrades', label: 'Flooring / Material Upgrades', icon: 'layers' },
];

export default function CustomizationOptions({
  requirements,
  onChange,
  estimate,
}) {
  const updateCount = (key, raw) => {
    const num = parseInt(raw, 10);
    if (!Number.isFinite(num)) {
      onChange({ ...requirements, [key]: 0 });
      return;
    }
    onChange({ ...requirements, [key]: Math.min(20, Math.max(0, num)) });
  };

  const toggleFlag = (key) => {
    onChange({ ...requirements, [key]: !requirements[key] });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Room & Utility Counts */}
      <div>
        <span className="font-label text-[11px] uppercase tracking-[0.14em] text-architectural-black block mb-3">
          Rooms &amp; Core Spaces
        </span>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { key: 'bedrooms', label: 'Bedrooms' },
            { key: 'kitchens', label: 'Kitchens' },
            { key: 'attachedBathrooms', label: 'Attached Bathrooms' },
            { key: 'commonBathrooms', label: 'Common / Powder Baths' },
          ].map(({ key, label }) => (
            <label
              key={key}
              className="flex flex-col gap-1.5 bg-pure-white border border-natural-concrete rounded-sm p-3.5"
            >
              <span className="font-body text-[12px] font-semibold text-architectural-black">
                {label}
              </span>
              <input
                id={`req-${key}`}
                name={key}
                type="number"
                min={0}
                max={20}
                step={1}
                value={requirements[key]}
                onChange={(e) => updateCount(key, e.target.value)}
                className="w-full bg-warm-ivory border border-natural-concrete rounded-sm px-3 py-2 font-display text-title-md text-architectural-black tabular-nums focus:border-[#CB8905] focus:outline-none"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Add-on / Scope Checkboxes */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <span className="font-label text-[11px] uppercase tracking-[0.14em] text-architectural-black">
            Additional Requirements &amp; Upgrades
          </span>
          <span className="font-body text-[12px] text-graphite-grey">
            Unpriced items are flagged as Custom Quote Required — never estimated arbitrarily
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ADDON_TOGGLES.map((item) => {
            const checked = Boolean(requirements[item.key]);
            return (
              <button
                key={item.key}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleFlag(item.key)}
                className={`text-left p-3.5 rounded-sm border transition-all flex items-center justify-between gap-3 ${
                  checked
                    ? 'bg-architectural-black text-pure-white border-[#CB8905]'
                    : 'bg-pure-white text-architectural-black border-natural-concrete hover:border-[#CB8905]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`material-symbols-outlined text-[19px] shrink-0 ${
                      checked ? 'text-[#F5D77A]' : 'text-[#CB8905]'
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="font-body text-body-sm font-medium truncate">
                    {item.label}
                  </span>
                </span>
                <span
                  className={`w-5 h-5 rounded-sm border shrink-0 flex items-center justify-center ${
                    checked
                      ? 'bg-brand-yellow border-[#CB8905] text-architectural-black'
                      : 'border-natural-concrete text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <span className="material-symbols-outlined text-[14px]">check</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Inclusion & Limit Check vs Selected Package */}
      <div className="bg-warm-ivory border border-natural-concrete rounded-sm p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h4 className="font-headline text-title-md text-architectural-black">
            Package Inclusion Check — {estimate.selectedPackage.name}
          </h4>
          <span className="font-label text-[10px] uppercase tracking-wider text-graphite-grey">
            Civil specs per 1,200 sqft slab block ({estimate.slabBlocks} block{estimate.slabBlocks === 1 ? '' : 's'})
          </span>
        </div>

        <div className="flex flex-col divide-y divide-light-outline-variant">
          {estimate.requirementChecks.map((check) => (
            <div key={check.id} className="py-3 flex flex-col gap-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-body text-body-sm font-semibold text-architectural-black">
                  {check.label}
                </span>
                <StatusBadge status={check.status} compact />
              </div>
              <p className="font-body text-[12px] text-graphite-grey leading-relaxed">
                {check.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Conditional Inclusions from PDF (Glass Cubicle, Bathtub, Main Door, Rental Tile Rule) */}
        {estimate.conditionalInclusions.length > 0 && (
          <div className="mt-4 pt-4 border-t border-natural-concrete">
            <span className="font-label text-[10px] uppercase tracking-[0.16em] text-[#CB8905] font-semibold block mb-2.5">
              Conditional Package Rules Evaluated
            </span>
            <div className="flex flex-col gap-2">
              {estimate.conditionalInclusions.map((rule) => (
                <div
                  key={rule.id}
                  className={`p-3 rounded-sm border text-[12px] font-body leading-relaxed flex items-start gap-2.5 ${
                    rule.eligible
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-pure-white border-natural-concrete text-graphite-grey'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[16px] shrink-0 mt-0.5 ${
                      rule.eligible ? 'text-emerald-700' : 'text-[#CB8905]'
                    }`}
                    aria-hidden="true"
                  >
                    {rule.eligible ? 'check_circle' : 'info'}
                  </span>
                  <div>
                    <strong className="block text-architectural-black">{rule.label}</strong>
                    <span>{rule.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
