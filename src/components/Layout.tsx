import React, { useState } from 'react';
import {
  GitCompareArrows,
  Table2,
  Sparkles,
  ClipboardCheck,
  ShieldCheck,
  Menu,
  X,
  ArrowRight,
  Layers,
} from 'lucide-react';
import type { AppView } from '../types/bridge';

interface LayoutProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  readinessScore: number;
  children: React.ReactNode;
}

interface NavItem {
  id: AppView;
  label: string;
  shortDesc: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'clauses',
    label: 'Clauses 4–10 Bridge',
    shortDesc: 'Harmonized Structure comparison',
    badge: '27 clauses',
    icon: GitCompareArrows,
  },
  {
    id: 'crosswalk',
    label: 'Annex A Crosswalk',
    shortDesc: '27001 [5–8] ↔ 42001 [A.2–A.10]',
    badge: '38 controls',
    icon: Table2,
  },
  {
    id: 'deltas',
    label: 'Net-New AIMS Deltas',
    shortDesc: '5 paradigm shifts from ISMS',
    badge: '5 shifts',
    icon: Sparkles,
  },
  {
    id: 'readiness',
    label: 'Readiness & SoA Estimator',
    shortDesc: '30-60-90 roadmap & export',
    icon: ClipboardCheck,
  },
];

export const Layout: React.FC<LayoutProps> = ({
  activeView,
  onSelectView,
  readinessScore,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((item) => item.id === activeView) ?? NAV_ITEMS[0];

  const handleNavClick = (view: AppView) => {
    onSelectView(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight leading-tight">
              ISMS-to-AIMS Bridge
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              27001:2022 → 42001:2023
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation"
          className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-20 bg-slate-950/60 backdrop-blur-xs pt-16">
          <nav className="bg-slate-900 text-white p-4 space-y-1.5 border-b border-slate-800 shadow-xl">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{item.label}</div>
                    <div className="text-xs text-slate-400 truncate">{item.shortDesc}</div>
                  </div>
                  {item.id === 'readiness' ? (
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-indigo-300">
                      {readinessScore}%
                    </span>
                  ) : item.badge ? (
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-300">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-80 lg:shrink-0 bg-slate-900 text-slate-100 border-r border-slate-800 sticky top-0 h-screen">
        <div className="p-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/90 ring-1 ring-indigo-400/30 flex items-center justify-center shrink-0 shadow-sm">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-white">
                ISMS-to-AIMS Bridge
              </h1>
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-indigo-300 mt-0.5">
                <span>ISO 27001:2022</span>
                <ArrowRight className="w-3 h-3 text-slate-500" />
                <span>42001:2023</span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 pt-5 pb-2">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-2 mb-2">
            Executive GRC Views
          </div>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full group flex items-start gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-300'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-medium truncate">{item.label}</span>
                      {item.id === 'readiness' ? (
                        <span
                          className={`text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded-md tabular-nums ${
                            isActive
                              ? 'bg-indigo-500/80 text-white'
                              : 'bg-slate-800 text-indigo-300'
                          }`}
                        >
                          {readinessScore}%
                        </span>
                      ) : item.badge ? (
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                            isActive
                              ? 'bg-indigo-500/70 text-indigo-50'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {item.badge}
                        </span>
                      ) : null}
                    </div>
                    <p
                      className={`text-[11px] mt-0.5 truncate ${
                        isActive ? 'text-indigo-100' : 'text-slate-400'
                      }`}
                    >
                      {item.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Reference Architecture Card */}
        <div className="mt-auto p-4 space-y-3 border-t border-slate-800">
          <div className="rounded-xl bg-slate-800/70 border border-slate-700/70 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200 mb-2">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>Integration Baseline</span>
            </div>
            <div className="space-y-1.5 text-[11px] text-slate-300">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Harmonized Structure</span>
                <span className="font-mono text-emerald-400">Clauses 4–10</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">42001 Annex A Scope</span>
                <span className="font-mono text-indigo-300">9 Domains / 38</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">27001 Annex A Scope</span>
                <span className="font-mono text-slate-300">4 Themes / 93</span>
              </div>
            </div>
          </div>

          <div className="px-1 flex items-center justify-between text-[11px] text-slate-500">
            <span>Offline GRC Reference</span>
            <span className="font-mono">No API Key Req.</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Executive Context Bar */}
        <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 uppercase tracking-wider">
                <span>ISO/IEC 27001:2022 ISMS</span>
                <ArrowRight className="w-3 h-3" />
                <span>ISO/IEC 42001:2023 AIMS</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
                {activeNav.label}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>AIMS Readiness:</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {readinessScore}%
                </span>
              </div>
              {activeView !== 'readiness' && (
                <button
                  type="button"
                  onClick={() => onSelectView('readiness')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors shadow-xs"
                >
                  <span>Estimate Readiness</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
};
