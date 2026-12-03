export type BridgeClassification =
  | 'High Reuse (80%+)'
  | 'Moderate Adaptation'
  | 'Net-New Requirement';

export interface ClauseItem {
  id: string;
  clauseNumber: string;
  clauseGroup: string;
  clauseGroupNumber: number;
  title42001: string;
  title27001: string;
  classification: BridgeClassification;
  reusePercentage: number;
  sharedHarmonizedStructure: string[];
  aimsAdditionsAndShifts: string[];
  auditEvidenceTip: string;
  keyReferences: string[];
}

export type CrosswalkBadge =
  | 'Direct Parallel'
  | 'Extended Scope'
  | 'Net-New in 42001';

export interface AnnexCrosswalkItem {
  id: string;
  domain42001: string;
  domainTitle42001: string;
  control42001Id: string;
  control42001Title: string;
  control27001Ids: string;
  control27001Theme: string;
  badge: CrosswalkBadge;
  summary: string;
  what27001GivesYou: string[];
  whatYouMustAddFor42001: string[];
  annexBGuidanceRef: string;
  annexBGuidanceNotes: string;
}

export interface ParadigmShiftItem {
  id: string;
  shiftNumber: number;
  title: string;
  fromIsm: {
    label: string;
    subtitle: string;
    pillars: string[];
    description: string;
  };
  toAims: {
    label: string;
    subtitle: string;
    pillars: string[];
    description: string;
  };
  clauseAndControlRefs: string[];
  whyItMatters: string;
  practicalExample: string;
  auditorFocus: string;
}

export type MaturityLevel = 'none' | 'partial' | 'ready';

export interface ReadinessArea {
  id: string;
  category: string;
  title: string;
  iso27001Baseline: string;
  iso42001Target: string;
  weight: number;
  description: string;
  roadmapPhaseIfGap: '30-Day' | '60-Day' | '90-Day';
  gapAction: string;
  deliverable: string;
}

export type AppView = 'clauses' | 'crosswalk' | 'deltas' | 'readiness';
