export type HeroRarity = 'SR' | 'T' | 'S';

export type HeroClass = 'Assault' | 'Mage' | 'Ranger' | 'Tank' | 'Healer';

export type HeroAttribute =
  | 'Retribution'
  | 'Life'
  | 'Balance'
  | 'Cycle'
  | 'Destruction';

export type AccessorySet = 'None' | 'Blue' | 'Orange' | 'Purple';

export type ArtifactType = 'Normal' | 'Burning' | 'Frozen' | 'Cursed';

export type LevelTraitKey =
  | 'CritChance'
  | 'SkillCooldownReduction'
  | 'BasicAtkSpeedIncrease'
  | 'BasicAtkDamageReduction'
  | 'SkillAtkDamageReduction'
  | 'BasicAtkDamageIncrease'
  | 'SkillAtkDamageIncrease'
  | 'TrueDamageIncrease'
  | 'HealingReceivedIncrease';

export type ChaserTraitKey =
  | 'ElevatedPower'
  | 'LongLife'
  | 'Helper'
  | 'PrayerOfBlessing'
  | 'InvisibleHand'
  | 'DivineProtection'
  | 'PureLuck'
  | 'BreathOfLife'
  | 'Connection'
  | 'Impulse'
  | 'PersistentExecutioner'
  | 'SoulHealer'
  | 'LeftChaser'
  | 'RightChaser';

export interface HeroDefinition {
  id: string;
  baseName: string;
  displayName: string;
  rarity: HeroRarity;
  heroClass: HeroClass;
  attribute: HeroAttribute;
  hasPet: boolean;
  hasDescent?: boolean;
}

export interface HeroProgress {
  heroId?: string;
  owned: boolean;
  level: number;
  transcendence: number;
  chaserLevel: number;
  soulImprint: number;
  descent?: number;
  petLevel: number;
  accessorySet: AccessorySet;
  artifactType: ArtifactType;
  targetTranscendence?: number;
  targetChaserLevel?: number;
  targetSoulImprint?: number;
  targetDescent?: number;
  targetPetLevel?: number;
}

export interface HeroBuild {
  heroId: string;
  accessories: string[];
  accessoryColor: AccessorySet;
  artifact: string;
  artifactType: ArtifactType;
  csTraits: Partial<Record<ChaserTraitKey, number>>;
  lvlTraits: Partial<Record<LevelTraitKey, number>>;
  siTraitList: number[][] | null;
}

export interface AccountInventory {
  growthCubes: number;
  divineCrystals: number;
  gold: number;
  essencesByClass: Record<HeroClass, number>;
  copiesByHero: Record<string, number>;
}

export interface UserProfile {
  id: string;
  name: string;
  isDefault?: boolean;
  updatedAt?: string;
  heroes: Record<string, HeroProgress>;
  inventory?: AccountInventory;
}