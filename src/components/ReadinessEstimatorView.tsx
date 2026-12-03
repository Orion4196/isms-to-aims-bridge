import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CircleDashed,
  Clock,
  Download,
  FileJson,
  FileText,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  CalendarDays,
  AlertCircle,
} from 'lucide-react';
import type { MaturityLevel, ReadinessArea } from '../types/bridge';

interface ReadinessEstimatorViewProps {
  areas: ReadinessArea[];
  maturityMap: Record<string, MaturityLevel>;
  readinessScore: number;
  onUpdateMaturity: (id: string, level: MaturityLevel) => void;
  onApplyPreset: (preset: Record<string, MaturityLevel>) => void;
}

const MATURITY_OPTIONS: Array<{
  value: MaturityLevel;
  label: string;
  multiplier: number;
  activeClass: string;
}> = [
  {
    value: 'none',
    label: 'Not Started',
    multiplier: 0,
    activeClass: 'bg-rose-600 text-white border-rose-600 shadow-2xs',
  },
  {
    value: 'partial',
    label: 'In Progress',
    multiplier: 0.5,
    activeClass: 'bg-amber-500 text-white border-amber-500 shadow-2xs',
  },
  {
    value: 'ready',
    label: 'AIMS-Ready',
    multiplier: 1,
    activeClass: 'bg-emerald-600 text-white border-emerald-600 shadow-2xs',
  },
];

function getReadinessTier(score: number): {
  label: string;
  colorClass: string;
  summary: string;
} {
  if (score >= 85) {
    return {
      label: 'Certification-Ready',
      colorClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      summary:
        'Your integrated ISMS/AIMS controls and evidence artifacts are substantially aligned for Stage 1 / Stage 2 certification audit.',
    };
  }
  if (score >= 55) {
    return {
      label: 'Integration Underway',
      colorClass: 'text-indigo-700 bg-indigo-50 border-indigo-200',
      summary:
        'Strong Harmonized Structure foundation; focus next on net-new AI Impact Assessments, ML data provenance, and drift telemetry.',
    };
  }
  if (score >= 25) {
    return {
      label: 'Foundation Building',
      colorClass: 'text-amber-800 bg-amber-50 border-amber-200',
      summary:
        'Core ISO 27001 ISMS processes exist, but AI-specific governance, risk criteria, and Annex A.5/A.7 controls require structured rollout.',
    };
  }
  return {
    label: 'Initial / Discovery',
    colorClass: 'text-rose-700 bg-rose-50 border-rose-200',
    summary:
      'Begin with Day 1–30 foundational steps: AI system discovery, organizational AI role definition, and executive AI policy approval.',
  };
}

