import fs from 'node:fs';
import path from 'node:path';

// Configure os dados da sua planilha ou passe o caminho de um CSV via argumento
const SPREADSHEET_ID = process.env.GC_SHEET_ID || '1FU4RI2MMvSQkO0k4c4IxgwY-hx2YFKNBIfhsXT4uC-I';
const SHEET_RANGE = process.env.GC_SHEET_RANGE || 'unitdata!AA1:CD250';
const API_KEY = process.env.GC_SHEETS_API_KEY || 'AIzaSyCppgAPAYzIS2PAQFNB6oPjXvWUXtQAuok"';
const OUTPUT_PATH = path.resolve('public/data/builds.json');

const HERO_NAME_ALIASES = {
  Bram: 'Brammashell',
  Esnar: 'Kanavan',
  Scarde: 'Serdin',
  Ganyme: 'Ganymede',
  Tesumoo: 'Iyoung',
  Mayd: 'Mayden',
  Myri: 'Myrielle',
  Myung: 'Hwarin',
  MyungHwarin: 'Hwarin',
  Cali: 'Callisto',
};

// Lista de heróis atualmente cadastrados no app (ignora os ainda não adicionados)
const KNOWN_APP_HEROES = new Set([
  'AiSR', 'AiT', 'AmySR', 'AmyT', 'ArmeS', 'ArmeSR', 'ArmeT',
  'AsinSR', 'AsinT', 'AylaSR', 'BastetSR', 'BastetT', 'BrammashellSR',
  'CallistoSR', 'CallistoT', 'CindySR', 'CindyT', 'DecaneeSR', 'DecaneeT',
  'DeiaSR', 'DeiaT', 'DioSR', 'DioT', 'EdelSR', 'EdelT',
  'ElesisS', 'ElesisSR', 'ElesisT', 'EuropaSR', 'EuropaT',
  'GanymedeSR', 'GanymedeT', 'GrandielSR', 'GrandielT',
  'HarpeSR', 'HarpeT', 'HwarinSR', 'HwarinT', 'IoSR', 'IoT',
  'IyoungSR', 'JinSR', 'JinT', 'KanavanSR', 'KanavanT',
  'LapisSR', 'LapisT', 'LassSR', 'LassT', 'LeySR', 'LeyT',
  'LimeS', 'LimeSR', 'LimeT', 'LireS', 'LireSR', 'LireT',
  'MariSR', 'MariT', 'MaydenSR', 'MaydenT', 'MetatronSR',
  'MyrielleSR', 'MystSR', 'MystT', 'NeliaSR', 'NeliaT',
  'NepteonSR', 'RagnarSR', 'RagnarT', 'RinSR', 'RinT',
  'RonanSR', 'RonanT', 'RufusSR', 'RufusT', 'RyanSR', 'RyanT',
  'SerdinSR', 'SerdinT', 'SieghartSR', 'SieghartT', 'SolSR',
  'TiaSR', 'TiaT', 'UnoS', 'UraraSR', 'VeigasSR', 'VeigasT',
  'ViceSR', 'WernerSR', 'WernerT', 'ZeroSR', 'ZeroT',
]);

