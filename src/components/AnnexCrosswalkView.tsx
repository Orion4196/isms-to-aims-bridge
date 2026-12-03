import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  CheckCircle2,
  PlusCircle,
  BookOpen,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import crosswalkData from '../data/annexCrosswalk.json';
import type { AnnexCrosswalkItem, CrosswalkBadge } from '../types/bridge';

const DOMAINS = [
  { id: 'ALL', label: 'All Domains (38)' },
  { id: 'A.2', label: 'A.2 AI Policies' },
  { id: 'A.3', label: 'A.3 Internal Org' },
  { id: 'A.4', label: 'A.4 AI Resources' },
  { id: 'A.5', label: 'A.5 Impact Assessment' },
  { id: 'A.6', label: 'A.6 AI Life Cycle' },
  { id: 'A.7', label: 'A.7 Data for AI' },
  { id: 'A.8', label: 'A.8 Interested Parties' },
  { id: 'A.9', label: 'A.9 Use of AI' },
  { id: 'A.10', label: 'A.10 Third-Party & Customers' },
];

const BADGE_OPTIONS: Array<'ALL' | CrosswalkBadge> = [
  'ALL',
  'Direct Parallel',
  'Extended Scope',
  'Net-New in 42001',
];

const THEME_OPTIONS = [
  { id: 'ALL', label: 'All 27001 Themes' },
  { id: '5', label: 'Theme 5: Organizational' },
  { id: '6', label: 'Theme 6: People' },
  { id: '8', label: 'Theme 8: Technological' },
  { id: 'NONE', label: 'No 27001 Counterpart' },
];

const BADGE_CLASSES: Record<CrosswalkBadge, string> = {
  'Direct Parallel': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Extended Scope': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Net-New in 42001': 'bg-amber-50 text-amber-800 border-amber-200',
};

