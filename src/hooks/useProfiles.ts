import { useCallback, useEffect, useState } from 'react';
import { HEROES_CATALOG } from '../data/heroes';
import type {
  AccountInventory,
  HeroClass,
  HeroProgress,
  UserProfile,
} from '../types/gc';

const STORAGE_KEY = 'gc_resources_profiles_v2';

export function createEmptyInventory(): AccountInventory {
  return {
    growthCubes: 0,
    divineCrystals: 0,
    gold: 0,
    essencesByClass: {
      Assault: 0,
      Mage: 0,
      Ranger: 0,
      Tank: 0,
      Healer: 0,
    },
    copiesByHero: {},
  };
}

function buildDefaultHeroesMap(): Record<string, HeroProgress> {
  const map: Record<string, HeroProgress> = {};
  for (const hero of HEROES_CATALOG) {
    map[hero.id] = {
      heroId: hero.id,
      owned: false,
      level: 1,
      transcendence: 0,
      chaserLevel: 0,
      soulImprint: 0,
      descent: 0,
      petLevel: 0,
      accessorySet: 'None',
      artifactType: 'Normal',
    };
  }
  return map;
}

function createNewProfile(name: string, isDefault = false): UserProfile {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `prof_${Date.now()}`,
    name,
    isDefault,
    updatedAt: new Date().toISOString(),
    heroes: buildDefaultHeroesMap(),
    inventory: createEmptyInventory(),
  };
}

export function useProfiles() {
  const [profiles, setProfiles] = useState<UserProfile[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UserProfile[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (err) {
      console.error('Erro ao ler perfis salvos:', err);
    }
    return [createNewProfile('Conta Principal', true)];
  });

  const [activeId, setActiveId] = useState<string>(() => {
    const def = profiles.find((p) => p.isDefault) ?? profiles[0];
    return def.id;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
    } catch (err) {
      console.error('Erro ao salvar perfis:', err);
    }
  }, [profiles]);

  const currentProfile =
    profiles.find((p) => p.id === activeId) ?? profiles[0];

  const updateHeroProgress = useCallback(
    (heroId: string, patch: Partial<HeroProgress>) => {
      setProfiles((prev) =>
        prev.map((prof) => {
          if (prof.id !== currentProfile.id) return prof;
          const existing = prof.heroes[heroId] ?? {
            heroId,
            owned: false,
            level: 1,
            transcendence: 0,
            chaserLevel: 0,
            soulImprint: 0,
            descent: 0,
            petLevel: 0,
            accessorySet: 'None',
            artifactType: 'Normal',
          };
          return {
            ...prof,
            updatedAt: new Date().toISOString(),
            heroes: {
              ...prof.heroes,
              [heroId]: { ...existing, ...patch },
            },
          };
        })
      );
    },
    [currentProfile.id]
  );

  const updateInventory = useCallback(
    (patch: Partial<AccountInventory>) => {
      setProfiles((prev) =>
        prev.map((prof) => {
          if (prof.id !== currentProfile.id) return prof;
          const curInv = prof.inventory ?? createEmptyInventory();
          return {
            ...prof,
            updatedAt: new Date().toISOString(),
            inventory: { ...curInv, ...patch },
          };
        })
      );
    },
    [currentProfile.id]
  );

  const updateClassEssenceStock = useCallback(
    (heroClass: HeroClass, amount: number) => {
      setProfiles((prev) =>
        prev.map((prof) => {
          if (prof.id !== currentProfile.id) return prof;
          const curInv = prof.inventory ?? createEmptyInventory();
          return {
            ...prof,
            updatedAt: new Date().toISOString(),
            inventory: {
              ...curInv,
              essencesByClass: {
                ...curInv.essencesByClass,
                [heroClass]: Math.max(0, amount),
              },
            },
          };
        })
      );
    },
    [currentProfile.id]
  );

  const updateHeroCopyStock = useCallback(
    (heroId: string, amount: number) => {
      setProfiles((prev) =>
        prev.map((prof) => {
          if (prof.id !== currentProfile.id) return prof;
          const curInv = prof.inventory ?? createEmptyInventory();
          return {
            ...prof,
            updatedAt: new Date().toISOString(),
            inventory: {
              ...curInv,
              copiesByHero: {
                ...curInv.copiesByHero,
                [heroId]: Math.max(0, amount),
              },
            },
          };
        })
      );
    },
    [currentProfile.id]
  );

  const addProfile = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const created = createNewProfile(trimmed, false);
    setProfiles((prev) => [...prev, created]);
    setActiveId(created.id);
  }, []);

  const deleteProfile = useCallback(
    (id: string) => {
      setProfiles((prev) => {
        if (prev.length <= 1) return prev;
        const filtered = prev.filter((p) => p.id !== id);
        if (activeId === id) {
          setActiveId(filtered[0].id);
        }
        return filtered;
      });
    },
    [activeId]
  );

  const exportProfileJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(currentProfile, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentProfile.name.replace(/\s+/g, '_')}_gc_profile.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [currentProfile]);

  const importProfileJson = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result)) as UserProfile;
        if (!imported.heroes) throw new Error('Arquivo de perfil inválido.');
        const normalized: UserProfile = {
          ...imported,
          id: crypto.randomUUID ? crypto.randomUUID() : `imp_${Date.now()}`,
          inventory: imported.inventory ?? createEmptyInventory(),
        };
        setProfiles((prev) => [...prev, normalized]);
        setActiveId(normalized.id);
      } catch (err) {
        alert('Erro ao importar JSON: arquivo inválido.');
        console.error(err);
      }
    };
    reader.readAsText(file);
  }, []);

  return {
    profiles,
    currentProfile,
    setActiveId,
    addProfile,
    deleteProfile,
    updateHeroProgress,
    updateInventory,
    updateClassEssenceStock,
    updateHeroCopyStock,
    exportProfileJson,
    importProfileJson,
  };
}