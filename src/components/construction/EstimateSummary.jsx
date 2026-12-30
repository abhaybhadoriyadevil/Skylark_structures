import { useEffect, useRef, useState } from 'react';
import pricingRules from '../../data/pricingRules.json';
import {
  formatINR,
  formatLakhs,
  formatNumberIN,
} from '../../utils/calculateConstructionCost.js';
import WhatsAppIcon from '../WhatsAppIcon.jsx';

function useAnimatedNumber(target, duration = 380) {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || currentRef.current === target) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    const from = currentRef.current;
    const start = performance.now();
    let rafId;

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = from + (target - from) * eased;
      currentRef.current = value;
      setDisplay(value);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return display;
}

export default function EstimateSummary({
  estimate,
  onDownloadEstimate,
  onRequestQuote,
  whatsappUrl,
  downloadingPdf = false,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const animatedTotal = useAnimatedNumber(estimate.estimatedTotal);
  const unitMeta =
    pricingRules.areaUnits.find((u) => u.id === estimate.plotUnit) || pricingRules.areaUnits[0];

  const SummaryBody = (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/15">
        <div>
          <span className="font-label text-[10px] uppercase tracking-[0.2em] text-[#F5D77A] block">
            Live Preliminary Estimate
          </span>
          <h3 className="font-headline text-title-lg text-pure-white font-semibold mt-0.5">
            {estimate.selectedPackage.name}
          </h3>
        </div>
        <span className="font-label text-[12px] text-[#F5D77A] border border-[#CB8905]/50 px-2.5 py-1 rounded-full shrink-0 tabular-nums">
          {formatINR(estimate.ratePerSqft)}/sqft*
        </span>
      </div>

      {/* Warning Pills */}
      {(estimate.isBelowMinArea || estimate.isNonBangalore || estimate.isRentalProperty) && (
        <div className="flex flex-col gap-2">
          {estimate.isBelowMinArea && (
            <div className="bg-amber-950/70 border border-amber-500/60 text-amber-100 rounded-sm p-2.5 font-body text-[11.5px] leading-snug flex items-start gap-2">
              <span className="material-symbols-outlined text-[15px] text-amber-400 shrink-0 mt-0.5" aria-hidden="true">
                warning
              </span>
              <span>
                <strong>Below 3,500 sqft:</strong> Package cost will vary and requires custom
                company confirmation.
              </span>
            </div>
          )}
          {estimate.isNonBangalore && (
            <div className="bg-sky-950/70 border border-sky-500/60 text-sky-100 rounded-sm p-2.5 font-body text-[11.5px] leading-snug flex items-start gap-2">
              <span className="material-symbols-outlined text-[15px] text-sky-400 shrink-0 mt-0.5" aria-hidden="true">
                location_on
              </span>
              <span>
                Published rates are for Bangalore. Local pricing for{' '}
                <strong>{estimate.location}</strong> requires confirmation.
              </span>
            </div>
          )}
          {estimate.isRentalProperty && (
            <div className="bg-white/5 border border-white/20 text-pure-white/85 rounded-sm p-2.5 font-body text-[11.5px] leading-snug flex items-start gap-2">
              <span className="material-symbols-outlined text-[15px] text-[#F5D77A] shrink-0 mt-0.5" aria-hidden="true">
                info
              </span>
              <span>
                Rental property: PDF tile-rate condition applies to tiles only, not the full package
                rate.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Breakdown Rows */}
      <dl className="flex flex-col gap-2 text-[13px] font-body">
        <div className="flex justify-between gap-2">
          <dt className="text-pure-white/65">Location</dt>
          <dd className="text-pure-white font-medium text-right">{estimate.location}</dd>
        </div>
        {estimate.plotArea > 0 && (
          <div className="flex justify-between gap-2">
            <dt className="text-pure-white/65">Plot Area</dt>
            <dd className="text-pure-white font-medium text-right tabular-nums">
              {formatNumberIN(estimate.plotArea)} {unitMeta.id}
            </dd>
          </div>
        )}
        <div className="flex justify-between gap-2">
          <dt className="text-pure-white/65">Floors</dt>
          <dd className="text-pure-white font-medium text-right">{estimate.floorCount}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-pure-white/65">Total Built-up Area</dt>
          <dd className="text-pure-white font-semibold text-right tabular-nums">
            {formatNumberIN(estimate.totalBuiltUpArea)} sqft
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-pure-white/65">Base Construction Cost</dt>
          <dd className="text-pure-white font-semibold text-right tabular-nums">
            {formatINR(estimate.baseConstructionCost)}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-pure-white/65">Confirmed Add-ons</dt>
          <dd className="text-pure-white font-medium text-right tabular-nums">
            {formatINR(estimate.confirmedAdditionalCharges)}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-pure-white/65">Awaiting Quotation</dt>
          <dd className="text-[#F5D77A] font-medium text-right">
            {estimate.pendingQuoteItems.length > 0
              ? `${estimate.pendingQuoteItems.length} item${estimate.pendingQuoteItems.length === 1 ? '' : 's'}`
              : 'None'}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-pure-white/65">Taxes / GST</dt>
          <dd className="text-pure-white/90 text-right">{estimate.taxStatus.label}</dd>
        </div>
      </dl>

      {/* Estimated Total Box */}
      <div className="pt-3 border-t border-[#CB8905]/50">
        <span className="font-label text-[10px] uppercase tracking-[0.18em] text-pure-white/70 block">
          Estimated Base Total
        </span>
        <div className="font-display text-[2rem] leading-tight font-bold text-pure-white tabular-nums mt-1">
          {formatINR(animatedTotal)}
        </div>
        <div className="font-label text-[12px] text-[#F5D77A] tabular-nums">
          {formatLakhs(animatedTotal)}
        </div>
      </div>

      {/* Pending Custom Quote Items Preview */}
      {estimate.pendingQuoteItems.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-sm p-3 text-[11.5px] font-body text-pure-white/80">
          <span className="font-label text-[9.5px] uppercase tracking-wider text-[#F5D77A] block mb-1">
            Custom Quote Required For:
          </span>
          <ul className="list-disc list-inside space-y-0.5">
            {estimate.pendingQuoteItems.slice(0, 5).map((item) => (
              <li key={item.id}>{item.label}</li>
            ))}
            {estimate.pendingQuoteItems.length > 5 && (
              <li>+{estimate.pendingQuoteItems.length - 5} more items</li>
            )}
          </ul>
        </div>
      )}

      {/* Primary Actions */}
      <div className="flex flex-col gap-2.5 pt-1">
        <button
          type="button"
          onClick={onDownloadEstimate}
          disabled={downloadingPdf || estimate.totalBuiltUpArea <= 0}
          className="w-full inline-flex items-center justify-center gap-2 bg-brand-yellow text-architectural-black px-5 py-3 rounded-full font-label text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-secondary-gold transition-colors disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            picture_as_pdf
          </span>
          <span>{downloadingPdf ? 'Generating PDF...' : 'Download Estimate'}</span>
        </button>

        <button
          type="button"
          onClick={onRequestQuote}
          className="w-full inline-flex items-center justify-center gap-2 border border-pure-white/40 text-pure-white px-5 py-2.5 rounded-full font-label text-[11px] uppercase tracking-[0.14em] font-medium hover:border-[#CB8905] hover:text-[#F5D77A] transition-colors"
        >
          <span>Request Detailed Quotation</span>
          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 bg-[#1E8E3E] hover:bg-[#197734] text-pure-white px-5 py-2.5 rounded-full font-label text-[11px] uppercase tracking-[0.14em] font-medium transition-colors"
        >
          <WhatsAppIcon badge={false} className="w-4 h-4 shrink-0" />
          <span>Share on WhatsApp</span>
        </a>
      </div>

      <p className="font-body text-[11px] text-pure-white/60 leading-relaxed pt-1">
        {pricingRules.notices.preliminaryEstimate}
      </p>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Panel */}
      <aside
        aria-label="Live Construction Cost Estimate"
        className="hidden lg:block sticky top-24 bg-architectural-black text-pure-white border border-[#CB8905]/40 rounded-sm p-6 shadow-[0_18px_42px_rgba(23,25,27,0.2)]"
      >
        {SummaryBody}
      </aside>

      {/* Mobile Collapsible Bottom Estimate Bar */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40">
        {mobileOpen && (
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            aria-hidden="true"
          />
        )}
        <div className="relative bg-architectural-black text-pure-white border-t border-[#CB8905] shadow-[0_-8px_32px_rgba(0,0,0,0.35)]">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left"
          >
            <div>
              <span className="font-label text-[9.5px] uppercase tracking-[0.16em] text-[#F5D77A] block">
                {estimate.selectedPackage.name} · {formatNumberIN(estimate.totalBuiltUpArea)} sqft
              </span>
              <span className="font-display text-[1.2rem] font-bold tabular-nums leading-tight">
                {formatINR(animatedTotal)}{' '}
                <span className="font-label text-[11px] font-normal text-[#F5D77A]">
                  ({formatLakhs(animatedTotal)})
                </span>
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-label text-[10px] uppercase tracking-wider text-pure-white border border-white/25 rounded-full px-3 py-1.5 shrink-0">
              <span>{mobileOpen ? 'Close' : 'Details'}</span>
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                {mobileOpen ? 'expand_more' : 'expand_less'}
              </span>
            </span>
          </button>

          {mobileOpen && (
            <div className="max-h-[75svh] overflow-y-auto px-4 pb-6 pt-2 border-t border-white/10">
              {SummaryBody}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
