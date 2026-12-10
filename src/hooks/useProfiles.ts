import { useState, useEffect } from 'react';
import { HEROES_CATALOG } from '../data/heroes';
import type { HeroProgress, UserProfile } from '../types/gc';

const STORAGE_KEY = 'gc_resources_profiles_v1';

function createEmptyHeroesMap(): Record<string, HeroProgress> {
  const map: Record<string, HeroProgress> = {};
  for (const hero of HEROES_CATALOG) {
    map[hero.id] = {
      heroId: hero.id,
      owned: false,
      level: 1,
      transcendence: 0,
      chaserLevel: 0,
      soulImprint: 0,
      petLevel: 0,
      accessorySet: 'None',
      artifactType: 'Normal',
    };
  }
  return map;
}

function createDefaultProfile(): UserProfile {
  return {
    id: crypto.randomUUID(),
    name: 'Default',
    isDefault: true,
    updatedAt: new Date().toISOString(),
    heroes: createEmptyHeroesMap(),
  };
}

export function useProfiles() {
  const [profiles, setProfiles] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {
        // fallback para perfil padrão
      }
    }
    return [createDefaultProfile()];
  });

  const [selectedId, setSelectedId] = useState<string>(() => {
    const def = profiles.find((p) => p.isDefault) ?? profiles[0];
    return def.id;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
  }, [profiles]);

  const currentProfile =
    profiles.find((p) => p.id === selectedId) ?? profiles[0];

  const updateHeroProgress = (
    heroId: string,
    patch: Partial<HeroProgress>
  ) => {
    setProfiles((prev) =>
      prev.map((profile) => {
        if (profile.id !== currentProfile.id) return profile;
        const existing = profile.heroes[heroId] ?? {
          heroId,
          owned: false,
          level: 1,
          transcendence: 0,
          chaserLevel: 0,
          soulImprint: 0,
          petLevel: 0,
          accessorySet: 'None',
          artifactType: 'Normal',
        };
        return {
          ...profile,
          updatedAt: new Date().toISOString(),
          heroes: {
            ...profile.heroes,
            [heroId]: { ...existing, ...patch },
          },
        };
      })
    );
  };

  const exportProfileJson = () => {
    const blob = new Blob([JSON.stringify(currentProfile, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentProfile.name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importProfileJson = async (file: File) => {
    const text = await file.text();
    const imported = JSON.parse(text) as UserProfile;
    const newProfile: UserProfile = {
      ...imported,
      id: crypto.randomUUID(),
      heroes: { ...createEmptyHeroesMap(), ...imported.heroes },
    };
    setProfiles((prev) => [...prev, newProfile]);
    setSelectedId(newProfile.id);
  };

  return {
    profiles,
    currentProfile,
    setSelectedId,
    updateHeroProgress,
    exportProfileJson,
    importProfileJson,
  };
}