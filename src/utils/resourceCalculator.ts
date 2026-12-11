import type {
  AccountInventory,
  HeroClass,
  HeroDefinition,
  HeroProgress,
} from '../types/gc';

// Cópias do herói por estrela azul de Transcendência (T1 -> T6)
// T1 a T3 = 1 cópia cada | T4 a T6 = 2 cópias cada (Total T0->T6 = 9 cópias)
const TRANSCENDENCE_COPY_COSTS: number[] = [
  0, // T0
  1, // T1 (1 cópia)
  1, // T2 (1 cópia)
  1, // T3 (1 cópia)
  2, // T4 (2 cópias)
  2, // T5 (2 cópias)
  2, // T6 (2 cópias)
];

// Chaser (CL 1 -> 25): Growth Cubes e Growth Essences (da classe do herói)
const CHASER_GROWTH_CUBE_COSTS: number[] = [
  0,
  100, 100, 100, 100, 200, // CL 1-5
  150, 150, 150, 150, 300, // CL 6-10
  200, 200, 200, 200, 400, // CL 11-15
  250, 250, 250, 250, 500, // CL 16-20
  300, 300, 300, 300, 600, // CL 21-25
];

const CHASER_GROWTH_ESSENCE_COSTS: number[] = [
  0,
  20, 20, 20, 20, 50,   // CL 1-5
  30, 30, 30, 30, 75,   // CL 6-10
  40, 40, 40, 40, 100,  // CL 11-15
  50, 50, 50, 50, 125,  // CL 16-20
  60, 60, 60, 60, 150,  // CL 21-25
];

// Soul Imprint (SI 1 -> 15): Growth Cubes, Growth Essences e Cópias nos Cores (SI 1, 6, 11)
const SI_GROWTH_CUBE_COSTS: number[] = [
  0,
  200, 200, 200, 200, 400,  // SI 1-5 (Memory)
  300, 300, 300, 300, 600,  // SI 6-10 (Body)
  400, 400, 400, 400, 800,  // SI 11-15 (Soul)
];

const SI_GROWTH_ESSENCE_COSTS: number[] = [
  0,
  40, 40, 40, 40, 100,    // SI 1-5 (Memory)
  60, 60, 60, 60, 150,    // SI 6-10 (Body)
  80, 80, 80, 80, 200,    // SI 11-15 (Soul)
];

// Desbloqueio de cada núcleo de Soul Imprint (Memory = SI 1, Body = SI 6, Soul = SI 11)
const SI_COPY_COSTS: number[] = [
  0,
  1, 0, 0, 0, 0, // SI 1: Memory Core (1 cópia)
  1, 0, 0, 0, 0, // SI 6: Body Core (1 cópia)
  1, 0, 0, 0, 0, // SI 11: Soul Core (1 cópia)
];

// Descendência / Spirit (D 1 -> 10): Divine Crystals e Growth Essences (da classe do herói)
const DESCENT_DIVINE_CRYSTAL_COSTS: number[] = [
  0,
  1500, // D1 (Desbloqueio)
  250, 300, 350, 500, // D2-D5
  400, 450, 500, 600, 800, // D6-D10
];

const DESCENT_GROWTH_ESSENCE_COSTS: number[] = [
  0,
  500, // D1 (Desbloqueio)
  80, 90, 100, 150, // D2-D5
  120, 140, 160, 180, 250, // D6-D10
];

export const HERO_CLASSES_ORDER: HeroClass[] = [
  'Assault',
  'Mage',
  'Ranger',
  'Tank',
  'Healer',
];

export interface HeroResourceNeed {
  copies: number;
  growthCubes: number;
  growthEssences: number;
  divineCrystals: number;
  gold: number;
}

export interface HeroCopyDeficit {
  heroId: string;
  displayName: string;
  heroClass: HeroClass;
  required: number;
  owned: number;
  missing: number;
}

export interface TotalResourceSummary {
  required: HeroResourceNeed;
  owned: HeroResourceNeed;
  missing: HeroResourceNeed;
  essencesByClass: Record<
    HeroClass,
    { required: number; owned: number; missing: number }
  >;
  copiesByHero: HeroCopyDeficit[];
  plannedHeroesCount: number;
}

const emptyNeed = (): HeroResourceNeed => ({
  copies: 0,
  growthCubes: 0,
  growthEssences: 0,
  divineCrystals: 0,
  gold: 0,
});