export const AnnexCrosswalkView: React.FC = () => {
  const items = crosswalkData as AnnexCrosswalkItem[];
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('ALL');
  const [badgeFilter, setBadgeFilter] = useState<'ALL' | CrosswalkBadge>('ALL');
  const [themeFilter, setThemeFilter] = useState('ALL');
  const [selectedItem, setSelectedItem] = useState<AnnexCrosswalkItem | null>(null);

  const stats = useMemo(() => {
    return {
      total: items.length,
      direct: items.filter((i) => i.badge === 'Direct Parallel').length,
      extended: items.filter((i) => i.badge === 'Extended Scope').length,
      netNew: items.filter((i) => i.badge === 'Net-New in 42001').length,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (domainFilter !== 'ALL' && item.domain42001 !== domainFilter) return false;
      if (badgeFilter !== 'ALL' && item.badge !== badgeFilter) return false;
      if (themeFilter !== 'ALL') {
        if (themeFilter === 'NONE') {
          if (!item.control27001Ids.startsWith('None')) return false;
        } else {
          const regex = new RegExp(`\\b${themeFilter}\\.`);
          if (!regex.test(item.control27001Ids)) return false;
        }
      }
      if (!q) return true;
      return (
        item.control42001Id.toLowerCase().includes(q) ||
        item.control42001Title.toLowerCase().includes(q) ||
        item.domainTitle42001.toLowerCase().includes(q) ||
        item.control27001Ids.toLowerCase().includes(q) ||
        item.control27001Theme.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.annexBGuidanceRef.toLowerCase().includes(q)
      );
    });
  }, [items, search, domainFilter, badgeFilter, themeFilter]);

  const selectedIndex = useMemo(() => {
    if (!selectedItem) return -1;
    return filteredItems.findIndex((i) => i.id === selectedItem.id);
  }, [filteredItems, selectedItem]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedItem(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigateDrawer = (dir: -1 | 1) => {
    if (selectedIndex < 0) return;
    const nextIdx = selectedIndex + dir;
    if (nextIdx >= 0 && nextIdx < filteredItems.length) {
      setSelectedItem(filteredItems[nextIdx]);
    }
  };

  return (
    <div className="space-y-5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Total 42001 Annex A Controls</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {stats.total}
            </span>
            <span className="text-xs text-slate-500">across A.2–A.10</span>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Direct Parallel</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-700 font-mono tabular-nums">
              {stats.direct}
            </span>
            <span className="text-xs text-slate-500">immediate ISMS leverage</span>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Extended Scope</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-indigo-700 font-mono tabular-nums">
              {stats.extended}
            </span>
            <span className="text-xs text-slate-500">27001 control + AI deltas</span>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Net-New in 42001</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-amber-700 font-mono tabular-nums">
              {stats.netNew}
            </span>
            <span className="text-xs text-slate-500">A.5, A.7.4–7.5, A.9.4</span>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search control ID (A.6.2.8, 8.15), provenance, supplier..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>

          {/* 42001 Domain Select */}
          <div className="md:col-span-4">
            <select
              aria-label="Filter by ISO 42001 Annex A Domain"
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 text-slate-700"
            >
              {DOMAINS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* 27001 Theme Select */}
          <div className="md:col-span-3">
            <select
              aria-label="Filter by ISO 27001 Annex A Theme"
              value={themeFilter}
              onChange={(e) => setThemeFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 text-slate-700"
            >
              {THEME_OPTIONS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Badge Filter Pills + Results count */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Mapping Type:</span>
            </span>
            {BADGE_OPTIONS.map((badge) => {
              const active = badgeFilter === badge;
              return (
                <button
                  key={badge}
                  type="button"
                  onClick={() => setBadgeFilter(badge)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {badge === 'ALL' ? 'All Types' : badge}
                </button>
              );
            })}
          </div>

          <div className="text-xs text-slate-500">
            Showing <span className="font-mono font-semibold text-slate-800">{filteredItems.length}</span> of{' '}
            <span className="font-mono">{items.length}</span> controls · Click any row for Annex B gap details
          </div>
        </div>
      </div>

      {/* Crosswalk Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4 w-24">42001 ID</th>
                <th className="py-3 px-4">ISO/IEC 42001:2023 Control & Domain</th>
                <th className="py-3 px-4">ISO/IEC 27001:2022 Counterpart</th>
                <th className="py-3 px-4 w-44">Mapping Classification</th>
                <th className="py-3 px-4 w-32 text-right whitespace-nowrap">Annex B Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500 text-sm">
                    No Annex A controls match your filters.{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setDomainFilter('ALL');
                        setBadgeFilter('ALL');
                        setThemeFilter('ALL');
                      }}
                      className="text-indigo-600 font-medium hover:underline ml-1"
                    >
                      Reset filters
                    </button>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isSelected = selectedItem?.id === item.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-indigo-50/70'
                          : 'hover:bg-slate-50/90'
                      }`}
                    >
                      <td className="py-3.5 px-4 align-top">
                        <span className="inline-block font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-900 text-white">
                          {item.control42001Id}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="text-[11px] font-medium text-indigo-600">
                          {item.domain42001} · {item.domainTitle42001}
                        </div>
                        <div className="font-semibold text-slate-900 mt-0.5">
                          {item.control42001Title}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                          {item.summary}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-mono text-xs font-semibold text-slate-800">
                          {item.control27001Ids}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {item.control27001Theme}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
                            BADGE_CLASSES[item.badge]
                          }`}
                        >
                          {item.badge}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <span className="inline-block font-mono text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap">
                          {item.annexBGuidanceRef}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-Over Detail Drawer */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
          onClick={() => setSelectedItem(null)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={`Control ${selectedItem.control42001Id} details`}
            className="w-full max-w-xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="px-6 py-5 bg-slate-900 text-white flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-600 text-white">
                    {selectedItem.control42001Id}
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      BADGE_CLASSES[selectedItem.badge]
                    }`}
                  >
                    {selectedItem.badge}
                  </span>
                </div>
                <h3 className="text-lg font-bold mt-2 leading-snug">
                  {selectedItem.control42001Title}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  {selectedItem.domain42001} · {selectedItem.domainTitle42001}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close detail drawer"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Crosswalk Link Pill */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Closest ISO/IEC 27001:2022 Control(s)
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5 font-mono">
                    {selectedItem.control27001Ids}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {selectedItem.control27001Theme}
                  </div>
                </div>
                <ArrowLeftRight className="w-5 h-5 text-indigo-500 shrink-0" />
              </div>

              {/* Summary */}
              <p className="text-sm text-slate-700 leading-relaxed">{selectedItem.summary}</p>

              {/* Section 1: What 27001 already gives you */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>What ISO 27001:2022 Already Gives You</span>
                </div>
                <ul className="space-y-2">
                  {selectedItem.what27001GivesYou.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Section 2: What you must add for 42001 */}
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-900 mb-2.5">
                  <PlusCircle className="w-4 h-4 text-indigo-600" />
                  <span>What You Must Add for ISO 42001:2023</span>
                </div>
                <ul className="space-y-2">
                  {selectedItem.whatYouMustAddFor42001.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Section 3: Annex B Guidance */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700">
                    <BookOpen className="w-4 h-4 text-slate-600" />
                    <span>Implementation Guidance</span>
                  </div>
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-indigo-700">
                    {selectedItem.annexBGuidanceRef}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {selectedItem.annexBGuidanceNotes}
                </p>
              </div>
            </div>

            {/* Drawer Footer Navigation */}
            <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <button
                type="button"
                disabled={selectedIndex <= 0}
                onClick={() => handleNavigateDrawer(-1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <span className="text-xs font-mono text-slate-500">
                {selectedIndex + 1} / {filteredItems.length}
              </span>
              <button
                type="button"
                disabled={selectedIndex < 0 || selectedIndex >= filteredItems.length - 1}
                onClick={() => handleNavigateDrawer(1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
