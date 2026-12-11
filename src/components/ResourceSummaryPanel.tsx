import React, { useState } from 'react';
import { Calculator, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { HERO_CLASSES_ORDER } from '../utils/resourceCalculator';
import type { TotalResourceSummary } from '../utils/resourceCalculator';
import type { AccountInventory, HeroClass } from '../types/gc';

const CLASS_COLORS: Record<string, string> = {
  Assault: '#ef4444',
  Mage: '#a855f7',
  Ranger: '#22c55e',
  Tank: '#3b82f6',
  Healer: '#eab308',
};

interface ResourceSummaryPanelProps {
  summary: TotalResourceSummary;
  inventory?: AccountInventory;
  onUpdateInventory: (patch: Partial<AccountInventory>) => void;
  onUpdateClassEssence: (heroClass: HeroClass, amount: number) => void;
  onUpdateHeroCopy: (heroId: string, amount: number) => void;
}

export const ResourceSummaryPanel: React.FC<ResourceSummaryPanelProps> = ({
  summary,
  inventory,
  onUpdateInventory,
  onUpdateClassEssence,
  onUpdateHeroCopy,
}) => {
  const [expanded, setExpanded] = useState(true);

  const formatDeficit = (missing: number, suffix = '') => {
    if (missing <= 0) {
      return (
        <span style={{ color: '#4ade80', fontWeight: 700 }}>
          OK ✓
        </span>
      );
    }
    return (
      <span style={{ color: '#f87171', fontWeight: 700 }}>
        -{missing.toLocaleString()}
        {suffix}
      </span>
    );
  };

  return (
    <section style={styles.container}>
      <div style={styles.topRow} onClick={() => setExpanded((prev) => !prev)}>
        <div style={styles.titleGroup}>
          <Calculator size={18} color="#38bdf8" />
          <strong>Balanço de Recursos (Faltando para Metas)</strong>
          <span style={styles.badge}>
            {summary.plannedHeroesCount} herói(s) planejado(s)
          </span>
        </div>

        <div style={styles.totalsRow}>
          <span style={styles.metric}>
            Cópias: {formatDeficit(summary.missing.copies, 'x')}
          </span>
          <span style={styles.metric}>
            Growth Cubes: {formatDeficit(summary.missing.growthCubes)}
          </span>
          <span style={styles.metric}>
            Essences: {formatDeficit(summary.missing.growthEssences)}
          </span>
          <span style={styles.metric}>
            Divine Crystals: {formatDeficit(summary.missing.divineCrystals)}
          </span>
          <span style={styles.metric}>
            Gold:{' '}
            {summary.missing.gold <= 0 ? (
              <span style={{ color: '#4ade80', fontWeight: 700 }}>OK ✓</span>
            ) : (
              <span style={{ color: '#f87171', fontWeight: 700 }}>
                -{(summary.missing.gold / 1_000_000).toFixed(1)}M
              </span>
            )}
          </span>
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </div>

      {expanded && (
        <div style={styles.expandedArea}>
          {/* Linha 1: Estoque Geral da Conta vs Necessário */}
          <div>
            <small style={styles.sectionLabel}>
              Estoque Geral da Conta (preencha o que você já possui para calcular o déficit)
            </small>
            <div style={styles.stockGrid}>
              <div style={styles.stockCard}>
                <span style={styles.cardTitle}>Growth Cubes</span>
                <div style={styles.stockInputs}>
                  <label style={styles.miniField}>
                    <span>Tenho:</span>
                    <input
                      type="number"
                      min={0}
                      value={inventory?.growthCubes ?? 0}
                      onChange={(e) =>
                        onUpdateInventory({
                          growthCubes: Math.max(0, Number(e.target.value)),
                        })
                      }
                      style={styles.numInput}
                    />
                  </label>
                  <div style={styles.statLine}>
                    <span>Meta: {summary.required.growthCubes.toLocaleString()}</span>
                    <span>Falta: {formatDeficit(summary.missing.growthCubes)}</span>
                  </div>
                </div>
              </div>

              <div style={styles.stockCard}>
                <span style={styles.cardTitle}>Divine Crystals</span>
                <div style={styles.stockInputs}>
                  <label style={styles.miniField}>
                    <span>Tenho:</span>
                    <input
                      type="number"
                      min={0}
                      value={inventory?.divineCrystals ?? 0}
                      onChange={(e) =>
                        onUpdateInventory({
                          divineCrystals: Math.max(0, Number(e.target.value)),
                        })
                      }
                      style={styles.numInput}
                    />
                  </label>
                  <div style={styles.statLine}>
                    <span>Meta: {summary.required.divineCrystals.toLocaleString()}</span>
                    <span>Falta: {formatDeficit(summary.missing.divineCrystals)}</span>
                  </div>
                </div>
              </div>

              <div style={styles.stockCard}>
                <span style={styles.cardTitle}>Gold (em unidades)</span>
                <div style={styles.stockInputs}>
                  <label style={styles.miniField}>
                    <span>Tenho:</span>
                    <input
                      type="number"
                      min={0}
                      step={100000}
                      value={inventory?.gold ?? 0}
                      onChange={(e) =>
                        onUpdateInventory({
                          gold: Math.max(0, Number(e.target.value)),
                        })
                      }
                      style={styles.numInput}
                    />
                  </label>
                  <div style={styles.statLine}>
                    <span>Meta: {(summary.required.gold / 1_000_000).toFixed(1)}M</span>
                    <span>
                      Falta:{' '}
                      {summary.missing.gold <= 0 ? (
                        <strong style={{ color: '#4ade80' }}>OK ✓</strong>
                      ) : (
                        <strong style={{ color: '#f87171' }}>
                          -{(summary.missing.gold / 1_000_000).toFixed(1)}M
                        </strong>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Linha 2: Growth Essences por Classe */}
          <div>
            <small style={styles.sectionLabel}>
              Growth Essences por Classe (Estoque vs. Necessário)
            </small>
            <div style={styles.breakdownGrid}>
              {HERO_CLASSES_ORDER.map((heroClass) => {
                const bucket = summary.essencesByClass[heroClass];
                return (
                  <div
                    key={heroClass}
                    style={{
                      ...styles.classCard,
                      borderTop: `3px solid ${CLASS_COLORS[heroClass]}`,
                    }}
                  >
                    <strong style={{ color: CLASS_COLORS[heroClass], fontSize: 13 }}>
                      {heroClass}
                    </strong>
                    <label style={styles.miniField}>
                      <span>Tenho:</span>
                      <input
                        type="number"
                        min={0}
                        value={bucket.owned}
                        onChange={(e) =>
                          onUpdateClassEssence(
                            heroClass,
                            Math.max(0, Number(e.target.value))
                          )
                        }
                        style={styles.numInput}
                      />
                    </label>
                    <div style={styles.statLine}>
                      <span>Meta: {bucket.required.toLocaleString()}</span>
                      <span>Falta: {formatDeficit(bucket.missing)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Linha 3: Cópias por Herói */}
          {summary.copiesByHero.length > 0 && (
            <div>
              <small style={styles.sectionLabel}>
                Cópias de Herói (Transcendência + Soul Imprint Cores)
              </small>
              <div style={styles.copiesGrid}>
                {summary.copiesByHero.map((item) => (
                  <div key={item.heroId} style={styles.copyCard}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 13 }}>{item.displayName}</strong>
                      {item.missing === 0 && (
                        <CheckCircle2 size={14} color="#4ade80" />
                      )}
                    </div>
                    <div style={styles.copyControls}>
                      <span>Tenho:</span>
                      <input
                        type="number"
                        min={0}
                        value={item.owned}
                        onChange={(e) =>
                          onUpdateHeroCopy(
                            item.heroId,
                            Math.max(0, Number(e.target.value))
                          )
                        }
                        style={{ ...styles.numInput, width: 54 }}
                      />
                      <span style={{ fontSize: 11, color: '#94a3b8' }}>
                        / {item.required}
                      </span>
                      <span style={{ marginLeft: 'auto', fontSize: 12 }}>
                        {formatDeficit(item.missing, 'x')}
                      </span>
                    </div>
                  </div>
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
    gap: 16,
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
  stockGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
    gap: 10,
  },
  stockCard: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: '10px 12px',
    border: '1px solid #334155',
  },
  cardTitle: {
    display: 'block',
    fontSize: 13,
    fontWeight: 700,
    color: '#38bdf8',
    marginBottom: 8,
  },
  stockInputs: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  miniField: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    fontSize: 12,
    color: '#cbd5e1',
  },
  numInput: {
    backgroundColor: '#1e293b',
    color: '#fff',
    border: '1px solid #475569',
    borderRadius: 6,
    padding: '4px 8px',
    width: 95,
    fontSize: 12,
  },
  statLine: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 12,
    color: '#94a3b8',
    paddingTop: 4,
    borderTop: '1px solid #1e293b',
  },
  breakdownGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
    gap: 10,
  },
  classCard: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: '10px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  copiesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(205px, 1fr))',
    gap: 8,
  },
  copyCard: {
    backgroundColor: '#0f172a',
    border: '1px solid #334155',
    borderRadius: 8,
    padding: '8px 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  copyControls: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    fontSize: 12,
    color: '#cbd5e1',
  },
};