import { useState } from 'react';
import StatusBadge from './StatusBadge.jsx';

export default function SpecificationAccordion({
  categories = [],
  packageId,
  defaultOpenIds = ['designs-and-drawings', 'civil-construction'],
}) {
  const [openIds, setOpenIds] = useState(() => new Set(defaultOpenIds));

  const toggle = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setOpenIds(new Set(categories.map((c) => c.id)));
  const collapseAll = () => setOpenIds(new Set());

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-end gap-3 mb-1">
        <button
          type="button"
          onClick={expandAll}
          className="font-label text-[10px] uppercase tracking-[0.14em] text-graphite-grey hover:text-architectural-black transition-colors"
        >
          Expand All
        </button>
        <span className="text-natural-concrete">|</span>
        <button
          type="button"
          onClick={collapseAll}
          className="font-label text-[10px] uppercase tracking-[0.14em] text-graphite-grey hover:text-architectural-black transition-colors"
        >
          Collapse All
        </button>
      </div>

      {categories.map((cat) => {
        const isOpen = openIds.has(cat.id);
        return (
          <div
            key={cat.id}
            className="border border-natural-concrete bg-pure-white rounded-sm overflow-hidden"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggle(cat.id)}
              className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-warm-ivory/60 transition-colors"
            >
              <div className="min-w-0">
                <h4 className="font-headline text-title-md text-architectural-black">
                  {cat.title}
                </h4>
                {cat.note && (
                  <p className="font-body text-[12px] text-graphite-grey mt-0.5">{cat.note}</p>
                )}
              </div>
              <span className="flex items-center gap-2 shrink-0">
                <span className="font-label text-[10px] uppercase tracking-wider text-graphite-grey hidden sm:inline">
                  {cat.items.length} {cat.items.length === 1 ? 'item' : 'items'}
                </span>
                <span
                  className={`material-symbols-outlined text-[20px] text-[#CB8905] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </span>
            </button>

            <div
              className={`grid transition-all duration-300 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="border-t border-light-outline-variant divide-y divide-light-outline-variant">
                  {cat.items.map((item) => {
                    const spec = item.values[packageId] || { status: 'not_included', text: '—' };
                    return (
                      <div
                        key={item.id}
                        className="px-5 py-3.5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-start"
                      >
                        <div className="md:col-span-4">
                          <span className="font-body text-body-sm font-semibold text-architectural-black block">
                            {item.label}
                          </span>
                          {item.sublabel && (
                            <span className="font-body text-[11px] text-graphite-grey block mt-0.5">
                              {item.sublabel}
                            </span>
                          )}
                        </div>
                        <div className="md:col-span-5 font-body text-body-sm text-architectural-black/85 leading-relaxed">
                          {spec.text}
                          {spec.tooltip && (
                            <span className="block text-[11px] text-sky-800 mt-1">
                              Note: {spec.tooltip}
                            </span>
                          )}
                        </div>
                        <div className="md:col-span-3 md:flex md:justify-end">
                          <StatusBadge status={spec.status} compact />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