const LEVEL_TRAIT_MAP = {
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

const CHASER_TRAIT_MAP = {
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

function normalizeHeroId(rawName) {
  if (!rawName) return null;
  let clean = rawName.trim();
  let rarity = 'SR';

  if (clean === 'Tia T' || clean === 'Tia (T)') {
    return 'TiaT';
  }

function normalizeAttribute(rawAttr) {
  const clean = (rawAttr || '').trim();
  if (clean.toLowerCase() === 'ruin') return 'Destruction';
  return clean;
}

  if (clean.endsWith('(T)')) {
    rarity = 'T';
    clean = clean.slice(0, -3).trim();
  } else if (clean.endsWith('(S)')) {
    rarity = 'S';
    clean = clean.slice(0, -3).trim();
  } else if (clean.endsWith(' T')) {
    rarity = 'T';
    clean = clean.slice(0, -2).trim();
  } else if (clean.endsWith(' S')) {
    rarity = 'S';
    clean = clean.slice(0, -2).trim();
  }

  clean = clean.replace(/\s+/g, '');

  // Caso já venha colado sem espaço/parênteses (ex: "KanavanT", "ArmeS")
  if (rarity === 'SR' && (clean.endsWith('T') || clean.endsWith('S')) && clean !== 'Bastet') {
    rarity = clean.slice(-1);
    clean = clean.slice(0, -1);
  }

  const mappedBase = HERO_NAME_ALIASES[clean] || clean;
  return `${mappedBase}${rarity}`;
}

function parsePoints(raw) {
  if (!raw) return 0;
  const num = Number(String(raw).split('/')[0]);
  return Number.isNaN(num) ? 0 : num;
}

function parseUnitDataRow(row) {
  const name1 = (row[0] || '').trim();
  const released = (row[11] || '').trim().toUpperCase();

  if (!name1 || name1 === 'name1' || released !== 'TRUE') return null;

  const heroId = normalizeHeroId(name1);
  if (!heroId) return null;

  // Ignora heróis ainda não cadastrados no app
  if (!KNOWN_APP_HEROES.has(heroId)) {
    return { skipped: heroId };
  }

  const lvlTraits = {};
  for (let i = 25; i <= 33; i += 2) {
    const code = (row[i] || '').trim();
    const pts = parsePoints(row[i + 1]);
    const key = LEVEL_TRAIT_MAP[code];
    if (key && pts > 0) {
      lvlTraits[key] = pts;
    }
  }

  const csTraits = {};
  for (let i = 36; i <= 44; i += 2) {
    const code = (row[i] || '').trim();
    const pts = parsePoints(row[i + 1]);
    const key = CHASER_TRAIT_MAP[code];
    if (key && pts > 0 && code !== 'NA') {
      csTraits[key] = pts;
    }
  }

  const csSplit = (row[46] || '').split(',');
  if (csSplit[0]) csTraits.LeftChaser = parsePoints(csSplit[0]);
  if (csSplit[1]) csTraits.RightChaser = parsePoints(csSplit[1]);

  const rune1 = (row[48] || '').trim();
  const rune2 = (row[49] || '').trim();
  const artRaw = (row[50] || '').trim();
  const artifact = [artRaw, rune1, rune2].filter(Boolean).join(' • ') || 'Normal';

  const accessories = [
    (row[52] || '').replace('2', '').trim(),
    (row[53] || '').replace('2', '').trim(),
    (row[54] || '').replace('2', '').trim(),
  ];

  const rawSet = (row[55] || '').trim();
  const accessoryColor = ['Purple', 'Orange', 'Blue'].includes(rawSet) ? rawSet : 'None';

  return {
    data: {
      heroId,
      accessories,
      accessoryColor,
      artifact,
      artifactType: 'Normal',
      csTraits,
      lvlTraits,
      siTraitList: null,
    },
  };
}

async function main() {
  if (!API_KEY || !SPREADSHEET_ID) {
    throw new Error('Defina $env:GC_SHEET_ID e $env:GC_SHEETS_API_KEY antes de rodar.');
  }

  const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${encodeURIComponent(
    SHEET_RANGE
  )}?valueRenderOption=FORMATTED_VALUE&key=${API_KEY}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Erro HTTP ${res.status} ao acessar Google Sheets`);

  const json = await res.json();
  const rows = json.values || [];
  const builds = {};
  const skipped = [];

  for (const row of rows) {
    const result = parseUnitDataRow(row);
    if (!result) continue;
    if (result.skipped) {
      skipped.push(result.skipped);
    } else if (result.data) {
      builds[result.data.heroId] = result.data;
    }
  }

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(builds, null, 2), 'utf-8');

  console.log(`Sucesso: ${Object.keys(builds).length} builds salvas em ${OUTPUT_PATH}`);
  if (skipped.length > 0) {
    console.log(`Ignorados (aguardando cadastro futuro no app): ${[...new Set(skipped)].join(', ')}`);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});