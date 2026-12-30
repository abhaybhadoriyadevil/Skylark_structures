import pricingRules from '../../data/pricingRules.json';

const TONE_STYLES = {
  positive: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  limit: 'bg-amber-50 text-amber-900 border-amber-200',
  conditional: 'bg-sky-50 text-sky-900 border-sky-200',
  warning: 'bg-orange-50 text-orange-900 border-orange-200',
  custom: 'bg-rose-50 text-rose-900 border-rose-200',
  muted: 'bg-stone-100 text-stone-600 border-stone-200',
};

const TONE_STYLES_DARK = {
  positive: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/70',
  limit: 'bg-amber-950/60 text-amber-200 border-amber-700/70',
  conditional: 'bg-sky-950/60 text-sky-200 border-sky-800/70',
  warning: 'bg-orange-950/60 text-orange-200 border-orange-800/70',
  custom: 'bg-rose-950/60 text-rose-200 border-rose-800/70',
  muted: 'bg-white/5 text-white/60 border-white/15',
};

const TONE_ICONS = {
  positive: 'check_circle',
  limit: 'rule',
  conditional: 'info',
  warning: 'add_circle',
  custom: 'request_quote',
  muted: 'remove_circle_outline',
};

export default function StatusBadge({ status, dark = false, compact = false }) {
  const meta = pricingRules.statusMeta[status] || { label: status, tone: 'muted' };
  const styles = dark ? TONE_STYLES_DARK[meta.tone] : TONE_STYLES[meta.tone];

  return (
    <span
      className={`inline-flex items-center gap-1 border rounded-full font-label uppercase tracking-wider whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[10px]'
      } ${styles}`}
    >
      <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
        {TONE_ICONS[meta.tone] || 'info'}
      </span>
      <span>{meta.label}</span>
    </span>
  );
}
