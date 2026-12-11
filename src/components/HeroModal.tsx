import React from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { getHeroIconUrl } from '../data/heroes';
import { calculateHeroNeed } from '../utils/resourceCalculator';
import type {
  AccessorySet,
  ArtifactType,
  HeroBuild,
  HeroDefinition,
  HeroProgress,
} from '../types/gc';

const TRAIT_LABELS: Record<string, string> = {
  CritChance: 'Crit Chance',
  SkillCooldownReduction: 'CDR',
  BasicAtkSpeedIncrease: 'Atk Speed',
  BasicAtkDamageReduction: 'Basic DMG Red.',
  SkillAtkDamageReduction: 'Skill DMG Red.',
  BasicAtkDamageIncrease: 'Basic DMG Inc.',
  SkillAtkDamageIncrease: 'Skill DMG Inc.',
  TrueDamageIncrease: 'True DMG Inc.',
  HealingReceivedIncrease: 'Healing Rec.',
  ElevatedPower: 'Elevated Power',
  LongLife: 'Long Life',
  Helper: 'Helper',
  PrayerOfBlessing: 'Prayer of Blessing',
  InvisibleHand: 'Invisible Hand',
  DivineProtection: 'Divine Protection',
  PureLuck: 'Pure Luck',
  BreathOfLife: 'Breath of Life',
  Connection: 'Fate / Connection',
  Impulse: 'Impulse',
  PersistentExecutioner: 'Executioner',
  SoulHealer: 'Soul Healer',
  LeftChaser: 'Left Chaser',
  RightChaser: 'Right Chaser',
};

interface HeroModalProps {
  hero: HeroDefinition;
  progress?: HeroProgress;
  build?: HeroBuild;
  onUpdate: (heroId: string, patch: Partial<HeroProgress>) => void;
  onClose: () => void;
}

