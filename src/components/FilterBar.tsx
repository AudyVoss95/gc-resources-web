import React from 'react';
import { Search } from 'lucide-react';
import { HERO_ATTRIBUTES_ORDER } from '../data/heroes';
import type { HeroAttribute, HeroClass, HeroRarity } from '../types/gc';

const CLASSES: HeroClass[] = ['Assault', 'Mage', 'Ranger', 'Tank', 'Healer'];
const RARITIES: HeroRarity[] = ['SR', 'T', 'S'];

interface FilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  rarityFilter: HeroRarity | 'ALL';
  onRarityChange: (val: HeroRarity | 'ALL') => void;
  classFilter: HeroClass | 'ALL';
  onClassChange: (val: HeroClass | 'ALL') => void;
  attrFilter: HeroAttribute | 'ALL';
  onAttrChange: (val: HeroAttribute | 'ALL') => void;
  onlyOwned: boolean;
  onOnlyOwnedChange: (val: boolean) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  search,
  onSearchChange,
  rarityFilter,
  onRarityChange,
  classFilter,
  onClassChange,
  attrFilter,
  onAttrChange,
  onlyOwned,
  onOnlyOwnedChange,
}) => {
  return (
    <section style={styles.filters}>
      <div style={styles.searchBox}>
        <Search size={16} color="#94a3b8" />
        <input
          type="text"
          placeholder="Buscar herói..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      <select
        value={rarityFilter}
        onChange={(e) => onRarityChange(e.target.value as HeroRarity | 'ALL')}
        style={styles.select}
      >
        <option value="ALL">Todas Raridades</option>
        {RARITIES.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>

      <select
        value={classFilter}
        onChange={(e) => onClassChange(e.target.value as HeroClass | 'ALL')}
        style={styles.select}
      >
        <option value="ALL">Todas Classes</option>
        {CLASSES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <select
        value={attrFilter}
        onChange={(e) => onAttrChange(e.target.value as HeroAttribute | 'ALL')}
        style={styles.select}
      >
        <option value="ALL">Todos Atributos</option>
        {HERO_ATTRIBUTES_ORDER.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </select>

      <label style={styles.checkboxLabel}>
        <input
          type="checkbox"
          checked={onlyOwned}
          onChange={(e) => onOnlyOwnedChange(e.target.checked)}
        />
        <span>Apenas obtidos</span>
      </label>
    </section>
  );
};

const styles: Record<string, React.CSSProperties> = {
  filters: {
    display: 'flex',
    gap: 12,
    flexWrap: 'wrap',
    marginBottom: 24,
    alignItems: 'center',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    borderRadius: 8,
    padding: '6px 12px',
    flex: '1 1 220px',
  },
  searchInput: {
    background: 'transparent',
    border: 'none',
    color: '#fff',
    outline: 'none',
    width: '100%',
  },
  select: {
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    border: '1px solid #334155',
    borderRadius: 8,
    padding: '8px 12px',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    fontSize: 14,
    cursor: 'pointer',
  },
};