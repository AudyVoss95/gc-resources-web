import React from 'react';
import { getHeroIconUrl, getPetIconUrl } from '../data/heroes';
import type { HeroDefinition, HeroProgress } from '../types/gc';

interface HeroCardProps {
  hero: HeroDefinition;
  progress?: HeroProgress;
  hasBuild: boolean;
  onSelect: (hero: HeroDefinition) => void;
}

export const HeroCard: React.FC<HeroCardProps> = ({
  hero,
  progress,
  hasBuild,
  onSelect,
}) => {
  const owned = progress?.owned ?? false;

  return (
    <div
      onClick={() => onSelect(hero)}
      style={{
        ...styles.card,
        opacity: owned ? 1 : 0.6,
        borderColor: owned ? '#3b82f6' : '#334155',
      }}
    >
      <div style={styles.cardTop}>
        <img
          src={getHeroIconUrl(hero.id)}
          alt={hero.displayName}
          style={styles.heroImg}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              `${import.meta.env.BASE_URL}assets/heroes/UnknownSR.png`;
          }}
        />
        {hero.hasPet && (
          <img
            src={getPetIconUrl(hero.id)}
            alt={`Pet ${hero.displayName}`}
            style={styles.petImg}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
        )}
        <span style={styles.rarityBadge}>{hero.rarity}</span>
        {hasBuild && <span style={styles.buildDot} title="Build disponível" />}
      </div>

      <div style={styles.cardBody}>
        <strong style={styles.heroName}>{hero.displayName}</strong>
        <span style={styles.metaText}>
          {hero.heroClass} • {hero.attribute}
        </span>
        <div style={styles.statsRow}>
          <span>Lv.{progress?.level ?? 1}</span>
          <span>CL {progress?.chaserLevel ?? 0}</span>
          <span>SI {progress?.soulImprint ?? 0}</span>
          {hero.hasDescent && <span>D {progress?.descent ?? 0}</span>}
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  card: {
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    borderRadius: 12,
    padding: 12,
    cursor: 'pointer',
    transition: 'transform 0.15s',
  },
  cardTop: { position: 'relative', display: 'flex', justifyContent: 'center' },
  heroImg: { width: 72, height: 72, borderRadius: 10, objectFit: 'cover' },
  petImg: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    position: 'absolute',
    bottom: -4,
    right: 22,
    border: '2px solid #0f172a',
    backgroundColor: '#0f172a',
  },
  rarityBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: '#0f172a',
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: 700,
    padding: '2px 6px',
    borderRadius: 6,
  },
  buildDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: '50%',
    backgroundColor: '#f59e0b',
  },
  cardBody: { marginTop: 10, textAlign: 'center' },
  heroName: { display: 'block', fontSize: 14 },
  metaText: { display: 'block', fontSize: 11, color: '#94a3b8', marginTop: 2 },
  statsRow: {
    display: 'flex',
    justifyContent: 'space-around',
    marginTop: 8,
    paddingTop: 6,
    borderTop: '1px solid #334155',
    fontSize: 11,
    color: '#cbd5e1',
  },
};