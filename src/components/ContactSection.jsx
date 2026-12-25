import { useState } from 'react';

const FIELD_CLASS =
  'w-full min-w-0 bg-architectural-black border border-dark-outline px-3 py-2.5 sm:px-gutter-md rounded-none text-[13px] sm:text-body-sm text-pure-white placeholder:text-dark-on-surface-variant focus:border-brand-yellow focus:outline-none';

const LABEL_CLASS =
  'font-label text-[11px] sm:text-label-sm uppercase tracking-wider text-pure-white';

export default function ContactSection() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      className="bg-architectural-black text-pure-white py-10 sm:py-12 lg:py-16 border-t border-brand-yellow"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-page-margin-mobile lg:px-page-margin-desktop grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 sm:gap-6">
          <div>
            <h2 className="font-display text-[1.6rem] leading-tight sm:text-headline-md-mobile lg:text-headline-md text-pure-white text-balance mb-2.5 sm:mb-3">
              Let&apos;s Build Something Extraordinary.
            </h2>
            <p className="font-body text-[13px] sm:text-body-sm lg:text-body-md text-dark-on-surface-variant text-pretty max-w-md leading-relaxed">
              Share your project scope, material requirements, or architectural drawings. Enquiries
              are routed directly to the Skylark Structures engineering and procurement desk.
            </p>
          </div>
          <div className="border-t border-dark-outline pt-3 sm:pt-4 flex flex-col gap-1 font-body text-[12px] sm:text-body-sm text-dark-on-surface-variant">
            <p>Email: enquiries@skylarkstructures.com (Configurable)</p>
            <p>WhatsApp Business &amp; CRM Integration Ready</p>
          </div>
        </div>

        {submitted ? (
          <div className="lg:col-span-7 bg-obsidian-surface border border-brand-yellow p-6 sm:p-10 flex flex-col justify-center gap-4">
            <span className="font-label text-label-sm uppercase tracking-widest text-brand-yellow">
              Enquiry Received
            </span>
            <h3 className="font-headline text-title-lg sm:text-headline-md text-pure-white">
              Thank you for reaching out to Skylark Structures.
            </h3>
            <p className="font-body text-body-sm sm:text-body-md text-dark-on-surface-variant">
              Our engineering and procurement desk will review your requirements and respond shortly.
            </p>
            <div>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="inline-flex items-center gap-gutter-sm border border-brand-yellow text-brand-yellow px-5 py-2.5 font-label text-label-sm uppercase tracking-widest hover:bg-brand-yellow hover:text-architectural-black transition-colors"
              >
                <span>Submit Another Enquiry</span>
              </button>
            </div>
          </div>
        ) : (
          <form
            id="quote-form"
            onSubmit={handleSubmit}
            className="lg:col-span-7 w-full min-w-0 bg-obsidian-surface border border-dark-outline p-4 sm:p-5 lg:p-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5"
          >
            <label className="flex flex-col gap-1 min-w-0">
              <span className={LABEL_CLASS}>Full Name *</span>
              <input
                id="quote-full-name"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                placeholder="Your full name"
                className={FIELD_CLASS}
              />
            </label>
            <label className="flex flex-col gap-1 min-w-0">
              <span className={LABEL_CLASS}>Mobile Number *</span>
              <input
                id="quote-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                inputMode="tel"
                placeholder="+91 00000 00000"
                className={FIELD_CLASS}
              />
            </label>
            <label className="flex flex-col gap-1 min-w-0">
              <span className={LABEL_CLASS}>Email Address *</span>
              <input
                id="quote-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                inputMode="email"
                placeholder="you@company.com"
                className={FIELD_CLASS}
              />
            </label>
            <label className="flex flex-col gap-1 min-w-0">
              <span className={LABEL_CLASS}>City *</span>
              <input
                id="quote-city"
                name="city"
                type="text"
                autoComplete="address-level2"
                required
                placeholder="Project city"
                className={FIELD_CLASS}
              />
            </label>
            <label className="flex flex-col gap-1 min-w-0">
              <span className={LABEL_CLASS}>Project Type</span>
              <select
                id="quote-project-type"
                name="projectType"
                className={`${FIELD_CLASS} truncate`}
              >
                <option>Residential Construction</option>
                <option>Commercial Construction</option>
                <option>Interior Design</option>
                <option>Material Supply Only</option>
                <option>Renovation &amp; Remodeling</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 min-w-0">
              <span className={LABEL_CLASS}>Product Category</span>
              <select
                id="quote-category"
                name="category"
                className={`${FIELD_CLASS} truncate`}
              >
                <option>All Categories / Turnkey</option>
                <option>Construction Materials</option>
                <option>Paints &amp; Waterproofing</option>
                <option>Hardware &amp; Tools</option>
                <option>Electrical &amp; Plumbing</option>
                <option>Flooring, Ceiling &amp; Bathroom</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2 min-w-0">
              <span className={LABEL_CLASS}>Project Description</span>
              <textarea
                id="quote-description"
                name="description"
                rows={2}
                placeholder="Share plot area, timeline, or material quantities..."
                className={FIELD_CLASS}
              />
            </label>
            <label className="sm:col-span-2 flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                id="quote-consent"
                name="consent"
                type="checkbox"
                required
                className="mt-0.5 shrink-0 bg-architectural-black border-dark-outline text-brand-yellow accent-[#FFD54F] rounded-none w-4 h-4"
              />
              <span className="font-body text-[12px] sm:text-body-sm leading-snug text-dark-on-surface-variant">
                I consent to Skylark Structures Constructions receiving this enquiry via email/CRM
                to prepare a project quote.
              </span>
            </label>
            <div className="sm:col-span-2 flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-gutter-md pt-2">
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-yellow text-architectural-black px-5 py-2.5 font-label text-[11px] sm:text-label-sm uppercase tracking-widest whitespace-nowrap hover:bg-secondary-gold transition-colors"
              >
                <span>Request a Quote</span>
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  arrow_outward
                </span>
              </button>
              <a
                href="#contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-pure-white/40 text-pure-white px-5 py-2.5 font-label text-[11px] sm:text-label-sm uppercase tracking-widest whitespace-nowrap hover:border-brand-yellow hover:text-brand-yellow transition-colors"
              >
                <span
                  className="material-symbols-outlined text-brand-yellow text-body-sm"
                  aria-hidden="true"
                >
                  chat
                </span>
                <span>Enquire on WhatsApp</span>
              </a>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
