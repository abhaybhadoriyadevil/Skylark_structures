import { SERVICES } from '../data/skylarkData.js';

export default function ServicesSection() {
  return (
    <section
      id="services"
      className="bg-architectural-black text-pure-white py-section-mobile lg:py-section-desktop"
    >
      <div className="max-w-[1600px] mx-auto px-page-margin-mobile lg:px-page-margin-desktop">
        <div className="mb-gutter-2xl">
          <span className="font-label text-label-md uppercase tracking-widest text-brand-yellow block mb-gutter-sm">
            03 / SERVICES
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-pure-white text-balance">
            Beyond Materials.
            <br />
            We Build.
          </h2>
        </div>

        <div className="border-t border-dark-outline divide-y divide-dark-outline">
          {SERVICES.map((svc) => (
            <a
              key={svc.num}
              href="#contact"
              className="group py-gutter-lg grid grid-cols-1 lg:grid-cols-12 items-center gap-gutter-md hover:border-brand-yellow transition-colors"
            >
              <span className="lg:col-span-1 font-label text-label-md text-brand-yellow">
                {svc.num}
              </span>
              <h3 className="lg:col-span-4 font-headline text-headline-md-mobile lg:text-title-lg text-pure-white group-hover:text-brand-yellow transition-colors">
                {svc.title}
              </h3>
              <p className="lg:col-span-5 font-body text-body-md text-dark-on-surface-variant">
                {svc.desc}
              </p>
              <span className="lg:col-span-2 flex items-center lg:justify-end gap-gutter-xs font-label text-label-sm uppercase text-pure-white group-hover:text-brand-yellow">
                <span>View Service</span>
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  arrow_outward
                </span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
