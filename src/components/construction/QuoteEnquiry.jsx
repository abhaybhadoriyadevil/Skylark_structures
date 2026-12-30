import packagesData from '../../data/constructionPackages.json';
import { formatINRWithLakhs, formatNumberIN } from '../../utils/calculateConstructionCost.js';
import WhatsAppIcon from '../WhatsAppIcon.jsx';

export default function QuoteEnquiry({
  customer,
  onChangeCustomer,
  estimate,
  whatsappUrl,
  onDownloadEstimate,
  downloadingPdf,
}) {
  const c = packagesData.meta.contact;

  const handleSubmit = (e) => {
    e.preventDefault();
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 flex flex-col gap-5">
        <div>
          <span className="font-label text-[11px] uppercase tracking-[0.22em] text-[#F5D77A] font-semibold">
            Contact &amp; Final Quotation
          </span>
          <h3 className="font-headline text-headline-md-mobile sm:text-headline-md text-pure-white mt-2">
            Ready for a Site Inspection &amp; Detailed Quotation?
          </h3>
          <p className="font-body text-body-sm text-dark-on-surface-variant mt-3 leading-relaxed">
            Share your preliminary estimate with Skylark Structures via WhatsApp or download a
            branded PDF estimate to review with your family and architect.
          </p>
        </div>

        <div className="bg-obsidian-surface border border-dark-outline rounded-sm p-5 flex flex-col gap-3 font-body text-body-sm text-pure-white/85">
          <div className="pb-2 border-b border-dark-outline">
            <span className="font-label text-[10px] uppercase tracking-[0.16em] text-[#F5D77A] block">
              {packagesData.meta.legalEntity}
            </span>
            <span className="font-label text-[11px] text-pure-white/70">
              GSTIN: {packagesData.meta.gstin}
            </span>
          </div>
          <a href={c.phoneHref} className="flex items-center gap-2.5 hover:text-[#F5D77A] transition-colors w-fit">
            <span className="material-symbols-outlined text-[18px] text-[#CB8905]" aria-hidden="true">call</span>
            <span>{c.phone}</span>
          </a>
          <a href={c.altPhoneHref} className="flex items-center gap-2.5 hover:text-[#F5D77A] transition-colors w-fit">
            <span className="material-symbols-outlined text-[18px] text-[#CB8905]" aria-hidden="true">call</span>
            <span>{c.altPhone} (Alternative)</span>
          </a>
          <a href={c.emailHref} className="flex items-center gap-2.5 hover:text-[#F5D77A] transition-colors w-fit break-all">
            <span className="material-symbols-outlined text-[18px] text-[#CB8905]" aria-hidden="true">mail</span>
            <span>{c.email}</span>
          </a>
          <p className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[18px] text-[#CB8905] shrink-0 mt-0.5" aria-hidden="true">location_on</span>
            <span>{c.address}</span>
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-obsidian-surface border border-dark-outline rounded-sm p-5 sm:p-8 flex flex-col gap-4"
      >
        <div className="bg-architectural-black border border-[#CB8905]/40 rounded-sm p-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-label text-[10px] uppercase tracking-wider text-[#F5D77A] block">
              Estimate Attached to Enquiry
            </span>
            <span className="font-headline text-title-md text-pure-white">
              {estimate.selectedPackage.name} · {formatNumberIN(estimate.totalBuiltUpArea)} sqft
            </span>
          </div>
          <span className="font-display text-[1.15rem] font-bold text-pure-white tabular-nums">
            {formatINRWithLakhs(estimate.baseConstructionCost)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase tracking-wider text-pure-white">
              Your Name (Optional)
            </span>
            <input
              id="enquiry-name"
              name="customerName"
              type="text"
              value={customer.name}
              onChange={(e) => onChangeCustomer({ ...customer, name: e.target.value })}
              placeholder="Full name"
              className="bg-architectural-black border border-dark-outline rounded-sm px-3.5 py-2.5 text-body-sm text-pure-white placeholder:text-dark-on-surface-variant focus:border-[#CB8905] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase tracking-wider text-pure-white">
              Phone Number (Optional)
            </span>
            <input
              id="enquiry-phone"
              name="customerPhone"
              type="tel"
              value={customer.phone}
              onChange={(e) => onChangeCustomer({ ...customer, phone: e.target.value })}
              placeholder="+91"
              className="bg-architectural-black border border-dark-outline rounded-sm px-3.5 py-2.5 text-body-sm text-pure-white placeholder:text-dark-on-surface-variant focus:border-[#CB8905] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="font-label text-[11px] uppercase tracking-wider text-pure-white">
              Email Address (Optional)
            </span>
            <input
              id="enquiry-email"
              name="customerEmail"
              type="email"
              value={customer.email}
              onChange={(e) => onChangeCustomer({ ...customer, email: e.target.value })}
              placeholder="you@example.com"
              className="bg-architectural-black border border-dark-outline rounded-sm px-3.5 py-2.5 text-body-sm text-pure-white placeholder:text-dark-on-surface-variant focus:border-[#CB8905] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="font-label text-[11px] uppercase tracking-wider text-pure-white">
              Project Notes (Optional)
            </span>
            <textarea
              id="enquiry-notes"
              name="projectNotes"
              rows={3}
              value={customer.notes}
              onChange={(e) => onChangeCustomer({ ...customer, notes: e.target.value })}
              placeholder="Share preferred start timeline, soil conditions, setback notes, or custom requirements..."
              className="bg-architectural-black border border-dark-outline rounded-sm px-3.5 py-2.5 text-body-sm text-pure-white placeholder:text-dark-on-surface-variant focus:border-[#CB8905] focus:outline-none resize-y"
            />
          </label>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#1E8E3E] hover:bg-[#197734] text-pure-white px-6 py-3 rounded-full font-label text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors"
          >
            <WhatsAppIcon badge={false} className="w-4 h-4 shrink-0" />
            <span>Open WhatsApp Enquiry</span>
          </button>
          <button
            type="button"
            onClick={onDownloadEstimate}
            disabled={downloadingPdf || estimate.totalBuiltUpArea <= 0}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-brand-yellow hover:bg-secondary-gold text-architectural-black px-6 py-3 rounded-full font-label text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              download
            </span>
            <span>{downloadingPdf ? 'Generating PDF...' : 'Download Estimate PDF'}</span>
          </button>
        </div>

        <p className="font-body text-[11px] text-dark-on-surface-variant leading-relaxed">
          Clicking <strong>Open WhatsApp Enquiry</strong> opens WhatsApp with a prefilled message
          to <strong>{c.phone}</strong>. No message is sent automatically without your action.
        </p>
      </form>
    </div>
  );
}
