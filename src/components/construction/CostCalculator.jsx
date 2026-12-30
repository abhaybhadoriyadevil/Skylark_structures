import { useState } from 'react';
import pricingRules from '../../data/pricingRules.json';
import {
  convertAreaToSqft,
  formatNumberIN,
  parsePositiveNumber,
} from '../../utils/calculateConstructionCost.js';
import FloorAreaInput from './FloorAreaInput.jsx';
import PackageSelector from './PackageSelector.jsx';
import CustomizationOptions from './CustomizationOptions.jsx';
import EstimateSummary from './EstimateSummary.jsx';

const STEPS = [
  { num: 1, title: 'Project Details', shortTitle: 'Details', icon: 'home_work' },
  { num: 2, title: 'Select Package', shortTitle: 'Package', icon: 'inventory_2' },
  { num: 3, title: 'Requirements', shortTitle: 'Extras', icon: 'tune' },
];

export default function CostCalculator({
  state,
  onChangeState,
  estimate,
  onDownloadEstimate,
  onRequestQuote,
  whatsappUrl,
  downloadingPdf,
}) {
  const [activeStep, setActiveStep] = useState(1);

  const plotParsed = parsePositiveNumber(state.plotArea, { allowZero: true });
  const plotSqftEquivalent = plotParsed.valid
    ? convertAreaToSqft(plotParsed.value, state.plotUnit)
    : 0;

  const handlePresetChange = (presetId) => {
    const preset = pricingRules.floorPresets.find((p) => p.id === presetId);
    const targetCount = preset?.count ?? (Number(state.customFloorCount) || 1);
    const clamped = Math.max(1, Math.min(pricingRules.maxCustomFloors, targetCount));
    const currentAreas = state.floorAreasRaw;
    const defaultArea = currentAreas[0] || '1200';
    const nextAreas = Array.from({ length: clamped }, (_, idx) => currentAreas[idx] ?? defaultArea);
    onChangeState({
      ...state,
      floorPreset: presetId,
      customFloorCount: clamped,
      floorAreasRaw: nextAreas,
    });
  };

  const handleCustomFloorCount = (rawVal) => {
    const n = parseInt(rawVal, 10);
    if (!Number.isFinite(n)) {
      onChangeState({ ...state, customFloorCount: rawVal });
      return;
    }
    const clamped = Math.max(1, Math.min(pricingRules.maxCustomFloors, n));
    const defaultArea = state.floorAreasRaw[0] || '1200';
    const nextAreas = Array.from({ length: clamped }, (_, idx) => state.floorAreasRaw[idx] ?? defaultArea);
    onChangeState({
      ...state,
      customFloorCount: clamped,
      floorAreasRaw: nextAreas,
    });
  };

  const handleFloorAreaChange = (idx, value) => {
    const next = [...state.floorAreasRaw];
    next[idx] = value;
    onChangeState({ ...state, floorAreasRaw: next });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start pb-20 lg:pb-0">
      {/* Left: 3-Step Calculator */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        {/* Stepper Bar */}
        <div
          role="tablist"
          aria-label="Calculator steps"
          className="grid grid-cols-3 gap-2 sm:gap-3"
        >
          {STEPS.map((step) => {
            const active = activeStep === step.num;
            const completed = activeStep > step.num;
            return (
              <button
                key={step.num}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveStep(step.num)}
                className={`p-3 sm:p-4 rounded-sm border text-left transition-all flex items-center gap-2.5 ${
                  active
                    ? 'bg-architectural-black text-pure-white border-[#CB8905]'
                    : completed
                      ? 'bg-pure-white text-architectural-black border-[#CB8905]/60'
                      : 'bg-pure-white text-graphite-grey border-natural-concrete hover:border-[#CB8905]'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center font-label text-[11px] font-bold ${
                    active
                      ? 'bg-brand-yellow text-architectural-black'
                      : completed
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-warm-ivory text-graphite-grey'
                  }`}
                >
                  {completed ? (
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                      check
                    </span>
                  ) : (
                    step.num
                  )}
                </span>
                <span className="min-w-0">
                  <span className="font-label text-[9.5px] uppercase tracking-wider block opacity-70">
                    Step {step.num}
                  </span>
                  <span className="font-headline text-[12px] sm:text-[14px] font-semibold block">
                    <span className="sm:hidden">{step.shortTitle}</span>
                    <span className="hidden sm:inline">{step.title}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Step Content Panel */}
        <div className="bg-pure-white border border-natural-concrete rounded-sm p-5 sm:p-7 lg:p-8 transition-opacity duration-200">
          {activeStep === 1 && (
            <div className="flex flex-col gap-6">
              <div className="border-b border-light-outline-variant pb-4">
                <h3 className="font-headline text-title-lg text-architectural-black">
                  Step 1 — Project Details
                </h3>
                <p className="font-body text-body-sm text-graphite-grey mt-1">
                  Enter your site location, plot size, project type, and built-up area for each
                  floor. Plot area and built-up area are calculated separately.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[11px] uppercase tracking-[0.14em] text-architectural-black">
                    Project Location *
                  </span>
                  <input
                    id="calc-location"
                    type="text"
                    value={state.location}
                    onChange={(e) => onChangeState({ ...state, location: e.target.value })}
                    placeholder="e.g. Bangalore"
                    className="bg-warm-ivory border border-natural-concrete rounded-sm px-3.5 py-2.5 font-body text-body-sm text-architectural-black focus:border-[#CB8905] focus:outline-none"
                  />
                  {estimate.isNonBangalore && (
                    <span className="font-body text-[11px] text-sky-800">
                      {pricingRules.notices.otherCity}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[11px] uppercase tracking-[0.14em] text-architectural-black">
                    Project Type *
                  </span>
                  <select
                    id="calc-project-type"
                    value={state.projectType}
                    onChange={(e) => onChangeState({ ...state, projectType: e.target.value })}
                    className="bg-warm-ivory border border-natural-concrete rounded-sm px-3.5 py-2.5 font-body text-body-sm text-architectural-black focus:border-[#CB8905] focus:outline-none"
                  >
                    {pricingRules.projectTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[11px] uppercase tracking-[0.14em] text-architectural-black">
                    Plot Area
                  </span>
                  <input
                    id="calc-plot-area"
                    type="number"
                    min={0}
                    max={pricingRules.maxUnrealisticAreaSqft}
                    step="any"
                    inputMode="decimal"
                    value={state.plotArea}
                    onChange={(e) => onChangeState({ ...state, plotArea: e.target.value })}
                    placeholder="e.g. 1200"
                    className={`bg-warm-ivory border rounded-sm px-3.5 py-2.5 font-body text-body-sm text-architectural-black tabular-nums focus:outline-none ${
                      !plotParsed.valid && state.plotArea !== ''
                        ? 'border-error focus:border-error'
                        : 'border-natural-concrete focus:border-[#CB8905]'
                    }`}
                  />
                  {!plotParsed.valid && state.plotArea !== '' && (
                    <span className="font-body text-[11px] text-error">{plotParsed.error}</span>
                  )}
                  {plotParsed.valid && plotParsed.value > 0 && state.plotUnit !== 'sqft' && (
                    <span className="font-body text-[11px] text-graphite-grey">
                      ≈ {formatNumberIN(Math.round(plotSqftEquivalent))} sqft
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[11px] uppercase tracking-[0.14em] text-architectural-black">
                    Plot Area Unit
                  </span>
                  <select
                    id="calc-plot-unit"
                    value={state.plotUnit}
                    onChange={(e) => onChangeState({ ...state, plotUnit: e.target.value })}
                    className="bg-warm-ivory border border-natural-concrete rounded-sm px-3.5 py-2.5 font-body text-body-sm text-architectural-black focus:border-[#CB8905] focus:outline-none"
                  >
                    {pricingRules.areaUnits.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {estimate.isRentalProperty && (
                <div className="bg-amber-50 border border-amber-200 rounded-sm p-3.5 font-body text-[12px] text-amber-950 flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-amber-700 shrink-0 mt-0.5" aria-hidden="true">
                    info
                  </span>
                  <span>{pricingRules.notices.rentalTileRule}</span>
                </div>
              )}

              <div className="pt-4 border-t border-light-outline-variant">
                <FloorAreaInput
                  floorPreset={state.floorPreset}
                  onPresetChange={handlePresetChange}
                  customFloorCount={state.customFloorCount}
                  onCustomFloorCountChange={handleCustomFloorCount}
                  floorAreasRaw={state.floorAreasRaw}
                  onFloorAreaChange={handleFloorAreaChange}
                />
              </div>

              {estimate.isBelowMinArea && (
                <div className="bg-amber-50 border border-amber-300 rounded-sm p-4 font-body text-body-sm text-amber-950 flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[20px] text-amber-700 shrink-0 mt-0.5" aria-hidden="true">
                    warning
                  </span>
                  <span>{pricingRules.notices.belowMinArea}</span>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="inline-flex items-center gap-2 bg-brand-yellow text-architectural-black px-6 py-2.5 rounded-full font-label text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-secondary-gold transition-colors"
                >
                  <span>Next: Select Package</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            </div>
          )}

          {activeStep === 2 && (
            <div className="flex flex-col gap-6">
              <div className="border-b border-light-outline-variant pb-4">
                <h3 className="font-headline text-title-lg text-architectural-black">
                  Step 2 — Select Construction Package
                </h3>
                <p className="font-body text-body-sm text-graphite-grey mt-1">
                  Compare rates and switch packages at any time. Your live estimate updates
                  immediately.
                </p>
              </div>

              <PackageSelector
                selectedPackageId={state.selectedPackageId}
                onSelect={(pkgId) => onChangeState({ ...state, selectedPackageId: pkgId })}
                compact
                showKeyBenefits
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="inline-flex items-center gap-1.5 border border-natural-concrete text-architectural-black px-5 py-2.5 rounded-full font-label text-[11px] uppercase tracking-[0.14em] hover:border-architectural-black transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_back
                  </span>
                  <span>Project Details</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className="inline-flex items-center gap-2 bg-brand-yellow text-architectural-black px-6 py-2.5 rounded-full font-label text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-secondary-gold transition-colors"
                >
                  <span>Next: Requirements</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            </div>
          )}

          {activeStep === 3 && (
            <div className="flex flex-col gap-6">
              <div className="border-b border-light-outline-variant pb-4">
                <h3 className="font-headline text-title-lg text-architectural-black">
                  Step 3 — Construction Requirements
                </h3>
                <p className="font-body text-body-sm text-graphite-grey mt-1">
                  Specify your rooms and extra scope. Requirements are checked directly against{' '}
                  <strong>{estimate.selectedPackage.name}</strong> inclusions and PDF limits.
                </p>
              </div>

              <CustomizationOptions
                requirements={state.requirements}
                onChange={(requirements) => onChangeState({ ...state, requirements })}
                estimate={estimate}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="inline-flex items-center gap-1.5 border border-natural-concrete text-architectural-black px-5 py-2.5 rounded-full font-label text-[11px] uppercase tracking-[0.14em] hover:border-architectural-black transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_back
                  </span>
                  <span>Select Package</span>
                </button>
                <button
                  type="button"
                  onClick={onRequestQuote}
                  className="inline-flex items-center gap-2 bg-architectural-black text-pure-white px-6 py-2.5 rounded-full font-label text-[11px] uppercase tracking-[0.14em] hover:bg-[#CB8905] hover:text-architectural-black transition-colors"
                >
                  <span>Proceed to Quotation Enquiry</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_downward
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Sticky Desktop / Collapsible Mobile Estimate Panel */}
      <div className="lg:col-span-4">
        <EstimateSummary
          estimate={estimate}
          onDownloadEstimate={onDownloadEstimate}
          onRequestQuote={onRequestQuote}
          whatsappUrl={whatsappUrl}
          downloadingPdf={downloadingPdf}
        />
      </div>
    </div>
  );
}
