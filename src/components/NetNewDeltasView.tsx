import React, { useState } from 'react';
import {
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Eye,
  Lightbulb,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import deltasData from '../data/netNewDeltas.json';
import type { ParadigmShiftItem } from '../types/bridge';

export const NetNewDeltasView: React.FC = () => {
  const shifts = deltasData as ParadigmShiftItem[];
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'shift-1': true,
    'shift-2': true,
    'shift-3': true,
    'shift-4': true,
    'shift-5': true,
  });

  const allExpanded = shifts.every((s) => expandedIds[s.id]);

  const toggleCard = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAll = () => {
    const next = !allExpanded;
    const map: Record<string, boolean> = {};
    shifts.forEach((s) => {
      map[s.id] = next;
    });
    setExpandedIds(map);
  };

  return (
    <div className="space-y-6">
      {/* Executive Intro Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm border border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-medium mb-2.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Why ISO 27001 Alone Is Not Enough for AI</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold tracking-tight">
            The 5 Paradigm Shifts from ISMS (27001) to AIMS (42001)
          </h3>
          <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
            A system can pass every ISO/IEC 27001 cybersecurity control—encrypted, access-controlled,
            and patched—yet still fail ISO/IEC 42001 due to algorithmic bias, silent model drift,
            unverified data provenance, or unassessed harm to individuals and society.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleAll}
          className="self-start lg:self-center shrink-0 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition-colors"
        >
          {allExpanded ? 'Collapse Details' : 'Expand All Details'}
        </button>
      </div>

      {/* 5 Paradigm Shift Cards */}
      <div className="space-y-5">
        {shifts.map((shift) => {
          const isOpen = !!expandedIds[shift.id];
          return (
            <section
              key={shift.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden"
            >
              {/* Header Bar */}
              <div className="px-5 py-4 bg-slate-50/80 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-mono text-sm font-bold flex items-center justify-center shrink-0">
                    0{shift.shiftNumber}
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900">{shift.title}</h4>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      {shift.clauseAndControlRefs.map((ref) => (
                        <span
                          key={ref}
                          className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-mono text-indigo-700 font-medium"
                        >
                          {ref}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleCard(shift.id)}
                  className="self-start sm:self-center inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
                >
                  <span>{isOpen ? 'Hide Context' : 'View Examples & Audit Focus'}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Visual From -> To Transformation */}
              <div className="p-5 grid grid-cols-1 lg:grid-cols-11 gap-4 items-stretch">
                {/* From: ISMS */}
                <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      ISO/IEC 27001:2022 Baseline
                    </div>
                    <div className="text-base font-bold text-slate-800 mt-0.5">
                      {shift.fromIsm.label}
                    </div>
                    <div className="text-xs text-slate-500">{shift.fromIsm.subtitle}</div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed">
                      {shift.fromIsm.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-3.5 pt-3 border-t border-slate-200/80">
                    {shift.fromIsm.pillars.map((pillar) => (
                      <span
                        key={pillar}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-xs font-medium text-slate-600"
                      >
                        {pillar}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Arrow Bridge */}
                <div className="lg:col-span-1 flex items-center justify-center py-1">
                  <div className="w-9 h-9 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center rotate-90 lg:rotate-0">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                {/* To: AIMS */}
                <div className="lg:col-span-5 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                      ISO/IEC 42001:2023 Net-New Paradigm
                    </div>
                    <div className="text-base font-bold text-slate-900 mt-0.5">
                      {shift.toAims.label}
                    </div>
                    <div className="text-xs text-indigo-700/80">{shift.toAims.subtitle}</div>
                    <p className="text-xs sm:text-sm text-slate-700 mt-2.5 leading-relaxed">
                      {shift.toAims.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-3.5 pt-3 border-t border-indigo-200/60">
                    {shift.toAims.pillars.map((pillar) => (
                      <span
                        key={pillar}
                        className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-xs font-medium shadow-2xs"
                      >
                        {pillar}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Expandable Executive & Auditor Deep-Dive */}
              {isOpen && (
                <div className="px-5 pb-5 pt-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 mb-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                      <span>Why It Matters</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{shift.whyItMatters}</p>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 mb-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Real-World Gap Scenario</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {shift.practicalExample}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 mb-1.5">
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                      <span>What Auditors Inspect</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{shift.auditorFocus}</p>
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
