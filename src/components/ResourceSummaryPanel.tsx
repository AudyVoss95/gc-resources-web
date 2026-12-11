import React, { useState } from 'react';
import { Calculator, ChevronDown, ChevronUp } from 'lucide-react';
import { HERO_CLASSES_ORDER } from '../utils/resourceCalculator';
import type { TotalResourceSummary } from '../utils/resourceCalculator';

const CLASS_COLORS: Record<string, string> = {
  Assault: '#ef4444',
  Mage: '#a855f7',
  Ranger: '#22c55e',
  Tank: '#3b82f6',
  Healer: '#eab308',
};

interface ResourceSummaryPanelProps {
  summary: TotalResourceSummary;
}

export const ResourceSummaryPanel: React.FC<ResourceSummaryPanelProps> = ({
  summary,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <section style={styles.container}>
      <div style={styles.topRow} onClick={() => setExpanded((prev) => !prev)}>
        <div style={styles.titleGroup}>
          <Calculator size={18} color="#38bdf8" />
          <strong>Calculadora de Farm</strong>
          <span style={styles.badge}>
            {summary.plannedHeroesCount} herói(s) com meta
          </span>
        </div>

        <div style={styles.totalsRow}>
          <span style={styles.metric}>
            Cópias: <strong>{summary.total.copies.toLocaleString()}</strong>
          </span>
          <span style={styles.metric}>
            Growth Cubes:{' '}
            <strong>{summary.total.growthCubes.toLocaleString()}</strong>
          </span>
          <span style={styles.metric}>
            Growth Essences:{' '}
            <strong>{summary.total.growthEssences.toLocaleString()}</strong>
          </span>
          <span style={styles.metric}>
            Divine Crystals:{' '}
            <strong>{summary.total.divineCrystals.toLocaleString()}</strong>
          </span>
          <span style={styles.metric}>
            Gold: <strong>{(summary.total.gold / 1_000_000).toFixed(1)}M</strong>
          </span>
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </div>

      {expanded && (
        <div style={styles.expandedArea}>
          <div>
            <small style={styles.sectionLabel}>
              Growth Essences por Classe (Chaser + Soul Imprint + Descendência)
            </small>
            <div style={styles.breakdownGrid}>
              {HERO_CLASSES_ORDER.map((heroClass) => (
                <div
                  key={heroClass}
                  style={{
                    ...styles.classCard,
                    borderTop: `3px solid ${CLASS_COLORS[heroClass]}`,
                  }}
                >
                  <strong style={{ color: CLASS_COLORS[heroClass], fontSize: 13 }}>
                    {heroClass} Essence
                  </strong>
                  <span style={styles.essenceCount}>
                    {summary.essencesByClass[heroClass].toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {summary.copiesByHero.length > 0 && (
            <div>
              <small style={styles.sectionLabel}>
                Cópias Necessárias por Herói (Transcendência + Cores de SI)
              </small>
              <div style={styles.copiesList}>
                {summary.copiesByHero.map((item) => (
                  <span key={item.heroId} style={styles.copyChip}>
                    {item.displayName}: <strong>{item.copies}x</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    borderRadius: 12,
    padding: '12px 16px',
    marginBottom: 20,
  },
  topRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    cursor: 'pointer',
  },
  titleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 15,
  },
  badge: {
    backgroundColor: '#0f172a',
    color: '#94a3b8',
    fontSize: 12,
    padding: '2px 8px',
    borderRadius: 999,
  },
  totalsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
    fontSize: 13,
    color: '#cbd5e1',
  },
  metric: {
    backgroundColor: '#0f172a',
    padding: '4px 10px',
    borderRadius: 6,
  },
  expandedArea: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    marginTop: 14,
    paddingTop: 14,
    borderTop: '1px solid #334155',
  },
  sectionLabel: {
    display: 'block',
    color: '#94a3b8',
    marginBottom: 8,
    fontSize: 12,
  },
  breakdownGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: 10,
  },
  classCard: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: '10px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  essenceCount: {
    fontSize: 16,
    fontWeight: 700,
    color: '#f8fafc',
  },
  copiesList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
  },
  copyChip: {
    backgroundColor: '#0f172a',
    border: '1px solid #334155',
    borderRadius: 6,
    padding: '4px 10px',
    fontSize: 12,
    color: '#e2e8f0',
  },
};