export const HeroModal: React.FC<HeroModalProps> = ({
  hero,
  progress,
  build,
  onUpdate,
  onClose,
}) => {
  const heroNeed = calculateHeroNeed(hero, progress);
  const hasAnyNeed =
    heroNeed.copies > 0 ||
    heroNeed.growthCubes > 0 ||
    heroNeed.growthEssences > 0 ||
    heroNeed.divineCrystals > 0;

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img
              src={getHeroIconUrl(hero.id)}
              alt={hero.displayName}
              style={{ width: 48, height: 48, borderRadius: 8 }}
            />
            <div>
              <h2 style={{ margin: 0 }}>{hero.displayName}</h2>
              <small style={{ color: '#94a3b8' }}>
                {hero.heroClass} • {hero.attribute}
              </small>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div style={styles.body}>
          <label style={styles.ownedToggle}>
            <input
              type="checkbox"
              checked={progress?.owned ?? false}
              onChange={(e) => onUpdate(hero.id, { owned: e.target.checked })}
            />
            <CheckCircle2 size={16} />
            <span>Herói obtido na conta</span>
          </label>

          {/* Progresso Atual */}
          <div style={styles.formGrid}>
            <label style={styles.field}>
              <span>Nível</span>
              <input
                type="number"
                min={1}
                max={300}
                value={progress?.level ?? 1}
                onChange={(e) =>
                  onUpdate(hero.id, { level: Number(e.target.value) })
                }
                style={styles.input}
              />
            </label>

            <label style={styles.field}>
              <span>Transcendência (0–6)</span>
              <input
                type="number"
                min={0}
                max={6}
                value={progress?.transcendence ?? 0}
                onChange={(e) =>
                  onUpdate(hero.id, { transcendence: Number(e.target.value) })
                }
                style={styles.input}
              />
            </label>

            <label style={styles.field}>
              <span>Chaser Level (0–25)</span>
              <input
                type="number"
                min={0}
                max={25}
                value={progress?.chaserLevel ?? 0}
                onChange={(e) =>
                  onUpdate(hero.id, { chaserLevel: Number(e.target.value) })
                }
                style={styles.input}
              />
            </label>

            <label style={styles.field}>
              <span>Soul Imprint (0–15)</span>
              <input
                type="number"
                min={0}
                max={15}
                value={progress?.soulImprint ?? 0}
                onChange={(e) =>
                  onUpdate(hero.id, { soulImprint: Number(e.target.value) })
                }
                style={styles.input}
              />
            </label>

            {hero.hasDescent && (
              <label style={styles.field}>
                <span>Descendência (0–10)</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={progress?.descent ?? 0}
                  onChange={(e) =>
                    onUpdate(hero.id, { descent: Number(e.target.value) })
                  }
                  style={styles.input}
                />
              </label>
            )}

            <label style={styles.field}>
              <span>Nível do Pet</span>
              <input
                type="number"
                min={0}
                max={50}
                value={progress?.petLevel ?? 0}
                onChange={(e) =>
                  onUpdate(hero.id, { petLevel: Number(e.target.value) })
                }
                style={styles.input}
              />
            </label>

            <label style={styles.field}>
              <span>Set de Acessórios</span>
              <select
                value={progress?.accessorySet ?? 'None'}
                onChange={(e) =>
                  onUpdate(hero.id, {
                    accessorySet: e.target.value as AccessorySet,
                  })
                }
                style={styles.input}
              >
                <option value="None">Nenhum</option>
                <option value="Blue">Blue</option>
                <option value="Orange">Orange</option>
                <option value="Purple">Purple</option>
              </select>
            </label>

            <label style={styles.field}>
              <span>Artefato</span>
              <select
                value={progress?.artifactType ?? 'Normal'}
                onChange={(e) =>
                  onUpdate(hero.id, {
                    artifactType: e.target.value as ArtifactType,
                  })
                }
                style={styles.input}
              >
                <option value="Normal">Normal</option>
                <option value="Burning">Burning</option>
                <option value="Frozen">Frozen</option>
                <option value="Cursed">Cursed</option>
              </select>
            </label>
          </div>

          {/* Metas da Calculadora de Recursos */}
          <div style={styles.targetBox}>
            <div style={styles.targetHeader}>
              <strong style={{ fontSize: 13 }}>Metas de Evolução</strong>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  style={styles.presetBtn}
                  onClick={() =>
                    onUpdate(hero.id, {
                      targetTranscendence: 6,
                      targetChaserLevel: 20,
                      targetSoulImprint: 10,
                    })
                  }
                >
                  Meta T6 / CL20 / SI10
                </button>
                <button
                  type="button"
                  style={styles.presetBtn}
                  onClick={() =>
                    onUpdate(hero.id, {
                      targetTranscendence: 6,
                      targetChaserLevel: 25,
                      targetSoulImprint: 15,
                      ...(hero.hasDescent ? { targetDescent: 10 } : {}),
                    })
                  }
                >
                  Full {hero.hasDescent ? '(CL25 / SI15 / D10)' : '(CL25 / SI15)'}
                </button>
              </div>
            </div>

            <div
              style={{
                ...styles.targetGrid,
                gridTemplateColumns: hero.hasDescent
                  ? '1fr 1fr 1fr 1fr'
                  : '1fr 1fr 1fr',
              }}
            >
              <label style={styles.field}>
                <span>Meta Transc.</span>
                <input
                  type="number"
                  min={progress?.transcendence ?? 0}
                  max={6}
                  value={
                    progress?.targetTranscendence ?? progress?.transcendence ?? 0
                  }
                  onChange={(e) =>
                    onUpdate(hero.id, {
                      targetTranscendence: Number(e.target.value),
                    })
                  }
                  style={styles.input}
                />
              </label>

              <label style={styles.field}>
                <span>Meta Chaser</span>
                <input
                  type="number"
                  min={progress?.chaserLevel ?? 0}
                  max={25}
                  value={
                    progress?.targetChaserLevel ?? progress?.chaserLevel ?? 0
                  }
                  onChange={(e) =>
                    onUpdate(hero.id, {
                      targetChaserLevel: Number(e.target.value),
                    })
                  }
                  style={styles.input}
                />
              </label>

              <label style={styles.field}>
                <span>Meta SI</span>
                <input
                  type="number"
                  min={progress?.soulImprint ?? 0}
                  max={15}
                  value={
                    progress?.targetSoulImprint ?? progress?.soulImprint ?? 0
                  }
                  onChange={(e) =>
                    onUpdate(hero.id, {
                      targetSoulImprint: Number(e.target.value),
                    })
                  }
                  style={styles.input}
                />
              </label>

              {hero.hasDescent && (
                <label style={styles.field}>
                  <span>Meta Descend.</span>
                  <input
                    type="number"
                    min={progress?.descent ?? 0}
                    max={10}
                    value={progress?.targetDescent ?? progress?.descent ?? 0}
                    onChange={(e) =>
                      onUpdate(hero.id, {
                        targetDescent: Number(e.target.value),
                      })
                    }
                    style={styles.input}
                  />
                </label>
              )}
            </div>

            {hasAnyNeed && (
              <div style={styles.needSummary}>
                <span>Faltam: </span>
                <strong>{heroNeed.copies}x Cópias</strong> •{' '}
                <strong>
                  {heroNeed.growthCubes.toLocaleString()} Growth Cubes
                </strong>{' '}
                •{' '}
                <strong>
                  {heroNeed.growthEssences.toLocaleString()} {hero.heroClass}{' '}
                  Essences
                </strong>
                {heroNeed.divineCrystals > 0 && (
                  <>
                    {' '}
                    •{' '}
                    <strong>
                      {heroNeed.divineCrystals.toLocaleString()} Divine Crystals
                    </strong>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Build Recomendada */}
          <div style={styles.buildBox}>
            <h4
              style={{
                margin: '0 0 10px',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Sparkles size={16} color="#f59e0b" />
              Build Recomendada
            </h4>
            {build ? (
              <div style={styles.buildContent}>
                <p style={styles.buildLine}>
                  <strong>Acessórios:</strong>{' '}
                  {build.accessories.filter(Boolean).join(', ') || '—'}
                </p>
                <p style={styles.buildLine}>
                  <strong>Artefato / Runas:</strong> {build.artifact}
                </p>
                <p style={styles.buildLine}>
                  <strong>Hero Traits:</strong>{' '}
                  {Object.entries(build.lvlTraits)
                    .map(([k, v]) => `${TRAIT_LABELS[k] || k} (${v}/5)`)
                    .join(' • ') || '—'}
                </p>
                <p style={styles.buildLine}>
                  <strong>Chaser Traits:</strong>{' '}
                  {Object.entries(build.csTraits)
                    .map(([k, v]) => `${TRAIT_LABELS[k] || k} (${v})`)
                    .join(' • ') || '—'}
                </p>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: '#94a3b8', margin: 0 }}>
                Nenhuma build cadastrada para este herói no builds.json.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    zIndex: 50,
  },
  modal: {
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    borderRadius: 14,
    width: '100%',
    maxWidth: 580,
    maxHeight: '90vh',
    overflowY: 'auto',
    padding: 20,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
  },
  body: { display: 'flex', flexDirection: 'column', gap: 16 },
  ownedToggle: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#0f172a',
    padding: '10px 12px',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 600,
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 12,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    fontSize: 12,
    color: '#cbd5e1',
  },
  input: {
    backgroundColor: '#0f172a',
    color: '#fff',
    border: '1px solid #334155',
    borderRadius: 6,
    padding: '6px 10px',
  },
  targetBox: {
    backgroundColor: '#0f172a',
    padding: 12,
    borderRadius: 8,
    border: '1px solid #334155',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  targetHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetBtn: {
    backgroundColor: '#1e293b',
    color: '#38bdf8',
    border: '1px solid #334155',
    borderRadius: 6,
    padding: '4px 8px',
    fontSize: 11,
    cursor: 'pointer',
  },
  targetGrid: {
    display: 'grid',
    gap: 10,
  },
  needSummary: {
    fontSize: 12,
    color: '#fbbf24',
    paddingTop: 6,
    borderTop: '1px solid #1e293b',
  },
  buildBox: {
    backgroundColor: '#0f172a',
    padding: 14,
    borderRadius: 8,
    border: '1px solid #334155',
  },
  buildContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    fontSize: 13,
    color: '#cbd5e1',
  },
  buildLine: {
    margin: 0,
    lineHeight: 1.4,
  },
};