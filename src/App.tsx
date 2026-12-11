import React, { useEffect, useMemo, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { HEROES_CATALOG } from './data/heroes';
import { useProfiles } from './hooks/useProfiles';
import { loadStaticBuilds } from './services/buildsService';
import { FilterBar } from './components/FilterBar';
import { HeroCard } from './components/HeroCard';
import { HeroModal } from './components/HeroModal';
import { ResourceSummaryPanel } from './components/ResourceSummaryPanel';
import { calculateTotalResources } from './utils/resourceCalculator';
import type {
  HeroAttribute,
  HeroBuild,
  HeroClass,
  HeroDefinition,
  HeroRarity,
} from './types/gc';

export default function App() {
  const {
    currentProfile,
    updateHeroProgress,
    exportProfileJson,
    importProfileJson,
  } = useProfiles();

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState<HeroClass | 'ALL'>('ALL');
  const [attrFilter, setAttrFilter] = useState<HeroAttribute | 'ALL'>('ALL');
  const [rarityFilter, setRarityFilter] = useState<HeroRarity | 'ALL'>('ALL');
  const [onlyOwned, setOnlyOwned] = useState(false);

  const [selectedHero, setSelectedHero] = useState<HeroDefinition | null>(null);
  const [buildsMap, setBuildsMap] = useState<Record<string, HeroBuild>>({});

  useEffect(() => {
    loadStaticBuilds().then(setBuildsMap);
  }, []);

  const filteredHeroes = useMemo(() => {
    return HEROES_CATALOG.filter((hero) => {
      const prog = currentProfile.heroes[hero.id];
      if (onlyOwned && !prog?.owned) return false;
      if (classFilter !== 'ALL' && hero.heroClass !== classFilter) return false;
      if (attrFilter !== 'ALL' && hero.attribute !== attrFilter) return false;
      if (rarityFilter !== 'ALL' && hero.rarity !== rarityFilter) return false;
      if (
        search &&
        !hero.displayName.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [
    currentProfile,
    onlyOwned,
    classFilter,
    attrFilter,
    rarityFilter,
    search,
  ]);

  const ownedCount = useMemo(
    () => Object.values(currentProfile.heroes).filter((h) => h.owned).length,
    [currentProfile]
  );

  const resourceSummary = useMemo(
    () => calculateTotalResources(HEROES_CATALOG, currentProfile.heroes),
    [currentProfile]
  );

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>GC Resources Web</h1>
          <p style={styles.subtitle}>
            Perfil: <strong>{currentProfile.name}</strong> • Heróis obtidos:{' '}
            <strong>
              {ownedCount}/{HEROES_CATALOG.length}
            </strong>
          </p>
        </div>

        <div style={styles.actions}>
          <label style={styles.btnSecondary}>
            <Upload size={16} />
            <span>Importar Perfil</span>
            <input
              type="file"
              accept=".json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importProfileJson(f);
              }}
            />
          </label>

          <button style={styles.btnPrimary} onClick={exportProfileJson}>
            <Download size={16} />
            <span>Exportar JSON</span>
          </button>
        </div>
      </header>

      <ResourceSummaryPanel summary={resourceSummary} />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        rarityFilter={rarityFilter}
        onRarityChange={setRarityFilter}
        classFilter={classFilter}
        onClassChange={setClassFilter}
        attrFilter={attrFilter}
        onAttrChange={setAttrFilter}
        onlyOwned={onlyOwned}
        onOnlyOwnedChange={setOnlyOwned}
      />

      <main style={styles.grid}>
        {filteredHeroes.map((hero) => (
          <HeroCard
            key={hero.id}
            hero={hero}
            progress={currentProfile.heroes[hero.id]}
            hasBuild={Boolean(buildsMap[hero.id])}
            onSelect={setSelectedHero}
          />
        ))}
      </main>

      {selectedHero && (
        <HeroModal
          hero={selectedHero}
          progress={currentProfile.heroes[selectedHero.id]}
          build={buildsMap[selectedHero.id]}
          onUpdate={updateHeroProgress}
          onClose={() => setSelectedHero(null)}
        />
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    fontFamily: 'system-ui, sans-serif',
    padding: '24px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
    borderBottom: '1px solid #1e293b',
    paddingBottom: 16,
  },
  title: { margin: 0, fontSize: 24 },
  subtitle: { margin: '4px 0 0', color: '#94a3b8', fontSize: 14 },
  actions: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  btnPrimary: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    padding: '8px 14px',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 13,
  },
  btnSecondary: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1e293b',
    color: '#e2e8f0',
    border: '1px solid #334155',
    padding: '8px 14px',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 13,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))',
    gap: 14,
  },
};