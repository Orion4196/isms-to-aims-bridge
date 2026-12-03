import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  Search,
  Layers,
  FileCheck2,
  ArrowRight,
  Filter,
} from 'lucide-react';
import clausesData from '../data/clausesBridge.json';
import type { BridgeClassification, ClauseItem } from '../types/bridge';

type ClassificationFilter = 'All Clauses' | BridgeClassification;

const FILTER_OPTIONS: ClassificationFilter[] = [
  'All Clauses',
  'High Reuse (80%+)',
  'Moderate Adaptation',
  'Net-New Requirement',
];

const CLAUSE_GROUPS = [
  { num: 0, label: 'All Groups' },
  { num: 4, label: '4. Context' },
  { num: 5, label: '5. Leadership' },
  { num: 6, label: '6. Planning' },
  { num: 7, label: '7. Support' },
  { num: 8, label: '8. Operation' },
  { num: 9, label: '9. Evaluation' },
  { num: 10, label: '10. Improvement' },
];

const BADGE_STYLES: Record<
  BridgeClassification,
  { bg: string; text: string; border: string; bar: string }
> = {
  'High Reuse (80%+)': {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    bar: 'bg-emerald-500',
  },
  'Moderate Adaptation': {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    bar: 'bg-indigo-500',
  },
  'Net-New Requirement': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    bar: 'bg-amber-500',
  },
};

export const ClausesBridgeView: React.FC = () => {
  const clauses = clausesData as ClauseItem[];
  const [selectedFilter, setSelectedFilter] = useState<ClassificationFilter>('All Clauses');
  const [selectedGroup, setSelectedGroup] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');

  const counts = useMemo(() => {
    const highReuse = clauses.filter((c) => c.classification === 'High Reuse (80%+)').length;
    const moderate = clauses.filter((c) => c.classification === 'Moderate Adaptation').length;
    const netNew = clauses.filter((c) => c.classification === 'Net-New Requirement').length;
    const avgReuse = Math.round(
      clauses.reduce((acc, c) => acc + c.reusePercentage, 0) / clauses.length
    );
    return {
      total: clauses.length,
      highReuse,
      moderate,
      netNew,
      avgReuse,
    };
  }, [clauses]);

  const filteredClauses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clauses.filter((item) => {
      if (selectedFilter !== 'All Clauses' && item.classification !== selectedFilter) {
        return false;
      }
      if (selectedGroup !== 0 && item.clauseGroupNumber !== selectedGroup) {
        return false;
      }
      if (!q) return true;
      return (
        item.clauseNumber.toLowerCase().includes(q) ||
        item.title42001.toLowerCase().includes(q) ||
        item.clauseGroup.toLowerCase().includes(q) ||
        item.sharedHarmonizedStructure.some((s) => s.toLowerCase().includes(q)) ||
        item.aimsAdditionsAndShifts.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [clauses, selectedFilter, selectedGroup, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Executive Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Avg. ISMS Structural Reuse</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {counts.avgReuse}%
            </span>
            <span className="text-xs text-emerald-700 font-medium">Harmonized Core</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">High Reuse (80%+)</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-700 font-mono tabular-nums">
              {counts.highReuse}
            </span>
            <span className="text-xs text-slate-500">of {counts.total} subclauses</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Moderate Adaptation</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-indigo-700 font-mono tabular-nums">
              {counts.moderate}
            </span>
            <span className="text-xs text-slate-500">AI-extended scope</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Net-New in 42001</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-amber-700 font-mono tabular-nums">
              {counts.netNew}
            </span>
            <span className="text-xs text-slate-500">Clauses 6.1.4 & 8.4</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Primary Classification Toggle */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Classification filter">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Delta Tier:</span>
            </span>
            {FILTER_OPTIONS.map((option) => {
              const active = selectedFilter === option;
              const optionCount =
                option === 'All Clauses'
                  ? counts.total
                  : option === 'High Reuse (80%+)'
                    ? counts.highReuse
                    : option === 'Moderate Adaptation'
                      ? counts.moderate
                      : counts.netNew;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSelectedFilter(option)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    active
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                  }`}
                >
                  <span>{option}</span>
                  <span
                    className={`font-mono text-[11px] px-1.5 py-0.2 rounded-md ${
                      active ? 'bg-slate-700 text-slate-100' : 'bg-white text-slate-500'
                    }`}
                  >
                    {optionCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-64 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clause or keyword..."
              className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Clause Group Quick Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
            <Layers className="w-3.5 h-3.5" />
            <span>Clause:</span>
          </span>
          {CLAUSE_GROUPS.map((grp) => {
            const active = selectedGroup === grp.num;
            return (
              <button
                key={grp.num}
                type="button"
                onClick={() => setSelectedGroup(grp.num)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {grp.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Comparison Cards */}
      {filteredClauses.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            No clauses match your current filter and search query.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedFilter('All Clauses');
              setSelectedGroup(0);
              setSearchQuery('');
            }}
            className="mt-3 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredClauses.map((clause) => {
            const style = BADGE_STYLES[clause.classification];
            return (
              <article
                key={clause.id}
                className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden hover:border-slate-300 transition-colors"
              >
                {/* Card Header */}
                <div className="px-4 sm:px-6 py-4 bg-slate-50/70 border-b border-slate-200/80 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-3">
                    <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-slate-900 text-white font-mono text-xs font-semibold shrink-0">
                      §{clause.clauseNumber}
                    </span>
                    <div>
                      <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                        Clause {clause.clauseGroupNumber}: {clause.clauseGroup}
                      </div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {clause.title42001}
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {/* Reuse Meter */}
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-500">ISMS Reuse</span>
                      <div className="w-20 h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${style.bar}`}
                          style={{ width: `${clause.reusePercentage}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums">
                        {clause.reusePercentage}%
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style.bg} ${style.text} ${style.border}`}
                    >
                      {clause.classification === 'High Reuse (80%+)' && (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      {clause.classification === 'Moderate Adaptation' && (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      {clause.classification === 'Net-New Requirement' && (
                        <PlusCircle className="w-3.5 h-3.5" />
                      )}
                      {clause.classification}
                    </span>
                  </div>
                </div>

                {/* Side-by-Side Comparison Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                  {/* Left: Shared Harmonized Structure */}
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                          Shared Harmonized Structure (ISMS Reuse)
                        </h4>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">
                        27001: {clause.title27001 === 'No ISO/IEC 27001 equivalent' ? 'N/A' : `§${clause.clauseNumber}`}
                      </span>
                    </div>
                    <ul className="space-y-2">
                      {clause.sharedHarmonizedStructure.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right: Exact 42001 Additions / Shifts */}
                  <div className="p-4 sm:p-5 bg-indigo-50/20">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-600" />
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-900">
                          Exact ISO/IEC 42001 Additions & Shifts
                        </h4>
                      </div>
                      <span className="text-[11px] font-mono text-indigo-700">
                        42001 §{clause.clauseNumber}
                      </span>
                    </div>
                    <ul className="space-y-2">
                      {clause.aimsAdditionsAndShifts.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-800">
                          <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Footer: Audit Tip & References */}
                <div className="px-4 sm:px-6 py-3 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="flex items-start sm:items-center gap-2 text-xs text-slate-600">
                    <FileCheck2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5 sm:mt-0" />
                    <span>
                      <strong className="text-slate-800 font-semibold">Auditor Bridge Tip:</strong>{' '}
                      {clause.auditEvidenceTip}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {clause.keyReferences.map((ref) => (
                      <span
                        key={ref}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-mono text-slate-600"
                      >
                        {ref}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