export function calculateHeroNeed(
  hero: HeroDefinition,
  prog?: HeroProgress
): HeroResourceNeed {
  if (!prog) return emptyNeed();

  const multiplier = hero.rarity === 'S' ? 0.5 : 1;

  const curT = prog.transcendence ?? 0;
  const tgtT = Math.max(curT, prog.targetTranscendence ?? curT);

  const curCL = prog.chaserLevel ?? 0;
  const tgtCL = Math.max(curCL, prog.targetChaserLevel ?? curCL);

  const curSI = prog.soulImprint ?? 0;
  const tgtSI = Math.max(curSI, prog.targetSoulImprint ?? curSI);

  const curD = hero.hasDescent ? (prog.descent ?? 0) : 0;
  const tgtD = hero.hasDescent
    ? Math.max(curD, prog.targetDescent ?? curD)
    : 0;

  let copies = 0;
  for (let t = curT + 1; t <= tgtT; t++) {
    copies += TRANSCENDENCE_COPY_COSTS[t] ?? 0;
  }

  let growthCubes = 0;
  let growthEssences = 0;

  for (let cl = curCL + 1; cl <= tgtCL; cl++) {
    growthCubes += CHASER_GROWTH_CUBE_COSTS[cl] ?? 0;
    growthEssences += CHASER_GROWTH_ESSENCE_COSTS[cl] ?? 0;
  }

  for (let si = curSI + 1; si <= tgtSI; si++) {
    growthCubes += SI_GROWTH_CUBE_COSTS[si] ?? 0;
    growthEssences += SI_GROWTH_ESSENCE_COSTS[si] ?? 0;
    copies += SI_COPY_COSTS[si] ?? 0;
  }

  let divineCrystals = 0;
  for (let d = curD + 1; d <= tgtD; d++) {
    divineCrystals += DESCENT_DIVINE_CRYSTAL_COSTS[d] ?? 0;
    growthEssences += DESCENT_GROWTH_ESSENCE_COSTS[d] ?? 0;
  }

  growthCubes = Math.round(growthCubes * multiplier);
  growthEssences = Math.round(growthEssences * multiplier);
  divineCrystals = Math.round(divineCrystals * multiplier);

  const gold =
    copies * 500_000 +
    growthCubes * 8_000 +
    growthEssences * 25_000 +
    divineCrystals * 15_000;

  return {
    copies,
    growthCubes,
    growthEssences,
    divineCrystals,
    gold,
  };
}

export function calculateTotalResources(
  catalog: HeroDefinition[],
  heroesMap: Record<string, HeroProgress>,
  inventory?: AccountInventory
): TotalResourceSummary {
  const inv: AccountInventory = inventory ?? {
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

  const summary: TotalResourceSummary = {
    required: emptyNeed(),
    owned: {
      copies: 0,
      growthCubes: inv.growthCubes ?? 0,
      growthEssences: 0,
      divineCrystals: inv.divineCrystals ?? 0,
      gold: inv.gold ?? 0,
    },
    missing: emptyNeed(),
    essencesByClass: {
      Assault: { required: 0, owned: inv.essencesByClass.Assault ?? 0, missing: 0 },
      Mage: { required: 0, owned: inv.essencesByClass.Mage ?? 0, missing: 0 },
      Ranger: { required: 0, owned: inv.essencesByClass.Ranger ?? 0, missing: 0 },
      Tank: { required: 0, owned: inv.essencesByClass.Tank ?? 0, missing: 0 },
      Healer: { required: 0, owned: inv.essencesByClass.Healer ?? 0, missing: 0 },
    },
    copiesByHero: [],
    plannedHeroesCount: 0,
  };

  for (const hero of catalog) {
    const prog = heroesMap[hero.id];
    const need = calculateHeroNeed(hero, prog);
    const hasAnyNeed =
      need.copies > 0 ||
      need.growthCubes > 0 ||
      need.growthEssences > 0 ||
      need.divineCrystals > 0;

    if (!hasAnyNeed) continue;

    summary.plannedHeroesCount += 1;

    summary.required.copies += need.copies;
    summary.required.growthCubes += need.growthCubes;
    summary.required.growthEssences += need.growthEssences;
    summary.required.divineCrystals += need.divineCrystals;
    summary.required.gold += need.gold;

    summary.essencesByClass[hero.heroClass].required += need.growthEssences;

    if (need.copies > 0) {
      const ownedCopies = inv.copiesByHero[hero.id] ?? 0;
      const missingCopies = Math.max(0, need.copies - ownedCopies);
      summary.owned.copies += Math.min(need.copies, ownedCopies);
      summary.missing.copies += missingCopies;

      summary.copiesByHero.push({
        heroId: hero.id,
        displayName: hero.displayName,
        heroClass: hero.heroClass,
        required: need.copies,
        owned: ownedCopies,
        missing: missingCopies,
      });
    }
  }

  for (const cls of HERO_CLASSES_ORDER) {
    const bucket = summary.essencesByClass[cls];
    bucket.missing = Math.max(0, bucket.required - bucket.owned);
    summary.owned.growthEssences += bucket.owned;
    summary.missing.growthEssences += bucket.missing;
  }

  summary.missing.growthCubes = Math.max(
    0,
    summary.required.growthCubes - summary.owned.growthCubes
  );
  summary.missing.divineCrystals = Math.max(
    0,
    summary.required.divineCrystals - summary.owned.divineCrystals
  );
  summary.missing.gold = Math.max(0, summary.required.gold - summary.owned.gold);

  return summary;
}