export const ReadinessEstimatorView: React.FC<ReadinessEstimatorViewProps> = ({
  areas,
  maturityMap,
  readinessScore,
  onUpdateMaturity,
  onApplyPreset,
}) => {
  const [organizationName, setOrganizationName] = useState('Enterprise ISMS → AIMS Program');
  const [copiedMd, setCopiedMd] = useState(false);

  const tier = getReadinessTier(readinessScore);

  const areaStats = useMemo(() => {
    let readyCount = 0;
    let partialCount = 0;
    let gapCount = 0;
    areas.forEach((a) => {
      const m = maturityMap[a.id] ?? 'none';
      if (m === 'ready') readyCount += 1;
      else if (m === 'partial') partialCount += 1;
      else gapCount += 1;
    });

    // Estimate 38 Annex A controls coverage from readiness score + 27001 direct parallels baseline
    const estimatedControlsReady = Math.round((readinessScore / 100) * 38);
    const estimatedControlsDelta = 38 - estimatedControlsReady;

    return {
      readyCount,
      partialCount,
      gapCount,
      estimatedControlsReady,
      estimatedControlsDelta,
    };
  }, [areas, maturityMap, readinessScore]);

  const roadmapByPhase = useMemo(() => {
    const phases: Array<'30-Day' | '60-Day' | '90-Day'> = ['30-Day', '60-Day', '90-Day'];
    return phases.map((phase) => {
      const phaseAreas = areas.filter((a) => a.roadmapPhaseIfGap === phase);
      const pending = phaseAreas
        .filter((a) => (maturityMap[a.id] ?? 'none') !== 'ready')
        .sort((a, b) => {
          const ma = maturityMap[a.id] ?? 'none';
          const mb = maturityMap[b.id] ?? 'none';
          if (ma !== mb) return ma === 'none' ? -1 : 1; // Not started first
          return b.weight - a.weight;
        });
      const completed = phaseAreas.filter((a) => (maturityMap[a.id] ?? 'none') === 'ready');
      return {
        phase,
        pending,
        completed,
      };
    });
  }, [areas, maturityMap]);

  const handlePreset = (mode: 'reset' | 'typical27001' | 'allReady') => {
    const next: Record<string, MaturityLevel> = {};
    areas.forEach((area) => {
      if (mode === 'reset') {
        next[area.id] = 'none';
      } else if (mode === 'allReady') {
        next[area.id] = 'ready';
      } else {
        // Typical mature ISO 27001 org: partial on shared governance/SDLC/TPRM, none on net-new AIIA/Provenance
        if (['area-1', 'area-2', 'area-3', 'area-7', 'area-10'].includes(area.id)) {
          next[area.id] = 'partial';
        } else {
          next[area.id] = 'none';
        }
      }
    });
    onApplyPreset(next);
  };

  const buildMarkdownReport = (): string => {
    const timestamp = new Date().toISOString().split('T')[0];
    const lines: string[] = [
      `# ISMS-to-AIMS Bridge Readiness & SoA Delta Report`,
      ``,
      `- **Organization / Program:** ${organizationName || 'Enterprise ISMS → AIMS Program'}`,
      `- **Assessment Date:** ${timestamp}`,
      `- **Target Transition:** ISO/IEC 27001:2022 → ISO/IEC 42001:2023`,
      `- **AIMS Integration Readiness Score:** **${readinessScore}%** (${tier.label})`,
      `- **Estimated 42001 Annex A Control Readiness:** ${areaStats.estimatedControlsReady} / 38 controls (${areaStats.estimatedControlsDelta} controls requiring adaptation or net-new build)`,
      ``,
      `## Executive Summary`,
      `${tier.summary}`,
      ``,
      `## Bridge Area Maturity Breakdown (10 Key Areas)`,
      ``,
      `| Area | Category | Weight | Status | 42001 Target |`,
      `| --- | --- | --- | --- | --- |`,
      ...areas.map((a) => {
        const status = maturityMap[a.id] ?? 'none';
        const label =
          status === 'ready' ? 'AIMS-Ready (100%)' : status === 'partial' ? 'In Progress (50%)' : 'Not Started (0%)';
        return `| ${a.title} | ${a.category} | ${a.weight}% | ${label} | ${a.iso42001Target} |`;
      }),
      ``,
      `## Prioritized 30-60-90 Day Integration Roadmap`,
      ``,
    ];

    roadmapByPhase.forEach(({ phase, pending, completed }) => {
      lines.push(`### ${phase} Horizon`);
      if (pending.length === 0) {
        lines.push(`- All ${phase} bridge areas are currently marked **AIMS-Ready**.`);
      } else {
        pending.forEach((item) => {
          const status = maturityMap[item.id] ?? 'none';
          const tag = status === 'none' ? '[CRITICAL GAP]' : '[COMPLETE IN-PROGRESS]';
          lines.push(
            `- ${tag} **${item.title}** (${item.iso42001Target}): ${item.gapAction} _Deliverable: ${item.deliverable}._`
          );
        });
      }
      if (completed.length > 0) {
        lines.push(`- _Verified Ready (${completed.length}):_ ${completed.map((c) => c.title).join(', ')}`);
      }
      lines.push('');
    });

    return lines.join('\n');
  };

  const buildJsonReport = (): string => {
    const payload = {
      reportTitle: 'ISMS-to-AIMS Bridge Readiness & SoA Delta Report',
      organization: organizationName || 'Enterprise ISMS → AIMS Program',
      generatedAt: new Date().toISOString(),
      standardTransition: 'ISO/IEC 27001:2022 -> ISO/IEC 42001:2023',
      readinessScorePercent: readinessScore,
      maturityTier: tier.label,
      estimatedAnnexAControlsReady: areaStats.estimatedControlsReady,
      estimatedAnnexAControlsDelta: areaStats.estimatedControlsDelta,
      areas: areas.map((a) => ({
        id: a.id,
        title: a.title,
        category: a.category,
        weightPercent: a.weight,
        maturity: maturityMap[a.id] ?? 'none',
        iso27001Baseline: a.iso27001Baseline,
        iso42001Target: a.iso42001Target,
        roadmapPhase: a.roadmapPhaseIfGap,
        recommendedAction: a.gapAction,
        deliverable: a.deliverable,
      })),
      roadmap: roadmapByPhase.map((r) => ({
        phase: r.phase,
        pendingActions: r.pending.map((p) => ({
          id: p.id,
          title: p.title,
          status: maturityMap[p.id] ?? 'none',
          action: p.gapAction,
          deliverable: p.deliverable,
        })),
        completedAreas: r.completed.map((c) => c.title),
      })),
    };
    return JSON.stringify(payload, null, 2);
  };

  const triggerDownload = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownReport());
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 2000);
    } catch {
      // Fallback if clipboard unavailable
      triggerDownload(buildMarkdownReport(), 'isms-to-aims-readiness-report.md', 'text/markdown');
    }
  };

  // SVG Radial Gauge calculations
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (readinessScore / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Top Readiness Dashboard Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Radial Gauge */}
        <div className="lg:col-span-4 flex items-center gap-5">
          <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
            <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r={radius}
                stroke="currentColor"
                strokeWidth="9"
                fill="transparent"
                className="text-slate-100"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                stroke="currentColor"
                strokeWidth="9"
                fill="transparent"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="text-indigo-600 transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {readinessScore}%
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Readiness
              </span>
            </div>
          </div>

          <div>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${tier.colorClass}`}
            >
              {tier.label}
            </span>
            <h3 className="text-base font-bold text-slate-900 mt-1.5">
              AIMS Integration Score
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{tier.summary}</p>
          </div>
        </div>

        {/* SoA Delta Breakdown */}
        <div className="lg:col-span-4 grid grid-cols-3 gap-2.5 border-y lg:border-y-0 lg:border-x border-slate-200 py-4 lg:py-0 lg:px-6">
          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-3 text-center">
            <div className="text-xl font-bold font-mono text-emerald-700 tabular-nums">
              {areaStats.readyCount}
            </div>
            <div className="text-[11px] font-medium text-emerald-800 mt-0.5">AIMS-Ready</div>
          </div>
          <div className="rounded-xl bg-amber-50/70 border border-amber-200/70 p-3 text-center">
            <div className="text-xl font-bold font-mono text-amber-700 tabular-nums">
              {areaStats.partialCount}
            </div>
            <div className="text-[11px] font-medium text-amber-800 mt-0.5">In Progress</div>
          </div>
          <div className="rounded-xl bg-rose-50/70 border border-rose-200/70 p-3 text-center">
            <div className="text-xl font-bold font-mono text-rose-700 tabular-nums">
              {areaStats.gapCount}
            </div>
            <div className="text-[11px] font-medium text-rose-800 mt-0.5">Not Started</div>
          </div>
          <div className="col-span-3 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between text-xs">
            <span className="text-slate-600">Est. 42001 Annex A Coverage:</span>
            <span className="font-mono font-semibold text-slate-900">
              {areaStats.estimatedControlsReady} / 38 controls
            </span>
          </div>
        </div>

        {/* Export & Scenario Controls */}
        <div className="lg:col-span-4 space-y-3">
          <div>
            <label
              htmlFor="org-program-name"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1"
            >
              Report Label / Organization
            </label>
            <input
              id="org-program-name"
              type="text"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              className="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  buildMarkdownReport(),
                  'isms-to-aims-readiness-report.md',
                  'text/markdown'
                )
              }
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium whitespace-nowrap transition-colors"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>Export .MD</span>
              <Download className="w-3 h-3 opacity-70 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  buildJsonReport(),
                  'isms-to-aims-readiness-report.json',
                  'application/json'
                )
              }
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium whitespace-nowrap transition-colors"
            >
              <FileJson className="w-3.5 h-3.5 shrink-0" />
              <span>Export .JSON</span>
              <Download className="w-3 h-3 opacity-70 shrink-0" />
            </button>

            <button
              type="button"
              onClick={handleCopyMarkdown}
              title="Copy Markdown summary to clipboard"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium whitespace-nowrap transition-colors"
            >
              {copiedMd ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: 10 Key Bridge Areas Checklist + Dynamic 30-60-90 Day Roadmap */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Maturity Checklist */}
        <div className="xl:col-span-7 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                10-Point ISMS-to-AIMS Bridge Self-Assessment
              </h3>
              <p className="text-xs text-slate-500">
                Select your current maturity across each weighted bridge area to calculate SoA gaps.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handlePreset('typical27001')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-medium whitespace-nowrap transition-colors"
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>Simulate Mature 27001 Org</span>
              </button>
              <button
                type="button"
                onClick={() => handlePreset('reset')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium whitespace-nowrap transition-colors"
              >
                <RotateCcw className="w-3 h-3 shrink-0" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {areas.map((area, index) => {
              const current = maturityMap[area.id] ?? 'none';
              return (
                <div
                  key={area.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs hover:border-slate-300 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-400">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-medium text-slate-600">
                          {area.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-[11px] font-mono font-medium text-indigo-700">
                          Weight: {area.weight}%
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-600">
                          {area.roadmapPhaseIfGap}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">{area.title}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{area.description}</p>
                    </div>

                    {/* Maturity Selector */}
                    <div
                      className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 shrink-0 self-start"
                      role="group"
                      aria-label={`Maturity for ${area.title}`}
                    >
                      {MATURITY_OPTIONS.map((opt) => {
                        const isSelected = current === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => onUpdateMaturity(area.id, opt.value)}
                            className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                              isSelected
                                ? opt.activeClass
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Baseline vs Target Footer */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div className="text-slate-500">
                      <span className="font-semibold text-slate-700">27001 Baseline:</span>{' '}
                      {area.iso27001Baseline}
                    </div>
                    <div className="text-indigo-700 sm:text-right">
                      <span className="font-semibold">42001 Target:</span> {area.iso42001Target}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Dynamic 30-60-90 Day Integration Roadmap */}
        <div className="xl:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-indigo-600" />
                <span>Prioritized 30-60-90 Day Roadmap</span>
              </h3>
              <p className="text-xs text-slate-500">
                Auto-sequenced from your current bridge gaps and deliverables.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {roadmapByPhase.map(({ phase, pending, completed }) => {
              const phaseTitle =
                phase === '30-Day'
                  ? 'Days 1–30: AI Discovery & Governance Foundation'
                  : phase === '60-Day'
                    ? 'Days 31–60: Impact Assessment, Risk & SoA Delta'
                    : 'Days 61–90: Data Provenance, TPRM & Integrated Audit';

              return (
                <div
                  key={phase}
                  className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden"
                >
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-indigo-600" />
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">{phaseTitle}</h4>
                    </div>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600 whitespace-nowrap shrink-0">
                      {pending.length} open
                    </span>
                  </div>

                  <div className="p-4 space-y-3">
                    {pending.length === 0 ? (
                      <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>All {phase} milestones are marked AIMS-Ready.</span>
                      </div>
                    ) : (
                      pending.map((item) => {
                        const status = maturityMap[item.id] ?? 'none';
                        return (
                          <div
                            key={item.id}
                            className="rounded-lg border border-slate-200/90 p-3 space-y-1.5 bg-slate-50/50"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900">{item.title}</span>
                              {status === 'none' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-semibold shrink-0">
                                  <AlertCircle className="w-3 h-3" />
                                  Critical Gap
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold shrink-0">
                                  <CircleDashed className="w-3 h-3" />
                                  Finish In-Progress
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {item.gapAction}
                            </p>
                            <div className="text-[11px] text-indigo-700 font-medium pt-0.5">
                              Deliverable: {item.deliverable}
                            </div>
                          </div>
                        );
                      })
                    )}

                    {completed.length > 0 && pending.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-slate-700">Ready:</strong>{' '}
                          {completed.map((c) => c.title).join(' · ')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
