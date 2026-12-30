import { useMemo, useState } from 'react';
import packagesData from '../../data/constructionPackages.json';
import { formatINR } from '../../utils/calculateConstructionCost.js';
import StatusBadge from './StatusBadge.jsx';

export default function PackageComparison({
  comparedIds,
  onChangeComparedIds,
  selectedPackageId,
  onSelectPackage,
}) {
  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [openCategories, setOpenCategories] = useState(
    () => new Set(packagesData.specificationCategories.map((c) => c.id))
  );

  const selectedPackages = useMemo(
    () =>
      comparedIds
        .map((id) => packagesData.packages.find((p) => p.id === id))
        .filter(Boolean),
    [comparedIds]
  );

  const updateSlot = (slotIdx, newPkgId) => {
    const next = [...comparedIds];
    next[slotIdx] = newPkgId;
    onChangeComparedIds(next);
  };

  const addColumn = () => {
    if (comparedIds.length >= 4) return;
    const unused = packagesData.packages.find((p) => !comparedIds.includes(p.id));
    onChangeComparedIds([...comparedIds, unused ? unused.id : packagesData.packages[0].id]);
  };

  const removeColumn = (slotIdx) => {
    if (comparedIds.length <= 2) return;
    onChangeComparedIds(comparedIds.filter((_, idx) => idx !== slotIdx));
  };

  const toggleCategory = (catId) => {
    setOpenCategories((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    return packagesData.specificationCategories
      .map((cat) => {
        const items = cat.items.filter((item) => {
          const texts = selectedPackages.map((p) => item.values[p.id]?.text || '');
          const hasDifference = new Set(texts.map((t) => t.trim().toLowerCase())).size > 1;
          if (showDifferencesOnly && !hasDifference) return false;

          if (!normalizedQuery) return true;
          const haystack = [
            cat.title,
            item.label,
            item.sublabel || '',
            ...texts,
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(normalizedQuery);
        });
        return { ...cat, items };
      })
      .filter((cat) => cat.items.length > 0);
  }, [selectedPackages, showDifferencesOnly, normalizedQuery]);

  const totalVisibleItems = filteredCategories.reduce((sum, c) => sum + c.items.length, 0);

  return (
    <div className="flex flex-col gap-6">
      {/* Toolbar Controls */}
      <div className="bg-pure-white border border-natural-concrete rounded-sm p-4 sm:p-5 flex flex-col gap-4">
        {/* Dropdown selectors for 2–4 packages */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          {comparedIds.map((pkgId, idx) => (
            <div key={`slot-${idx}`} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`compare-select-${idx}`}
                  className="font-label text-[10px] uppercase tracking-[0.16em] text-graphite-grey"
                >
                  Package {idx + 1}
                </label>
                {comparedIds.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeColumn(idx)}
                    aria-label={`Remove package ${idx + 1}`}
                    className="font-label text-[10px] uppercase tracking-wider text-rose-700 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
              <select
                id={`compare-select-${idx}`}
                value={pkgId}
                onChange={(e) => updateSlot(idx, e.target.value)}
                className="w-full bg-warm-ivory border border-natural-concrete rounded-sm px-3 py-2.5 font-body text-body-sm text-architectural-black focus:border-[#CB8905] focus:outline-none"
              >
                {packagesData.packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name} — {formatINR(pkg.ratePerSqft)}/sqft
                  </option>
                ))}
              </select>
            </div>
          ))}

          {comparedIds.length < 4 && (
            <button
              type="button"
              onClick={addColumn}
              className="h-[42px] inline-flex items-center justify-center gap-1.5 border border-dashed border-[#CB8905] text-architectural-black rounded-sm font-label text-[11px] uppercase tracking-[0.14em] hover:bg-warm-ivory transition-colors"
            >
              <span className="material-symbols-outlined text-[16px] text-[#CB8905]" aria-hidden="true">
                add
              </span>
              <span>Add Package</span>
            </button>
          )}
        </div>

        {/* Filter & Search Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
          <div className="inline-flex p-1 bg-warm-ivory border border-natural-concrete rounded-full self-start">
            <button
              type="button"
              onClick={() => setShowDifferencesOnly(false)}
              className={`px-4 py-1.5 rounded-full font-label text-[10px] uppercase tracking-[0.12em] transition-colors ${
                !showDifferencesOnly
                  ? 'bg-architectural-black text-pure-white'
                  : 'text-graphite-grey hover:text-architectural-black'
              }`}
            >
              Show All Specifications
            </button>
            <button
              type="button"
              onClick={() => setShowDifferencesOnly(true)}
              className={`px-4 py-1.5 rounded-full font-label text-[10px] uppercase tracking-[0.12em] transition-colors ${
                showDifferencesOnly
                  ? 'bg-architectural-black text-pure-white'
                  : 'text-graphite-grey hover:text-architectural-black'
              }`}
            >
              Show Differences Only
            </button>
          </div>

          <div className="relative w-full md:w-80">
            <span
              className="material-symbols-outlined text-[18px] text-graphite-grey absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="compare-spec-search"
              name="specSearch"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search specs, brands, tiles..."
              aria-label="Search specifications"
              className="w-full bg-warm-ivory border border-natural-concrete rounded-full pl-9 pr-4 py-2 font-body text-body-sm text-architectural-black placeholder:text-graphite-grey focus:border-[#CB8905] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-body text-graphite-grey">
          <span>
            Showing <strong className="text-architectural-black">{totalVisibleItems}</strong>{' '}
            {totalVisibleItems === 1 ? 'specification row' : 'specification rows'} across{' '}
            {filteredCategories.length}{' '}
            {filteredCategories.length === 1 ? 'category' : 'categories'}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setOpenCategories(new Set(packagesData.specificationCategories.map((c) => c.id)))
              }
              className="font-label text-[10px] uppercase tracking-[0.14em] hover:text-architectural-black"
            >
              Expand All
            </button>
            <span className="text-natural-concrete">|</span>
            <button
              type="button"
              onClick={() => setOpenCategories(new Set())}
              className="font-label text-[10px] uppercase tracking-[0.14em] hover:text-architectural-black"
            >
              Collapse All
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Comparison Matrix */}
      <div className="bg-pure-white border border-natural-concrete rounded-sm overflow-x-auto max-h-[78vh]">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead className="sticky top-0 z-20 bg-architectural-black text-pure-white shadow-sm">
            <tr>
              <th className="sticky left-0 z-30 bg-architectural-black p-4 w-[220px] min-w-[180px] border-r border-white/10 align-bottom">
                <span className="font-label text-[10px] uppercase tracking-[0.18em] text-[#F5D77A] block">
                  Specification
                </span>
                <span className="font-body text-[12px] text-pure-white/70 font-normal mt-1 block">
                  Bangalore rates / sqft*
                </span>
              </th>
              {selectedPackages.map((pkg, idx) => {
                const isSelected = pkg.id === selectedPackageId;
                return (
                  <th
                    key={`${pkg.id}-${idx}`}
                    className={`p-4 min-w-[200px] border-r last:border-r-0 border-white/10 align-top ${
                      isSelected ? 'bg-[#26231C]' : 'bg-architectural-black'
                    }`}
                  >
                    <div className="flex flex-col gap-2">
                      <div>
                        <span className="font-label text-[10px] uppercase tracking-[0.14em] text-[#F5D77A] block">
                          {pkg.categoryId === 'construction-with-interiors'
                            ? 'With Interiors'
                            : 'Construction Only'}
                        </span>
                        <span className="font-headline text-[1.15rem] font-semibold block leading-tight mt-0.5">
                          {pkg.name}
                        </span>
                        <span className="font-display text-[1.4rem] font-bold tabular-nums text-pure-white block mt-1">
                          {formatINR(pkg.ratePerSqft)}
                          <span className="font-label text-[11px] font-normal text-pure-white/70">
                            /sqft*
                          </span>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectPackage(pkg.id)}
                        className={`mt-1 px-3 py-1.5 rounded-full font-label text-[10px] uppercase tracking-[0.14em] transition-colors w-fit ${
                          isSelected
                            ? 'bg-brand-yellow text-architectural-black font-semibold'
                            : 'border border-white/30 text-pure-white hover:border-[#CB8905] hover:text-[#F5D77A]'
                        }`}
                      >
                        {isSelected ? 'Selected' : 'Select Package'}
                      </button>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {filteredCategories.length === 0 ? (
              <tr>
                <td
                  colSpan={selectedPackages.length + 1}
                  className="p-10 text-center font-body text-body-sm text-graphite-grey"
                >
                  No specifications match your current filter. Try clearing the search box or
                  switching to Show All Specifications.
                </td>
              </tr>
            ) : (
              filteredCategories.map((cat) => {
                const isOpen = openCategories.has(cat.id);
                return (
                  <CategoryRows
                    key={cat.id}
                    category={cat}
                    packages={selectedPackages}
                    isOpen={isOpen}
                    onToggle={() => toggleCategory(cat.id)}
                  />
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CategoryRows({ category, packages, isOpen, onToggle }) {
  return (
    <>
      <tr className="bg-warm-ivory border-y border-natural-concrete">
        <td colSpan={packages.length + 1} className="p-0">
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={onToggle}
            className="w-full px-4 py-3 flex items-center justify-between gap-4 text-left hover:bg-[#EFECE4] transition-colors"
          >
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-headline text-[0.98rem] font-semibold text-architectural-black">
                {category.title}
              </span>
              {category.note && (
                <span className="font-body text-[11.5px] text-graphite-grey italic">
                  {category.note}
                </span>
              )}
            </div>
            <span
              className={`material-symbols-outlined text-[19px] text-[#CB8905] shrink-0 transition-transform ${
                isOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            >
              expand_more
            </span>
          </button>
        </td>
      </tr>

      {isOpen &&
        category.items.map((item) => {
          const texts = packages.map((p) => item.values[p.id]?.text || '—');
          const hasDifference = new Set(texts.map((t) => t.trim().toLowerCase())).size > 1;
          return (
            <tr
              key={item.id}
              className={`border-b border-light-outline-variant ${
                hasDifference ? 'bg-[#FFFDF7]' : 'bg-pure-white'
              }`}
            >
              <td
                className={`sticky left-0 z-10 p-3.5 border-r border-light-outline-variant align-top ${
                  hasDifference ? 'bg-[#FFF9EA]' : 'bg-pure-white'
                }`}
              >
                <span className="font-body text-[13px] font-semibold text-architectural-black block leading-snug">
                  {item.label}
                </span>
                {item.sublabel && (
                  <span className="font-body text-[11px] text-graphite-grey block mt-0.5 leading-snug">
                    {item.sublabel}
                  </span>
                )}
              </td>

              {packages.map((pkg, idx) => {
                const cell = item.values[pkg.id] || { status: 'not_included', text: '—' };
                const isExcluded = cell.status === 'not_included';
                return (
                  <td
                    key={`${item.id}-${pkg.id}-${idx}`}
                    title={cell.tooltip || undefined}
                    className={`p-3.5 border-r last:border-r-0 border-light-outline-variant align-top font-body text-[12.5px] leading-relaxed ${
                      isExcluded ? 'text-stone-500' : 'text-architectural-black/90'
                    }`}
                  >
                    <div className="flex flex-col gap-1.5 items-start">
                      <StatusBadge status={cell.status} compact />
                      <span>{cell.text}</span>
                      {cell.tooltip && (
                        <span className="inline-flex items-start gap-1 text-[11px] text-sky-800">
                          <span
                            className="material-symbols-outlined text-[13px] shrink-0 mt-0.5"
                            aria-hidden="true"
                          >
                            help
                          </span>
                          <span>{cell.tooltip}</span>
                        </span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          );
        })}
    </>
  );
}
