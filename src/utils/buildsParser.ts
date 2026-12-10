import type {
  AccessorySet,
  ArtifactType,
  ChaserTraitKey,
  HeroBuild,
  LevelTraitKey,
} from '../types/gc';

const LEVEL_TRAIT_MAP: Record<string, LevelTraitKey> = {
  CRIT: 'CritChance',
  CDR: 'SkillCooldownReduction',
  ASI: 'BasicAtkSpeedIncrease',
  BDR: 'BasicAtkDamageReduction',
  SDR: 'SkillAtkDamageReduction',
  BDI: 'BasicAtkDamageIncrease',
  SDI: 'SkillAtkDamageIncrease',
  TDI: 'TrueDamageIncrease',
  IRH: 'HealingReceivedIncrease',
};

const CHASER_TRAIT_MAP: Record<string, ChaserTraitKey> = {
  EP: 'ElevatedPower',
  LL: 'LongLife',
  HLP: 'Helper',
  POB: 'PrayerOfBlessing',
  IH: 'InvisibleHand',
  DP: 'DivineProtection',
  PL: 'PureLuck',
  BOL: 'BreathOfLife',
  FATE: 'Connection',
  IMP: 'Impulse',
  PE: 'PersistentExecutioner',
  SH: 'SoulHealer',
};

function extractQuotedOrRaw(val?: string): string {
  if (!val) return '';
  const match = val.match(/"(.*?)"/);
  return (match ? match[1] : val).trim();
}

export function parseSheetRowToBuild(row: string[]): HeroBuild | null {
  const rawName = (row[2] ?? '').replace(/\s+/g, '').trim();
  if (!rawName) return null;

  // Normaliza o ID para o padrão "NomeSR", "NomeT", "NomeS"
  let heroId = rawName;
  if (rawName === 'TiaT') {
    heroId = 'TiaT';
  } else if (!rawName.endsWith('T') && !rawName.endsWith('S')) {
    heroId = `${rawName}SR`;
  }

  // Level Traits (colunas 8..12; a 5ª trait recebe 3 pontos, as demais 5)
  const lvlTraits: Partial<Record<LevelTraitKey, number>> = {};
  [row[8], row[9], row[10], row[11], row[12]].forEach((raw, idx) => {
    const code = extractQuotedOrRaw(raw).replace(/\s+/g, '');
    const key = LEVEL_TRAIT_MAP[code];
    if (key) {
      lvlTraits[key] = idx === 4 ? 3 : 5;
    }
  });

  // Chaser Traits (colunas 3..7)
  const csTraits: Partial<Record<ChaserTraitKey, number>> = {};
  let pointsSpent = 0;
  [row[3], row[4], row[5], row[6], row[7]].forEach((raw) => {
    let code = extractQuotedOrRaw(raw).replace(/\s+/g, '');
    if (!code) return;

    let points = 5;
    const lastChar = code.slice(-1);
    if (['1', '2', '3', '4'].includes(lastChar)) {
      points = Number(lastChar);
      code = code.slice(0, -1);
    }

    const key = CHASER_TRAIT_MAP[code];
    if (key) {
      csTraits[key] = points;
      pointsSpent += points;
    }
  });

  if (pointsSpent === 20) {
    csTraits.LeftChaser = 3;
    csTraits.RightChaser = 2;
  } else if (pointsSpent === 22) {
    csTraits.LeftChaser = 3;
  } else if (pointsSpent === 23) {
    csTraits.RightChaser = 2;
  }

  // Acessórios (colunas 13..15) e Cor (coluna 16)
  const accessories: [string, string, string] = [
    extractQuotedOrRaw(row[13]).replace('2', ''),
    extractQuotedOrRaw(row[14]).replace('2', ''),
    extractQuotedOrRaw(row[15]).replace('2', ''),
  ];

  const rawColor = (row[16] ?? '').trim();
  const accessoryColor: AccessorySet =
    rawColor === 'Purple' || rawColor === 'Orange' || rawColor === 'Blue'
      ? rawColor
      : 'None';

  // Artefato (coluna 17)
  const rawArti = extractQuotedOrRaw(row[17]);
  let artifact = 'Normal';
  let artifactType: ArtifactType = 'Normal';
  if (rawArti) {
    const prefix = rawArti[0];
    if (prefix === 'F') artifactType = 'Frozen';
    else if (prefix === 'C') artifactType = 'Cursed';
    else if (prefix === 'B') artifactType = 'Burning';
    artifact = `${artifactType} ${rawArti.slice(1)}`;
  }

  // Soul Imprint (coluna 18, formato "432-541-333")
  const rawSi = (row[18] ?? '').replace(/\s+/g, '');
  let siTraitList: [number[], number[], number[]] | null = null;
  if (rawSi && rawSi.includes('-')) {
    const [mem, body, soul] = rawSi.split('-');
    siTraitList = [
      mem.split('').map(Number),
      body.split('').map(Number),
      soul.split('').map(Number),
    ];
  }

  return {
    heroId,
    accessories,
    accessoryColor,
    artifact,
    artifactType,
    csTraits,
    lvlTraits,
    siTraitList,
  };
}