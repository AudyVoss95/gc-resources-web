export type HeroRarity = 'SR' | 'T' | 'S';
export type HeroClass = 'Assault' | 'Mage' | 'Ranger' | 'Tank' | 'Healer';
export type HeroAttribute =
  | 'Retribution'
  | 'Life'
  | 'Balance'
  | 'Cycle'
  | 'Destruction';

export type AccessorySet = 'None' | 'Purple' | 'Orange' | 'Blue';
export type ArtifactType = 'Normal' | 'Frozen' | 'Cursed' | 'Burning';

export type LevelTraitKey =
  | 'CritChance'            // CRIT
  | 'SkillCooldownReduction'// CDR
  | 'BasicAtkSpeedIncrease' // ASI
  | 'BasicAtkDamageReduction'// BDR
  | 'SkillAtkDamageReduction'// SDR
  | 'BasicAtkDamageIncrease' // BDI
  | 'SkillAtkDamageIncrease' // SDI
  | 'TrueDamageIncrease'     // TDI
  | 'HealingReceivedIncrease';// IRH

export type ChaserTraitKey =
  | 'ElevatedPower'        // EP
  | 'LongLife'             // LL
  | 'Helper'               // HLP
  | 'PrayerOfBlessing'     // POB
  | 'InvisibleHand'        // IH
  | 'DivineProtection'     // DP
  | 'PureLuck'             // PL
  | 'BreathOfLife'         // BOL
  | 'Connection'           // FATE
  | 'Impulse'              // IMP
  | 'PersistentExecutioner'// PE
  | 'SoulHealer'           // SH
  | 'LeftChaser'
  | 'RightChaser';

export interface HeroDefinition {
  id: string;           // Ex: "ElesisSR", "ElesisT", "ArmeS" (bate com o nome do PNG)
  baseName: string;     // Ex: "Elesis"
  displayName: string;  // Ex: "Elesis (T)"
  rarity: HeroRarity;
  heroClass: HeroClass;
  attribute: HeroAttribute;
  hasPet: boolean;
}

export interface HeroBuild {
  heroId: string;
  accessories: [string, string, string];
  accessoryColor: AccessorySet;
  artifact: string;
  artifactType: ArtifactType;
  csTraits: Partial<Record<ChaserTraitKey, number>>;
  lvlTraits: Partial<Record<LevelTraitKey, number>>;
  siTraitList: [number[], number[], number[]] | null; // [Memory Core, Body Core, Soul Core]
}

export interface HeroProgress {
  heroId: string;
  owned: boolean;
  level: number;
  transcendence: number;
  chaserLevel: number;
  soulImprint: number;
  petLevel: number;
  accessorySet: AccessorySet;
  artifactType: ArtifactType;
  notes?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  isDefault: boolean;
  updatedAt: string;
  heroes: Record<string, HeroProgress>;
}