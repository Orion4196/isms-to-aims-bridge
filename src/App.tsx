import { useEffect, useMemo, useState } from 'react';
import { Layout } from './components/Layout';
import { ClausesBridgeView } from './components/ClausesBridgeView';
import { AnnexCrosswalkView } from './components/AnnexCrosswalkView';
import { NetNewDeltasView } from './components/NetNewDeltasView';
import { ReadinessEstimatorView } from './components/ReadinessEstimatorView';
import readinessData from './data/readinessAssessment.json';
import type { AppView, MaturityLevel, ReadinessArea } from './types/bridge';

const STORAGE_KEY = 'isms_to_aims_readiness_v1';

const DEFAULT_MATURITY: Record<string, MaturityLevel> = {
  'area-1': 'partial',
  'area-2': 'partial',
  'area-3': 'partial',
  'area-4': 'none',
  'area-5': 'none',
  'area-6': 'none',
  'area-7': 'partial',
  'area-8': 'none',
  'area-9': 'none',
  'area-10': 'partial',
};

export function App() {
  const areas = readinessData as ReadinessArea[];
  const [activeView, setActiveView] = useState<AppView>('clauses');

  const [maturityMap, setMaturityMap] = useState<Record<string, MaturityLevel>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return { ...DEFAULT_MATURITY, ...parsed };
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return DEFAULT_MATURITY;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(maturityMap));
    } catch {
      // Ignore storage write errors
    }
  }, [maturityMap]);

  const readinessScore = useMemo(() => {
    const totalWeight = areas.reduce((sum, a) => sum + a.weight, 0);
    if (totalWeight === 0) return 0;
    const earned = areas.reduce((sum, a) => {
      const level = maturityMap[a.id] ?? 'none';
      const mult = level === 'ready' ? 1 : level === 'partial' ? 0.5 : 0;
      return sum + a.weight * mult;
    }, 0);
    return Math.round((earned / totalWeight) * 100);
  }, [areas, maturityMap]);

  const handleUpdateMaturity = (id: string, level: MaturityLevel) => {
    setMaturityMap((prev) => ({ ...prev, [id]: level }));
  };

  const handleApplyPreset = (preset: Record<string, MaturityLevel>) => {
    setMaturityMap(preset);
  };

  return (
    <Layout
      activeView={activeView}
      onSelectView={setActiveView}
      readinessScore={readinessScore}
    >
      {activeView === 'clauses' && <ClausesBridgeView />}
      {activeView === 'crosswalk' && <AnnexCrosswalkView />}
      {activeView === 'deltas' && <NetNewDeltasView />}
      {activeView === 'readiness' && (
        <ReadinessEstimatorView
          areas={areas}
          maturityMap={maturityMap}
          readinessScore={readinessScore}
          onUpdateMaturity={handleUpdateMaturity}
          onApplyPreset={handleApplyPreset}
        />
      )}
    </Layout>
  );
}

export default App;
