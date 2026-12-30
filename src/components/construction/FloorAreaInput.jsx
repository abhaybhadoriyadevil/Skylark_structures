import pricingRules from '../../data/pricingRules.json';
import { formatNumberIN, getFloorLabel, parsePositiveNumber } from '../../utils/calculateConstructionCost.js';

export default function FloorAreaInput({
  floorPreset,
  onPresetChange,
  customFloorCount,
  onCustomFloorCountChange,
  floorAreasRaw,
  onFloorAreaChange,
}) {
  const totalBuiltUp = floorAreasRaw.reduce((sum, raw) => {
    const parsed = parsePositiveNumber(raw);
    return sum + (parsed.valid ? parsed.value : 0);
  }, 0);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <span className="font-label text-[11px] uppercase tracking-[0.14em] text-architectural-black block mb-2">
          Number of Floors *
        </span>
        <div className="flex flex-wrap gap-2">
          {pricingRules.floorPresets.map((preset) => {
            const active = floorPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onPresetChange(preset.id)}
                className={`px-4 py-2 rounded-full font-label text-[11px] uppercase tracking-[0.1em] border transition-colors ${
                  active
                    ? 'bg-architectural-black text-pure-white border-architectural-black'
                    : 'bg-warm-ivory text-architectural-black border-natural-concrete hover:border-[#CB8905]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {floorPreset === 'custom' && (
        <label className="flex flex-col gap-1 max-w-[240px]">
          <span className="font-label text-[11px] uppercase tracking-[0.14em] text-architectural-black">
            Custom Floor Count (1–{pricingRules.maxCustomFloors})
          </span>
          <input
            id="custom-floor-count"
            name="customFloorCount"
            type="number"
            min={1}
            max={pricingRules.maxCustomFloors}
            step={1}
            value={customFloorCount}
            onChange={(e) => onCustomFloorCountChange(e.target.value)}
            className="bg-pure-white border border-natural-concrete rounded-sm px-3 py-2.5 font-body text-body-sm text-architectural-black focus:border-[#CB8905] focus:outline-none tabular-nums"
          />
        </label>
      )}

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
          <span className="font-label text-[11px] uppercase tracking-[0.14em] text-architectural-black">
            Built-up Area per Floor (sqft) *
          </span>
          <span className="font-body text-[12px] text-graphite-grey">
            Separate from plot area — each floor can differ
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {floorAreasRaw.map((raw, idx) => {
            const parsed = parsePositiveNumber(raw);
            return (
              <label key={`floor-${idx}`} className="flex flex-col gap-1">
                <span className="font-body text-[12px] font-semibold text-architectural-black">
                  {getFloorLabel(idx)}
                </span>
                <div className="relative">
                  <input
                    id={`floor-area-${idx}`}
                    type="number"
                    min={1}
                    max={pricingRules.maxUnrealisticAreaSqft}
                    step="any"
                    inputMode="decimal"
                    value={raw}
                    placeholder="e.g. 1200"
                    onChange={(e) => onFloorAreaChange(idx, e.target.value)}
                    aria-invalid={!parsed.valid}
                    className={`w-full bg-pure-white border rounded-sm px-3 pr-12 py-2.5 font-body text-body-sm text-architectural-black tabular-nums focus:outline-none ${
                      !parsed.valid
                        ? 'border-error focus:border-error'
                        : 'border-natural-concrete focus:border-[#CB8905]'
                    }`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 font-label text-[10px] uppercase text-graphite-grey pointer-events-none">
                    sqft
                  </span>
                </div>
                {!parsed.valid && (
                  <span className="font-body text-[11px] text-error">{parsed.error}</span>
                )}
              </label>
            );
          })}
        </div>

        <div className="mt-4 bg-warm-ivory border border-natural-concrete rounded-sm px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-label text-[11px] uppercase tracking-[0.14em] text-graphite-grey">
            Total Built-up Area ({floorAreasRaw.length} floor{floorAreasRaw.length === 1 ? '' : 's'})
          </span>
          <span className="font-display text-[1.45rem] font-bold text-architectural-black tabular-nums">
            {formatNumberIN(totalBuiltUp)} sqft
          </span>
        </div>
      </div>
    </div>
  );
}
