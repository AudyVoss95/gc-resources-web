import type { HeroBuild } from '../types/gc';

export async function loadStaticBuilds(): Promise<Record<string, HeroBuild>> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}data/builds.json`, {
      cache: 'no-cache',
    });
    if (!response.ok) return {};
    return (await response.json()) as Record<string, HeroBuild>;
  } catch (error) {
    console.error('Erro ao carregar builds estáticas:', error);
    return {};
  }
}