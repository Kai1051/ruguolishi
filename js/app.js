/* 如果历史 — application controller */
import {
  MIN_YEAR, MAX_YEAR, getEra, formatYear, formatYearShort, YEAR_NOTES,
  CITIES, cnName, eraPolityName, subjectColor, eraColor, subjectSeed, armyTitle, CAPITAL_HINTS
} from './data.js';
import { WorldMap } from './map3d.js';
import { NetworkClient } from './net.js';
import { MusicEngine } from './audio.js';
import * as THREE from '../vendor/three.module.js';

const q = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat('zh-CN');
const SETTINGS_KEY = 'ifhistory.settings.v1';
const NAME_KEY = 'ifhistory.name.v1';
const SAVES_KEY = 'ifhistory.saves.v1';
const PANELS_KEY = 'ifhistory.panels.v1';
const SAVE_LIMIT = 12;
const SPEEDS = [1, 2, 4, 8];
const BASE_YEARS_PER_SECOND = 4 / 60;
const AI_TICK_MS = 6500;
const COMBAT_RANGE_KM = 360;
const COORD_TICK_MS = 5200;
const INITIAL_MORALE = 95;
const CARD_BATTLE_RANGE_KM = 500;
const CARD_LIBRARY_ANCIENT = [
  { id: 'assault', name: '步兵突击', cost: 1, damage: 6200, desc: '正面推进，造成稳定伤害。' },
  { id: 'artillery', name: '炮兵齐射', cost: 2, damage: 10800, desc: '重火力覆盖，适合攻坚。' },
  { id: 'cavalry', name: '骑兵冲锋', cost: 2, damage: 9000, desc: '高机动突击，丘陵地形略受限制。' },
  { id: 'fortify', name: '构筑工事', cost: 1, shield: 7200, desc: '获得护盾，抵挡下一轮伤害。' },
  { id: 'ambush', name: '设伏突袭', cost: 2, damage: 8800, terrainBonus: true, desc: '山地、高原或森林中伤害提高。' },
  { id: 'rally', name: '鼓舞士气', cost: 1, morale: 9, shield: 2600, desc: '恢复士气并获得少量护盾。' },
  { id: 'supply', name: '紧急补给', cost: 1, heal: 6200, desc: '补充兵员，但不会超过上限。' },
  { id: 'recon', name: '战场侦察', cost: 1, draw: 2, shield: 1800, desc: '抽两张牌，并预判敌军行动。' }
];
const CARD_LIBRARIES = {
  gunpowder: [
    { id: 'volley', name: '火枪齐射', cost: 1, damage: 7600, desc: '一排枪声，正面齐射。' },
    { id: 'cannonade', name: '火炮轰击', cost: 2, damage: 11800, desc: '重炮轰城，攻坚利器。' },
    { id: 'charge', name: '骠骑冲锋', cost: 2, damage: 9800, desc: '高速骑兵的突击。' },
    { id: 'redoubt', name: '筑垒固守', cost: 1, shield: 8000, desc: '垒土为墙，挡住下一轮伤害。' },
    { id: 'night-raid', name: '夜袭敌营', cost: 2, damage: 9200, terrainBonus: true, desc: '趁夜突袭，山林中威力更大。' },
    { id: 'drum', name: '战鼓激励', cost: 1, morale: 10, shield: 3000, desc: '战鼓催阵，士气大涨。' },
    { id: 'supply-wagon', name: '辎重补给', cost: 1, heal: 7000, desc: '粮草弹药送到前线。' },
    { id: 'scout', name: '斥候侦察', cost: 1, draw: 2, shield: 2000, desc: '轻骑打探，看清敌阵。' }
  ],
  industrial: [
    { id: 'volley-fire', name: '线列齐射', cost: 1, damage: 8200, desc: '线列步兵排枪齐射。' },
    { id: 'field-artillery', name: '野战炮击', cost: 2, damage: 12400, desc: '野战炮兵覆盖射击。' },
    { id: 'cavalry-charge', name: '骑兵冲锋', cost: 2, damage: 10400, desc: '乘胜追击，冲击敌阵。' },
    { id: 'trench', name: '战壕固守', cost: 1, shield: 8600, desc: '挖壕据守，减少伤亡。' },
    { id: 'flank', name: '迂回包抄', cost: 2, damage: 9600, terrainBonus: true, desc: '绕到敌军侧后发起突袭。' },
    { id: 'march-band', name: '军乐鼓劲', cost: 1, morale: 10, shield: 3000, desc: '军乐声中重整队列。' },
    { id: 'supply-train', name: '补给车队', cost: 1, heal: 7600, desc: '辎重车队送来补给。' },
    { id: 'recon-rider', name: '侦察骑兵', cost: 1, draw: 2, shield: 2200, desc: '侦察骑兵带回敌情。' }
  ],
  modern: [
    { id: 'infantry-assault', name: '步兵突击', cost: 1, damage: 9000, desc: '现代步兵的协同突击。' },
    { id: 'artillery-barrage', name: '炮兵覆盖', cost: 2, damage: 13500, desc: '密集炮火覆盖目标区域。' },
    { id: 'armor-push', name: '装甲突击', cost: 2, damage: 13000, desc: '装甲集群的闪电冲击。' },
    { id: 'bunker', name: '构筑掩体', cost: 1, shield: 9000, desc: '掘壕筑垒，抵挡下一轮伤害。' },
    { id: 'night-strike', name: '夜间突袭', cost: 2, damage: 10000, terrainBonus: true, desc: '夜视装备下的突袭。' },
    { id: 'medic', name: '战地医疗', cost: 1, morale: 8, heal: 5000, shield: 2600, desc: '战地救护，恢复士气与兵力。' },
    { id: 'air-support', name: '空中支援', cost: 2, damage: 12000, desc: '呼叫空中火力支援。' },
    { id: 'elint', name: '电子侦察', cost: 1, draw: 2, shield: 2000, desc: '截获敌情，预判对手行动。' }
  ]
};
function cardLibraryForYear(year) {
  const y = Number(year) || 1000;
  if (y < 1300) return CARD_LIBRARY_ANCIENT;
  if (y < 1700) return CARD_LIBRARIES.gunpowder;
  if (y < 1900) return CARD_LIBRARIES.industrial;
  return CARD_LIBRARIES.modern;
}
const COMBAT_TICK_MS = 1300;
const TECH_TICK_MS = 2600;
const ECONOMY_TICK_MS = 1000;
const INITIAL_MONEY = 5000;
const INITIAL_MANPOWER = 20000;
const INCOME_MONEY = 100;
const INCOME_MANPOWER = 1000;
const RECRUIT_COST_MONEY = 400;
const RECRUIT_COST_MANPOWER = 1200;
const BUILD_COST_MONEY = 2500;
const BUILD_COST_MANPOWER = 6000;
const BUILD_COST_MULTIPLIER = 1.2;
const BUILD_TROOPS = 5000;
const RECRUIT_WINDOW_MS = 3000;
const RECRUIT_LIMIT = 7;
const REBEL_TROOPS = 20000;
const PORT_COST_MONEY = 2500;
const PORT_RANGE_KM = 450;
const COLONY_COST_MONEY = 2000;
const DEVELOP_COST_MONEY = 1200;
const FORT_LEVELS = [
  { money: 1200, manpower: 2500 },
  { money: 1800, manpower: 3500 },
  { money: 2600, manpower: 5000 }
];
const FORT_RANGE_KM = 180;
const CLAIM_COST_MONEY = 260;
const CLAIM_COST_MANPOWER = 600;
const CLAIM_HALF_KM_MIN = 40;
const CLAIM_HALF_KM_MAX = 120;
const CLAIM_CELL_DEG = 0.3;
const CLAIM_KM2_PER_TROOP = 1.2;
const STRONG_HOLD_MIN_TROOPS = 10000;
const ARMY_SPACING_KM = 200;
const AI_SORTIE_RATIO = 0.34; // AI 一次最多让约三分之一的军团在外行动，其余默认驻守
const CARGO_COST = { money: 1800, manpower: 1800 };
const PASSENGER_COST = { money: 2200, manpower: 1500 };
const CITY_COST = { money: 3000, manpower: 5000 };
const RECORD_FRAME_MS = 1000;
const MAX_RECORD_FRAMES = 600;
const REPLAYS_KEY = 'ifhistory.replays.v1';

const EXPLORER_UNIT = { id: 'explorer', name: '探索队', money: 0, manpower: 0, attack: 0.62, defense: 0.65, speed: 1.18, weight: 0.55, explorer: true };
const MAX_CONQUESTS = 600;
const TECH_COSTS = [0, 0, 0, 600, 1200, 2000, 3500, 5500, 8000, 12000];
const UNIT_TYPES = [
  { id: 'navy', from: -3000, to: 3000, name: '海军', money: 1.35, manpower: 1.10, attack: 0.72, defense: 0.78, speed: 1.00, weight: 0.90, naval: true },
  { id: 'tribal', from: -3000, to: 500, name: '部落武士', money: 0.85, manpower: 1.00, attack: 0.90, defense: 0.90, speed: 1.00 },
  { id: 'archer', from: -3000, to: 500, name: '弓箭手', money: 1.00, manpower: 1.05, attack: 1.05, defense: 0.85, speed: 0.98 },
  { id: 'horse', from: -3000, to: 500, name: '骑兵', money: 1.20, manpower: 1.10, attack: 1.12, defense: 0.92, speed: 1.20 },
  { id: 'heavy-inf', from: 500, to: 1300, name: '重步兵', money: 1.00, manpower: 1.05, attack: 1.00, defense: 1.16, speed: 0.92 },
  { id: 'spear', from: 500, to: 1300, name: '长枪兵', money: 0.95, manpower: 1.00, attack: 1.02, defense: 1.10, speed: 0.96 },
  { id: 'crossbow', from: 500, to: 1300, name: '弓弩手', money: 1.18, manpower: 1.08, attack: 1.20, defense: 0.82, speed: 0.90 },
  { id: 'knight', from: 500, to: 1300, name: '骑士', money: 1.45, manpower: 1.18, attack: 1.30, defense: 1.00, speed: 1.22 },
  { id: 'musketeer', from: 1300, to: 1700, name: '火枪兵', money: 1.20, manpower: 1.05, attack: 1.28, defense: 0.94, speed: 0.96 },
  { id: 'cannon', from: 1300, to: 1700, name: '火炮队', money: 1.65, manpower: 1.15, attack: 1.48, defense: 0.82, speed: 0.78 },
  { id: 'hussar', from: 1300, to: 1700, name: '骠骑兵', money: 1.40, manpower: 1.10, attack: 1.24, defense: 0.92, speed: 1.25 },
  { id: 'line-inf', from: 1700, to: 1900, name: '线列步兵', money: 1.10, manpower: 1.05, attack: 1.18, defense: 1.08, speed: 0.98 },
  { id: 'dragoon', from: 1700, to: 1900, name: '龙骑兵', money: 1.35, manpower: 1.10, attack: 1.22, defense: 0.96, speed: 1.18 },
  { id: 'field-gun', from: 1700, to: 1900, name: '野战炮兵', money: 1.70, manpower: 1.18, attack: 1.55, defense: 0.84, speed: 0.80 },
  { id: 'infantry', from: 1900, to: 3000, name: '现代化步兵', money: 1.15, manpower: 1.02, attack: 1.22, defense: 1.16, speed: 1.00 },
  { id: 'armor', from: 1900, to: 3000, name: '主战坦克', money: 1.85, manpower: 1.20, attack: 1.65, defense: 1.30, speed: 1.12 },
  { id: 'spg', from: 1900, to: 3000, name: '自行火炮', money: 2.00, manpower: 1.22, attack: 1.78, defense: 1.00, speed: 0.92 },
  { id: 'expert', from: -3000, to: 3000, name: '专家', money: 1.90, manpower: 1.45, attack: 1.90, defense: 1.45, speed: 1.18 },
  { id: 'tank', from: -3000, to: 3000, name: '装甲部队', money: 3.20, manpower: 2.40, attack: 3.66, defense: 3.48, speed: 3.00 },
  { id: 'air', from: -3000, to: 3000, name: '空军', money: 2.80, manpower: 1.20, attack: 2.30, defense: 1.50, speed: 3.50, air: true }
];

const UNIT_WEIGHTS = {
  navy: 0.90, tribal: 0.75, archer: 0.88, horse: 1.12, 'heavy-inf': 1.05, spear: 0.92,
  crossbow: 1.18, knight: 1.48, musketeer: 1.30, cannon: 1.65, hussar: 1.35,
  'line-inf': 1.25, dragoon: 1.38, 'field-gun': 1.75, infantry: 1.35, armor: 1.95, spg: 2.10,
  expert: 2.15, tank: 4.05, air: 2.40
};

const UNIT_DESCRIPTIONS = {
  navy: '唯一能长期跨海航行的兵种；陆上移动较慢，海战和登陆能力强。',
  tribal: '最低成本的部落步兵，攻防均衡但不够精锐。',
  archer: '远程弓箭手，攻击较高，近战防御偏弱。',
  horse: '早期骑兵，造价较高，机动和突击能力强。',
  'heavy-inf': '披甲重步兵，防御高，适合稳住战线。',
  spear: '长枪兵，成本低、防御稳，适合消耗战。',
  crossbow: '弓弩手，远程攻击强，但近战脆弱。',
  knight: '重装骑士，昂贵、攻击和速度都强。',
  musketeer: '火枪兵，火器时代的主力远程步兵。',
  cannon: '火炮队，攻坚和杀伤强，行军较慢。',
  hussar: '骠骑兵，速度快，适合追击和侧翼。',
  'line-inf': '线列步兵，攻防均衡的近代主力。',
  dragoon: '龙骑兵，机动步兵，速度与火力兼顾。',
  'field-gun': '野战炮兵，远程火力强，防御和速度较低。',
  infantry: '现代步兵，防御和持续作战能力好。',
  armor: '主战坦克，攻防和突击能力最强，造价最高。',
  spg: '自行火炮，远程火力极强，机动性一般。',
  expert: '专家：特种作战精英，攻击、防御与机动全面强于普通步兵，某些方面有独门本领。',
  tank: '装甲部队：移动力、防御力、攻击力都是现代步兵的 3 倍，造价也最贵。',
  air: '空军：可以从己方城市起飞，轰炸地面部队、与其他空军空战。可飞越山海，速度快。'
};

function unitsForYear(year) {
  const y = Number(year) || 1000;
  const list = UNIT_TYPES.filter((u) => y >= u.from && y < u.to);
  const out = list.length ? list : [UNIT_TYPES[0]];
  return out.map((u) => ({ ...u, weight: Number(u.weight) || UNIT_WEIGHTS[u.id] || (0.72 + (u.attack || 1) * 0.18 + (u.defense || 1) * 0.10) }))
    .sort((a, b) => Number(!!a.naval) - Number(!!b.naval));
}

function unitById(id, year) {
  const list = unitsForYear(year);
  return list.find((u) => u.id === id) || list.find((u) => !u.naval) || list[0];
}

function unitCost(unit) {
  return {
    money: Math.round(BUILD_COST_MONEY * (unit.money || 1) * BUILD_COST_MULTIPLIER),
    manpower: Math.round(BUILD_COST_MANPOWER * (unit.manpower || 1) * BUILD_COST_MULTIPLIER)
  };
}

function currentBuildUnit() {
  const list = unitsForYear(state.currentYear);
  const selected = ui['build-unit'] ? ui['build-unit'].value : '';
  return list.find((u) => u.id === selected) || list[0];
}

function renderUnitPicker() {
  if (!ui['build-unit']) return;
  const list = unitsForYear(state.currentYear);
  const desired = state.buildUnitId && list.some((u) => u.id === state.buildUnitId) ? state.buildUnitId : list[0].id;
  const signature = list.map((u) => u.id).join(',');
  if (signature !== state.unitPickerSig) {
    state.unitPickerSig = signature;
    ui['build-unit'].innerHTML = list.map((u) => '<option value="' + u.id + '">' + u.name + '</option>').join('');
  }
  ui['build-unit'].value = desired;
  state.buildUnitId = desired;
  const unit = list.find((u) => u.id === desired) || list[0];
  const cost = unitCost(unit);
  ui['build-unit-cost'].textContent = nf.format(cost.money) + ' 金 · ' + nf.format(cost.manpower) + ' 人力';
  ui['build-army-btn'].title = '建军：' + unit.name + ' · ' + nf.format(cost.money) + ' 金 + ' + nf.format(cost.manpower) + ' 人力';
  if (ui['unit-detail']) {
    ui['unit-detail'].classList.toggle('hidden', !state.unitDetailOpen);
    ui['unit-detail-arrow'].textContent = state.unitDetailOpen ? '▾' : '▸';
    ui['unit-detail-toggle'].setAttribute('aria-expanded', String(state.unitDetailOpen));
    ui['unit-detail'].innerHTML = '<b>' + esc(unit.name) + '</b><p>' + esc(UNIT_DESCRIPTIONS[unit.id] || '当前时代的可用兵种。') + '</p>' +
      '<div class="unit-detail-stats"><span>金 ' + nf.format(cost.money) + '</span><span>人力 ' + nf.format(cost.manpower) + '</span><span>攻 ' + unit.attack.toFixed(2) + '</span><span>防 ' + unit.defense.toFixed(2) + '</span><span>速 ' + unit.speed.toFixed(2) + '</span><span>权重 ' + (unit.weight || 1).toFixed(2) + '</span></div>';
  }
}
const WEAPON_TIERS = [
  { from: -3000, name: '石器与木矛' },
  { from: -1200, name: '青铜兵器' },
  { from: -500, name: '铁制兵器' },
  { from: 500, name: '铁甲与弓弩' },
  { from: 1300, name: '火药与火门枪' },
  { from: 1700, name: '火绳枪与加农炮' },
  { from: 1850, name: '后膛枪与工业炮' },
  { from: 1914, name: '机枪、坦克与飞机' },
  { from: 1945, name: '机械化与喷气式' },
  { from: 1990, name: '信息化武器' }
];
const CITY_BY_ID = {};
for (const c of CITIES) if (!CITY_BY_ID[c.id]) CITY_BY_ID[c.id] = c;

const DEFAULT_SETTINGS = {
  terrain: 0.9, borders: 0.42, labels: 1,
  graticule: true, polityLabels: true, animations: true, aiStrength: 0.35
};

const PRIORITY_ORDER = [
  'United States', 'China', 'Russia', 'USSR', 'United Kingdom', 'France', 'Germany', 'Japan', 'India',
  'Ottoman Empire', 'Mongol Empire', 'Roman Empire', 'Han', 'Han Empire', 'Tang Empire', 'Song Empire',
  'Ming Empire', 'Ming Chinese Empire', 'Qing Empire', 'Manchu Empire', 'Achaemenid Empire',
  'Sasanian Empire', 'Abbasid Caliphate', 'Umayyad Caliphate', 'Mauryan Empire', 'Mughal Empire',
  'Inca Empire', 'Aztec Empire', 'Mali', 'Egypt', 'Byzantine Empire', 'Eastern Roman Empire',
  'Spanish Habsburg', 'Spain', 'Portugal', 'Austria-Hungary', 'Poland-Lithuania', 'Sweden', 'Persia',
  'Safavid Empire', 'Timurid Empire', 'Delhi Sultanate', 'Sultanate of Delhi', 'Khwarazmian Empire',
  'Seljuk Empire', 'Holy Roman Empire', 'England', 'Korea', 'Joseon', 'Tibet', 'Tibetan Empire',
  'Xiongnu', 'Göktürks', 'Uyghurs', 'Kievan Rus', 'Tsardom of Muscovy', 'Grand Duchy of Moscow',
  'Carthage', 'Macedonia', 'Empire of Alexander', 'Seleucid Kingdom', 'Parthian Empire', 'Gupta Empire',
  'Chola Empire', 'Vijayanagara Empire', 'Brazil', 'Turkey', 'Iran', 'Saudi Arabia', 'Pakistan',
  'Australia', 'Canada', 'Italy', 'Mexico', 'Argentina', 'South Africa', 'Indonesia',
  'Fatimid Caliphate', 'Liao', 'Xixia', 'Ghaznavid Emirate', 'Buyid Emirate', 'Caliphate of Cordoba',
  'Mamluke Sultanate', 'Songhai', 'Chagatai Khanate', 'White Horde', 'Golden Horde', 'Oirat Confederation',
  'Denmark-Norway', 'Mali Empire', 'Ethiopian Empire', 'Kingdom of Kongo', 'Benin Kingdom', 'Kanem-Bornu',
  'Srivijaya', 'Majapahit', 'Khmer Empire', 'Pagan Kingdom', 'Ayutthaya Kingdom', 'Vijayanagara Empire'
];

const PRIORITY_INDEX = {};
PRIORITY_ORDER.forEach((name, i) => { PRIORITY_INDEX[name] = i; });

const PRIORITY_PATTERNS = [
  ['United States', 'United States'], ['China', 'China'], ['Russia', 'Russia'], ['USSR', 'USSR'],
  ['United Kingdom', 'United Kingdom'], ['France', 'France'], ['Germany', 'Germany'], ['Japan', 'Japan'],
  ['India', 'India'], ['Ottoman', 'Ottoman Empire'], ['Mongol', 'Mongol Empire'], ['Roman', 'Roman Empire'],
  ['Song', 'Song Empire'], ['Ming', 'Ming Empire'], ['Qing', 'Qing Empire'], ['Manchu', 'Manchu Empire'],
  ['Achaemenid', 'Achaemenid Empire'], ['Sasanian', 'Sasanian Empire'], ['Abbasid', 'Abbasid Caliphate'],
  ['Mughal', 'Mughal Empire'], ['Inca', 'Inca Empire'], ['Aztec', 'Aztec Empire'], ['Mali', 'Mali'],
  ['Byzantine', 'Byzantine Empire'], ['Safavid', 'Safavid Empire'], ['Timurid', 'Timurid Empire'],
  ['Delhi', 'Delhi Sultanate'], ['Holy Roman', 'Holy Roman Empire'], ['Korea', 'Korea'], ['Joseon', 'Joseon'],
  ['Tibet', 'Tibet'], ['Xiongnu', 'Xiongnu'], ['Göktürk', 'Göktürks'], ['Kievan', 'Kievan Rus'],
  ['Moscow', 'Tsardom of Muscovy'], ['Carthage', 'Carthage'], ['Macedonia', 'Macedonia'],
  ['Alexander', 'Empire of Alexander'], ['Seleucid', 'Seleucid Kingdom'], ['Parthian', 'Parthian Empire'],
  ['Gupta', 'Gupta Empire'], ['Chola', 'Chola Empire'], ['Maya', 'Maya city-states'],
  ['Persia', 'Persia'], ['Spain', 'Spain'], ['Portugal', 'Portugal'], ['England', 'England'],
  ['Fatimid', 'Fatimid Caliphate'], ['Liao', 'Liao'], ['Xixia', 'Xixia'], ['Ghaznavid', 'Ghaznavid Emirate'],
  ['Buyid', 'Buyid Emirate'], ['Cordoba', 'Caliphate of Cordoba'], ['Mamluke', 'Mamluke Sultanate'],
  ['Songhai', 'Songhai'], ['Chagatai', 'Chagatai Khanate'], ['White Horde', 'White Horde'],
  ['Golden Horde', 'Golden Horde'], ['Oirat', 'Oirat Confederation'], ['Denmark-Norway', 'Denmark-Norway'],
  ['Mali', 'Mali Empire'], ['Ethiopia', 'Ethiopian Empire'], ['Kongo', 'Kingdom of Kongo'],
  ['Benin', 'Benin Kingdom'], ['Kanem', 'Kanem-Bornu'], ['Srivijaya', 'Srivijaya'], ['Majapahit', 'Majapahit'],
  ['Khmer', 'Khmer Empire'], ['Pagan', 'Pagan Kingdom'], ['Ayutthaya', 'Ayutthaya Kingdom'], ['Vijayanagara', 'Vijayanagara Empire']
];

const GENERIC_RE = /hunter|gatherer|pastoral|farmer|marine mammal|nomadic|forager|fisher|reindeer|semi-nomadic|culture|peoples|tribes|chiefdoms|city-states|siberian|khoisan|bantu|inuit|thule|dorset|aboriginal|paleo/i;

const music = new MusicEngine();
const state = {
  data: null,
  rivers: [],
  landMask: null,
  navGrid: null,
  navGridMask: null,
  landRouteCache: new Map(),
  currentYear: 1000,
  playYear: 1000,
  viewStart: 500,
  viewEnd: 2000,
  span: 1500,
  snapshotYear: null,
  snapshot: null,
  layer: null,
  eraChapter: null,
  armies: [],
  selectedArmy: null,
  conquests: [],
  sessionEvents: [],
  settings: Object.assign({}, DEFAULT_SETTINGS),
  playing: false,
  playerFaction: null,
  loadingSave: false,
  speedIndex: 0,
  playingLast: 0,
  scrubbing: false,
  initialized: false,
  hoverEvent: null,
  hudHidden: false,
  tech: new Map(),
  economy: new Map(),
  recruitTimes: new Map(),
  deployMode: false,
  deployKind: null,
  claimMode: false,
  commandMode: false,
  commandFilter: 'all',
  commandArmyId: null,
  commandTargeting: null,
  ports: [],
  forts: [],
  cities: [],
  routes: [],
  replays: [],
  recording: null,
  recordTimer: null,
  replayMode: false,
  replay: null,
  replayBackup: null,
  replayTimer: null,
  coordinationTimer: null,
  cardBattle: null,
  rebuildArmies: false,
  mergeSourceId: null,
  renameArmyId: null,
  unitDetailOpen: false,
  alliances: new Set(),
  wars: new Set(),
  warMode: false,
  warSettlements: {},
  buildUnitId: null,
  unitPickerSig: '',
  armyListSig: '',
  rebelCounter: 0,
  newArmyCounter: 0,
  economyLast: 0,
  panelHidden: { chronicle: false, army: false, resource: false, hint: false, timeline: false },
  net: null,
  netStatus: 'offline',
  room: null,
  roomCode: '',
  selfId: null,
  isHost: false,
  myFaction: null,
  joinedOnce: false,
  pendingSync: null,
  lastSyncAt: 0,
  map: null,
  mapViewAt: 0
};

function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-').replace(/^-|-$/g, ''); }
function num(n) { return nf.format(Math.round(n || 0)); }
function titleCase(s) { return String(s || '').replace(/\b\w/g, (m) => m.toUpperCase()); }
function getDistanceKm(a, b) {
  const R = 6371;
  const dLat = (b[1] - a[1]) * Math.PI / 180;
  let dLon = (b[0] - a[0]) % 360;
  if (dLon > 180) dLon -= 360;
  if (dLon < -180) dLon += 360;
  dLon *= Math.PI / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * Math.PI / 180) * Math.cos(b[1] * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * Math.asin(Math.min(1, Math.sqrt(h))) * R;
}
function moveAway(lon, lat, fromLon, fromLat, degrees) {
  let dx = lon - fromLon;
  if (dx > 180) dx -= 360;
  if (dx < -180) dx += 360;
  let dy = lat - fromLat;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  return [lon + (dx / len) * degrees, clamp(lat + (dy / len) * degrees, -78, 80)];
}
function coordText(lon, lat) {
  const ew = lon >= 0 ? 'E' : 'W';
  const ns = lat >= 0 ? 'N' : 'S';
  return Math.abs(lon).toFixed(1) + '°' + ew + ' · ' + Math.abs(lat).toFixed(1) + '°' + ns;
}

function hashSeed(s) { return subjectSeed(s); }

function priorityFor(name) {
  if (Object.prototype.hasOwnProperty.call(PRIORITY_INDEX, name)) return 5000 - PRIORITY_INDEX[name];
  for (const pair of PRIORITY_PATTERNS) {
    if (name.includes(pair[0])) return 300 - PRIORITY_INDEX[pair[1]] * 0.05;
  }
  return 0;
}

function capitalFor(subject) {
  let id = CAPITAL_HINTS[subject];
  if (!id) {
    for (const key of Object.keys(CAPITAL_HINTS)) {
      if (subject.includes(key) || key.includes(subject)) { id = CAPITAL_HINTS[key]; break; }
    }
  }
  const c = id ? CITY_BY_ID[id] : null;
  return c ? [c.lon, c.lat] : null;
}

// 每个国家默认有一个首都（城市）；建设模式下点击别国首都即可接管该国
function rebuildCapitals() {
  if (!state.layer || !state.map) return;
  state.cities = (state.cities || []).filter((c) => !c.capital);
  const used = new Set(state.cities.map((c) => c.id));
  for (const g of (state.layer.groups || [])) {
    if (!g || !g.subject || g.subject === 'Antarctica' || g.subject === 'Greenland') continue;
    let p = capitalFor(g.subject);
    if (!p) p = g.largest && g.largest.center ? g.largest.center : [g.cx, g.cy];
    if (!Array.isArray(p) || !Number.isFinite(Number(p[0]))) continue;
    let lon = Number(p[0]), lat = Number(p[1]);
    if (!isLandAt(lon, lat)) { const land = nearestLandPoint(lon, lat); if (land) { lon = land[0]; lat = land[1]; } }
    const id = 'capital-' + g.subject;
    if (used.has(id)) continue;
    used.add(id);
    state.cities.push({
      id: id, owner: g.subject,
      name: (g.name || eraPolityName(g.subject, state.currentYear)) + '都城',
      lon: lon, lat: lat, level: 1, color: g.color || eraColor(g.subject, state.snapshotYear || state.currentYear),
      capital: true
    });
  }
  state.map.setCustomCities(state.cities);
  state.map.needsDraw = true;
  renderConstructionPanel();
}

/* -------------------------------------------------- boot */
function applyMusicUI() {
  if (!ui['music-btn']) return;
  ui['music-btn'].classList.toggle('off', !music.enabled);
  ui['music-btn'].setAttribute('aria-pressed', String(music.enabled));
  ui['music-btn'].title = music.enabled ? '背景音乐：开' : '背景音乐：关';
  if (ui['set-music']) ui['set-music'].checked = music.enabled;
  if (ui['set-music-volume']) ui['set-music-volume'].value = String(Math.round(music.volume * 100));
  if (ui['out-music-volume']) ui['out-music-volume'].textContent = Math.round(music.volume * 100) + '%';
}

function bindMusic() {
  music.onState = () => applyMusicUI();
  applyMusicUI();
  ui['music-btn'].addEventListener('click', () => {
    if (!music.enabled) { music.setEnabled(true); return; }
    if (!music.ctx) { music.start(); return; }
    music.setEnabled(false);
  });
  ui['set-music'].addEventListener('change', () => music.setEnabled(ui['set-music'].checked));
  ui['set-music-volume'].addEventListener('input', () => music.setVolume(Number(ui['set-music-volume'].value) / 100));
  const startOnce = (e) => {
    if (e && e.target && e.target.closest && e.target.closest('#music-btn, #set-music, #set-music-volume')) return;
    if (music.enabled && !music.ctx) music.start();
  };
  document.addEventListener('pointerdown', startOnce, { once: true, capture: true });
  document.addEventListener('keydown', startOnce, { once: true, capture: true });
}

function bindResourceUI() {
  ui['build-army-btn'].title = '建军：' + nf.format(BUILD_COST_MONEY) + ' 金 + ' + nf.format(BUILD_COST_MANPOWER) + ' 人力';
  ui['build-unit'].addEventListener('change', () => { state.buildUnitId = ui['build-unit'].value; renderUnitPicker(); });
  ui['unit-detail-toggle'].addEventListener('click', () => { state.unitDetailOpen = !state.unitDetailOpen; renderUnitPicker(); });
  ui['tech-tree-btn'].title = '打开科技树，用金钱购买本时代军备';
  ui['army-tech-research'].title = '打开科技树';
  renderUnitPicker();
  ui['build-army-btn'].addEventListener('click', () => {
    if (state.deployMode && state.deployKind === 'army') setDeployMode(false);
    else setDeployMode(true, 'army');
  });
  ui['build-port-btn'].addEventListener('click', () => {
    if (state.deployMode && state.deployKind === 'port') setDeployMode(false);
    else setDeployMode(true, 'port');
  });
  ui['tech-tree-btn'].addEventListener('click', openTechTree);
  updateResourceUI();
}

function boot() {
  cacheUI();
  bindMusic();
  bindResourceUI();
  bindConstructionUI();
  bindMyArmies();
  bindDiplomacy();
  bindPanelHiding();
  bindPanelDragging();
  bindRecorder();
  bindInfra();
  bindCardBattle();
  window.addEventListener('resize', () => { if (state.cardBattle?.active) resizeCard3D(state.cardBattle); });
  loadSettings();
  bindSettings();
  bindTimeline();
  bindDrawer();
  bindHelp();
  bindHudAndSaves();
  bindNetworkUI();
  startAILoop();
  startCoordinationLoop();
  startSupplyLoop();
  startTechLoop();
  startCombatLoop();
  startEconomyLoop();
  setInterval(processRiverCrossings, 110);
  bindArmyPanel();
  bindCommandMode();
  applySettingsToControls();
  setupMap();
  updateTimelineLabels();
  updateTimelineUI();
  setupNetwork();
  loadHistory();
  requestAnimationFrame(playFrame);
  setInterval(refreshArmyPanel, 350);
}

const ui = {};
function cacheUI() {
  const ids = [
    'loader', 'loader-bar', 'loader-status', 'app', 'world-map', 'settings-btn', 'help-btn',
    'connection-label', 'live-dot', 'era-kicker', 'era-title', 'era-years', 'era-en', 'era-sub',
    'saves-btn', 'music-btn', 'hud-top-btn', 'map-overlay', 'set-music', 'set-music-volume', 'out-music-volume',
    'recorder-toggle', 'rec-dot', 'rec-toggle-label', 'recorder-panel', 'recorder-close', 'recorder-name', 'recorder-start', 'recorder-stop', 'recorder-status', 'recorder-list', 'replay-bar', 'replay-play', 'replay-seek', 'replay-time', 'replay-speed', 'replay-exit', 'resource-dock', 'res-money', 'res-manpower', 'res-ports', 'build-army-btn', 'build-port-btn', 'infra-btn', 'infra-panel', 'infra-close', 'infra-summary', 'infra-ports', 'route-from', 'route-to', 'route-build', 'infra-routes', 'construction-panel', 'construction-count', 'construction-state', 'construction-site', 'construction-cost', 'construction-name', 'construction-build-city', 'construction-hint', 'construction-city-count', 'construction-cities', 'card-battle', 'card-3d', 'card-play-stage', 'card-play-card', 'card-enemy-hand', 'card-title', 'card-close', 'card-terrain', 'card-player-name', 'card-player-stats', 'card-enemy-name', 'card-enemy-stats', 'card-log', 'card-hand', 'card-energy', 'card-turn', 'card-end', 'card-dice', 'card-dice-result', 'tech-tree-btn', 'resource-hide', 'resource-reveal', 'hint-hide', 'hint-reveal', 'my-armies-count', 'my-armies-list', 'army-rename', 'army-rename-input', 'army-rename-save', 'army-rename-cancel', 'build-unit', 'build-unit-cost', 'unit-detail-toggle', 'unit-detail-arrow', 'unit-detail', 'diplomacy-btn', 'diplomacy-panel', 'diplomacy-close', 'diplomacy-summary', 'diplomacy-allies', 'diplomacy-list',
    'tech-tree-panel', 'tech-tree-close', 'tech-summary', 'tech-nodes', 'save-name', 'save-new', 'save-empty', 'save-list', 'save-count',
    'chronicle', 'chronicle-hide', 'chronicle-reveal', 'army-hide', 'army-reveal',
    'hide-hud', 'hud-restore', 'enter-immersive',
    'chronicle-year', 'chronicle-title', 'chronicle-kicker', 'chronicle-body', 'chronicle-quote',
    'chapter-mark', 'stat-powers', 'stat-cities', 'stat-armies', 'power-count', 'power-list',
    'event-count', 'event-log', 'army-panel', 'army-period', 'army-swatch', 'army-faction',
    'army-title', 'army-badge', 'army-troops', 'army-morale', 'army-status', 'army-morale-bar', 'army-supply', 'army-supply-text', 'army-tech', 'army-tech-name', 'army-tech-points', 'army-tech-research',
    'army-order', 'army-lock', 'army-focus', 'army-stop', 'army-claim', 'army-ambush', 'army-explore', 'army-fort', 'army-fort-remove', 'army-card', 'army-colony', 'army-develop', 'army-takeover', 'army-recruit', 'army-cancel', 'hint-panel',
    'command-toggle', 'command-dock', 'command-exit', 'command-cards', 'command-filters', 'command-orders', 'command-selected', 'command-cancel-order',
    'mode-switch', 'res-politics', 'war-target', 'war-declare-btn', 'war-spoils',
    'online-chip', 'online-text', 'online-sub', 'coords', 'coord-text', 'zoom-text',
    'zoom-in', 'zoom-out', 'reset-view', 'mode-banner', 'mode-text', 'mode-exit',
    'battle-result', 'battle-result-title', 'battle-result-text', 'battle-result-close',
    'world-broadcast', 'world-broadcast-text', 'world-broadcast-close',
    'current-year', 'current-detail', 'play-btn', 'span-minus', 'span-display', 'span-plus',
    'span-presets', 'timeline-track', 'timeline-progress', 'timeline-ticks', 'timeline-playhead',
    'playhead-year', 'range-start', 'range-end', 'speed-btn', 'timeline-lock', 'timeline-dock', 'timeline-hide', 'timeline-reveal',
    'map-tooltip', 'timeline-dock', 'drawer-scrim', 'settings-drawer', 'settings-close',
    'help-overlay', 'help-close', 'guide-link', 'toasts', 'set-terrain', 'set-borders',
    'set-labels', 'out-terrain', 'out-borders', 'out-labels', 'set-ai-strength', 'out-ai-strength', 'set-graticule', 'set-polities',
    'set-animations', 'reset-history', 'net-status', 'net-dot', 'net-ping', 'player-name',
    'room-code-input', 'create-room', 'join-room', 'net-error', 'room-box', 'room-code-display',
    'copy-room', 'room-role', 'member-count', 'members-list', 'country-select', 'claim-country',
    'room-chat-log', 'chat-input', 'chat-send', 'leave-room', 'server-address'
  ];
  for (const id of ids) ui[id] = q(id);
}

/* -------------------------------------------------- loading + settings */
function setLoader(pct, text) {
  if (ui['loader-bar']) ui['loader-bar'].style.width = clamp(pct, 0, 100) + '%';
  if (text && ui['loader-status']) ui['loader-status'].textContent = text;
}

function loadSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    state.settings = Object.assign({}, DEFAULT_SETTINGS, raw || {});
  } catch (e) {}
  state.settings.terrain = clamp(Number(state.settings.terrain), 0.2, 1);
  state.settings.borders = clamp(Number(state.settings.borders), 0, 0.8);
  state.settings.labels = clamp(Number(state.settings.labels), 0.4, 1.4);
  state.settings.aiStrength = clamp(Number(state.settings.aiStrength), 0, 1);
}

function applySettingsToControls() {
  ui['set-terrain'].value = Math.round(state.settings.terrain * 100);
  ui['set-borders'].value = Math.round(state.settings.borders * 100);
  ui['set-labels'].value = Math.round(state.settings.labels * 100);
  ui['out-terrain'].textContent = Math.round(state.settings.terrain * 100) + '%';
  ui['out-borders'].textContent = Math.round(state.settings.borders * 100) + '%';
  ui['out-labels'].textContent = Math.round(state.settings.labels * 100) + '%';
  ui['set-ai-strength'].value = Math.round(state.settings.aiStrength * 100);
  ui['out-ai-strength'].textContent = Math.round(state.settings.aiStrength * 100) + '% · ' + aiStrengthLabel(state.settings.aiStrength);
  ui['set-graticule'].checked = !!state.settings.graticule;
  ui['set-polities'].checked = !!state.settings.polityLabels;
  ui['set-animations'].checked = !!state.settings.animations;
  if (state.map) state.map.setSettings({
    terrain: state.settings.terrain,
    borders: state.settings.borders,
    labels: state.settings.labels,
    graticule: state.settings.graticule,
    polityLabels: state.settings.polityLabels,
    animations: state.settings.animations
  });
}

function persistSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings)); } catch (e) {}
}

function bindSettings() {
  const apply = () => {
    state.settings.terrain = Number(ui['set-terrain'].value) / 100;
    state.settings.borders = Number(ui['set-borders'].value) / 100;
    state.settings.labels = Number(ui['set-labels'].value) / 100;
    state.settings.aiStrength = Number(ui['set-ai-strength'].value) / 100;
    state.settings.graticule = ui['set-graticule'].checked;
    state.settings.polityLabels = ui['set-polities'].checked;
    state.settings.animations = ui['set-animations'].checked;
    ui['out-terrain'].textContent = Math.round(state.settings.terrain * 100) + '%';
    ui['out-borders'].textContent = Math.round(state.settings.borders * 100) + '%';
    ui['out-labels'].textContent = Math.round(state.settings.labels * 100) + '%';
    ui['out-ai-strength'].textContent = Math.round(state.settings.aiStrength * 100) + '% · ' + aiStrengthLabel(state.settings.aiStrength);
    if (state.map) state.map.setSettings({
      terrain: state.settings.terrain,
      borders: state.settings.borders,
      labels: state.settings.labels,
      graticule: state.settings.graticule,
      polityLabels: state.settings.polityLabels,
      animations: state.settings.animations
    });
    persistSettings();
  };
  for (const id of ['set-terrain', 'set-borders', 'set-labels', 'set-ai-strength', 'set-graticule', 'set-polities', 'set-animations']) {
    ui[id].addEventListener('input', apply);
    ui[id].addEventListener('change', apply);
  }
  ui['reset-history'].addEventListener('click', () => {
    if (!confirm('清除所有战果、行军与事件，回到当前时代的初始状态？')) return;
    resetCampaign();
  });
}

/* -------------------------------------------------- map setup */
function setupMap() {
  state.map = new WorldMap(ui['world-map'], {
    onSnapshot: handleSnapshot,
    onArmyClick: handleArmyClick,
    onCityClick: handleCityClick,
    onMapOrder: handleMapOrder,
    onMapClick: handleMapClick,
    onDeploy: handleDeploy,
    onClaim: handleClaimLine,
    onArmyArrive: handleArmyArrive,
    onHover: handleHover,
    onView: handleView
  });
  state.map.setSettings({
    terrain: state.settings.terrain,
    borders: state.settings.borders,
    labels: state.settings.labels,
    graticule: state.settings.graticule,
    polityLabels: state.settings.polityLabels,
    animations: state.settings.animations
  });
  ui['zoom-in'].addEventListener('click', () => state.map.zoomBy(1.35));
  ui['zoom-out'].addEventListener('click', () => state.map.zoomBy(0.74));
  ui['reset-view'].addEventListener('click', () => state.map.resetView());
  ui['world-map'].addEventListener('click', () => {
    if (state.selectedArmy && !canCommand(state.selectedArmy)) toast('你只能调动自己国家的军团', 'war');
  });
  state.map.setArmyVisibility(!!state.warMode);
  state.map.capitalClickable = !state.warMode;
  document.body.classList.toggle('build-mode', !state.warMode);
  document.body.classList.toggle('war-mode', !!state.warMode);
  updateModeSwitchUI();
}

function loadLandMask() {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, c.width, c.height).data;
        state.landMask = { data, w: c.width, h: c.height };
        resolve(true);
      } catch (e) {
        state.landMask = null;
        resolve(false);
      }
    };
    img.onerror = () => { state.landMask = null; resolve(false); };
    img.src = 'assets/land_mask.png?v=1';
  });
}

async function loadBordersData() {
  // 先拿 gzip 包（2.5 MB），比 7 MB 原始 JSON 小得多，GitHub Pages 这类慢速线路尤其明显
  if (typeof DecompressionStream === 'function') {
    try {
      const gzRes = await fetch('data/borders.json.gz', { cache: 'force-cache' });
      if (gzRes.ok) {
        const stream = gzRes.body.pipeThrough(new DecompressionStream('gzip'));
        return await new Response(stream).json();
      }
    } catch (e) { /* 解压失败就退回原始 JSON */ }
  }
  const jsonRes = await fetch('data/borders.json', { cache: 'force-cache' });
  if (jsonRes.ok) return jsonRes.json();
  throw new Error('HTTP ' + jsonRes.status);
}

async function loadHistory() {
  let fake = 22;
  const fakeTimer = setInterval(() => {
    if (fake < 72) { fake += 6; setLoader(fake, undefined); }
  }, 380);
  try {
    setLoader(18, '正在读取两千五百年的疆界…');
    const [data, riverRes] = await Promise.all([
      loadBordersData(),
      fetch('data/rivers.json', { cache: 'force-cache' })
    ]);
    setLoader(56, '正在铺开地形与河流…');
    let riverData = [];
    try { if (riverRes.ok) riverData = await riverRes.json(); } catch (e) { riverData = []; }
    state.data = data;
    state.rivers = Array.isArray(riverData) ? riverData : [];
    setLoader(78, '正在点校古城与军团…');
    state.map.loadData(data);
    state.map.loadRivers(state.rivers);
    state.map.setYear(state.currentYear, true);
    await waitFor(() => state.map.terrainReady, 2200);
    await loadLandMask();
    setLoader(94, '正在校准时间轴…');
    state.initialized = true;
    state.playing = true;
    state.playYear = state.currentYear;
    state.playingLast = performance.now();
    renderEra(getEra(state.currentYear), true);
    renderSnapshotUI();
    updateTimelineLabels();
    updateTimelineUI();
    updateNetworkChrome();
    await sleep(360);
    setLoader(100, '历史，交给你了。');
    clearInterval(fakeTimer);
    setTimeout(() => {
      ui.loader.classList.add('done');
      ui.app.classList.add('ready');
      setTimeout(() => { ui.loader.style.display = 'none'; }, 1000);
      setTimeout(() => {
        const faction = state.playerFaction ? cnName(state.playerFaction) : '你的国家';
        toast('时间轴以每分钟 4 年前进 · 你执掌 ' + faction + '，其余国家由 AI 自动推演。', '', 5600);
      }, 1100);
    }, 300);
  } catch (e) {
    clearInterval(fakeTimer);
    console.error(e);
    setLoader(100, '历史数据加载失败，请通过本地服务器打开本项目。');
    if (ui['loader-status']) {
      ui['loader-status'].innerHTML = '历史数据加载失败。<br>请在项目目录运行 <b style="color:#d9b26b">node server.mjs</b>，<br>再打开 http://127.0.0.1:4173';
    }
  }
}
function waitFor(fn, timeout) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const timer = setInterval(() => {
      if (fn()) { clearInterval(timer); resolve(true); }
      else if (performance.now() - t0 > timeout) { clearInterval(timer); resolve(false); }
    }, 80);
  });
}
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

/* -------------------------------------------------- data / snapshots */
function findEraGroupAt(layer, lon, lat) {
  if (!layer || !Array.isArray(layer.groups)) return null;
  for (const group of layer.groups) {
    if (!group || !Array.isArray(group.features)) continue;
    for (const feature of group.features) {
      if (feature && feature.raw && pointInRaw(feature.raw, lon, lat)) return group;
    }
  }
  return null;
}

function remapNonPlayerArmies(layer, snapshotYear) {
  const humans = humanFactionSet();
  for (const army of state.armies) {
    if (!army || isRebelFaction(army.faction)) continue;
    if (humans.has(army.faction)) {
      const ownGroup = layer ? layer.groups.find((g) => g.subject === army.faction) : null;
      army.color = ownGroup ? ownGroup.color : eraColor(army.faction, snapshotYear);
      continue;
    }
    let lon = army.lon;
    let lat = army.lat;
    let group = findEraGroupAt(layer, lon, lat);
    if (!group && army.naval) {
      const land = nearestLandPoint(lon, lat);
      if (land) group = findEraGroupAt(layer, land[0], land[1]);
    }
    if (!group) continue;
    const subject = group.subject;
    if (!subject || subject === army.faction) {
      army.color = group.color || eraColor(subject, snapshotYear);
      continue;
    }
    army.faction = subject;
    army.factionCn = group.name || eraPolityName(subject, snapshotYear);
    army.color = group.color || eraColor(subject, snapshotYear);
    // 数值不变，只换国家与名字。
    army.customName = '';
    army.customShort = '';
  }
}

function handleSnapshot(snapshotYear, snapshot, layer) {
  if (state.replayMode) {
    state.snapshotYear = snapshotYear;
    state.layer = layer;
    return;
  }
  const previous = state.snapshotYear;
  state.snapshotYear = snapshotYear;
  state.snapshot = snapshot;
  state.layer = layer;
  const rebuild = previous === null || state.rebuildArmies;
  if (rebuild) {
    buildArmies(layer, snapshotYear);
    state.rebuildArmies = false;
  } else {
    // 非玩家军团按新地图所在政权换国家，但兵力、士气、位置、状态等数值不变。
    remapNonPlayerArmies(state.layer, snapshotYear);
    refreshArmyNames();
    if (state.selectedArmy) renderArmyPanel();
    for (const c of state.conquests) {
      const group = state.layer ? state.layer.groups.find((g) => g.subject === c.owner) : null;
      c.color = group ? group.color : eraColor(c.owner, snapshotYear);
    }
    state.map.setConquests(state.conquests);
  }
  renderSnapshotUI();
  if (state.initialized && previous !== null && previous !== snapshotYear && !state.loadingSave) {
    const eraTitle = ui['era-title'] ? ui['era-title'].textContent : '';
    if (eraTitle) worldBroadcast('时代更迭 · 世界进入「' + eraTitle + '」', 'era');
  }
  rebuildCapitals();
  if (state.room) renderRoom();
  updateNetworkChrome();
}

function buildArmies(layer, snapshotYear) {
  if (!layer) { state.armies = []; state.map.setArmies([]); return; }
  const unique = [];
  for (const g of layer.groups) {
    if (!g.subject || g.subject === 'Antarctica' || g.subject === 'Greenland') continue;
    const priority = priorityFor(g.subject);
    const generic = GENERIC_RE.test(g.subject) ? 1 : 0;
    const stateBonus = /empire|kingdom|khanate|caliphate|dynasty|sultanate|republic|confederation|duchy|principality|horde|emirate|shogunate|commonwealth|states/i.test(g.subject) ? 150 : 0;
    const score = priority + Math.sqrt(g.area) * 22 + stateBonus - generic * 90 + (g.area > 200 ? 35 : 0);
    unique.push({ g, priority, generic, score });
  }
  unique.sort((a, b) => b.score - a.score || b.g.area - a.g.area);
  const chosen = unique.slice(0, 160);
  const usedPositions = [];
  const usedIds = new Set();
  const list = [];
  let index = 0;
  for (const u of chosen) {
    const g = u.g;
    const seed = hashSeed(g.subject);
    const basePos = capitalFor(g.subject) || (g.largest ? g.largest.center : [g.cx, g.cy]) || [0, 0];
    const areaFactor = Math.sqrt(Math.max(0.5, g.area));
    let count = 2;
    if (areaFactor >= 10) count++;
    if (areaFactor >= 18) count++;
    if (areaFactor >= 26) count++;
    count = clamp(count, 2, 5);
    const cn = eraPolityName(g.subject, snapshotYear);
    const baseTitle = armyTitle(g.subject);
    const color = eraColor(g.subject, snapshotYear);
    const ordinals = ['一', '二', '三', '四', '五'];
    for (let j = 0; j < count; j++) {
      const angle = (seed % 360 + j * 137) * Math.PI / 180 + j * 0.62;
      const radius = 1.05 + (j % 3) * 0.95 + (areaFactor > 20 ? 0.4 : 0);
      const cosLat = Math.max(0.4, Math.cos(basePos[1] * Math.PI / 180));
      let lon = basePos[0] + (Math.cos(angle) * radius) / cosLat;
      let lat = basePos[1] + Math.sin(angle) * radius * 0.72;
      for (let k = 0; k < 8; k++) {
        const hit = usedPositions.some((p) => Math.abs(p[0] - lon) < 1.4 && Math.abs(p[1] - lat) < 1.0);
        if (!hit) break;
        lon += 0.95;
        lat += 0.6;
      }
      lon = ((lon + 180) % 360 + 360) % 360 - 180;
      lat = clamp(lat, -78, 80);
      if (!isLandAt(lon, lat)) {
        const land = nearestLandPoint(lon, lat);
        if (land) { lon = land[0]; lat = land[1]; }
      }
      usedPositions.push([lon, lat]);
      const troops = clamp(Math.round((90000 + ((seed >> (j + 3)) % 10001)) / 100) * 100, 90000, 100000);
      const unitPool = unitsForYear(snapshotYear).filter((u) => !u.naval);
      const unit = unitPool[(seed + j) % unitPool.length];
      const ordinal = j;
      const idBase = 'army-' + slug(g.subject);
      let armyId = idBase + '-' + (j + 1);
      let idSuffix = 1;
      while (usedIds.has(armyId)) armyId = idBase + '-' + (j + 1) + '-' + (++idSuffix);
      usedIds.add(armyId);
      list.push({
        id: armyId,
        faction: g.subject,
        factionCn: cn,
        title: count > 1 ? baseTitle + ' · ' + ordinals[j] + '军' : baseTitle,
        shortTitle: count > 1 ? baseTitle + '·' + ordinals[j] : baseTitle,
        color,
        lon,
        lat,
        home: [lon, lat],
        troops,
        maxTroops: troops,
        unit: unit.id,
        unitName: unit.name,
        attack: unit.attack,
        defense: unit.defense,
        speed: unit.speed,
        weight: unit.weight,
        naval: !!unit.naval,
        air: !!unit.air,
        morale: 94 + (seed % 7),
        status: '驻守',
        march: null,
        ordinal,
        armyCount: count,
        subjectArea: g.area,
        year: snapshotYear,
        index: index++
      });
    }
  }
  if (!state.room && !state.playerFaction) {
    state.playerFaction = chooseDefaultPlayerFaction(list);
  }
  for (const a of list) { ensureTechForFaction(a.faction); ensureEconomy(a.faction); }
  state.armies = list;
  state.map.setArmies(list);
  refreshArmyNames();
  updateResourceUI();
  state.map.setMyFaction(activeFaction());

  if (state.selectedArmy) {
    const found = list.find((a) => a.id === state.selectedArmy.id);
    if (!found) clearSelection(true);
    else { state.selectedArmy = found; state.map.selectArmy(found); }
  }
  renderStats();
  renderArmyPanel();
  populateCountrySelect();
  updateNetworkChrome();
}

function chooseDefaultPlayerFaction(list) {
  if (!list || !list.length) return null;
  const preferred = ['Song Empire', 'Ming Empire', 'Tang Empire', 'Byzantine Empire', 'Roman Empire', 'Ottoman Empire', 'France', 'United Kingdom', 'United States', 'China'];
  for (const name of preferred) {
    const found = list.find((a) => a.faction === name);
    if (found) return found.faction;
  }
  return list[0].faction;
}

function activeFaction() {
  if (state.room && state.netStatus === 'online') return state.myFaction;
  return state.playerFaction;
}

function humanFactionSet() {
  if (state.room && state.netStatus === 'online') {
    const claims = state.room.claims || {};
    return new Set(Object.keys(claims).filter((f) => claims[f]));
  }
  return new Set(state.playerFaction ? [state.playerFaction] : []);
}

function isHumanFaction(faction) {
  if (!faction) return false;
  return humanFactionSet().has(faction);
}

function canCommand(army) {
  if (!army) return false;
  return isHumanFaction(army.faction);
}

function syncMyFactionRing() {
  if (state.map) state.map.setMyFaction(activeFaction());
  updateNetworkChrome();
}

function setPlayerFaction(faction) {
  if (state.room) { toast('联机房间中的国家由认领决定。', 'war', 2600); return false; }
  if (!faction) return false;
  if (!state.armies.some((a) => a.faction === faction)) { toast('这个国家在当前时代没有军团。', 'war', 2600); return false; }
  if (state.playerFaction === faction) return true;
  const previous = state.playerFaction;
  state.playerFaction = faction;
  syncMyFactionRing();
  updateResourceUI();
  renderArmyPanel();
  renderPowerList();
  const name = cnName(faction);
  addEvent('你接管了 ' + name + ' 的军团');
  toast('你现在执掌 ' + name + (previous ? '；' + cnName(previous) + ' 已交由 AI' : '；其余国家由 AI 控制'), 'good', 4200);
  return true;
}

/* -------------------------------------------------- UI rendering */
function renderEra(era, force) {
  const changed = state.eraChapter !== era.chapter;
  if (!force && !changed) return;
  if (changed && state.initialized) state.sessionEvents = [];
  state.eraChapter = era.chapter;
  ui['era-kicker'].textContent = 'CHAPTER ' + era.chapter;
  ui['era-years'].textContent = formatYear(era.from) + ' — ' + (era.to === MAX_YEAR ? '今' : formatYear(era.to));
  ui['era-title'].textContent = era.title;
  ui['era-en'].textContent = era.en;
  const first = era.body.split('。')[0];
  ui['era-sub'].textContent = first.length > 44 ? first.slice(0, 43) + '…' : first;
  ui['chronicle-title'].textContent = era.title;
  ui['chronicle-kicker'].textContent = era.en;
  ui['chronicle-body'].textContent = era.body;
  ui['chronicle-quote'].textContent = era.quote;
  ui['chapter-mark'].textContent = era.chapter;
  document.title = formatYear(state.currentYear, true) + ' · ' + era.title + ' · 如果历史';
  renderEvents();
  renderStats();
}

function renderStats() {
  const era = getEra(state.currentYear);
  const cities = state.map ? state.map.activeCities().length : 0;
  ui['stat-powers'].textContent = state.layer ? state.layer.groups.filter((g) => g.area >= 30).length : '—';
  ui['stat-cities'].textContent = cities;
  ui['stat-armies'].textContent = state.armies.length || '—';
  ui['chronicle-year'].textContent = formatYear(state.currentYear, true);
  const note = YEAR_NOTES[String(state.snapshotYear)];
  const detail = note && Math.abs(state.currentYear - state.snapshotYear) <= 1
    ? note
    : formatYear(state.currentYear, true) + ' · ' + era.title;
  ui['current-detail'].textContent = detail;
}

const ERA_FORMATIONS = ['部落武士', '禁军', '火器营', '线列步兵团', '机械化旅'];

function eraFormation(year) {
  const y = Number(year) || 1000;
  if (y >= 1900) return ERA_FORMATIONS[4];
  if (y >= 1700) return ERA_FORMATIONS[3];
  if (y >= 1300) return ERA_FORMATIONS[2];
  if (y >= -500) return ERA_FORMATIONS[1];
  return ERA_FORMATIONS[0];
}

function refreshArmyNames() {
  const counts = new Map();
  for (const army of state.armies) counts.set(army.faction, (counts.get(army.faction) || 0) + 1);
  const ordinals = ['一', '二', '三', '四', '五'];
  for (const army of state.armies) {
    if (isRebelFaction(army.faction)) continue;
    const group = state.layer ? state.layer.groups.find((g) => g.subject === army.faction) : null;
    army.factionCn = group && group.name ? group.name : eraPolityName(army.faction, state.currentYear);
    const total = counts.get(army.faction) || 1;
    const base = armyTitle(army.faction);
    const ordinal = clamp(Number(army.ordinal) || 0, 0, 4);
    const formation = eraFormation(state.currentYear);
    army.armyCount = total;
    if (army.customName) {
      army.title = army.customName;
      army.shortTitle = army.customShort || army.customName;
    } else if (army.explorer) {
      army.title = base + ' · 探索队';
      army.shortTitle = base + '·探索队';
    } else {
      army.title = (total > 1 ? base + ' · ' + ordinals[ordinal] + '军' : base) + '（' + formation + '）';
      army.shortTitle = total > 1 ? base + '·' + ordinals[ordinal] : base;
    }
  }
}

function renderSnapshotUI() {
  if (!state.layer) return;
  music.updateYear(state.currentYear);
  renderStats();
  renderPowerList();
  renderEvents();
  renderCurrentYear();
}

function renderCurrentYear() {
  if (!state.initialized) return;
  const era = getEra(state.currentYear);
  if (state.eraChapter !== era.chapter) renderEra(era);
  ui['chronicle-year'].textContent = formatYear(state.currentYear, true);
  const note = YEAR_NOTES[String(state.snapshotYear)];
  const detail = note && Math.abs(state.currentYear - state.snapshotYear) <= 1
    ? note
    : formatYear(state.currentYear, true) + ' · ' + era.title;
  ui['current-detail'].textContent = detail;
  document.title = formatYear(state.currentYear, true) + ' · ' + era.title + ' · 如果历史';
  updateTimelineUI();
}

function renderPowerList() {
  if (!state.armies.length) {
    ui['power-list'].innerHTML = '<div class="event-item"><p>这个时代还没有可调动的军团。</p></div>';
    return;
  }
  const byFaction = new Map();
  for (const army of state.armies) {
    let group = byFaction.get(army.faction);
    if (!group) {
      group = { faction: army.faction, factionCn: army.factionCn, color: army.color, troops: 0, strongest: army, count: 0 };
      byFaction.set(army.faction, group);
    }
    group.troops += army.troops;
    group.count++;
    if (!group.strongest || army.troops > group.strongest.troops) group.strongest = army;
  }
  const sorted = Array.from(byFaction.values()).sort((a, b) => b.troops - a.troops).slice(0, 6);
  ui['power-count'].textContent = 'TOP ' + sorted.length;
  ui['power-list'].innerHTML = sorted.map((g, i) =>
    '<button class="power-row" data-power="' + i + '">' +
      '<span class="power-dot" style="background:' + g.color + ';color:' + g.color + '"></span>' +
      '<span class="power-name">' + esc(g.factionCn) + '<em>' + esc(g.faction) + (g.count > 1 ? ' · ' + g.count + '军' : '') + '</em></span>' +
      '<span class="power-arrow">↗</span>' +
    '</button>'
  ).join('');
  const rows = ui['power-list'].querySelectorAll('.power-row');
  rows.forEach((row) => {
    row.addEventListener('click', () => {
      const g = sorted[Number(row.dataset.power)];
      if (!g) return;
      selectArmy(g.strongest);
      state.map.flyTo(g.strongest.lon, g.strongest.lat, Math.max(2.1, state.map.zoom), 850);
    });
  });
}

function renderEvents() {
  const era = getEra(state.currentYear);
  const history = state.sessionEvents.filter((e) => e.year <= state.currentYear + 80).slice(0, 4);
  const curated = (era.events || []).slice(0, history.length >= 3 ? 1 : 3).map((text) => ({ curated: true, text }));
  const items = [];
  for (const e of history) {
    items.push('<div class="event-item alt"><time>' + formatYearShort(e.year) + ' · 你的历史线</time><p>' + esc(e.text) + '</p></div>');
  }
  for (const e of curated) {
    items.push('<div class="event-item"><time>时代注脚 · ' + formatYearShort(era.from) + '—' + formatYearShort(era.to) + '</time><p>' + esc(e.text) + '</p></div>');
  }
  ui['event-log'].innerHTML = items.join('') || '<div class="event-item"><p>暂无纪要。</p></div>';
  ui['event-count'].textContent = history.length ? 'LIVE · ' + history.length : '史料';
}

function addEvent(text, opts) {
  if (!text) return;
  state.sessionEvents.unshift({ text: text, year: state.currentYear, at: Date.now() });
  state.sessionEvents = state.sessionEvents.slice(0, 14);
  renderEvents();
}

function toast(text, kind, duration) {
  const box = document.createElement('div');
  box.className = 'toast' + (kind ? ' ' + kind : '');
  box.textContent = text;
  ui.toasts.appendChild(box);
  while (ui.toasts.children.length > 3) ui.toasts.removeChild(ui.toasts.firstChild);
  setTimeout(() => {
    box.classList.add('out');
    setTimeout(() => box.remove(), 340);
  }, duration || 3400);
}

/* -------------------------------------------------- timeline */
function updateTimelineLabels() {
  const span = state.span;
  const steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
  const target = span / 9;
  let step = steps[steps.length - 1];
  for (const s of steps) { if (s >= target) { step = s; break; } }
  const start = Math.ceil(state.viewStart / step) * step;
  const ticks = [];
  for (let y = start; y <= state.viewEnd; y += step) {
    const pct = ((y - state.viewStart) / span) * 100;
    if (pct < 0 || pct > 100) continue;
    ticks.push('<i class="timeline-tick' + (y % (step * 2) === 0 ? ' major' : '') + '" style="left:' + pct.toFixed(3) + '%;height:' + (y % (step * 2) === 0 ? '8' : '5') + 'px"><span>' + esc(formatYearShort(y)) + '</span></i>');
    if (ticks.length > 30) break;
  }
  ui['timeline-ticks'].innerHTML = ticks.join('');
}

function updateTimelineUI() {
  if (!state.span) return;
  const ratio = (state.currentYear - state.viewStart) / state.span;
  const pct = clamp(ratio * 100, 0, 100);
  ui['timeline-playhead'].style.left = pct + '%';
  ui['timeline-progress'].style.width = pct + '%';
  ui['playhead-year'].textContent = formatYearShort(state.currentYear);
  ui['current-year'].textContent = formatYear(state.currentYear, true);
  ui['range-start'].textContent = formatYearShort(state.viewStart);
  ui['range-end'].textContent = formatYearShort(state.viewEnd);
  const full = state.viewStart === MIN_YEAR && state.viewEnd === MAX_YEAR;
  ui['span-display'].textContent = full ? '全部 · ' + num(MAX_YEAR - MIN_YEAR) + ' 年' : num(state.span) + ' 年';
  ui['span-presets'].querySelectorAll('button').forEach((b) => {
    b.classList.toggle('active', b.dataset.span === 'all' ? full : (!full && Math.abs(Number(b.dataset.span) - state.span) < 2));
  });
  const track = ui['timeline-track'];
  track.setAttribute('aria-valuenow', String(Math.round(state.currentYear)));
  track.setAttribute('aria-valuetext', formatYear(state.currentYear, true));
  track.setAttribute('aria-valuemin', String(Math.round(state.viewStart)));
  track.setAttribute('aria-valuemax', String(Math.round(state.viewEnd)));
  ui['timeline-dock'].classList.toggle('locked', isTimelineLocked());
  const rate = 4 * (SPEEDS[state.speedIndex] || 1);
  ui['timeline-lock'].textContent = isTimelineLocked() ? '房主控制共同时间轴' : (state.playing ? rate + ' 年 / 分钟 · 自动推进' : '已暂停 · 点击播放继续');
  ui['play-btn'].classList.toggle('playing', state.playing);
  ui['play-btn'].setAttribute('aria-label', state.playing ? '暂停历史' : '播放历史');
  ui['speed-btn'].textContent = SPEEDS[state.speedIndex] + '×';
}

function isTimelineLocked() {
  return !!(state.room && state.netStatus === 'online' && !state.isHost);
}

function setYear(year, opts) {
  opts = opts || {};
  if (!state.initialized && !opts.initial) return false;
  if (isTimelineLocked() && !opts.fromNetwork) {
    toast('时间轴由房主掌控；你可以等待或退出房间。', 'war');
    return false;
  }
  let y = Math.round(clamp(year, MIN_YEAR, MAX_YEAR));
  if (y === 0) y = 1;
  if (opts.silent && y === state.currentYear) return true;
  state.currentYear = y;
  music.updateYear(y);
  renderUnitPicker();
  if (!opts.silent) state.playYear = y;
  const era = getEra(y);
  if (state.eraChapter !== era.chapter) renderEra(era);
  state.map.setYear(y, !!opts.forceSnapshot);
  renderCurrentYear();
  renderStats();
  updateTimelineUI();
  if (!opts.fromNetwork) queueYearSync();
  return true;
}

function setSpan(span, preset) {
  const maxSpan = MAX_YEAR - MIN_YEAR;
  let s = span === 'all' ? maxSpan : clamp(Number(span), 60, maxSpan);
  if (preset === 'all' || s === maxSpan) {
    state.viewStart = MIN_YEAR;
    state.viewEnd = MAX_YEAR;
    state.span = maxSpan;
  } else {
    const w = s;
    let start = state.currentYear - w * 0.34;
    start = clamp(start, MIN_YEAR, MAX_YEAR - w);
    if (state.currentYear < start) start = Math.max(MIN_YEAR, state.currentYear - w * 0.1);
    if (state.currentYear > start + w) start = Math.min(MAX_YEAR - w, state.currentYear - w * 0.9);
    state.viewStart = Math.round(start);
    state.viewEnd = Math.round(start + w);
    state.span = state.viewEnd - state.viewStart;
  }
  updateTimelineLabels();
  updateTimelineUI();
}

function bindTimeline() {
  ui['play-btn'].addEventListener('click', togglePlay);
  ui['speed-btn'].addEventListener('click', () => {
    state.speedIndex = (state.speedIndex + 1) % SPEEDS.length;
    updateTimelineUI();
    toast('播放速度 ' + SPEEDS[state.speedIndex] + '×', '', 1600);
  });
  ui['span-minus'].addEventListener('click', () => setSpan(state.span * 0.72));
  ui['span-plus'].addEventListener('click', () => setSpan(state.span * 1.38));
  ui['span-presets'].addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-span]');
    if (!btn) return;
    if (isTimelineLocked()) { toast('房主控制共同时间轴', 'war'); return; }
    setSpan(btn.dataset.span, btn.dataset.span === 'all' ? 'all' : '');
  });
  const track = ui['timeline-track'];
  let dragging = false;
  function yearFromEvent(e) {
    const r = track.getBoundingClientRect();
    const ratio = clamp((e.clientX - r.left) / r.width, 0, 1);
    return Math.round(state.viewStart + ratio * state.span);
  }
  function applyYear(e) {
    if (!dragging) return;
    const y = yearFromEvent(e);
    setYear(y);
  }
  track.addEventListener('pointerdown', (e) => {
    if (isTimelineLocked()) { toast('时间轴由房主掌控', 'war'); return; }
    dragging = true;
    state.scrubbing = true;
    track.setPointerCapture(e.pointerId);
    applyYear(e);
    e.preventDefault();
  });
  track.addEventListener('pointermove', (e) => { if (dragging) { applyYear(e); e.preventDefault(); } });
  const finish = (e) => {
    if (!dragging) return;
    dragging = false;
    state.scrubbing = false;
    try { track.releasePointerCapture(e.pointerId); } catch (err) {}
  };
  track.addEventListener('pointerup', finish);
  track.addEventListener('pointercancel', finish);
  track.addEventListener('wheel', (e) => {
    if (isTimelineLocked()) return;
    e.preventDefault();
    const r = track.getBoundingClientRect();
    const ratio = clamp((e.clientX - r.left) / r.width, 0, 1);
    const anchor = state.viewStart + ratio * state.span;
    const factor = e.deltaY > 0 ? 1.16 : 0.86;
    let newSpan = clamp(state.span * factor, 60, MAX_YEAR - MIN_YEAR);
    let newStart = anchor - ratio * newSpan;
    if (state.currentYear < newStart) newStart = state.currentYear;
    if (state.currentYear > newStart + newSpan) newStart = state.currentYear - newSpan;
    newStart = clamp(newStart, MIN_YEAR, MAX_YEAR - newSpan);
    state.span = Math.round(newSpan);
    state.viewStart = Math.round(newStart);
    state.viewEnd = state.viewStart + state.span;
    updateTimelineLabels();
    updateTimelineUI();
  }, { passive: false });
  track.addEventListener('keydown', (e) => {
    if (isTimelineLocked()) return;
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (dir) {
      e.preventDefault();
      setYear(state.currentYear + dir * (state.span > 800 ? 10 : 1));
    }
    if (e.key === 'Home') { e.preventDefault(); setYear(state.viewStart); }
    if (e.key === 'End') { e.preventDefault(); setYear(state.viewEnd); }
  });
}

function togglePlay() {
  if (isTimelineLocked()) { toast('房主正掌握时间轴', 'war'); return; }
  state.playing = !state.playing;
  if (state.playing) {
    if (state.currentYear >= state.viewEnd - 1) setYear(state.viewStart);
    state.playingLast = performance.now();
  }
  ui['play-btn'].classList.toggle('playing', state.playing);
  ui['play-btn'].setAttribute('aria-label', state.playing ? '暂停历史' : '播放历史');
}

function playFrame(t) {
  requestAnimationFrame(playFrame);
  if (!state.playing) { state.playingLast = t; return; }
  if (!state.initialized) return;
  if (!state.playingLast) state.playingLast = t;
  const dt = Math.min(0.12, (t - state.playingLast) / 1000);
  state.playingLast = t;
  if (dt <= 0) return;
  const years = dt * BASE_YEARS_PER_SECOND * SPEEDS[state.speedIndex];
  state.playYear += years;
  if (state.playYear >= state.viewEnd) {
    state.playYear = state.viewStart;
    state.currentYear = state.viewStart;
    toast('时间回到「' + formatYearShort(state.viewStart) + '」，继续推演。', '', 1800);
  }
  if (state.playYear < MIN_YEAR) state.playYear = MIN_YEAR;
  if (state.playYear > MAX_YEAR) state.playYear = MAX_YEAR;
  setYear(state.playYear, { silent: true });
}

/* -------------------------------------------------- map interaction */
function handleMapOrder(ll, army) {
  if (state.commandTargeting) { completeCommandOrder(ll); return; }
  if (!army) return;
  if (!canCommand(army)) {
    if (state.room && !state.myFaction) toast('请先在设置 · 联机中认领一个国家。', 'war');
    else toast('此军团受另一位统帅节制。', 'war');
    return;
  }
  if (army.march && !army.march.done) { toast('军团正在行军途中', '', 1800); return; }
  if (state.cardBattle?.active) {
    if (army.id === state.cardBattle.playerArmyId) { toast('卡牌战斗中，当前军团不能移动。', 'war', 2400); return; }
    if (getDistanceKm(ll, state.cardBattle.origin) > CARD_BATTLE_RANGE_KM) { toast('战斗模式下只能在战场 500 km 内机动。', 'war', 3000); return; }
  }
  let target = ll;
  if (army.naval) {
    if (isLandAt(ll[0], ll[1])) {
      const sea = nearestSeaPoint(ll[0], ll[1]);
      if (!sea) { toast('附近没有可供海军接近的海面。', 'war', 2800); return; }
      const attackReach = getDistanceKm(sea, ll);
      const ownPort = state.ports.some((p) => p.owner === army.faction && getDistanceKm(ll, [p.lon, p.lat]) <= 120);
      if (!ownPort && attackReach > COMBAT_RANGE_KM) { toast('目标离海岸太远，超出海军攻击范围。', 'war', 3000); return; }
      target = sea;
    }
  } else if (!army.air && !isLandAt(ll[0], ll[1])) {
    toast('陆军不能停留在海中，请选择陆地目标。', 'war', 2800);
    return;
  }
  army.order = null;
  startMarch(army, target, false);
}

function stopArmyMarch(army) {
  if (!army || !army.march) return;
  if (!canCommand(army)) { toast('此军团受另一位统帅节制。', 'war'); return; }
  army.march = null;
  army.destination = null;
  if (army.naval) {
    if (isLandAt(army.lon, army.lat)) { const sea = nearestSeaPoint(army.lon, army.lat); if (sea) { army.lon = sea[0]; army.lat = sea[1]; } }
  } else if (!isLandAt(army.lon, army.lat)) {
    const land = nearestLandPoint(army.lon, army.lat);
    if (land) { army.lon = land[0]; army.lat = land[1]; }
  }
  army.status = army.ambush ? '伏击中' : '驻守';
  army.order = null;
  army.combatEventRolled = false;
  state.map.needsDraw = true;
  addEvent(army.shortTitle + ' 停止行军');
  toast(army.shortTitle + ' 已停止行军。', '', 2400);
  renderArmyPanel();
  renderMyArmies(true);
  if (state.netStatus === 'online' && state.room) {
    state.net.send({ type: 'action', action: { kind: 'stop', faction: army.faction, armyId: army.id, year: state.snapshotYear } });
  }
}

function handleMapClick(ll) {
  if (state.commandTargeting) { completeCommandOrder(ll); return; }
  if (state.selectedArmy) return;
  const nearest = state.map.activeCities().map((c) => ({ c, d: getDistanceKm(ll, [c.city.lon, c.city.lat]) })).sort((a, b) => a.d - b.d)[0];
  if (nearest && nearest.d < 220) {
    toast(nearest.c.zh + ' · ' + nearest.c.en, '', 2200);
  }
}

function handleCityClick(city, name) {
  if (state.commandTargeting) { completeCommandOrder([city.lon, city.lat]); return; }

  if (city && city.capital) {
    const mine = activeFaction();
    const owner = city.owner;
    if (owner && (!mine || owner !== mine)) {
      // 建设模式下点击别国首都 → 接管该国
      if (state.warMode) { toast('战时状态不能接管国家：先在外交里停战回建设模式，再点别国首都。', 'war', 3200); return; }
      if (state.room) { toast('联机房间中的国家由认领决定。', 'war', 2600); return; }
      const targetName = eraPolityName(owner, state.currentYear);
      if (typeof window.confirm === 'function' && !window.confirm('确定接管 ' + targetName + ' 吗？当前国家会交给 AI。')) return;
      if (setPlayerFaction(owner)) {
        toast('已接管 ' + targetName + '：现在你是 ' + targetName + ' 的统帅。', 'good', 3200);
        renderDiplomacy();
      }
      return;
    }
    if (city.name) toast(city.name + (city.owner === mine ? ' · 我国的都城' : ''), '', 2200);
    state.map.flyTo(city.lon, city.lat, Math.max(2.15, state.map.zoom), 780);
    return;
  }

  if (city && !Array.isArray(city.names)) {
    toast((city.name || '营建城市') + ' · ' + (city.owner ? eraPolityName(city.owner, state.currentYear) + ' · ' : '') + '营建城市 · +8 金 / +40 人力每秒', '', 2800);
    state.map.flyTo(city.lon, city.lat, Math.max(2.15, state.map.zoom), 780);
    state.map.addEffect({ kind: 'ping', lon: city.lon, lat: city.lat, color: city.color || '#d9b26b', dur: 2000 });
    return;
  }

  if (state.selectedArmy) return;
  const label = name || city.names[city.names.length - 1][2];
  toast(label + ' · ' + formatYear(city.from, true) + ' — ' + (city.to >= MAX_YEAR ? '今' : formatYear(city.to, true)), '', 3200);
  state.map.flyTo(city.lon, city.lat, Math.max(2.15, state.map.zoom), 780);
}

function handleArmyClick(army) {
  if (state.commandTargeting) { completeCommandOrder([army.lon, army.lat]); return; }
  if (state.selectedArmy && state.selectedArmy.id === army.id && canCommand(army)) {
    clearSelection();
    return;
  }
  selectArmy(army);
  if (state.netStatus === 'online' && !state.myFaction) toast('尚未认领国家。打开设置 · 联机，选择你的国家。', '', 2800);
}

function selectArmy(army) {
  if (state.deployMode) setDeployMode(false);
  if (state.claimMode) { state.claimMode = false; if (state.map) state.map.setClaimMode(false); }
  state.selectedArmy = army;
  state.map.selectArmy(army);
  state.map.selectedFaction = army ? army.faction : null;
  state.map.commandAllowed = army ? canCommand(army) : true;
  state.map.needsDraw = true;
  renderMyArmies(true);
  renderConstructionPanel();
  if (army) {
    ui['hint-panel'].classList.add('hidden');
    renderArmyPanel();
    revealSidebarPanel(ui['army-panel']);
    const cmd = canCommand(army);
    ui['mode-banner'].classList.toggle('hidden', !cmd);
    if (cmd) ui['mode-text'].textContent = '点击地图或敌军军队图标行军 · 点自己的军队图标取消';
  } else {
    clearSelectionUI();
  }
}

function clearSelection(silent) {
  if (state.claimMode) { state.claimMode = false; if (state.map) state.map.setClaimMode(false); }
  state.selectedArmy = null;
  if (state.map) {
    state.map.selectArmy(null);
    state.map.selectedFaction = null;
    state.map.commandAllowed = true;
    state.map.needsDraw = true;
  }
  clearSelectionUI();
  renderMyArmies(true);
  if (!silent) toast('已退出军团指挥', '', 1500);
}

function clearSelectionUI() {
  ui['hint-panel'].classList.remove('hidden');
  ui['mode-banner'].classList.add('hidden');
  applyPanelState();
  renderConstructionPanel();
  scrollSidebarToTop();
}

function sidebarScroller() {
  return document.querySelector('.right-stack');
}

function revealSidebarPanel(panel) {
  if (!panel) return;
  if (panel.classList.contains('hidden') || panel.classList.contains('panel-collapsed')) return;
  requestAnimationFrame(() => {
    const stack = sidebarScroller();
    if (!stack) return;
    const sr = stack.getBoundingClientRect();
    const pr = panel.getBoundingClientRect();
    let delta = 0;
    if (pr.bottom > sr.bottom - 4) delta = pr.bottom - sr.bottom + 10;
    else if (pr.top < sr.top + 4) delta = pr.top - sr.top - 8;
    if (!delta) return;
    stack.scrollTo({ top: Math.max(0, stack.scrollTop + delta), behavior: state.settings.animations ? 'smooth' : 'auto' });
  });
}

function scrollSidebarToTop() {
  const stack = sidebarScroller();
  if (!stack || stack.scrollTop <= 0) return;
  stack.scrollTo({ top: 0, behavior: state.settings.animations ? 'smooth' : 'auto' });
}

function setDeployMode(value, kind) {
  const on = !!value;
  if (on) {
    const faction = activeFaction();
    if (!faction) { toast('尚未认领国家。', 'war'); return; }
    const eco = ensureEconomy(faction);
    if (kind === 'port') {
      if (!eco || eco.money < PORT_COST_MONEY) {
        toast('建港需要 ' + nf.format(PORT_COST_MONEY) + ' 金。', 'war', 3000);
        return;
      }
      state.deployKind = 'port';
      clearSelection(true);
      closeTechTree();
      closeDiplomacy();
      state.deployMode = true;
      if (state.map) state.map.deployMode = true;
      ui['mode-banner'].classList.remove('hidden');
      ui['mode-text'].textContent = '建港部署 · 点击己方沿海陆地 · Esc 取消';
      ui['build-port-btn'].classList.add('active');
      return;
    }
    const buildUnit = currentBuildUnit();
    const buildCost = unitCost(buildUnit);
    if (!eco || eco.money < buildCost.money || eco.manpower < buildCost.manpower) {
      toast('建军需要 ' + nf.format(buildCost.money) + ' 金和 ' + nf.format(buildCost.manpower) + ' 人力。', 'war', 3200);
      return;
    }
    state.buildUnitId = buildUnit.id;
    state.deployKind = 'army';
    clearSelection(true);
    closeTechTree();
    closeDiplomacy();
    state.deployMode = true;
    if (state.map) state.map.deployMode = true;
    ui['mode-banner'].classList.remove('hidden');
    ui['mode-text'].textContent = buildUnit.naval ? '海军部署 · 点击己方港口附近海面 · Esc 取消' : '建军部署 · 点击地图位置 · Esc 取消';
    ui['build-army-btn'].classList.add('active');
  } else {
    state.deployMode = false;
    state.deployKind = null;
    if (state.map) state.map.deployMode = false;
    ui['build-army-btn'].classList.remove('active');
    ui['build-port-btn'].classList.remove('active');
    if (!state.selectedArmy) ui['mode-banner'].classList.add('hidden');
  }
}

function handleDeploy(ll) {
  if (!state.deployMode || !ll) return;
  const faction = activeFaction();
  if (!faction) { setDeployMode(false); return; }
  const eco = ensureEconomy(faction);
  if (state.deployKind === 'port') {
    if (!isLandAt(ll[0], ll[1])) { toast('港口必须建在陆地海岸。', 'war', 2600); setDeployMode(false); return; }
    if (!pointInOwnControl(faction, ll[0], ll[1])) { toast('只能在己方控制区的海岸建港。', 'war', 2800); setDeployMode(false); return; }
    if (!isCoastalLand(ll[0], ll[1])) { toast('这里不是海岸，无法建港。', 'war', 2600); setDeployMode(false); return; }
    if (!eco || eco.money < PORT_COST_MONEY) { toast('金钱不足，无法建港。', 'war', 2600); setDeployMode(false); return; }
    eco.money -= PORT_COST_MONEY;
    state.ports.push({ id: 'port-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 999), owner: faction, name: eraPolityName(faction, state.currentYear) + '港口', lon: ll[0], lat: ll[1], color: eraColor(faction, state.currentYear) });
    state.map.setPorts(state.ports);
    addEvent(eraPolityName(faction, state.currentYear) + ' 在 ' + coordText(ll[0], ll[1]) + ' 建立港口');
    toast('港口已建立。', 'good', 2600);
    setDeployMode(false);
    updateResourceUI();
    return;
  }
  const buildUnit = currentBuildUnit();
  const buildCost = unitCost(buildUnit);
  let deployAt = ll;
  if (buildUnit.naval) {
    if (isLandAt(ll[0], ll[1])) {
      const sea = nearestSeaPoint(ll[0], ll[1]);
      if (sea && portNear(faction, sea[0], sea[1])) deployAt = sea;
      else { toast('海军只能部署在己方港口附近的海面。', 'war', 2800); setDeployMode(false); return; }
    }
    if (!portNear(faction, deployAt[0], deployAt[1])) { toast('海军必须在己方港口 ' + PORT_RANGE_KM + ' km 内部署。', 'war', 3000); setDeployMode(false); return; }
  } else if (buildUnit.air) {
    const ownCity = state.cities.find((c) => c.owner === faction && getDistanceKm(ll, [c.lon, c.lat]) <= 450);
    if (!ownCity) { toast('空军只能从己方城市起飞：请点击己方城市 450 km 内的位置。', 'war', 3200); setDeployMode(false); return; }
    deployAt = ll;
  } else if (!isLandAt(ll[0], ll[1])) {
    toast('陆军不能停留在海中，请选择陆地。', 'war', 2800);
    setDeployMode(false);
    return;
  }
  if (!eco || eco.money < buildCost.money || eco.manpower < buildCost.manpower) {
    toast('资源不足，无法建军。', 'war', 2600);
    setDeployMode(false);
    return;
  }
  eco.money -= buildCost.money;
  eco.manpower -= buildCost.manpower;
  state.newArmyCounter = (state.newArmyCounter || 0) + 1;
  const seed = hashSeed(faction) + state.newArmyCounter * 977;
  const troops = clamp(Math.round((90000 + (seed % 10001)) / 100) * 100, 90000, 100000);
  const titleBase = armyTitle(faction);
  const total = state.armies.filter((a) => a.faction === faction).length;
  const army = {
    id: 'army-' + slug(faction) + '-new-' + state.newArmyCounter + '-' + Date.now().toString(36),
    faction: faction,
    factionCn: cnName(faction),
    title: titleBase + ' · 新军',
    shortTitle: titleBase + '·新军',
    color: eraColor(faction, state.snapshotYear || state.currentYear),
    lon: ((deployAt[0] + 180) % 360 + 360) % 360 - 180,
    lat: clamp(deployAt[1], -78, 80),
    home: [deployAt[0], deployAt[1]],
    troops: troops,
    maxTroops: troops,
    unit: buildUnit.id,
    unitName: buildUnit.name,
    attack: buildUnit.attack,
    defense: buildUnit.defense,
    speed: buildUnit.speed,
    weight: buildUnit.weight,
    naval: !!buildUnit.naval,
    air: !!buildUnit.air,
    morale: INITIAL_MORALE,
    status: '驻守',
    march: null,
    ordinal: total,
    armyCount: total + 1,
    subjectArea: 0,
    year: state.snapshotYear,
    index: state.armies.length
  };
  ensureTechForFaction(faction);
  state.armies.push(army);
  state.map.setArmies(state.armies);
  setDeployMode(false);
  addEvent(cnName(faction) + ' 在 ' + coordText(army.lon, army.lat) + ' 建立新军 · ' + buildUnit.name + '（' + num(troops) + ' 人）');
  toast('新军建立 · ' + num(troops) + ' 人。', 'good', 3000);
  updateResourceUI();
  selectArmy(army);
  renderStats();
  renderPowerList();
}


/* -------------------------------------------------- 划线占领 / 强控区 */
// 强控区：兵力 ≥ 1 万的陆军会把身边一圈变成强控区，别人不能在里面划线占领。
// 半径随兵力线性增长：1 万约 67 km，10 万约 220 km。
function armyHoldRadiusKm(army) {
  if (!army || army.naval) return 0;
  const troops = Number(army.troops) || 0;
  if (troops < STRONG_HOLD_MIN_TROOPS) return 0;
  return Math.min(260, 50 + Math.min(troops, 160000) / 1000 * 1.7);
}

function blockingHoldAt(faction, lon, lat) {
  for (const a of state.armies) {
    if (!a || a.faction === faction) continue;
    const r = armyHoldRadiusKm(a);
    if (r <= 0) continue;
    if (Math.abs(a.lat - lat) > 6) continue;
    if (Math.abs(shortestLonDelta(a.lon, lon)) > 6) continue;
    if (getDistanceKm([a.lon, a.lat], [lon, lat]) <= r) return a;
  }
  return null;
}

function pointToSegmentKm(point, a, b) {
  const cosLat = Math.max(0.15, Math.cos(clamp((a[1] + b[1]) / 2, -80, 80) * Math.PI / 180));
  const lonP = a[0] + shortestLonDelta(point[0], a[0]);
  const ax = a[0] * cosLat;
  const ay = a[1];
  const bx = b[0] * cosLat;
  const by = b[1];
  const px = lonP * cosLat;
  const py = point[1];
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t)) * 111.32;
}

// 沿直线行军会「穿过」哪些敌方强控区。目的地本身就在该强控区里（去进攻）不算穿过。
function routeHoldBlockers(army, from, to) {
  const out = [];
  if (!army || !from || !to || army.naval) return out;
  for (const a of state.armies) {
    if (!a || a === army || a.faction === army.faction) continue;
    if (areAllied(army.faction, a.faction)) continue;
    const r = armyHoldRadiusKm(a);
    if (r <= 0) continue;
    if (getDistanceKm([a.lon, a.lat], to) <= r) continue;
    if (pointToSegmentKm([a.lon, a.lat], from, to) <= r) out.push(a);
  }
  return out;
}

// 找最近的友军：既看它现在站在哪，也看它正要去哪（避免两支军团约在同一个点）
function friendlyNeighbourDistance(army, lon, lat) {
  let best = { d: Infinity, army: null, ref: null };
  for (const a of state.armies) {
    if (!a || a === army || a.faction !== army.faction) continue;
    if (!!a.naval !== !!army.naval) continue;
    const spots = [[a.lon, a.lat]];
    if (a.march && a.march.to) spots.push(a.march.to);
    for (const s of spots) {
      const d = getDistanceKm(s, [lon, lat]);
      if (d < best.d) best = { d: d, army: a, ref: s };
    }
  }
  return best;
}

// 把 AI 的目的地从友军堆里推开，避免几支军团挤在同一个点。
function spreadPoint(army, to) {
  let lon = Number(to[0]);
  let lat = Number(to[1]);
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return [lon, lat];
  for (let iter = 0; iter < 5; iter++) {
    const near = friendlyNeighbourDistance(army, lon, lat);
    if (!near.army || near.d >= ARMY_SPACING_KM) break;
    const ref = near.ref || [near.army.lon, near.army.lat];
    let dx = shortestLonDelta(lon, ref[0]);
    let dy = lat - ref[1];
    if (Math.abs(dx) + Math.abs(dy) < 1e-6) {
      const ang = Math.random() * Math.PI * 2;
      dx = Math.cos(ang);
      dy = Math.sin(ang);
    }
    const len = Math.hypot(dx, dy) || 1;
    const push = (ARMY_SPACING_KM - near.d) / 111.32 + 0.12;
    lon = (((lon + (dx / len) * push) + 180) % 360 + 360) % 360 - 180;
    lat = clamp(lat + (dy / len) * push, -78, 80);
  }
  return [lon, lat];
}

// 目标点周围已经站了多少友军：越挤越扣分
function crowdPenalty(army, center) {
  let penalty = 0;
  for (const a of state.armies) {
    if (!a || a === army || a.faction !== army.faction) continue;
    if (!!a.naval !== !!army.naval) continue;
    const reach = ARMY_SPACING_KM * 1.7;
    let d = getDistanceKm([a.lon, a.lat], center);
    if (a.march && a.march.to) d = Math.min(d, getDistanceKm(a.march.to, center));
    if (d >= reach) continue;
    penalty += 240 * (1 - d / reach);
  }
  return penalty;
}

function claimHalfWidthKm(army) {
  const t = clamp((Number(army && army.troops) || 0) / 100000, 0.15, 1.2);
  return CLAIM_HALF_KM_MIN + (CLAIM_HALF_KM_MAX - CLAIM_HALF_KM_MIN) * clamp((t - 0.15) / 1.05, 0, 1);
}

function unwrapStrokeLons(points) {
  const out = [];
  let prev = null;
  for (const p of points || []) {
    if (!Array.isArray(p)) continue;
    let lon = Number(p[0]);
    const lat = clamp(Number(p[1]), -84, 84);
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
    if (prev != null) lon = prev + shortestLonDelta(lon, prev);
    out.push([lon, lat]);
    prev = lon;
  }
  return out;
}

function fitStrokeWorld(stroke) {
  for (const k of [0, -360, 360, -720, 720]) {
    let ok = true;
    for (const p of stroke) {
      const v = p[0] + k;
      if (v < -180 || v > 180) { ok = false; break; }
    }
    if (ok) return stroke.map((p) => [p[0] + k, p[1]]);
  }
  return null;
}

function distanceToStrokeKm(lon, lat, stroke) {
  let best = Infinity;
  const cosLat = Math.max(0.15, Math.cos(lat * Math.PI / 180));
  const px = lon * cosLat;
  const py = lat;
  for (let i = 1; i < stroke.length; i++) {
    const ax = stroke[i - 1][0] * cosLat;
    const ay = stroke[i - 1][1];
    const bx = stroke[i][0] * cosLat;
    const by = stroke[i][1];
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    let t = len2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const d = Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
    if (d < best) best = d;
  }
  return best * 111.32;
}

function chaikinSmooth(ring, iterations) {
  let pts = ring;
  for (let k = 0; k < iterations; k++) {
    if (pts.length < 4 || pts.length > 900) break;
    const out = [];
    for (let n = 0; n < pts.length; n++) {
      const a = pts[n];
      const b = pts[(n + 1) % pts.length];
      out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      out.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    pts = out;
  }
  return pts;
}

function cellsToRings(cells, cellDeg) {
  const filled = new Set();
  for (const c of cells) filled.add(c.i + ',' + c.j);
  const edges = new Map();
  const addEdge = (x1, y1, x2, y2) => {
    const k = x1 + '_' + y1 + '_' + x2 + '_' + y2;
    const kr = x2 + '_' + y2 + '_' + x1 + '_' + y1;
    if (edges.has(kr)) { edges.delete(kr); return; }
    edges.set(k, [x1, y1, x2, y2]);
  };
  for (const c of cells) {
    const x0 = -180 + c.i * cellDeg;
    const x1 = -180 + (c.i + 1) * cellDeg;
    const y0 = -90 + c.j * cellDeg;
    const y1 = -90 + (c.j + 1) * cellDeg;
    if (!filled.has((c.i + 1) + ',' + c.j)) addEdge(x1, y0, x1, y1);
    if (!filled.has((c.i - 1) + ',' + c.j)) addEdge(x0, y1, x0, y0);
    if (!filled.has(c.i + ',' + (c.j + 1))) addEdge(x1, y1, x0, y1);
    if (!filled.has(c.i + ',' + (c.j - 1))) addEdge(x0, y0, x1, y0);
  }
  const outgoing = new Map();
  for (const e of edges.values()) {
    const k = e[0] + '_' + e[1];
    if (!outgoing.has(k)) outgoing.set(k, e);
  }
  const rings = [];
  let guard = 0;
  while (outgoing.size && guard++ < 60) {
    const first = outgoing.values().next().value;
    outgoing.delete(first[0] + '_' + first[1]);
    const ring = [[first[0], first[1]]];
    let cur = first;
    for (let step = 0; step < 6000; step++) {
      const nxt = outgoing.get(cur[2] + '_' + cur[3]);
      if (!nxt) break;
      outgoing.delete(cur[2] + '_' + cur[3]);
      ring.push([nxt[0], nxt[1]]);
      cur = nxt;
    }
    if (ring.length >= 4 && polygonArea(ring) > 0.004) rings.push(chaikinSmooth(ring, 1));
  }
  return rings;
}

function setClaimMode(value) {
  const on = !!value;
  if (on) {
    const army = state.selectedArmy;
    if (!army) { toast('先选中一支己方陆军，再划线占领。', 'war', 2600); return; }
    if (!canCommand(army)) { toast('此军团受另一位统帅节制。', 'war'); return; }
    if (army.naval) { toast('海军不能占领陆地。', 'war', 2600); return; }
    if (army.march) { toast('行军途中不能划线占领，先停止行军。', 'war', 2800); return; }
    closeTechTree();
    closeDiplomacy();
    state.claimMode = true;
    state.deployMode = false;
    if (state.map) { state.map.deployMode = false; state.map.setClaimMode(true); }
    ui['build-army-btn'].classList.remove('active');
    ui['build-port-btn'].classList.remove('active');
    if (ui['army-claim']) { ui['army-claim'].classList.add('active'); ui['army-claim'].textContent = '结束划线'; }
    ui['mode-banner'].classList.remove('hidden');
    ui['mode-text'].textContent = '划线占领 · 拖一条线或绕一圈 · 只会并入与己方控制区相连、且不在敌军强控区内的陆地 · Esc 结束';
    return;
  }
  state.claimMode = false;
  if (state.map) state.map.setClaimMode(false);
  if (ui['army-claim']) { ui['army-claim'].classList.remove('active'); ui['army-claim'].textContent = '划线占领'; }
  if (state.selectedArmy) renderArmyPanel();
  else ui['mode-banner'].classList.add('hidden');
}

function handleClaimLine(points) {
  if (!state.claimMode) return;
  const army = state.selectedArmy;
  if (!army) { setClaimMode(false); return; }
  if (!canCommand(army)) { toast('此军团受另一位统帅节制。', 'war'); return; }
  if (army.naval) { toast('海军不能占领陆地。', 'war', 2600); return; }
  if (army.march) { toast('行军途中不能划线占领，先停止行军。', 'war', 2800); return; }
  const faction = army.faction;
  const eco = ensureEconomy(faction);
  if (!eco || eco.money < CLAIM_COST_MONEY || eco.manpower < CLAIM_COST_MANPOWER) {
    toast('划线占领需要 ' + nf.format(CLAIM_COST_MONEY) + ' 金和 ' + nf.format(CLAIM_COST_MANPOWER) + ' 人力。', 'war', 3000);
    return;
  }
  const raw = unwrapStrokeLons(points);
  if (raw.length < 2) { toast('划线太短：拖一条线或绕一圈再松手。', 'war', 2800); return; }
  const stroke = fitStrokeWorld(raw);
  if (!stroke) { toast('划线跨过了日期变更线，请分段划。', 'war', 3000); return; }

  const cellDeg = CLAIM_CELL_DEG;
  const halfKm = claimHalfWidthKm(army);
  const padDeg = halfKm / 95;
  const closed = stroke.concat([stroke[0]]);

  let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
  for (const p of stroke) {
    if (p[0] < minLon) minLon = p[0];
    if (p[0] > maxLon) maxLon = p[0];
    if (p[1] < minLat) minLat = p[1];
    if (p[1] > maxLat) maxLat = p[1];
  }
  const cols = Math.round(360 / cellDeg);
  const rows = Math.round(180 / cellDeg);
  const i0 = Math.max(0, Math.floor((minLon - padDeg + 180) / cellDeg));
  const i1 = Math.min(cols - 1, Math.floor((maxLon + padDeg + 180) / cellDeg));
  const j0 = Math.max(0, Math.floor((minLat - padDeg + 90) / cellDeg));
  const j1 = Math.min(rows - 1, Math.floor((maxLat + padDeg + 90) / cellDeg));

  const candidates = new Map();
  let seenLand = 0, blockedCount = 0, waterCount = 0;
  for (let j = j0; j <= j1; j++) {
    const lat = -90 + (j + 0.5) * cellDeg;
    if (lat > 83 || lat < -83) continue;
    const cosLat = Math.max(0.15, Math.cos(lat * Math.PI / 180));
    for (let i = i0; i <= i1; i++) {
      const lon = -180 + (i + 0.5) * cellDeg;
      const inside = distanceToStrokeKm(lon, lat, stroke) <= halfKm || pointInRing(lon, lat, closed);
      if (!inside) continue;
      seenLand++;
      if (!isLandAt(lon, lat)) { waterCount++; continue; }
      if (blockingHoldAt(faction, lon, lat)) { blockedCount++; continue; }
      const km2 = cellDeg * cellDeg * 111.32 * 111.32 * cosLat;
      candidates.set(i + ',' + j, { i: i, j: j, lon: lon, lat: lat, km2: km2 });
    }
  }
  if (!candidates.size) {
    if (blockedCount && !waterCount) toast('这块区域在别的军队强控区内，无法占领。', 'war', 3400);
    else if (waterCount && !blockedCount) toast('划线要落在陆地上才能占领。', 'war', 2800);
    else if (blockedCount) toast('圈到的陆地大多在敌军强控区内，剩下的是海面。', 'war', 3400);
    else toast('没圈到可占领的陆地，把范围画大一点。', 'war', 3000);
    return;
  }

  const ownArmies = state.armies.filter((a) => a.faction === faction && !a.naval);
  const isSeedCell = (c) => {
    if (pointInOwnControl(faction, c.lon, c.lat)) return true;
    for (const a of ownArmies) {
      const reach = Math.max(120, armyHoldRadiusKm(a) + 60);
      if (getDistanceKm([a.lon, a.lat], [c.lon, c.lat]) <= reach) return true;
    }
    return false;
  };
  const queue = [];
  const queued = new Set();
  for (const [key, c] of candidates) {
    if (isSeedCell(c)) { queued.add(key); queue.push(c); }
  }
  if (!queue.length) {
    toast('圈进来的区域没有和你的控制区连在一起：先打到边界，再从己方控制区往外划。', 'war', 4400);
    return;
  }

  const budgetKm2 = CLAIM_KM2_PER_TROOP * clamp(Number(army.troops) || 0, STRONG_HOLD_MIN_TROOPS, 160000);
  let usedKm2 = 0;
  const taken = [];
  const neighbours = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let head = 0; head < queue.length; head++) {
    const c = queue[head];
    if (usedKm2 + c.km2 > budgetKm2) continue;
    taken.push(c);
    usedKm2 += c.km2;
    for (const nb of neighbours) {
      const nk = (c.i + nb[0]) + ',' + (c.j + nb[1]);
      if (queued.has(nk)) continue;
      queued.add(nk);
      const nc = candidates.get(nk);
      if (nc) queue.push(nc);
    }
  }
  if (!taken.length) { toast('可并入的面积太小了，试着把范围画大一点。', 'war', 2800); return; }

  const rings = cellsToRings(taken, cellDeg);
  if (!rings.length) { toast('没能形成有效的控制区，再试一次。', 'war', 2800); return; }

  let sumLon = 0, sumLat = 0;
  for (const c of taken) { sumLon += c.lon; sumLat += c.lat; }
  const at = [Number((((sumLon / taken.length + 180) % 360 + 360) % 360 - 180).toFixed(3)), Number((sumLat / taken.length).toFixed(3))];
  const owner = findNearestPolygon(null, at, 0, null, true);
  const fromFaction = owner && owner.feature ? owner.feature.subject : '';
  if (fromFaction && areAllied(faction, fromFaction)) {
    toast('这里是盟国 ' + cnName(fromFaction) + ' 的领土，先解盟才能占。', 'war', 3400);
    return;
  }
  if (fromFaction && fromFaction !== faction && !areAtWar(faction, fromFaction)) {
    punishUndeclaredAttack(faction, fromFaction, at);
    toast('未宣战不能占领 ' + cnName(fromFaction) + ' 的领土：先在「外交」里宣战。', 'war', 3400);
    return;
  }

  eco.money -= CLAIM_COST_MONEY;
  eco.manpower -= CLAIM_COST_MANPOWER;
  const areaKm = Math.round(usedKm2);
  const territory = {
    owner: faction,
    color: army.color,
    fromFaction: fromFaction || '',
    rings: rings.slice(0, 8),
    at: at,
    year: state.currentYear
  };
  state.conquests.push(territory);
  if (state.conquests.length > MAX_CONQUESTS) state.conquests.shift();
  state.map.setConquests(state.conquests);
  state.map.addEffect({ kind: 'ping', lon: at[0], lat: at[1], color: army.color });
  updateResourceUI();
  const who = fromFaction && fromFaction !== faction ? '，从 ' + cnName(fromFaction) + ' 手中' : '（无人区）';
  addEvent(cnName(faction) + ' 划线占领 ' + coordText(at[0], at[1]) + ' 一带' + who + ' · 约 ' + nf.format(areaKm) + ' 平方公里'
    + (blockedCount ? '（' + blockedCount + ' 格被敌军强控区挡下）' : ''));
  toast('划线占领成功 · 约 ' + nf.format(areaKm) + ' 平方公里' + (blockedCount ? '，' + blockedCount + ' 格因敌军强控区被排除' : ''), 'good', 3200);
  if (state.netStatus === 'online' && state.room) {
    state.net.send({ type: 'battle', payload: {
      faction: faction, enemyFaction: null, winner: 'attacker',
      attackerTroops: army.troops, defenderTroops: 0,
      at: at, location: null, territory: territory, ai: false, major: false,
      text: cnName(faction) + ' 划线占领了 ' + coordText(at[0], at[1]) + ' 一带'
    } });
  }
  renderStats();
}

function recordRecruit(faction) {
  const now = performance.now();
  const times = (state.recruitTimes.get(faction) || []).filter((t) => now - t < RECRUIT_WINDOW_MS);
  times.push(now);
  state.recruitTimes.set(faction, times);
  if (times.length >= RECRUIT_LIMIT) {
    state.recruitTimes.set(faction, []);
    spawnRebels(faction);
  }
}

function spawnRebels(faction) {
  const source = state.armies.find((a) => a.faction === faction);
  const base = capitalFor(faction) || (source ? [source.lon, source.lat] : [0, 0]);
  const angle = Math.random() * Math.PI * 2;
  const cosLat = Math.max(0.45, Math.cos(base[1] * Math.PI / 180));
  let lon = ((base[0] + Math.cos(angle) * 2.2 / cosLat + 180) % 360 + 360) % 360 - 180;
  let lat = clamp(base[1] + Math.sin(angle) * 1.6, -78, 80);
  if (!isLandAt(lon, lat)) {
    const land = nearestLandPoint(lon, lat);
    if (land) { lon = land[0]; lat = land[1]; }
  }
  state.rebelCounter = (state.rebelCounter || 0) + 1;
  const factionCn = cnName(faction);
  const army = {
    id: 'army-rebels-' + state.rebelCounter + '-' + Date.now().toString(36),
    faction: 'Rebels',
    factionCn: '反叛军',
    title: '反叛军 · ' + factionCn + '起义',
    shortTitle: '反叛军',
    color: '#b55245',
    lon, lat, home: [lon, lat],
    troops: REBEL_TROOPS,
    maxTroops: REBEL_TROOPS,
    morale: INITIAL_MORALE,
    status: '驻守',
    march: null,
    ordinal: 0,
    armyCount: 1,
    subjectArea: 0,
    year: state.snapshotYear,
    index: state.armies.length
  };
  state.armies.push(army);
  state.map.setArmies(state.armies);
  addEvent('征兵过频 · ' + factionCn + ' 爆发反叛军（' + num(REBEL_TROOPS) + ' 人）');
  toast('征兵过频！' + factionCn + ' 出现 ' + num(REBEL_TROOPS) + ' 人反叛军。', 'war', 4600);
  worldBroadcast(factionCn + ' 征兵过频，反叛军起事 · ' + num(REBEL_TROOPS) + ' 人', 'war');
  renderStats();
  renderPowerList();
  updateResourceUI();
}

function renderMyArmies(force) {
  if (!ui['my-armies-list']) return;
  const faction = activeFaction();
  const list = faction ? state.armies.filter((a) => a.faction === faction && !isRebelFaction(a.faction)) : [];
  if (state.mergeSourceId && !list.some((a) => a.id === state.mergeSourceId)) state.mergeSourceId = null;
  if (state.renameArmyId && !list.some((a) => a.id === state.renameArmyId)) { state.renameArmyId = null; ui['army-rename'].classList.add('hidden'); }
  const signature = faction + '|' + list.map((a) => [a.id, Math.round(a.troops), a.title, a.status, a.customName || '', a.ambush ? '1' : '0', state.selectedArmy && state.selectedArmy.id === a.id ? '1' : '0', state.mergeSourceId === a.id ? '1' : '0'].join(':')).join('|');
  if (!force && signature === state.armyListSig) return;
  state.armyListSig = signature;
  ui['my-armies-count'].textContent = String(list.length);
  if (!list.length) {
    ui['my-armies-list'].innerHTML = '<div class="my-armies-empty">暂无可控制军团</div>';
    return;
  }
  ui['my-armies-list'].innerHTML = list.map((a) => {
    const selected = state.selectedArmy && state.selectedArmy.id === a.id;
    const source = state.mergeSourceId === a.id;
    let mergeAct = 'merge';
    let mergeLabel = '合并';
    if (state.mergeSourceId && source) { mergeAct = 'merge-cancel'; mergeLabel = '取消合并'; }
    else if (state.mergeSourceId) { mergeAct = 'merge-target'; mergeLabel = '并入'; }
    return '<div class="my-army' + (selected ? ' selected' : '') + (source ? ' merge-source' : '') + '" data-army-id="' + esc(a.id) + '">' +
      '<div class="my-army-title" title="' + esc(a.title) + '">' + esc(a.title) + '</div>' +
      '<div class="my-army-meta">' + esc(a.unitName || '军团') + ' · ' + num(a.troops) + ' 人 · ' + esc(a.status || '驻守') + '</div>' +
      '<div class="my-army-actions">' +
        '<button data-army-act="control">控制</button>' +
        '<button data-army-act="split">拆分</button>' +
        '<button data-army-act="ambush">' + (a.ambush ? '解除伏击' : '设伏') + '</button>' +
        '<button data-army-act="' + mergeAct + '">' + mergeLabel + '</button>' +
        '<button data-army-act="rename">改名</button>' +
      '</div></div>';
  }).join('');
}

function armyById(id) { return state.armies.find((a) => a.id === id) || null; }

function controlMyArmy(id) {
  const army = armyById(id);
  if (!army) return;
  selectArmy(army);
  state.map.flyTo(army.lon, army.lat, Math.max(2.4, state.map.zoom), 650);
}

function splitMyArmy(id) {
  const army = armyById(id);
  if (!army || !canCommand(army)) return;
  if (state.armies.length >= 520) { toast('军团数量达到上限。', 'war'); return; }
  if (army.troops < 2000) { toast('兵力太少，无法拆分。', 'war', 2200); return; }
  const half = Math.max(1000, Math.round(army.troops / 2 / 100) * 100);
  const cosLat = Math.max(0.45, Math.cos(army.lat * Math.PI / 180));
  let lon = ((army.lon + 1.1 / cosLat + 180) % 360 + 360) % 360 - 180;
  let lat = clamp(army.lat + 0.45, -78, 80);
  if (army.naval) {
    if (isLandAt(lon, lat)) { const sea = nearestSeaPoint(lon, lat); if (sea) { lon = sea[0]; lat = sea[1]; } }
  } else if (!isLandAt(lon, lat)) {
    const land = nearestLandPoint(lon, lat);
    if (land) { lon = land[0]; lat = land[1]; }
  }
  const seed = hashSeed(army.faction) + state.armies.length * 131;
  const titleBase = armyTitle(army.faction);
  const split = {
    id: 'army-' + slug(army.faction) + '-split-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 999),
    faction: army.faction, factionCn: army.factionCn,
    title: titleBase + ' · 分军（' + eraFormation(state.currentYear) + '）',
    shortTitle: titleBase + '·分军', color: army.color,
    lon, lat, home: [lon, lat], troops: half, maxTroops: half,
    unit: army.unit || 'heavy-inf', unitName: army.unitName || '重步兵', attack: army.attack || 1, defense: army.defense || 1, speed: army.speed || 1, weight: army.weight || 1, naval: !!army.naval,
    morale: army.morale, status: '驻守', march: null,
    ordinal: (army.ordinal || 0) + 1, armyCount: (army.armyCount || 1) + 1,
    subjectArea: army.subjectArea || 0, year: state.snapshotYear, index: state.armies.length
  };
  army.troops -= half;
  ensureTechForFaction(army.faction);
  state.armies.push(split);
  state.map.setArmies(state.armies);
  addEvent(army.shortTitle + ' 拆分为两支军团');
  toast(army.shortTitle + ' 拆出 ' + num(half) + ' 人。', 'good', 2400);
  renderMyArmies(true);
  renderStats();
  renderPowerList();
  refreshArmyPanel();
}

function mergeMyArmies(sourceId, targetId) {
  const source = armyById(sourceId);
  const target = armyById(targetId);
  if (!source || !target || source.id === target.id) return;
  if (getDistanceKm([source.lon, source.lat], [target.lon, target.lat]) > 1200) {
    toast('两军距离太远，需在 1,200 km 内才能合并。', 'war', 3000);
    return;
  }
  const total = Math.min(200000, target.troops + source.troops);
  target.morale = clamp((target.morale * target.troops + source.morale * source.troops) / Math.max(1, target.troops + source.troops), 0, 100);
  target.troops = total;
  target.maxTroops = Math.max(target.maxTroops, total);
  state.armies = state.armies.filter((a) => a.id !== source.id);
  if (state.selectedArmy && state.selectedArmy.id === source.id) state.selectedArmy = target;
  state.mergeSourceId = null;
  state.map.setArmies(state.armies);
  state.map.selectArmy(state.selectedArmy || null);
  addEvent(source.shortTitle + ' 并入 ' + target.shortTitle);
  toast(source.shortTitle + ' 已并入 ' + target.shortTitle + '。', 'good', 2600);
  renderMyArmies(true);
  renderStats();
  renderPowerList();
  refreshArmyPanel();
}

function beginRenameArmy(id) {
  const army = armyById(id);
  if (!army || !canCommand(army)) return;
  state.renameArmyId = id;
  ui['army-rename-input'].value = army.customName || army.title;
  ui['army-rename'].classList.remove('hidden');
  ui['army-rename-input'].focus();
  ui['army-rename-input'].select();
}

function closeRenameArmy() {
  state.renameArmyId = null;
  ui['army-rename'].classList.add('hidden');
}

function saveRenameArmy() {
  const army = armyById(state.renameArmyId);
  if (!army) { closeRenameArmy(); return; }
  const name = (ui['army-rename-input'].value || '').trim().slice(0, 28);
  if (!name) { toast('军团名称不能为空。', 'war', 2200); return; }
  army.customName = name;
  army.customShort = name;
  army.title = name;
  army.shortTitle = name;
  closeRenameArmy();
  addEvent('军团更名为 ' + name);
  renderMyArmies(true);
  refreshArmyPanel();
  state.map.needsDraw = true;
}

function toggleAmbush(id) {
  const army = armyById(id);
  if (!army || !canCommand(army)) return;
  if (!army.ambush && army.march) { toast('行军中不能设伏。', 'war', 2200); return; }
  if (!army.ambush && !isLandAt(army.lon, army.lat)) { toast('军团不能在海上设伏。', 'war', 2200); return; }
  army.ambush = !army.ambush;
  army.ambushUsed = false;
  army.ambushBoostUntil = 0;
  army.status = army.ambush ? '伏击中' : '驻守';
  addEvent(army.shortTitle + (army.ambush ? ' 进入伏击状态' : ' 解除伏击'));
  toast(army.ambush ? '军团已设伏，解除前不能移动。' : '军团已解除伏击。', army.ambush ? 'good' : '', 2600);
  renderMyArmies(true);
  refreshArmyPanel();
  state.map.needsDraw = true;
}

function nearestOwnFort(army) {
  if (!army || !state.forts || !state.forts.length) return null;
  let best = null;
  for (const fort of state.forts) {
    if (!fort || fort.owner !== army.faction) continue;
    const d = getDistanceKm([army.lon, army.lat], [fort.lon, fort.lat]);
    if (d > FORT_RANGE_KM) continue;
    if (!best || fort.level > best.level) best = { fort, d };
  }
  return best ? best.fort : null;
}

function fortCombatMultiplier(army) {
  const fort = nearestOwnFort(army);
  if (!fort || army.march) return 1;
  return 1 + (Number(fort.level) || 1) * 0.16;
}

// 军队在己方城市中防御力提升（在城中驻守时 +40%）
function cityDefenseMultiplier(army) {
  if (!army || army.march) return 1;
  for (const city of state.cities) {
    if (!city || city.owner !== army.faction) continue;
    const d = getDistanceKm([army.lon, army.lat], [city.lon, city.lat]);
    if (d <= 140) return 1.4;
  }
  return 1;
}

function buildFort(army) {
  if (!army || !canCommand(army)) return;
  if (army.naval || !isLandAt(army.lon, army.lat)) { toast('防御工事只能建在陆地上。', 'war', 2400); return; }
  if (army.march) { toast('行军中不能修建工事。', 'war', 2400); return; }
  if (!pointInOwnControl(army.faction, army.lon, army.lat)) { toast('只能在己方控制区修建防御工事。', 'war', 2800); return; }
  const existing = nearestOwnFort(army);
  if (existing && existing.level >= 3) { toast('该区域工事已达到最高等级。', '', 2600); return; }
  const nextLevel = existing ? existing.level + 1 : 1;
  const cost = FORT_LEVELS[nextLevel - 1];
  const eco = ensureEconomy(army.faction);
  if (!eco || eco.money < cost.money || eco.manpower < cost.manpower) {
    toast('修建工事需要 ' + nf.format(cost.money) + ' 金和 ' + nf.format(cost.manpower) + ' 人力。', 'war', 3000);
    return;
  }
  eco.money -= cost.money;
  eco.manpower -= cost.manpower;
  if (existing) {
    existing.level = nextLevel;
    addEvent(army.shortTitle + ' 将防御工事升级至 Lv' + nextLevel);
    toast('防御工事升级至 Lv' + nextLevel + '。', 'good', 2800);
  } else {
    state.forts.push({
      id: 'fort-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 999),
      owner: army.faction, lon: army.lon, lat: army.lat, level: 1,
      color: army.color, name: eraPolityName(army.faction, state.currentYear) + '要塞'
    });
    addEvent(army.shortTitle + ' 在 ' + coordText(army.lon, army.lat) + ' 修建防御工事');
    toast('防御工事已建成。', 'good', 2600);
  }
  state.map.setForts(state.forts);
  state.map.needsDraw = true;
  updateResourceUI();
  renderArmyPanel();
}

function removeFort(army) {
  if (!army || !canCommand(army)) return;
  const fort = nearestOwnFort(army);
  if (!fort) return;
  state.forts = state.forts.filter((f) => f.id !== fort.id);
  state.map.setForts(state.forts);
  addEvent(army.shortTitle + ' 拆除了 ' + (fort.name || '防御工事'));
  toast('防御工事已拆除。', '', 2400);
  renderArmyPanel();
  state.map.needsDraw = true;
}

function cityBuildStatus(army) {
  const faction = activeFaction();
  if (!faction) {
    return { ok: false, badge: '尚未执掌', tone: 'warn', site: '尚未执掌任何国家', hint: '请先选择或接管一个国家。' };
  }
  if (state.warMode) {
    return { ok: false, badge: '战时停建', tone: 'warn', site: '当前为战时状态', hint: '切换回「建设」模式后再营建城市。' };
  }
  if (!army) {
    return { ok: false, badge: '待选军团', tone: '', site: '先选中一支己方陆军，在控制区内选址', hint: '在「我的军队」点「控制」即可选择军团。' };
  }
  if (army.faction !== faction || !canCommand(army)) {
    return { ok: false, badge: '不可建城', tone: 'warn', site: '当前选中的军团不归你指挥', hint: '请选择己方军团后再营建城市。' };
  }
  if (army.naval) {
    return { ok: false, badge: '不可建城', tone: 'warn', site: '海军不能营建城市', hint: '请改选一支己方陆军。' };
  }
  if (!isLandAt(army.lon, army.lat)) {
    return { ok: false, badge: '不可建城', tone: 'warn', site: '当前军团不在陆地上', hint: '城市只能营建在陆地上。' };
  }
  if (army.march) {
    return { ok: false, badge: '不可建城', tone: 'warn', site: '当前军团正在行军', hint: '请先停止行军，再在所在地营建城市。' };
  }
  if (!pointInOwnControl(army.faction, army.lon, army.lat)) {
    return { ok: false, badge: '不可建城', tone: 'warn', site: '当前军团不在己方控制区内', hint: '请将陆军调回己方控制区后再建城。' };
  }
  const eco = ensureEconomy(army.faction);
  const moneyShort = Math.max(0, Math.ceil(CITY_COST.money - (Number(eco && eco.money) || 0)));
  const manpowerShort = Math.max(0, Math.ceil(CITY_COST.manpower - (Number(eco && eco.manpower) || 0)));
  if (moneyShort > 0 || manpowerShort > 0) {
    const parts = [];
    if (moneyShort > 0) parts.push(nf.format(moneyShort) + ' 金');
    if (manpowerShort > 0) parts.push(nf.format(manpowerShort) + ' 人力');
    return { ok: false, badge: '资源不足', tone: 'warn', site: '将建于「' + army.shortTitle + '」所在位置', hint: '还差 ' + parts.join(' · ') + '。' };
  }
  return { ok: true, badge: '可建城', tone: 'ready', site: '将建于「' + army.shortTitle + '」所在位置', hint: '建成后将立即标绘在地图上。' };
}

function buildCity(army, requestedName) {
  const status = cityBuildStatus(army);
  if (!status.ok) {
    toast(status.hint || status.site, status.tone === 'warn' ? 'war' : '', 3000);
    return null;
  }
  const eco = ensureEconomy(army.faction);
  if (!eco) return null;
  const builtCount = state.cities.filter((c) => c.owner === army.faction && !c.capital).length + 1;
  let cityName = eraPolityName(army.faction, state.currentYear) + '新城' + (builtCount > 1 ? builtCount : '');
  if (typeof requestedName === 'string') {
    const typed = requestedName.trim().slice(0, 24);
    if (typed) cityName = typed;
  } else {
    try {
      const input = window.prompt('给新城起个名字（留空则用默认名）：', cityName);
      if (input && input.trim()) cityName = input.trim().slice(0, 24);
    } catch (e) {}
  }
  eco.money -= CITY_COST.money;
  eco.manpower -= CITY_COST.manpower;
  const city = {
    id: 'city-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 999),
    owner: army.faction, name: cityName,
    lon: army.lon, lat: army.lat, level: 1, color: army.color
  };
  state.cities.push(city);
  state.map.setCustomCities(state.cities);
  state.map.flyTo(city.lon, city.lat, Math.max(2.15, state.map.zoom), 820);
  state.map.addEffect({ kind: 'ping', lon: city.lon, lat: city.lat, color: city.color || '#f0d192', dur: 2400 });
  state.map.needsDraw = true;
  if (ui['construction-name']) ui['construction-name'].value = '';
  addEvent(army.shortTitle + ' 在 ' + coordText(army.lon, army.lat) + ' 建立 ' + city.name);
  toast(city.name + ' 已建成，并标绘在地图上。', 'good', 3200);
  updateResourceUI();
  if (!ui['infra-panel'].classList.contains('hidden')) renderInfra();
  return city;
}

function renderInfra() {
  if (!ui['infra-panel']) return;
  const faction = activeFaction();
  if (!faction) return;
  const ownPorts = state.ports.filter((p) => p.owner === faction);
  const ownRoutes = state.routes.filter((r) => r.owner === faction);
  const shipCount = ownPorts.reduce((n, p) => n + (Number(p.cargo) || 0) + (Number(p.passenger) || 0), 0);
  ui['infra-summary'].textContent = eraPolityName(faction, state.currentYear) + ' · 港口 ' + ownPorts.length + ' · 航线 ' + ownRoutes.length + ' · 船舶 ' + shipCount;
  ui['infra-ports'].innerHTML = ownPorts.map((p) => '<div class="infra-item"><div class="infra-item-head"><b>' + esc(p.name || '港口') + '</b><small>货船 ' + (p.cargo || 0) + ' · 客船 ' + (p.passenger || 0) + '</small></div><div class="infra-item-actions"><button data-infra-act="cargo" data-port-id="' + esc(p.id) + '">造货船 ' + nf.format(CARGO_COST.money) + '</button><button data-infra-act="passenger" data-port-id="' + esc(p.id) + '">造客船 ' + nf.format(PASSENGER_COST.money) + '</button><button class="danger" data-infra-act="port-delete" data-port-id="' + esc(p.id) + '">拆除港口</button></div></div>').join('') || '<div class="infra-empty">还没有港口</div>';
  ui['infra-routes'].innerHTML = ownRoutes.map((r) => {
    const port = state.ports.find((p) => p.id === r.fromPortId);
    return '<div class="infra-item"><div class="infra-item-head"><b>' + esc(port ? port.name : '已拆除港口') + ' → ' + esc(eraPolityName(r.toFaction, state.currentYear)) + '</b><small>贸易航线</small></div><div class="infra-item-actions"><button class="danger" data-infra-act="route-delete" data-route-id="' + esc(r.id) + '">取消航线</button></div></div>';
  }).join('') || '<div class="infra-empty">还没有航线</div>';
  const from = ui['route-from'];
  const to = ui['route-to'];
  if (from) from.innerHTML = ownPorts.map((p) => '<option value="' + esc(p.id) + '">' + esc(p.name || '港口') + '</option>').join('');
  if (to) {
    const groups = (state.layer ? state.layer.groups : []).filter((g) => g.subject && g.subject !== faction && !isRebelFaction(g.subject));
    const prev = to.value;
    to.innerHTML = groups.map((g) => '<option value="' + esc(g.subject) + '">' + esc(eraPolityName(g.subject, state.currentYear)) + '</option>').join('');
    if (prev && groups.some((g) => g.subject === prev)) to.value = prev;
  }
}

let constructionCitiesSig = '';

function renderConstructionPanel() {
  if (!ui['construction-panel']) return;
  const faction = activeFaction();
  const cities = (Array.isArray(state.cities) ? state.cities : [])
    .filter((c) => c && c.owner === faction)
    .slice()
    .sort((a, b) => Number(!!b.capital) - Number(!!a.capital));
  if (ui['construction-count']) ui['construction-count'].textContent = cities.length + ' 座城市';
  if (ui['construction-city-count']) ui['construction-city-count'].textContent = String(cities.length);
  const status = cityBuildStatus(state.selectedArmy);
  if (ui['construction-state']) {
    ui['construction-state'].textContent = status.badge;
    ui['construction-state'].className = 'construction-state' + (status.tone ? ' is-' + status.tone : '');
  }
  if (ui['construction-site']) ui['construction-site'].textContent = status.site;
  if (ui['construction-hint']) {
    ui['construction-hint'].textContent = status.hint;
    ui['construction-hint'].className = 'construction-hint' + (status.tone ? ' is-' + status.tone : '');
    ui['construction-hint'].title = status.hint;
  }
  if (ui['construction-cost']) ui['construction-cost'].classList.toggle('is-short', status.badge === '资源不足');
  if (ui['construction-build-city']) {
    ui['construction-build-city'].disabled = !status.ok;
    ui['construction-build-city'].title = status.ok ? '在所选军团位置营建城市' : status.hint;
  }
  if (ui['construction-name']) ui['construction-name'].disabled = !faction || !!state.warMode;
  const list = ui['construction-cities'];
  if (!list) return;
  const signature = String(faction || '') + '|' + cities.map((c) => [c.id, c.name, c.capital ? '1' : '0', c.color || ''].join(':')).join('|');
  if (signature === constructionCitiesSig) return;
  constructionCitiesSig = signature;
  list.innerHTML = cities.map((c) => {
    const name = c.name || '新城';
    return '<button type="button" class="construction-city' + (c.capital ? ' is-capital' : '') + '" data-construction-city="' + esc(c.id) + '" title="在地图上定位 ' + esc(name) + '" style="--city-color:' + esc(c.color || '#d9b26b') + '">' +
      '<span class="construction-city-dot"></span>' +
      '<span class="construction-city-name">' + esc(name) + '</span>' +
      '<span class="construction-city-kind">' + (c.capital ? '都城' : '新城') + '</span>' +
      '</button>';
  }).join('') || '<div class="construction-empty">尚未营建城市</div>';
}

function locateConstructionCity(city) {
  if (!city || !state.map) return;
  if (state.selectedArmy) clearSelection(true);
  state.map.flyTo(city.lon, city.lat, Math.max(2.15, state.map.zoom), 820);
  state.map.addEffect({ kind: 'ping', lon: city.lon, lat: city.lat, color: city.color || '#d9b26b', dur: 2200 });
  toast((city.name || '城市') + (city.capital ? ' · 都城' : ' · 营建城市'), '', 1800);
}

function bindConstructionUI() {
  const button = ui['construction-build-city'];
  const input = ui['construction-name'];
  if (button) {
    button.addEventListener('click', () => {
      buildCity(state.selectedArmy, input ? input.value : '');
    });
  }
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      buildCity(state.selectedArmy, input.value);
    });
  }
  if (ui['construction-cities']) {
    ui['construction-cities'].addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-construction-city]');
      if (!btn) return;
      const city = state.cities.find((c) => c.id === btn.dataset.constructionCity);
      if (city) locateConstructionCity(city);
    });
  }
}

function openInfra() {
  if (!activeFaction()) return;
  closeTechTree();
  closeDiplomacy();
  renderInfra();
  ui['infra-panel'].classList.remove('hidden');
  ui['infra-panel'].setAttribute('aria-hidden', 'false');
}

function closeInfra() {
  ui['infra-panel'].classList.add('hidden');
  ui['infra-panel'].setAttribute('aria-hidden', 'true');
}

function buildShip(portId, type) {
  const port = state.ports.find((p) => p.id === portId && p.owner === activeFaction());
  if (!port) return;
  const cost = type === 'cargo' ? CARGO_COST : PASSENGER_COST;
  const eco = ensureEconomy(port.owner);
  if (!eco || eco.money < cost.money || eco.manpower < cost.manpower) { toast('资源不足，无法建造船只。', 'war', 2600); return; }
  eco.money -= cost.money;
  eco.manpower -= cost.manpower;
  if (type === 'cargo') port.cargo = (Number(port.cargo) || 0) + 1;
  else port.passenger = (Number(port.passenger) || 0) + 1;
  addEvent((port.name || '港口') + ' 建成一艘' + (type === 'cargo' ? '货船' : '客船'));
  toast((type === 'cargo' ? '货船' : '客船') + '已建成。', 'good', 2400);
  updateResourceUI();
  renderInfra();
}

function demolishPort(portId) {
  const port = state.ports.find((p) => p.id === portId && p.owner === activeFaction());
  if (!port) return;
  state.ports = state.ports.filter((p) => p.id !== port.id);
  state.routes = state.routes.filter((r) => r.fromPortId !== port.id);
  state.map.setPorts(state.ports);
  addEvent((port.name || '港口') + ' 已拆除');
  toast('港口已拆除，相关航线同时取消。', '', 2800);
  updateResourceUI();
  renderInfra();
}

function buildTradeRoute() {
  const faction = activeFaction();
  const port = state.ports.find((p) => p.id === ui['route-from'].value && p.owner === faction);
  const toFaction = ui['route-to'].value;
  if (!port || !toFaction || toFaction === faction) { toast('请选择己方港口和目的国家。', 'war', 2600); return; }
  const group = state.layer ? state.layer.groups.find((g) => g.subject === toFaction) : null;
  const target = capitalFor(toFaction) || (group ? [group.cx, group.cy] : [port.lon, port.lat]);
  state.routes.push({ id: 'route-' + Date.now().toString(36), owner: faction, fromPortId: port.id, toFaction, toLon: target[0], toLat: target[1] });
  addEvent(eraPolityName(faction, state.currentYear) + ' 与 ' + eraPolityName(toFaction, state.currentYear) + ' 建立航线');
  toast('航线已建立。', 'good', 2800);
  renderInfra();
}

function deleteTradeRoute(routeId) {
  const route = state.routes.find((r) => r.id === routeId && r.owner === activeFaction());
  if (!route) return;
  state.routes = state.routes.filter((r) => r.id !== routeId);
  renderInfra();
}

function bindInfra() {
  if (ui['infra-btn']) ui['infra-btn'].addEventListener('click', openInfra);
  if (ui['infra-close']) ui['infra-close'].addEventListener('click', closeInfra);
  const handlePorts = (e) => {
    const btn = e.target.closest('button[data-infra-act]');
    if (!btn) return;
    const act = btn.dataset.infraAct;
    if (act === 'cargo' || act === 'passenger') buildShip(btn.dataset.portId, act);
    else if (act === 'port-delete') demolishPort(btn.dataset.portId);
    else if (act === 'route-delete') deleteTradeRoute(btn.dataset.routeId);
  };
  if (ui['infra-ports']) ui['infra-ports'].addEventListener('click', handlePorts);
  if (ui['infra-routes']) ui['infra-routes'].addEventListener('click', handlePorts);
  if (ui['route-build']) ui['route-build'].addEventListener('click', buildTradeRoute);
}

const CARD_ART = {
  assault: '<svg viewBox="0 0 120 54" preserveAspectRatio="none"><rect width="120" height="54" fill="#1b302e"/><path d="M0 42L36 31l22 5 26-9 36 12v15H0z" fill="#33433a"/><g fill="#d8c49a"><circle cx="37" cy="30" r="4"/><rect x="32" y="34" width="10" height="15" rx="2"/><circle cx="65" cy="27" r="4"/><rect x="60" y="31" width="10" height="17" rx="2"/><circle cx="91" cy="31" r="4"/><rect x="86" y="35" width="10" height="14" rx="2"/></g><g stroke="#202924" stroke-width="2"><path d="M27 35l-11-13M55 32L45 18M81 36L70 22"/></g></svg>',
  artillery: '<svg viewBox="0 0 120 54" preserveAspectRatio="none"><rect width="120" height="54" fill="#202d32"/><path d="M0 44h120v10H0z" fill="#334039"/><circle cx="45" cy="40" r="11" fill="none" stroke="#d8c49a" stroke-width="3"/><circle cx="45" cy="40" r="3" fill="#d8c49a"/><path d="M47 37l38-20 5 8-37 20z" fill="#b99a62"/><path d="M75 39l12-7 6 4-12 8z" fill="#85724f"/><path d="M24 42h8M57 42h8" stroke="#d8c49a" stroke-width="2"/></svg>',
  cavalry: '<svg viewBox="0 0 120 54" preserveAspectRatio="none"><rect width="120" height="54" fill="#24302b"/><path d="M0 45h120v9H0z" fill="#3c4738"/><path d="M68 17c9-6 20-3 24 5 3 6 0 12-5 15l-4 10h-7l2-10-9 1-7 9h-7l7-15c-2-7 1-12 6-15z" fill="#c6ab76"/><path d="M87 19l9-8 3 4-8 8z" fill="#c6ab76"/><circle cx="90" cy="22" r="1.4" fill="#18201c"/><path d="M70 17l-9-8M73 14l-11-5" stroke="#d8c49a" stroke-width="2"/><circle cx="47" cy="25" r="4" fill="#d8c49a"/><path d="M43 30h8l4 15H39z" fill="#d8c49a"/></svg>',
  fortify: '<svg viewBox="0 0 120 54" preserveAspectRatio="none"><rect width="120" height="54" fill="#202c2c"/><path d="M0 42h120v12H0z" fill="#3b4437"/><g fill="#a9936a" stroke="#5f604b" stroke-width="1"><rect x="20" y="33" width="20" height="10" rx="4"/><rect x="37" y="28" width="20" height="10" rx="4"/><rect x="53" y="34" width="20" height="10" rx="4"/><rect x="70" y="29" width="20" height="10" rx="4"/><rect x="87" y="35" width="18" height="9" rx="4"/></g><path d="M18 28l14-12 14 12M64 29l13-12 13 12" fill="none" stroke="#d8c49a" stroke-width="2"/></svg>',
  ambush: '<svg viewBox="0 0 120 54" preserveAspectRatio="none"><rect width="120" height="54" fill="#152b25"/><path d="M0 49L25 15l15 25L58 8l20 34 16-22 26 29v5H0z" fill="#284238"/><g fill="#0c1d18"><path d="M20 20l8-18 8 18zM88 24l9-20 9 20z"/><rect x="26" y="20" width="4" height="20"/><rect x="95" y="24" width="4" height="18"/></g><circle cx="60" cy="30" r="13" fill="none" stroke="#d9b26b" stroke-width="1.5" stroke-dasharray="3 3"/><path d="M60 15v30M45 30h30" stroke="#d9b26b" stroke-width="1.2"/></svg>',
  rally: '<svg viewBox="0 0 120 54" preserveAspectRatio="none"><rect width="120" height="54" fill="#222c31"/><path d="M0 45h120v9H0z" fill="#3e493d"/><path d="M40 45V8" stroke="#d8c49a" stroke-width="3"/><path d="M43 10l45 11-45 12z" fill="#b05a4d"/><path d="M43 10l45 11-45 12z" fill="none" stroke="#e4cd9c" stroke-width="1"/><g fill="#d8c49a"><circle cx="29" cy="31" r="4"/><rect x="25" y="36" width="8" height="10" rx="2"/><circle cx="92" cy="32" r="4"/><rect x="88" y="37" width="8" height="9" rx="2"/></g></svg>',
  supply: '<svg viewBox="0 0 120 54" preserveAspectRatio="none"><rect width="120" height="54" fill="#202d2b"/><path d="M0 44h120v10H0z" fill="#3b4738"/><g fill="#8f744c" stroke="#d8c49a" stroke-width="1"><rect x="24" y="30" width="22" height="15"/><rect x="31" y="22" width="22" height="15"/><rect x="65" y="26" width="27" height="19"/></g><path d="M31 28h22M65 33h27" stroke="#5f4e35" stroke-width="2"/><circle cx="100" cy="39" r="5" fill="#d8c49a"/><path d="M103 39h10" stroke="#d8c49a" stroke-width="2"/></svg>',
  recon: '<svg viewBox="0 0 120 54" preserveAspectRatio="none"><rect width="120" height="54" fill="#172b2d"/><path d="M0 44h120v10H0z" fill="#31413a"/><g fill="none" stroke="#d8c49a" stroke-width="4"><circle cx="45" cy="30" r="9"/><circle cx="73" cy="30" r="9"/><path d="M54 30h10M36 30h-8M82 30h8"/></g><path d="M60 40l-12 8M60 40l12 8" stroke="#d8c49a" stroke-width="3"/><path d="M18 18l10 6M102 18l-10 6" stroke="#7fa3a0" stroke-width="1.5" stroke-dasharray="2 2"/></svg>'
};

let card3D = null;

function card3DMapTexture(battle) {
  const source = state.map && (state.map.activeCanvas || state.map.baseCanvas);
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0a2023';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (source && source.width) {
    const lonSpan = 28;
    const latSpan = 17.5;
    const sx = ((battle.origin[0] + 180) / 360) * source.width - (lonSpan / 360) * source.width / 2;
    const sy = ((90 - battle.origin[1]) / 180) * source.height - (latSpan / 180) * source.height / 2;
    const sw = (lonSpan / 360) * source.width;
    const sh = (latSpan / 180) * source.height;
    try {
      if (sx >= 0 && sx + sw <= source.width) ctx.drawImage(source, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      else ctx.drawImage(source, Math.max(0, sx), Math.max(0, sy), Math.min(sw, source.width), Math.min(sh, source.height), 0, 0, canvas.width, canvas.height);
    } catch (e) {}
  }
  ctx.save();
  const zone = terrainAt(battle.origin[0], battle.origin[1]);
  ctx.fillStyle = zone && zone.type === 'plateau' ? 'rgba(146,119,73,0.14)' : zone ? 'rgba(93,104,77,0.13)' : 'rgba(62,94,84,0.10)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(217,178,107,0.18)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke(); }
  for (let y = 0; y < canvas.height; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(217,178,107,0.68)';
  ctx.font = '600 16px "Microsoft YaHei", sans-serif';
  ctx.fillText(zone ? zone.name : '战场地形', 22, 36);
  ctx.font = '11px "Segoe UI", sans-serif';
  ctx.fillStyle = 'rgba(230,217,190,0.55)';
  ctx.fillText('BATTLEFIELD · ' + battle.origin[0].toFixed(1) + '°E · ' + battle.origin[1].toFixed(1) + '°N', 22, 55);
  ctx.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function card3DMakeSoldier(color, x, z, flip) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 2.0, 6), new THREE.MeshLambertMaterial({ color }));
  body.position.y = 1.1;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 6), new THREE.MeshLambertMaterial({ color: 0xd8c49a }));
  head.position.y = 2.35;
  g.add(head);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x594f3d }));
  helmet.position.y = 2.48;
  g.add(helmet);
  const weapon = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 2.2), new THREE.MeshLambertMaterial({ color: 0x2b2720 }));
  weapon.position.set(0.45, 1.45, 0.4);
  weapon.rotation.x = 0.35;
  g.add(weapon);
  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.7), new THREE.MeshLambertMaterial({ color: 0x8d744a }));
  shield.position.set(-0.55, 1.15, 0.1);
  shield.rotation.y = 0.25;
  g.add(shield);
  g.position.set(x, 0, z);
  g.rotation.y = flip ? Math.PI : 0;
  g.userData.baseY = 0;
  g.userData.phase = Math.random() * 6;
  return g;
}

function card3DMakeBanner(color, x, z) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 5.2, 5), new THREE.MeshLambertMaterial({ color: 0x5c4a31 }));
  pole.position.y = 2.6;
  g.add(pole);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.3), new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
  cloth.position.set(1.2, 4.5, 0); cloth.rotation.y = 0.15;
  g.add(cloth);
  g.position.set(x, 0, z);
  return g;
}

function initCard3D(battle) {
  const canvas = ui['card-3d'];
  if (!canvas) return;
  if (!card3D) {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x081b1c, 0.014);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 300);
    camera.position.set(0, 17, 30);
    camera.lookAt(0, 0, 0);
    scene.add(new THREE.AmbientLight(0xe8d7b0, 1.25));
    const sun = new THREE.DirectionalLight(0xffe4b0, 1.8);
    sun.position.set(-22, 32, 18);
    scene.add(sun);
    card3D = { renderer, scene, camera, canvas, running: false, frame: 0, soldiers: [], props: new THREE.Group() };
    scene.add(card3D.props);
  }
  card3D.running = true;
  card3D.canvas.classList.remove('hidden');
  resizeCard3D(battle);
  card3D.scene.children.filter((c) => c.userData.cardBattleProp).forEach((c) => card3D.scene.remove(c));
  const mapTex = card3DMapTexture(battle);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(82, 52), new THREE.MeshLambertMaterial({ map: mapTex }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  ground.userData.cardBattleProp = true;
  card3D.scene.add(ground);
  card3D.ground = ground;
  const zone = terrainAt(battle.origin[0], battle.origin[1]);
  const ownColor = 0xc9a766;
  const enemyColor = 0xa95445;
  for (let i = 0; i < 5; i++) {
    const own = card3DMakeSoldier(ownColor, -10 + i * 5, 5 + (i % 2) * 1.1, false);
    own.userData.cardBattleProp = true; own.userData.side = 'own'; own.userData.baseZ = own.position.z;
    card3D.scene.add(own);
    card3D.soldiers.push(own);
    const foe = card3DMakeSoldier(enemyColor, -10 + i * 5, -8 - (i % 2) * 1.1, true);
    foe.userData.cardBattleProp = true; foe.userData.side = 'enemy'; foe.userData.baseZ = foe.position.z;
    card3D.scene.add(foe);
    card3D.soldiers.push(foe);
  }
  const ownBanner = card3DMakeBanner(ownColor, -18, 8); ownBanner.userData.cardBattleProp = true; card3D.scene.add(ownBanner);
  const enemyBanner = card3DMakeBanner(enemyColor, 18, -11); enemyBanner.userData.cardBattleProp = true; card3D.scene.add(enemyBanner);
  card3D.props = new THREE.Group();
  if (zone && zone.type !== 'plateau') {
    for (let i = 0; i < 5; i++) {
      const rock = new THREE.Mesh(new THREE.ConeGeometry(2 + Math.random() * 2, 3 + Math.random() * 3, 5), new THREE.MeshLambertMaterial({ color: 0x5c5846 }));
      rock.position.set(-28 + i * 2, 1.5, -9 + Math.random() * 20);
      rock.userData.cardBattleProp = true;
      card3D.scene.add(rock);
    }
  }
  const ring = new THREE.Mesh(new THREE.RingGeometry(4.4, 4.9, 36), new THREE.MeshBasicMaterial({ color: 0xd9b26b, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; ring.userData.cardBattleProp = true;
  card3D.scene.add(ring);
  card3D.ring = ring;
  card3D.soldiers = card3D.scene.children.filter((c) => c.userData.cardBattleProp && c.type === 'Group' && c.userData.phase !== undefined);
  if (!card3D.animationStarted) {
    card3D.animationStarted = true;
    const animate = () => {
      if (!card3D || !card3D.running) return;
      requestAnimationFrame(animate);
      card3D.frame++;
      if (card3D.action) {
        const p = clamp((performance.now() - card3D.action.start) / 900, 0, 1);
        const kick = Math.sin(p * Math.PI) * 2.2;
        for (const s of card3D.soldiers) {
          const dir = s.userData.side === 'own' ? -1 : 1;
          const active = card3D.action.isPlayer ? s.userData.side === 'own' : s.userData.side === 'enemy';
          s.position.z = s.userData.baseZ + (active ? dir * kick : 0);
          s.rotation.x = active ? Math.sin(p * Math.PI) * -0.12 : 0;
        }
        if (card3D.ring) { card3D.ring.scale.setScalar(1 + Math.sin(p * Math.PI) * 0.35); card3D.ring.material.opacity = 0.25 + Math.sin(p * Math.PI) * 0.5; }
        if (p >= 1) { card3D.action = null; if (card3D.ring) { card3D.ring.scale.setScalar(1); card3D.ring.material.opacity = 0.55; } }
      }
      for (const s of card3D.soldiers) s.position.y = Math.sin(card3D.frame * 0.03 + s.userData.phase) * 0.04;
      card3D.camera.position.x = Math.sin(card3D.frame * 0.002) * 1.4;
      card3D.camera.lookAt(0, 0, 0);
      card3D.renderer.render(card3D.scene, card3D.camera);
    };
    animate();
  }
}

function resizeCard3D(battle) {
  if (!card3D || !card3D.canvas) return;
  const shell = card3D.canvas.parentElement;
  if (!shell) return;
  const w = Math.max(360, shell.clientWidth);
  const h = Math.max(320, shell.clientHeight);
  card3D.renderer.setSize(w, h, false);
  card3D.camera.aspect = w / h;
  card3D.camera.updateProjectionMatrix();
}

function stopCard3D() {
  if (!card3D) return;
  card3D.running = false;
  card3D.animationStarted = false;
  card3D.action = null;
  card3D.canvas.classList.add('hidden');
  if (card3D.ground) { card3D.scene.remove(card3D.ground); card3D.ground.material.map?.dispose(); card3D.ground.geometry.dispose(); card3D.ground = null; }
  card3D.scene.children.filter((c) => c.userData.cardBattleProp).forEach((c) => card3D.scene.remove(c));
  card3D.soldiers = [];
}

function cardBattleEnemy(army) {
  let best = null;
  for (const enemy of state.armies) {
    if (!enemy || enemy.faction === army.faction || areAllied(army.faction, enemy.faction)) continue;
    if (!!enemy.naval !== !!army.naval) continue;
    const d = getDistanceKm([army.lon, army.lat], [enemy.lon, enemy.lat]);
    if (d > CARD_BATTLE_RANGE_KM) continue;
    if (!best || d < best.d) best = { enemy, d };
  }
  return best ? best.enemy : null;
}

function cardDeck() {
  const deck = [];
  const library = cardLibraryForYear(state.currentYear);
  for (let i = 0; i < 2; i++) {
    for (const card of library) deck.push({ ...card, uid: card.id + '-' + i + '-' + Math.random().toString(36).slice(2, 6) });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function drawCard(side, count) {
  for (let i = 0; i < (count || 1); i++) {
    if (!side.deck.length) {
      side.deck = side.discard.splice(0);
      for (let j = side.deck.length - 1; j > 0; j--) { const k = Math.floor(Math.random() * (j + 1)); [side.deck[j], side.deck[k]] = [side.deck[k], side.deck[j]]; }
    }
    if (side.deck.length && side.hand.length < 7) side.hand.push(side.deck.pop());
  }
}

function cardTerrainRows(battle) {
  const p = battle.player;
  const e = battle.enemy;
  const zone = terrainAt(battle.origin[0], battle.origin[1]);
  const enemyPos = [battle.enemyLon, battle.enemyLat];
  const crossings = findRiverCrossings(battle.origin, enemyPos, state.armies.find((a) => a.id === battle.playerArmyId));
  const pFort = nearestOwnFort(state.armies.find((a) => a.id === battle.playerArmyId));
  const eFort = nearestOwnFort(state.armies.find((a) => a.id === battle.enemyArmyId));
  const nearestCity = (state.cities || []).filter((c) => c).sort((a, b) => getDistanceKm(battle.origin, [a.lon, a.lat]) - getDistanceKm(battle.origin, [b.lon, b.lat]))[0];
  return [
    ['地形', zone ? zone.name + (zone.type === 'plateau' ? ' · 高原' : ' · 山地') : '平原 / 海岸'],
    ['海陆', isLandAt(battle.origin[0], battle.origin[1]) ? '陆地' : '海面'],
    ['河流', crossings.length ? crossings.map((c) => c.name).join('、') : '无'],
    ['我方工事', pFort ? 'Lv' + pFort.level : '无'],
    ['敌方工事', eFort ? 'Lv' + eFort.level : '无'],
    ['补给', p.supply ? '己方控制区' : '无补给'],
    ['最近城市', nearestCity ? nearestCity.name + ' · ' + Math.round(getDistanceKm(battle.origin, [nearestCity.lon, nearestCity.lat])) + ' km' : '无']
  ];
}

function cardBattleLog(text) {
  const b = state.cardBattle;
  if (!b) return;
  b.log.unshift(text);
  b.log = b.log.slice(0, 18);
  renderCardBattle();
}

function renderCardBattle() {
  const b = state.cardBattle;
  if (!b || !ui['card-battle']) return;
  const playerArmy = state.armies.find((a) => a.id === b.playerArmyId);
  const enemyArmy = state.armies.find((a) => a.id === b.enemyArmyId);
  if (!playerArmy || !enemyArmy) return;
  ui['card-title'].textContent = playerArmy.shortTitle + ' vs ' + enemyArmy.shortTitle;
  ui['card-player-name'].textContent = playerArmy.shortTitle;
  ui['card-enemy-name'].textContent = enemyArmy.shortTitle;
  ui['card-player-stats'].textContent = num(Math.max(0, Math.round(b.player.troops))) + ' 人 · 士气 ' + Math.round(b.player.morale);
  ui['card-enemy-stats'].textContent = num(Math.max(0, Math.round(b.enemy.troops))) + ' 人 · 士气 ' + Math.round(b.enemy.morale);
  ui['card-energy'].textContent = (b.phase === 'player' && b.needRoll) ? '指挥点 — · 先掷骰子' : ('指挥点 ' + b.energy + ' / 6');
  if (ui['card-dice']) {
    ui['card-dice'].disabled = b.phase !== 'player' || b.animating || !b.needRoll;
    ui['card-dice'].classList.toggle('ready', b.phase === 'player' && !b.animating && !!b.needRoll);
  }
  if (ui['card-dice-result']) ui['card-dice-result'].textContent = b.diceRoll ? ('🎲 ' + b.diceRoll) : '🎲 —';
  ui['card-turn'].textContent = '回合 ' + b.turn + (b.phase === 'enemy' ? ' · 敌方行动' : '');
  ui['card-enemy-hand'].innerHTML = b.enemy.hand.map(() => '<span class="card-back-mini"></span>').join('');
  ui['card-terrain'].innerHTML = cardTerrainRows(b).map(([k, v]) => '<div class="card-terrain-row"><span>' + esc(k) + '</span><b>' + esc(v) + '</b></div>').join('');
  ui['card-log'].innerHTML = b.log.slice(0, 6).map((x) => '<div>' + esc(x) + '</div>').join('');
  ui['card-hand'].innerHTML = b.player.hand.map((card, i) => {
    const disabled = b.phase !== 'player' || b.animating || b.needRoll || card.cost > b.energy;
    const stats = [];
    if (card.damage) stats.push('伤害 ' + num(card.damage));
    if (card.shield) stats.push('护盾 ' + num(card.shield));
    if (card.heal) stats.push('补给 ' + num(card.heal));
    return '<button class="card-item' + (disabled ? ' disabled' : '') + '" data-card-index="' + i + '"' + (disabled ? ' disabled' : '') + '>' +
      '<span class="card-cost">' + card.cost + '</span>' +
      '<div class="card-art">' + (CARD_ART[card.id] || '') + '</div>' +
      '<b>' + esc(card.name) + '</b>' +
      '<p>' + esc(card.desc) + '</p>' +
      '<em>' + stats.join(' · ') + '</em></button>';
  }).join('');
  ui['card-end'].disabled = b.phase !== 'player' || b.animating || !!b.needRoll;
}

function applyCardBattleCard(side, target, card, isPlayer) {
  const b = state.cardBattle;
  if (!b || !side || !target || !card) return;
  let text = (isPlayer ? '我方' : '敌方') + '使用「' + card.name + '」';
  if (card.damage) {
    let damage = card.damage;
    if (card.terrainBonus) {
      const zone = terrainAt(b.origin[0], b.origin[1]);
      if (zone) damage *= 1.28;
    }
    const enemyFort = nearestOwnFort(state.armies.find((a) => a.id === (isPlayer ? b.enemyArmyId : b.playerArmyId)));
    if (enemyFort) damage *= Math.max(0.55, 1 - enemyFort.level * 0.12);
    damage *= moraleCombatFactor(side.morale) * Math.max(0.72, 1.1 - target.morale / 500);
    const absorbed = Math.min(target.shield || 0, damage);
    target.shield = Math.max(0, (target.shield || 0) - absorbed);
    damage -= absorbed;
    target.troops = Math.max(0, target.troops - damage);
    text += '，造成 ' + num(Math.round(damage)) + ' 伤害';
    if (absorbed > 0) text += '（护盾吸收 ' + num(Math.round(absorbed)) + '）';
  }
  if (card.shield) { side.shield = (side.shield || 0) + card.shield; text += '，获得 ' + num(card.shield) + ' 护盾'; }
  if (card.heal) { side.troops = Math.min(side.maxTroops, side.troops + card.heal); text += '，补充 ' + num(card.heal) + ' 人'; }
  if (card.morale) { side.morale = Math.min(100, side.morale + card.morale); text += '，士气 +' + card.morale; }
  if (card.draw) { drawCard(side, card.draw); text += '，抽 ' + card.draw + ' 张牌'; }
  cardBattleLog(text);
}

function finishCardBattle(result) {
  const b = state.cardBattle;
  if (!b) return;
  const playerArmy = state.armies.find((a) => a.id === b.playerArmyId);
  const enemyArmy = state.armies.find((a) => a.id === b.enemyArmyId);
  state.cardBattle = null;
  if (ui['card-play-stage']) ui['card-play-stage'].classList.remove('show');
  document.body.classList.remove('card-battle-open');
  stopCard3D();
  ui['card-battle'].classList.add('hidden');
  ui['card-battle'].setAttribute('aria-hidden', 'true');
  state.playing = b.savedPlaying;
  if (playerArmy) { playerArmy.troops = Math.max(0, Math.round(b.player.troops)); playerArmy.morale = clamp(b.player.morale, 0, 100); }
  if (enemyArmy) { enemyArmy.troops = Math.max(0, Math.round(b.enemy.troops)); enemyArmy.morale = clamp(b.enemy.morale, 0, 100); }
  if (result === 'player' && enemyArmy && enemyArmy.troops <= 100) {
    enemyArmy.troops = 0;
    endCombat(playerArmy, enemyArmy, b.origin);
  } else if (result === 'enemy' && playerArmy && playerArmy.troops <= 100) {
    playerArmy.troops = 0;
    endCombat(enemyArmy, playerArmy, b.origin);
  } else {
    toast(result === 'disengage' ? '双方脱离接触。' : '战斗结束，双方脱离接触。', '', 2800);
  }
  refreshArmyPanel();
  renderMyArmies(true);
  state.map.setArmies(state.armies);
}

function startCardBattle(army) {
  if (!army || !canCommand(army)) return;
  if (state.cardBattle?.active) return;
  const enemy = cardBattleEnemy(army);
  if (!enemy) { toast('附近 500 km 内没有可交战的敌军。', 'war', 2800); return; }
  if (army.march) { toast('行军中不能进入卡牌战斗。', 'war', 2400); return; }
  state.cardBattle = {
    active: true, playerArmyId: army.id, enemyArmyId: enemy.id,
    origin: [army.lon, army.lat], enemyLon: enemy.lon, enemyLat: enemy.lat,
    savedPlaying: state.playing, phase: 'player', turn: 1, energy: 0, maxEnergy: 6, needRoll: true, diceRoll: 0, animating: false,
    player: { troops: army.troops, maxTroops: army.maxTroops || army.troops, morale: army.morale, shield: 0, supply: armyInSupplyArea(army), deck: cardDeck(), hand: [], discard: [] },
    enemy: { troops: enemy.troops, maxTroops: enemy.maxTroops || enemy.troops, morale: enemy.morale, shield: 0, supply: armyInSupplyArea(enemy), deck: cardDeck(), hand: [], discard: [] },
    log: ['遭遇战开始：' + army.shortTitle + ' 对阵 ' + enemy.shortTitle]
  };
  drawCard(state.cardBattle.player, 5);
  drawCard(state.cardBattle.enemy, 5);
  state.playing = false;
  document.body.classList.add('card-battle-open');
  ui['card-battle'].classList.remove('hidden');
  ui['card-battle'].setAttribute('aria-hidden', 'false');
  renderCardBattle();
  initCard3D(state.cardBattle);
}

function card3DAction(isPlayer) {
  if (!card3D) return;
  card3D.action = { isPlayer: !!isPlayer, start: performance.now() };
}

function showCardPlayAnimation(card, isPlayer, onDone) {
  const stage = ui['card-play-stage'];
  const el = ui['card-play-card'];
  if (!stage || !el) { if (onDone) onDone(); return; }
  stage.classList.remove('show');
  el.className = 'card-play-card';
  const stats = [];
  if (card.damage) stats.push('伤害 ' + num(card.damage));
  if (card.shield) stats.push('护盾 ' + num(card.shield));
  if (card.heal) stats.push('补给 ' + num(card.heal));
  if (card.draw) stats.push('抽牌 ' + card.draw);
  if (card.morale) stats.push('士气 +' + card.morale);
  el.innerHTML = '<div class="card-play-inner">' +
    '<div class="card-play-face card-play-front"><span class="card-play-cost">' + card.cost + '</span><div class="card-art">' + (CARD_ART[card.id] || '') + '</div><div class="play-card-name">' + esc(card.name) + '</div><div class="play-card-desc">' + esc(card.desc) + '</div><div class="play-card-stats"><span>' + stats.join(' · ') + '</span><span>' + (isPlayer ? '我方' : '敌方') + '</span></div></div>' +
    '<div class="card-play-face card-play-back"></div></div>';
  el.classList.add(isPlayer ? 'from-player' : 'from-enemy');
  void el.offsetWidth;
  stage.classList.add('show');
  card3DAction(isPlayer);
  setTimeout(() => { if (!isPlayer) el.classList.add('reveal'); }, 280);
  setTimeout(() => {
    if (onDone) onDone();
    stage.classList.remove('show');
  }, isPlayer ? 620 : 980);
}

function playCardBattleCard(index) {
  const b = state.cardBattle;
  if (!b || b.phase !== 'player') return;
  const card = b.player.hand[index];
  if (!card || card.cost > b.energy || b.animating) return;
  b.animating = true;
  b.energy -= card.cost;
  b.player.hand.splice(index, 1);
  b.player.discard.push(card);
  renderCardBattle();
  showCardPlayAnimation(card, true, () => {
    if (!state.cardBattle) return;
    applyCardBattleCard(b.player, b.enemy, card, true);
    b.animating = false;
    if (b.enemy.troops <= 0 || b.enemy.morale <= 0) { finishCardBattle('player'); return; }
    renderCardBattle();
  });
}

function rollCardDice() {
  const b = state.cardBattle;
  if (!b || b.phase !== 'player' || b.animating || !b.needRoll) return;
  const roll = 1 + Math.floor(Math.random() * 6);
  b.diceRoll = roll;
  b.needRoll = false;
  b.energy = roll;
  cardBattleLog('🎲 掷骰得到 ' + roll + ' 点 → 本回合指挥点 ' + roll);
  renderCardBattle();
}

function startCardPlayerTurn() {
  const b = state.cardBattle;
  if (!b) return;
  b.turn++;
  if (b.turn > 8) { finishCardBattle('disengage'); return; }
  b.phase = 'player';
  b.maxEnergy = 6;
  b.energy = 0;
  b.needRoll = true;
  b.diceRoll = 0;
  b.player.shield = 0;
  drawCard(b.player, 1);
  cardBattleLog('第 ' + b.turn + ' 回合 · 我方行动 · 掷骰子决定指挥点');
  renderCardBattle();
}

function runEnemyCardTurn() {
  const b = state.cardBattle;
  if (!b) return;
  b.phase = 'enemy';
  b.enemy.shield = 0;
  b.maxEnergy = 6;
  const enemyRoll = 1 + Math.floor(Math.random() * 6);
  b.energy = enemyRoll;
  b.needRoll = false;
  b.diceRoll = enemyRoll;
  drawCard(b.enemy, 1);
  cardBattleLog('敌方掷骰得到 ' + enemyRoll + ' 点 → 本回合指挥点 ' + enemyRoll);
  renderCardBattle();
  const playNext = () => {
    if (!state.cardBattle || b.enemy.troops <= 0 || b.player.troops <= 0) {
      if (b.enemy.troops <= 0) finishCardBattle('player');
      return;
    }
    const affordable = b.enemy.hand.map((c, i) => ({ c, i })).filter((x) => x.c.cost <= b.energy);
    if (!b.enemy.hand.length || !affordable.length) { startCardPlayerTurn(); return; }
    const pick = affordable[Math.floor(Math.random() * affordable.length)];
    b.animating = true;
    b.energy -= pick.c.cost;
    b.enemy.hand.splice(pick.i, 1);
    b.enemy.discard.push(pick.c);
    renderCardBattle();
    showCardPlayAnimation(pick.c, false, () => {
      if (!state.cardBattle) return;
      applyCardBattleCard(b.enemy, b.player, pick.c, false);
      b.animating = false;
      if (b.player.troops <= 0 || b.player.morale <= 0) { finishCardBattle('enemy'); return; }
      renderCardBattle();
      setTimeout(playNext, 360);
    });
  };
  setTimeout(playNext, 650);
}

function bindCardBattle() {
  if (ui['card-dice']) ui['card-dice'].addEventListener('click', rollCardDice);
  if (ui['card-close']) ui['card-close'].addEventListener('click', () => finishCardBattle('disengage'));
  if (ui['card-end']) ui['card-end'].addEventListener('click', () => {
    const b = state.cardBattle;
    if (!b || b.phase !== 'player') return;
    runEnemyCardTurn();
  });
  if (ui['card-hand']) ui['card-hand'].addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-card-index]');
    if (!btn) return;
    playCardBattleCard(Number(btn.dataset.cardIndex));
  });
  if (ui['card-battle']) ui['card-battle'].addEventListener('click', (e) => {
    if (e.target === ui['card-battle']) finishCardBattle('disengage');
  });
}

function detachExplorer(army) {
  if (!army || !army.naval || !canCommand(army)) return;
  if (army.march) { toast('海军行军中，无法派出探索队。', 'war', 2400); return; }
  if (army.troops < 12000) { toast('海军兵力不足，至少需要 12,000 人。', 'war', 2600); return; }
  const land = nearestLandPoint(army.lon, army.lat);
  if (!land || getDistanceKm([army.lon, army.lat], land) > 800) { toast('附近没有可供探索队登陆的海岸。', 'war', 2800); return; }
  const amount = clamp(Math.round(army.troops * 0.12 / 100) * 100, 5000, 15000);
  if (army.troops - amount < 3000) { toast('海军保留兵力不足。', 'war', 2400); return; }
  army.troops -= amount;
  state.newArmyCounter = (state.newArmyCounter || 0) + 1;
  const base = armyTitle(army.faction);
  const explorer = {
    id: 'army-' + slug(army.faction) + '-explore-' + state.newArmyCounter + '-' + Date.now().toString(36),
    faction: army.faction, factionCn: army.factionCn,
    title: base + ' · 探索队', shortTitle: base + '·探索队',
    color: army.color, lon: land[0], lat: land[1], home: [land[0], land[1]],
    troops: amount, maxTroops: amount, morale: INITIAL_MORALE,
    status: '探索中', march: null,
    unit: EXPLORER_UNIT.id, unitName: EXPLORER_UNIT.name,
    attack: EXPLORER_UNIT.attack, defense: EXPLORER_UNIT.defense,
    speed: EXPLORER_UNIT.speed, weight: EXPLORER_UNIT.weight,
    naval: false, explorer: true, colonyId: null,
    ordinal: state.armies.filter((x) => x.faction === army.faction).length,
    armyCount: state.armies.filter((x) => x.faction === army.faction).length + 1,
    subjectArea: 0, year: state.snapshotYear, index: state.armies.length
  };
  state.armies.push(explorer);
  state.map.setArmies(state.armies);
  addEvent(army.shortTitle + ' 派出 ' + num(amount) + ' 人组成探索队，在 ' + coordText(land[0], land[1]) + ' 登陆');
  toast('探索队已登陆 · ' + num(amount) + ' 人。', 'good', 3000);
  selectArmy(explorer);
  renderMyArmies(true);
  refreshArmyPanel();
  state.map.needsDraw = true;
}

function makeColonyRing(lon, lat, radius) {
  const ring = [];
  const cosLat = Math.max(0.35, Math.cos(lat * Math.PI / 180));
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    ring.push([((lon + Math.cos(angle) * radius / cosLat + 180) % 360 + 360) % 360 - 180, clamp(lat + Math.sin(angle) * radius, -78, 80)]);
  }
  ring.push([ring[0][0], ring[0][1]]);
  return ring;
}

function foundColony(army) {
  if (!army || !army.explorer || !canCommand(army)) return;
  if (!isLandAt(army.lon, army.lat)) { toast('探索队必须在陆地上建立殖民地。', 'war', 2400); return; }
  if (pointInOwnControl(army.faction, army.lon, army.lat)) { toast('这里已经是己方控制区，无需建立殖民地。', 'war', 2800); return; }
  const eco = ensureEconomy(army.faction);
  if (!eco || eco.money < COLONY_COST_MONEY) { toast('建立殖民地需要 ' + nf.format(COLONY_COST_MONEY) + ' 金。', 'war', 3000); return; }
  eco.money -= COLONY_COST_MONEY;
  const colony = {
    id: 'colony-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 999),
    owner: army.faction, color: army.color, fromFaction: '殖民地',
    rings: [makeColonyRing(army.lon, army.lat, 1.15)], at: [army.lon, army.lat], year: state.currentYear,
    colony: true, development: 1, name: eraPolityName(army.faction, state.currentYear) + '殖民地'
  };
  state.conquests.push(colony);
  if (state.conquests.length > MAX_CONQUESTS) state.conquests.shift();
  army.colonyId = colony.id;
  state.map.setConquests(state.conquests);
  addEvent(army.shortTitle + ' 在 ' + coordText(army.lon, army.lat) + ' 建立殖民地');
  toast('殖民地已建立，可继续开发区域。', 'good', 3200);
  updateResourceUI();
  renderArmyPanel();
  state.map.needsDraw = true;
}

function developRegion(army) {
  if (!army || !army.explorer || !canCommand(army)) return;
  let target = null;
  for (const c of state.conquests) {
    if (!c || c.owner !== army.faction || !Array.isArray(c.rings)) continue;
    if (!c.rings.some((ring) => Array.isArray(ring) && pointInRing(army.lon, army.lat, ring))) continue;
    if (!target || (c.colony && !target.colony)) target = c;
  }
  if (!target) { toast('探索队必须站在己方殖民地或控制区内才能开发。', 'war', 3000); return; }
  const level = Number(target.development) || 0;
  if (level >= 5) { toast('该区域已达到最高开发等级。', '', 2600); return; }
  const eco = ensureEconomy(army.faction);
  if (!eco || eco.money < DEVELOP_COST_MONEY) { toast('开发区域需要 ' + nf.format(DEVELOP_COST_MONEY) + ' 金。', 'war', 2800); return; }
  eco.money -= DEVELOP_COST_MONEY;
  target.development = level + 1;
  state.map.setConquests(state.conquests);
  addEvent(army.shortTitle + ' 将 ' + (target.name || '区域') + ' 开发至 ' + target.development + ' 级');
  toast((target.name || '区域') + ' 已开发至 ' + target.development + ' 级。', 'good', 3000);
  updateResourceUI();
  renderArmyPanel();
}

function bindMyArmies() {
  ui['my-armies-list'].addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-army-act]');
    if (!btn) return;
    const row = btn.closest('[data-army-id]');
    if (!row) return;
    const id = row.dataset.armyId;
    const act = btn.dataset.armyAct;
    if (act === 'control') controlMyArmy(id);
    else if (act === 'split') splitMyArmy(id);
    else if (act === 'rename') beginRenameArmy(id);
    else if (act === 'ambush') toggleAmbush(id);
    else if (act === 'merge') { state.mergeSourceId = id; renderMyArmies(true); toast('选择另一支军团，点击「并入」。', '', 2600); }
    else if (act === 'merge-cancel') { state.mergeSourceId = null; renderMyArmies(true); }
    else if (act === 'merge-target') {
      const source = state.mergeSourceId;
      if (source) mergeMyArmies(source, id);
    }
  });
  ui['army-rename-save'].addEventListener('click', saveRenameArmy);
  ui['army-rename-cancel'].addEventListener('click', closeRenameArmy);
  ui['army-rename-input'].addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); saveRenameArmy(); }
    else if (e.key === 'Escape') { e.preventDefault(); closeRenameArmy(); }
  });
}

function handleHover(hit) {
  if (!hit) { ui['map-tooltip'].classList.remove('show'); return; }
  let html = '';
  if (hit.kind === 'army') {
    const a = hit.army;
    html = '<b>' + esc(a.title) + '</b><span>' + esc(a.factionCn) + ' · 兵力 ' + num(a.troops) + ' · ' + (canCommand(a) ? '可调动' : (state.room ? '他国节制' : 'AI 控制')) + '</span>';
  } else if (hit.kind === 'city') {
    if (hit.city && Array.isArray(hit.city.names)) {
      html = '<b>' + esc(hit.name) + '</b><span>' + esc(hit.city.names[hit.city.names.length - 1][3] || '') + ' · ' + formatYear(state.currentYear, true) + '</span>';
    } else if (hit.city && hit.city.capital) {
      const isMine = hit.city.owner === activeFaction();
      html = '<b>' + esc(hit.name) + '</b><span>' + esc(eraPolityName(hit.city.owner, state.currentYear)) + ' 都城 · ' + (isMine ? '我国都城' : (state.warMode ? '交战中' : '点击可接管该国')) + '</span>';
    } else {
      const builtBy = hit.city && hit.city.owner ? eraPolityName(hit.city.owner, state.currentYear) + ' · ' : '';
      const mine = !!(hit.city && hit.city.owner && hit.city.owner === activeFaction());
      html = '<b>' + esc(hit.name || '营建城市') + '</b><span>' + esc(builtBy) + (mine ? '我方营建城市' : '营建城市') + ' · +8 金 / +40 人力每秒</span>';
    }
  }
  ui['map-tooltip'].innerHTML = html;
  ui['map-tooltip'].classList.add('show');
  const x = Math.min(window.innerWidth - 245, Math.max(10, hit.x + 18));
  const y = Math.min(window.innerHeight - 80, Math.max(10, hit.y + 12));
  ui['map-tooltip'].style.left = x + 'px';
  ui['map-tooltip'].style.top = y + 'px';
}

function handleView(lon, lat, zoom) {
  const now = performance.now();
  if (now - state.mapViewAt < 90) return;
  state.mapViewAt = now;
  ui['coord-text'].textContent = coordText(lon, lat);
  ui['zoom-text'].textContent = Number(zoom || 1).toFixed(1) + '×';
}

/* -------------------------------------------------- army actions */
function isLandAt(lon, lat) {
  if (!state.landMask) return true;
  const w = state.landMask.w, h = state.landMask.h;
  const x = ((lon + 180) / 360) * w;
  const y = ((90 - lat) / 180) * h;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return true;
  const ix = Math.max(0, Math.min(w - 1, Math.floor(x)));
  const iy = Math.max(0, Math.min(h - 1, Math.floor(y)));
  return state.landMask.data[(iy * w + ix) * 4] > 127;
}

function nearestLandPoint(lon, lat) {
  if (isLandAt(lon, lat)) return [lon, lat];
  for (let radius = 0.35; radius <= 14; radius += 0.35) {
    const steps = Math.max(8, Math.ceil(radius * 18));
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const cosLat = Math.max(0.35, Math.cos(lat * Math.PI / 180));
      const testLon = ((lon + Math.cos(angle) * radius / cosLat + 180) % 360 + 360) % 360 - 180;
      const testLat = clamp(lat + Math.sin(angle) * radius, -78, 80);
      if (isLandAt(testLon, testLat)) return [testLon, testLat];
    }
  }
  return null;
}

const TERRAIN_ZONES = [
  { name: '青藏高原', lon: 84, lat: 33, rx: 19, ry: 8, type: 'plateau' },
  { name: '喜马拉雅山地', lon: 85, lat: 29, rx: 12, ry: 4, type: 'mountain' },
  { name: '安第斯山地', lon: -70, lat: -18, rx: 6, ry: 30, type: 'mountain' },
  { name: '落基山地', lon: -111, lat: 43, rx: 10, ry: 22, type: 'mountain' },
  { name: '阿尔卑斯山地', lon: 10, lat: 46, rx: 8, ry: 3, type: 'mountain' },
  { name: '高加索山地', lon: 45, lat: 42, rx: 8, ry: 3, type: 'mountain' },
  { name: '乌拉尔山地', lon: 60, lat: 60, rx: 4, ry: 12, type: 'mountain' },
  { name: '扎格罗斯山地', lon: 47, lat: 32, rx: 10, ry: 5, type: 'mountain' },
  { name: '兴都库什山地', lon: 68, lat: 35, rx: 8, ry: 4, type: 'mountain' },
  { name: '天山山地', lon: 80, lat: 42, rx: 15, ry: 3, type: 'mountain' },
  { name: '埃塞俄比亚高原', lon: 40, lat: 9, rx: 8, ry: 6, type: 'plateau' },
  { name: '安纳托利亚高原', lon: 34, lat: 39, rx: 10, ry: 5, type: 'plateau' },
  { name: '伊朗高原', lon: 54, lat: 32, rx: 12, ry: 7, type: 'plateau' },
  { name: '阿特拉斯山地', lon: -5, lat: 32, rx: 15, ry: 4, type: 'mountain' },
  { name: '斯堪的纳维亚山地', lon: 15, lat: 65, rx: 8, ry: 8, type: 'mountain' },
  { name: '阿巴拉契亚山地', lon: -80, lat: 38, rx: 5, ry: 10, type: 'mountain' },
  { name: '日本山地', lon: 138, lat: 36, rx: 3, ry: 6, type: 'mountain' }
];

function terrainAt(lon, lat) {
  for (const zone of TERRAIN_ZONES) {
    const dx = (lon - zone.lon) / zone.rx;
    const dy = (lat - zone.lat) / zone.ry;
    if (dx * dx + dy * dy <= 1) return zone;
  }
  return null;
}

function pathTerrainInfo(path, distance) {
  let crossed = false;
  const names = new Set();
  const steps = Math.max(5, Math.min(120, Math.ceil((distance || 1) / 90)));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let lon;
    let lat;
    if (path && path.length > 1) {
      const target = t * (path.length - 1);
      const idx = Math.min(path.length - 2, Math.floor(target));
      const f = target - idx;
      lon = path[idx][0] + (path[idx + 1][0] - path[idx][0]) * f;
      lat = path[idx][1] + (path[idx + 1][1] - path[idx][1]) * f;
    } else {
      lon = 0; lat = 0;
    }
    const zone = terrainAt(lon, lat);
    if (zone) { crossed = true; names.add(zone.name); }
  }
  return { crossed, names: Array.from(names), factor: crossed ? 2 : 1 };
}

function buildNavigationGrid() {
  if (!state.landMask) return null;
  if (state.navGrid && state.navGridMask === state.landMask) return state.navGrid;
  const w = 288, h = 144;
  const grid = new Uint8Array(w * h);
  const mask = state.landMask;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const lon = -180 + (x + 0.5) * 360 / w;
      const lat = 90 - (y + 0.5) * 180 / h;
      const mx = Math.max(0, Math.min(mask.w - 1, Math.floor((lon + 180) / 360 * mask.w)));
      const my = Math.max(0, Math.min(mask.h - 1, Math.floor((90 - lat) / 180 * mask.h)));
      grid[y * w + x] = mask.data[(my * mask.w + mx) * 4] > 127 ? 1 : 0;
    }
  }
  state.navGrid = { w, h, grid };
  state.navGridMask = mask;
  return state.navGrid;
}

class MinHeap {
  constructor() { this.ids = []; this.costs = []; }
  push(id, cost) {
    this.ids.push(id); this.costs.push(cost);
    let i = this.ids.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.costs[p] <= this.costs[i]) break;
      [this.ids[p], this.ids[i]] = [this.ids[i], this.ids[p]];
      [this.costs[p], this.costs[i]] = [this.costs[i], this.costs[p]];
      i = p;
    }
  }
  pop() {
    const id = this.ids[0], cost = this.costs[0];
    const lastId = this.ids.pop(), lastCost = this.costs.pop();
    if (this.ids.length) {
      this.ids[0] = lastId; this.costs[0] = lastCost;
      let i = 0;
      while (true) {
        let l = i * 2 + 1, r = l + 1, best = i;
        if (l < this.ids.length && this.costs[l] < this.costs[best]) best = l;
        if (r < this.ids.length && this.costs[r] < this.costs[best]) best = r;
        if (best === i) break;
        [this.ids[best], this.ids[i]] = [this.ids[i], this.ids[best]];
        [this.costs[best], this.costs[i]] = [this.costs[i], this.costs[best]];
        i = best;
      }
    }
    return { id, cost };
  }
  get size() { return this.ids.length; }
}

function nearestNavCell(nav, lon, lat) {
  let x = Math.max(0, Math.min(nav.w - 1, Math.floor((lon + 180) / 360 * nav.w)));
  let y = Math.max(0, Math.min(nav.h - 1, Math.floor((90 - lat) / 180 * nav.h)));
  if (nav.grid[y * nav.w + x]) return y * nav.w + x;
  for (let r = 1; r <= 8; r++) {
    for (let oy = -r; oy <= r; oy++) {
      for (let ox = -r; ox <= r; ox++) {
        if (Math.max(Math.abs(ox), Math.abs(oy)) !== r) continue;
        const nx = x + ox, ny = y + oy;
        if (nx < 0 || ny < 0 || nx >= nav.w || ny >= nav.h) continue;
        if (nav.grid[ny * nav.w + nx]) return ny * nav.w + nx;
      }
    }
  }
  return -1;
}

function findLandRoute(from, to) {
  const nav = buildNavigationGrid();
  if (!nav) return null;
  const start = nearestNavCell(nav, from[0], from[1]);
  const goal = nearestNavCell(nav, to[0], to[1]);
  if (start < 0 || goal < 0) return null;
  const key = start + ':' + goal;
  if (state.landRouteCache.has(key)) return state.landRouteCache.get(key);
  const size = nav.w * nav.h;
  const g = new Float32Array(size).fill(Infinity);
  const came = new Int32Array(size).fill(-1);
  const closed = new Uint8Array(size);
  const heap = new MinHeap();
  const sx = start % nav.w, sy = Math.floor(start / nav.w);
  const gx = goal % nav.w, gy = Math.floor(goal / nav.w);
  const hcost = (id) => {
    const x = id % nav.w, y = Math.floor(id / nav.w);
    const dx = Math.abs(x - gx), dy = Math.abs(y - gy);
    return (dx + dy) + (Math.SQRT2 - 2) * Math.min(dx, dy);
  };
  g[start] = 0;
  heap.push(start, hcost(start));
  let found = false;
  let guard = 0;
  while (heap.size && guard++ < 90000) {
    const cur = heap.pop().id;
    if (closed[cur]) continue;
    if (cur === goal) { found = true; break; }
    closed[cur] = 1;
    const cx = cur % nav.w, cy = Math.floor(cur / nav.w);
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= nav.w || ny >= nav.h) continue;
      const ni = ny * nav.w + nx;
      if (!nav.grid[ni]) continue;
      if (dx && dy) {
        if (!nav.grid[cy * nav.w + nx] || !nav.grid[ny * nav.w + cx]) continue;
      }
      const ng = g[cur] + (dx && dy ? Math.SQRT2 : 1);
      if (ng >= g[ni]) continue;
      g[ni] = ng;
      came[ni] = cur;
      heap.push(ni, ng + hcost(ni));
    }
  }
  if (!found) { state.landRouteCache.set(key, null); return null; }
  const cells = [];
  let cur = goal;
  while (cur !== -1) { cells.push(cur); cur = came[cur]; }
  cells.reverse();
  const path = [from];
  for (const id of cells) {
    const x = id % nav.w, y = Math.floor(id / nav.w);
    const lon = -180 + (x + 0.5) * 360 / nav.w;
    const lat = 90 - (y + 0.5) * 180 / nav.h;
    const last = path[path.length - 1];
    if (getDistanceKm(last, [lon, lat]) > 30) path.push([lon, lat]);
  }
  path.push(to);
  let dist = 0;
  for (let i = 1; i < path.length; i++) dist += getDistanceKm(path[i - 1], path[i]);
  const result = { path, distance: dist };
  if (state.landRouteCache.size > 120) state.landRouteCache.clear();
  state.landRouteCache.set(key, result);
  return result;
}

function nearestSeaPoint(lon, lat) {
  if (!isLandAt(lon, lat)) return [lon, lat];
  for (let radius = 0.25; radius <= 12; radius += 0.25) {
    const steps = Math.max(8, Math.ceil(radius * 20));
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const cosLat = Math.max(0.35, Math.cos(lat * Math.PI / 180));
      const testLon = ((lon + Math.cos(angle) * radius / cosLat + 180) % 360 + 360) % 360 - 180;
      const testLat = clamp(lat + Math.sin(angle) * radius, -78, 80);
      if (!isLandAt(testLon, testLat)) return [testLon, testLat];
    }
  }
  return null;
}

function isCoastalLand(lon, lat) {
  if (!isLandAt(lon, lat)) return false;
  for (let radius = 0.25; radius <= 3; radius += 0.25) {
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const cosLat = Math.max(0.35, Math.cos(lat * Math.PI / 180));
      const testLon = ((lon + Math.cos(angle) * radius / cosLat + 180) % 360 + 360) % 360 - 180;
      const testLat = clamp(lat + Math.sin(angle) * radius, -78, 80);
      if (!isLandAt(testLon, testLat)) return true;
    }
  }
  return false;
}

function portNear(faction, lon, lat) {
  return state.ports.find((p) => p.owner === faction && getDistanceKm([lon, lat], [p.lon, p.lat]) <= PORT_RANGE_KM) || null;
}

function routeSeaStats(from, to, distance) {
  if (!state.landMask || !distance) return { seaKm: 0, landKm: distance || 0 };
  const steps = Math.max(4, Math.min(180, Math.ceil(distance / 18)));
  let sea = 0;
  const ref = from[0];
  const toLon = ref + (((to[0] - ref + 540) % 360 + 360) % 360 - 180);
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const lon = ref + (toLon - ref) * t;
    const lat = from[1] + (to[1] - from[1]) * t;
    if (!isLandAt(lon, lat)) sea += distance / steps;
  }
  return { seaKm: Math.min(distance, sea), landKm: Math.max(0, distance - sea) };
}

function startMarch(army, to, remote, silent) {
  if (!army) return false;
  if (army.ambush) {
    if (!remote && !silent) toast('军团正在设伏，先解除伏击才能移动。', 'war', 2600);
    return false;
  }
  to = [to[0], to[1]];
  const aiMove = !isHumanFaction(army.faction);
  let from = [army.lon, army.lat];
  const unit = unitById(army.unit, state.currentYear);
  const naval = !!army.naval;
  const air = !!(army.air || (unit && unit.air));
  if (naval) {
    if (isLandAt(to[0], to[1])) {
      const ownPort = state.ports.find((p) => p.owner === army.faction && getDistanceKm(to, [p.lon, p.lat]) <= 120);
      const sea = ownPort ? nearestSeaPoint(to[0], to[1]) : null;
      if (!sea) { if (!remote && !silent) toast('海军不能登上陆地，请点击海面或己方港口附近。', 'war', 2800); return false; }
      to = sea;
    }
    if (isLandAt(from[0], from[1])) { const sea = nearestSeaPoint(from[0], from[1]); if (sea) { from = sea; army.lon = sea[0]; army.lat = sea[1]; } }
  } else if (!air && !isLandAt(to[0], to[1])) {
    const land = nearestLandPoint(to[0], to[1]);
    if (!land) { if (!remote && !silent) toast('目标附近没有可停留的陆地。', 'war', 2600); return false; }
    to = land;
  }
  let path = null;
  let distance = getDistanceKm(from, to);
  let route = routeSeaStats(from, to, distance);
  if (naval && route.landKm > 60) { if (!remote && !silent) toast('海军不能穿过陆地。', 'war', 2600); return false; }
  if (!naval && !air && route.seaKm > 200) {
    const landRoute = findLandRoute(from, to);
    if (!landRoute) {
      if (!remote && !silent && !aiMove) toast('非海军军团无法跨越超过 200 km 的海路，附近也没有可绕行的陆路。可先建港、造海军，再用「派出探索队」登陆。', 'war', 4600);
      return false;
    }
    path = landRoute.path;
    distance = landRoute.distance;
    route = { landKm: distance, seaKm: 0 };
    if (!remote && !silent && !aiMove) toast('前方海面超过 200 km，军团正在绕行陆路。', '', 3600);
  }
  const terrain = pathTerrainInfo(path || [from, to], distance);
  const riverCrossings = air ? [] : findRiverCrossings(from, to, army);
  const enemyCrossings = riverCrossings.filter((c) => !c.own);
  const speed = naval ? 1 : (air ? clamp(Number(army.speed) || 1, 0.6, 4) : clamp(Number(army.speed) || 1, 0.65, 1.5));
  const seaRate = (naval || air) ? 4.2 : 12.6;
  const baseDuration = ((3200 + route.landKm * 4.2 + route.seaKm * seaRate) * 2.4) / (speed * (4 / 3));
  const duration = clamp(baseDuration * terrain.factor * (enemyCrossings.length ? 2 : 1), 4200, 120000);
  army.march = {
    from: from, to: [to[0], to[1]], t0: performance.now(), dur: duration,
    done: false, remote: !!remote, distance: distance, seaKm: Math.round(route.seaKm), landKm: Math.round(route.landKm),
    path: path, pathDist: path ? distance : 0, terrain: terrain.names, riverCrossings: enemyCrossings.length,
    crossings: riverCrossings.map((c) => ({ t: c.t, name: c.name, own: !!c.own, done: false }))
  };
  if (!remote && !silent && !aiMove && enemyCrossings.length) {
    toast('行军将渡过 ' + enemyCrossings.map((c) => c.name).join('、') + '，注意减员与士气。', 'war', 3400);
  }
  if (!remote && !silent && !aiMove && route.seaKm > 20) {
    toast('航渡段约 ' + Math.round(route.seaKm) + ' km，' + (naval ? '按陆军速度航行。' : '速度为陆地的 1/3。'), '', 3200);
  }
  army.status = remote ? '友军行军' : '行军中';
  army.destination = [to[0], to[1]];
  if (!silent) state.map.addEffect({ kind: 'ping', lon: to[0], lat: to[1], color: army.color });
  if (!remote) {
    if (!silent && !aiMove) {
      addEvent(army.shortTitle + ' 向 ' + coordText(to[0], to[1]) + ' 进发');
      ui['mode-text'].textContent = '正在前往 ' + coordText(to[0], to[1]) + (route.seaKm > 20 ? ' · 含海上航渡' : '');
    }
    if (state.netStatus === 'online' && state.room) {
      state.net.send({ type: 'action', action: { kind: 'move', faction: army.faction, armyId: army.id, to: [to[0], to[1]], year: state.snapshotYear, ai: aiMove } });
    }
  }
  refreshArmyPanel();
  return true;
}

function handleArmyArrive(army) {
  const march = army.march;
  if (!march) return;
  applyPendingRiverCrossings(army, 1);
  if (march.remote) {
    army.march = null;
    army.status = '驻守';
    army.destination = null;
    refreshArmyPanel();
    return;
  }
  const from = march.from;
  let at = [army.lon, army.lat];
  if (army.naval) {
    if (isLandAt(at[0], at[1])) { const sea = nearestSeaPoint(at[0], at[1]); if (sea) { army.lon = sea[0]; army.lat = sea[1]; at = sea; } }
  } else if (!army.air && !isLandAt(at[0], at[1])) {
    const land = nearestLandPoint(at[0], at[1]);
    if (land) { army.lon = land[0]; army.lat = land[1]; at = land; }
  }
  army.march = null;
  army.destination = null;
  army.status = '驻守';
  if (army.order) {
    addEvent('指挥 · ' + (army.shortTitle || army.title) + ' 已抵达（' + (COMMAND_ORDERS[army.order.kind] || '') + '）' + coordText(at[0], at[1]));
    army.order = null;
  }
  const enemies = state.armies
    .filter((a) => a.faction !== army.faction && !areAllied(army.faction, a.faction) && (army.naval || !a.naval))
    .map((a) => ({ a, d: getDistanceKm(at, [a.lon, a.lat]) }))
    .filter((x) => x.d < COMBAT_RANGE_KM)
    .sort((a, b) => a.d - b.d);
  const warEnemies = enemies.filter((x) => areAtWar(army.faction, x.a.faction));
  if (enemies.length && !warEnemies.length) {
    // 未宣战就接敌：扣政治力量，并引来其他国家的小拨志愿军增援对方
    punishUndeclaredAttack(army.faction, enemies[0].a.faction, at);
  }
  if (warEnemies.length) {
    beginCombatContact(army, warEnemies[0].a);
    refreshArmyPanel();
  } else {
    const aiArrival = !isHumanFaction(army.faction);
    army.troops = Math.min(army.maxTroops, army.troops + 150);
    const liberated = liberateOwnTerritory(army, at);
    const territory = liberated ? null : captureTerritory(army, null, at, from);
    if (territory) {
      addEvent((aiArrival ? 'AI · ' : '') + army.shortTitle + ' 抵达 ' + coordText(at[0], at[1]) + '，边线推进到 ' + cnName(territory.fromFaction || '') + ' 一侧');
      if (!aiArrival) toast(army.shortTitle + ' 的边线向前推进。', 'good', 2800);
      const majorArrival = !aiArrival || army.troops >= 35000;
      if (majorArrival) worldBroadcast(army.shortTitle + ' 推进边线，控制 ' + cnName(territory.fromFaction || '') + ' 一侧', 'conquest');
    } else if (!aiArrival) {
      addEvent(army.shortTitle + ' 抵达 ' + coordText(at[0], at[1]) + '，未取得可控制的陆地');
      toast('这片区域没有可夺取的政权。选中军团后点「划线占领」，拖一条线就能并入版图。', '', 4200);
    }
    if (state.netStatus === 'online' && state.room) {
      state.net.send({ type: 'battle', payload: {
        faction: army.faction, enemyFaction: null, winner: 'attacker',
        attackerTroops: army.troops, defenderTroops: 0,
        at: at, location: at, territory: territory,
        ai: aiArrival, major: !!territory && (!aiArrival || army.troops >= 35000),
        text: army.shortTitle + ' 在 ' + coordText(at[0], at[1]) + ' 推进边线'
      } });
    }
    // AI 军团落地后如果和友军挤在一起，随手挪开一点（不改变占领结果）
    if (aiArrival) {
      const near = friendlyNeighbourDistance(army, army.lon, army.lat);
      if (near.army && near.d < ARMY_SPACING_KM * 0.7) {
        const moved = spreadPoint(army, [army.lon, army.lat]);
        let ml = moved;
        if (!army.naval && !isLandAt(ml[0], ml[1])) ml = nearestLandPoint(ml[0], ml[1]) || ml;
        if (ml && Number.isFinite(ml[0]) && Number.isFinite(ml[1])) { army.lon = ml[0]; army.lat = ml[1]; }
      }
    }
  }
  refreshArmyPanel();
}

function ringCenter(ring) {
  let x = 0, y = 0, n = 0;
  for (let i = 0; i < ring.length; i += Math.max(1, Math.floor(ring.length / 24))) {
    if (!Array.isArray(ring[i])) continue;
    x += Number(ring[i][0]); y += Number(ring[i][1]); n++;
  }
  return n ? [x / n, y / n] : [0, 0];
}

function compactRing(ring) {
  const out = [];
  for (const p of ring) {
    if (!Array.isArray(p) || !Number.isFinite(Number(p[0])) || !Number.isFinite(Number(p[1]))) continue;
    const pt = [Number(p[0]), Number(p[1])];
    if (!out.length) { out.push(pt); continue; }
    const last = out[out.length - 1];
    if (Math.abs(last[0] - pt[0]) + Math.abs(last[1] - pt[1]) > 0.018) out.push(pt);
  }
  if (out.length > 2) {
    const first = out[0], last = out[out.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) out.push([first[0], first[1]]);
  }
  return out;
}

function shortestLonDelta(lon, ref) {
  return ((lon - ref + 540) % 360 + 360) % 360 - 180;
}

function pointInRing(lon, lat, ring) {
  let inside = false;
  const n = ring.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const pi = ring[i], pj = ring[j];
    if (!Array.isArray(pi) || !Array.isArray(pj)) continue;
    const xi = shortestLonDelta(Number(pi[0]), lon);
    const yi = Number(pi[1]);
    const xj = shortestLonDelta(Number(pj[0]), lon);
    const yj = Number(pj[1]);
    if (!Number.isFinite(xi) || !Number.isFinite(yi) || !Number.isFinite(xj) || !Number.isFinite(yj)) continue;
    if (((yi > lat) !== (yj > lat)) && (0 < ((xj - xi) * (lat - yi)) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}

function pointInRaw(raw, lon, lat) {
  for (const poly of raw || []) {
    if (!Array.isArray(poly) || !poly.length) continue;
    const outer = poly[0];
    if (!Array.isArray(outer) || !pointInRing(lon, lat, outer)) continue;
    let inHole = false;
    for (let i = 1; i < poly.length; i++) {
      if (pointInRing(lon, lat, poly[i])) { inHole = true; break; }
    }
    if (!inHole) return true;
  }
  return false;
}

function pointInOwnControl(faction, lon, lat) {
  if (!faction || !Number.isFinite(lon) || !Number.isFinite(lat)) return false;
  let own = false;
  if (state.layer) {
    for (const feature of state.layer.features) {
      if (!feature || feature.subject !== faction || !feature.raw) continue;
      if (pointInRaw(feature.raw, lon, lat)) { own = true; break; }
    }
  }
  for (const c of state.conquests) {
    if (!c || !Array.isArray(c.rings)) continue;
    for (const ring of c.rings) {
      if (Array.isArray(ring) && ring.length >= 4 && pointInRing(lon, lat, ring)) {
        own = c.owner === faction;
        break;
      }
    }
  }
  return own;
}

function pointInBaseControl(faction, lon, lat) {
  if (!faction || !state.layer || !Number.isFinite(lon) || !Number.isFinite(lat)) return false;
  for (const feature of state.layer.features) {
    if (!feature || feature.subject !== faction || !feature.raw) continue;
    if (pointInRaw(feature.raw, lon, lat)) return true;
  }
  return false;
}

function liberateOwnTerritory(army, at) {
  if (!army || army.naval || !at) return false;
  if (!pointInBaseControl(army.faction, at[0], at[1])) return false;
  let changed = false;
  const next = [];
  for (const c of state.conquests) {
    if (!c || c.owner === army.faction || !Array.isArray(c.rings)) { next.push(c); continue; }
    const keep = [];
    for (const ring of c.rings) {
      if (Array.isArray(ring) && ring.length >= 4 && pointInRing(at[0], at[1], ring)) {
        changed = true;
      } else {
        keep.push(ring);
      }
    }
    if (keep.length) { c.rings = keep; next.push(c); }
  }
  if (!changed) return false;
  state.conquests = next;
  state.map.setConquests(state.conquests);
  addEvent((isHumanFaction(army.faction) ? '' : 'AI · ') + army.shortTitle + ' 收复本土 ' + coordText(at[0], at[1]));
  if (isHumanFaction(army.faction)) toast('已收复本土控制区。', 'good', 2800);
  return true;
}

function armyInSupplyArea(army) {
  if (!army || !Number.isFinite(army.lon) || !Number.isFinite(army.lat)) return false;
  for (const c of state.conquests) {
    if (!c || c.owner !== army.faction || !Array.isArray(c.rings)) continue;
    for (const ring of c.rings) {
      if (Array.isArray(ring) && ring.length >= 4 && pointInRing(army.lon, army.lat, ring)) return true;
    }
  }
  if (!state.layer) return false;
  for (const feature of state.layer.features) {
    if (!feature || feature.subject !== army.faction || !feature.raw) continue;
    if (pointInRaw(feature.raw, army.lon, army.lat)) return true;
  }
  return false;
}

let supplyTimer = null;

function startSupplyLoop() {
  if (supplyTimer) return;
  supplyTimer = setInterval(supplyTick, 2600);
}

function supplyTick() {
  if (state.replayMode || state.cardBattle?.active || !state.initialized || !state.playing || document.hidden) return;
  for (const army of state.armies) {
    const inOwn = armyInSupplyArea(army);
    army.supplyArea = inOwn;
    if (!inOwn || army.status === '交战中') continue;
    const max = Math.max(1, Math.round(army.maxTroops || army.troops));
    const moving = !!army.march;
    if (army.troops >= max && army.morale >= 99.5) continue;
    const rate = moving ? 0.0035 : 0.0085;
    const gain = Math.max(12, Math.round(max * rate));
    army.troops = Math.min(max, army.troops + gain);
    army.morale = Math.min(100, army.morale + (moving ? 0.35 : 0.8));
    army.suppliedAt = performance.now();
  }
}

function isRebelFaction(faction) { return faction === 'Rebels'; }

function ensureEconomy(faction) {
  if (!faction || isRebelFaction(faction)) return null;
  if (!state.economy) state.economy = new Map();
  if (!state.economy.has(faction)) {
    state.economy.set(faction, { money: INITIAL_MONEY, manpower: INITIAL_MANPOWER, politics: INITIAL_POLITICS });
  }
  const eco = state.economy.get(faction);
  if (!Number.isFinite(Number(eco.politics))) eco.politics = INITIAL_POLITICS;
  return eco;
}

function updateResourceUI() {
  if (!ui['res-money']) return;
  const faction = activeFaction();
  const eco = ensureEconomy(faction);
  ui['res-money'].textContent = eco ? nf.format(Math.floor(eco.money)) : '—';
  ui['res-manpower'].textContent = eco ? nf.format(Math.floor(eco.manpower)) : '—';
  if (ui['res-politics']) ui['res-politics'].textContent = eco ? nf.format(Math.floor(eco.politics || 0)) : '—';
  ui['build-army-btn'].disabled = !eco;
  ui['build-port-btn'].disabled = !eco;
  ui['tech-tree-btn'].disabled = !eco;
  ui['res-ports'].textContent = String(state.ports.filter((p) => p.owner === faction).length);
  if (ui['mode-switch']) updateModeSwitchUI();
  renderMyArmies();
  renderConstructionPanel();
  if (state.initialized) checkWarSpoils();
}

let economyTimer = null;

function startEconomyLoop() {
  if (economyTimer) return;
  state.economyLast = performance.now();
  economyTimer = setInterval(economyTick, ECONOMY_TICK_MS);
}

function economyTick() {
  if (state.replayMode || state.cardBattle?.active) return;
  if (!state.initialized || document.hidden) {
    state.economyLast = performance.now();
    updateResourceUI();
    return;
  }
  const now = performance.now();
  if (!state.economyLast) state.economyLast = now;
  const seconds = Math.min(5, Math.max(0, (now - state.economyLast) / 1000));
  state.economyLast = now;
  const factions = new Set(state.armies.map((a) => a.faction).filter((f) => !isRebelFaction(f)));
  const active = activeFaction();
  if (active && !isRebelFaction(active)) factions.add(active);
  for (const faction of factions) {
    const eco = ensureEconomy(faction);
    if (!eco) continue;
    eco.money += INCOME_MONEY * seconds;
    eco.manpower += INCOME_MANPOWER * seconds;
    eco.politics = (Number(eco.politics) || 0) + INCOME_POLITICS * seconds;
    for (const city of state.cities) {
      if (!city || city.owner !== faction) continue;
      eco.money += 8 * seconds;
      eco.manpower += 40 * seconds;
    }
    for (const route of state.routes) {
      if (!route || route.owner !== faction) continue;
      eco.money += 20 * seconds;
      eco.manpower += 80 * seconds;
    }
    for (const c of state.conquests) {
      if (!c || c.owner !== faction) continue;
      const dev = Number(c.development) || 0;
      if (dev > 0) {
        eco.money += dev * 12 * seconds;
        eco.manpower += dev * 55 * seconds;
      }
    }
  }
  updateResourceUI();
}

function techCost(level) { return TECH_COSTS[level] || 0; }

function techCapForYear(year) {
  let cap = 0;
  for (let i = 0; i < WEAPON_TIERS.length; i++) if (year >= WEAPON_TIERS[i].from) cap = i;
  return cap;
}

function ensureTechForFaction(faction) {
  if (!faction) return null;
  if (!state.tech) state.tech = new Map();
  if (!state.tech.has(faction)) {
    const cap = techCapForYear(state.currentYear);
    state.tech.set(faction, { level: Math.max(0, cap - 1), points: 0 });
  }
  return state.tech.get(faction);
}

function techMultiplier(faction) {
  const t = state.tech ? state.tech.get(faction) : null;
  return 1 + (t ? t.level : 0) * 0.12;
}

let techTimer = null;

function startTechLoop() {
  if (techTimer) return;
  techTimer = setInterval(techTick, TECH_TICK_MS);
}

function techTick() {
  if (!state.initialized || !state.playing || document.hidden) return;
  const strength = aiStrength();
  if (strength <= 0.01) return;
  const cap = techCapForYear(state.currentYear);
  const factions = new Set(state.armies.map((a) => a.faction));
  for (const faction of factions) {
    if (isRebelFaction(faction)) continue;
    const t = ensureTechForFaction(faction);
    if (!t) continue;
    if (t.level > cap) { t.level = cap; t.points = 0; }
    const next = t.level + 1;
    if (isHumanFaction(faction) || next >= WEAPON_TIERS.length || state.currentYear < WEAPON_TIERS[next].from) continue;
    const eco = ensureEconomy(faction);
    const cost = techCost(next);
    if (eco && eco.money >= cost && Math.random() < 0.10 + strength * 0.55) {
      eco.money -= cost;
      t.level = next;
    }
  }
  if (!ui['tech-tree-panel'].classList.contains('hidden')) renderTechTree();
}

const MAX_ALLIANCES = 3;
const INITIAL_POLITICS = 120;
const INCOME_POLITICS = 0.75;
const WAR_DECLARE_COST = 200;
const UNDECLARED_ATTACK_PENALTY = 15;

function allianceKey(a, b) {
  return [String(a), String(b)].sort().join('||');
}

function areAllied(a, b) {
  if (!a || !b || a === b) return false;
  return state.alliances.has(allianceKey(a, b));
}

function allianceCount(faction) {
  if (!faction) return 0;
  let n = 0;
  for (const key of state.alliances) if (key.split('||').includes(faction)) n++;
  return n;
}

/* -------------------------------------------------- 1.1 政治力量 · 宣战 / 战时状态 / 建设模式 */
function warKey(a, b) { return [String(a), String(b)].sort().join('||'); }

function areAtWar(a, b) {
  if (!a || !b || a === b) return false;
  if (a === 'Rebels' || b === 'Rebels') return true;
  if (areAllied(a, b)) return false;
  return state.wars.has(warKey(a, b));
}

function warsOf(faction) {
  const out = [];
  for (const key of state.wars) {
    const p = key.split('||');
    if (p.includes(faction)) out.push(p[0] === faction ? p[1] : p[0]);
  }
  return out;
}

function playerAtWar() {
  const f = activeFaction();
  return !!f && warsOf(f).length > 0;
}

function updateModeSwitchUI() {
  const war = !!state.warMode;
  document.querySelectorAll('#mode-switch [data-gamemode]').forEach((b) => {
    b.classList.toggle('active', (b.dataset.gamemode === 'war') === war);
    if (b.dataset.gamemode === 'war') b.disabled = !playerAtWar();
  });
}

function setGameMode(mode, silent) {
  const want = mode === 'war';
  if (want && !playerAtWar()) {
    if (!silent) toast('尚未与任何国家宣战：先在「外交」里对某国宣战才能进入战时状态。', 'war', 3400);
    return false;
  }
  state.warMode = want;
  document.body.classList.toggle('war-mode', want);
  document.body.classList.toggle('build-mode', !want);
  if (state.map) { state.map.setArmyVisibility(want); state.map.capitalClickable = !want; }
  updateModeSwitchUI();
  if (!want && state.selectedArmy) clearSelection(true);
  if (!want && state.claimMode) setClaimMode(false);
  if (!silent) toast(want ? '进入战时状态 · 军队模式' : '回到建设界面 · 军队已隐藏（仅国力栏显示）', '', 2400);
  renderMyArmies(true);
  renderConstructionPanel();
  return true;
}

function declareWar(a, b) {
  if (!a || !b || a === b || areAllied(a, b)) return false;
  const key = warKey(a, b);
  if (state.wars.has(key)) return false;
  state.wars.add(key);
  addEvent(eraPolityName(a, state.currentYear) + ' 向 ' + eraPolityName(b, state.currentYear) + ' 宣战！');
  worldBroadcast(eraPolityName(a, state.currentYear) + ' 向 ' + eraPolityName(b, state.currentYear) + ' 宣战', 'war');
  const mine = activeFaction();
  if (mine === a || mine === b) setGameMode('war', true);
  updateModeSwitchUI();
  renderDiplomacy();
  return true;
}

function makePeace(a, b) {
  if (!a || !b) return;
  const key = warKey(a, b);
  if (!state.wars.has(key)) return;
  state.wars.delete(key);
  addEvent(eraPolityName(a, state.currentYear) + ' 与 ' + eraPolityName(b, state.currentYear) + ' 停战');
  if (activeFaction() === a || activeFaction() === b) {
    if (!playerAtWar()) setGameMode('build', true);
  }
  updateModeSwitchUI();
  renderDiplomacy();
}

function toggleWar(faction) {
  const self = activeFaction();
  if (!self || !faction || self === faction || isRebelFaction(faction)) return;
  if (areAtWar(self, faction)) {
    makePeace(self, faction);
    toast('已与 ' + eraPolityName(faction, state.currentYear) + ' 停战。', '', 2600);
    return;
  }
  const eco = ensureEconomy(self);
  if (!eco || (Number(eco.politics) || 0) < WAR_DECLARE_COST) {
    toast('宣战需要 ' + nf.format(WAR_DECLARE_COST) + ' 政治力量（当前 ' + nf.format(Math.floor(eco ? eco.politics || 0 : 0)) + '）。', 'war', 3200);
    return;
  }
  eco.politics -= WAR_DECLARE_COST;
  declareWar(self, faction);
  toast('已向 ' + eraPolityName(faction, state.currentYear) + ' 宣战 · 进入战时状态 / 军队模式', 'war', 3200);
  updateResourceUI();
}

// 未宣战就进攻：扣政治力量，并引来其他国家的小拨增援
function punishUndeclaredAttack(attackerFaction, targetFaction, at) {
  if (!attackerFaction || !targetFaction || attackerFaction === targetFaction) return;
  if (areAtWar(attackerFaction, targetFaction)) return;
  const eco = ensureEconomy(attackerFaction);
  if (eco) eco.politics = Math.max(0, (Number(eco.politics) || 0) - UNDECLARED_ATTACK_PENALTY);
  addEvent('未宣战而进攻 ' + eraPolityName(targetFaction, state.currentYear) + '：政治力量 -' + UNDECLARED_ATTACK_PENALTY + '，各国志愿军驰援');
  if (isHumanFaction(attackerFaction)) toast('未宣战就进攻！政治力量 -' + UNDECLARED_ATTACK_PENALTY + '，其他国家派出志愿军增援 ' + eraPolityName(targetFaction, state.currentYear), 'war', 3600);
  updateResourceUI();
  spawnVolunteerReinforcement(targetFaction, at, attackerFaction);
}

function spawnVolunteerReinforcement(defenderFaction, at, attackerFaction) {
  if (!at || !defenderFaction) return;
  const others = [...new Set(state.armies.map((a) => a.faction))].filter((f) => f !== defenderFaction && f !== attackerFaction && !isRebelFaction(f));
  if (!others.length) return;
  const donor = others[Math.floor(Math.random() * others.length)];
  let lon = at[0] + (Math.random() - 0.5) * 3;
  let lat = clamp(at[1] + (Math.random() - 0.5) * 3, -70, 78);
  lon = ((lon + 180) % 360 + 360) % 360 - 180;
  if (!isLandAt(lon, lat)) { const land = nearestLandPoint(lon, lat); if (!land) return; lon = land[0]; lat = land[1]; }
  const troops = 12000 + Math.floor(Math.random() * 12000);
  const unit = unitsForYear(state.currentYear).filter((u) => !u.naval && !u.air)[Math.floor(Math.random() * 3)] || unitsForYear(state.currentYear)[0];
  const id = 'army-volunteer-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 9999);
  state.armies.push({
    id: id, faction: defenderFaction, factionCn: eraPolityName(defenderFaction, state.currentYear),
    title: '志愿军 · ' + eraPolityName(donor, state.currentYear) + '志愿军', shortTitle: '志愿军',
    color: eraColor(defenderFaction, state.snapshotYear || state.currentYear),
    lon: lon, lat: lat, home: [lon, lat], troops: troops, maxTroops: troops,
    unit: unit.id, unitName: unit.name, attack: unit.attack, defense: unit.defense, speed: unit.speed, weight: unit.weight,
    naval: false, morale: 90, status: '驻守', march: null, ordinal: 0, armyCount: 1, subjectArea: 0, year: state.snapshotYear, index: state.armies.length,
    volunteer: true
  });
  state.map.setArmies(state.armies);
  addEvent('各国志愿军驰援 ' + eraPolityName(defenderFaction, state.currentYear) + '：' + num(troops) + ' 人');
  renderMyArmies(true);
  return troops;
}

/* -------------------------------------------------- 战后处置：并入版图 / 战争赔款 */
const WAR_REPARATIONS = { money: 3000, manpower: 5000 };

function warSettlement(key) {
  if (!state.warSettlements || typeof state.warSettlements !== 'object') state.warSettlements = {};
  if (!state.warSettlements[key]) state.warSettlements[key] = { annexed: false, reparations: false };
  return state.warSettlements[key];
}

function conquestCoveredBy(faction, lon, lat) {
  for (const c of state.conquests) {
    if (!c || c.owner !== faction || !Array.isArray(c.rings)) continue;
    for (const ring of c.rings) {
      if (Array.isArray(ring) && ring.length >= 4 && pointInRing(lon, lat, ring)) return true;
    }
  }
  return false;
}

function factionFullyConquered(f, byFaction) {
  if (!state.layer || !Array.isArray(state.layer.features)) return false;
  let total = 0;
  for (const feature of state.layer.features) {
    if (!feature || feature.subject !== f || !feature.raw) continue;
    for (const poly of feature.raw) {
      const outer = poly && poly[0];
      if (!Array.isArray(outer) || outer.length < 3) continue;
      total++;
      const c = ringCenter(outer);
      if (!conquestCoveredBy(byFaction, c[0], c[1])) return false;
    }
  }
  return total > 0;
}

function warSpoilCandidates() {
  const mine = activeFaction();
  if (!mine) return [];
  const all = new Set();
  for (const a of state.armies) if (a && a.faction) all.add(a.faction);
  if (state.layer) {
    for (const g of (state.layer.groups || [])) if (g && g.subject) all.add(g.subject);
    for (const f of (state.layer.features || [])) if (f && f.subject) all.add(f.subject);
  }
  const out = [];
  for (const f of all) {
    if (!f || f === mine || isRebelFaction(f) || areAllied(mine, f)) continue;
    const key = warKey(mine, f);
    const st = state.warSettlements && state.warSettlements[key];
    if (!areAtWar(mine, f) && !st) continue;
    const settled = warSettlement(key);
    if (settled.annexed && settled.reparations) continue;
    const armies = state.armies.filter((a) => a.faction === f).length;
    const conquered = armies === 0 ? false : factionFullyConquered(f, mine);
    if (armies === 0 || conquered) out.push({ faction: f, name: eraPolityName(f, state.currentYear), armies: armies, conquered: conquered, st: settled });
  }
  return out;
}

function renderWarSpoils() {
  const box = ui['war-spoils'];
  if (!box) return;
  const list = warSpoilCandidates();
  if (!list.length) { box.innerHTML = ''; box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  box.innerHTML = '<div class="spoils-title">战后处置 · 并入版图 / 战争赔款</div>' + list.map((c) => {
    const why = c.conquered ? '领土已全部占领' : '军队已全灭';
    const annexBtn = c.st.annexed ? '<span class="spoils-done">已并入版图</span>' : '<button class="spoils-annex" data-spoil-annex="' + esc(c.faction) + '">并入版图</button>';
    const payBtn = c.st.reparations ? '<span class="spoils-done">已收赔款</span>' : '<button data-spoil-reparations="' + esc(c.faction) + '">收取战争赔款（' + nf.format(WAR_REPARATIONS.money) + ' 金 · ' + nf.format(WAR_REPARATIONS.manpower) + ' 人力）</button>';
    return '<div class="spoils-row"><div class="spoils-info"><b>' + esc(c.name) + '</b><small>' + why + ' · ' + c.armies + ' 支军团残存</small></div>' +
      '<div class="spoils-actions">' + annexBtn + payBtn + '</div></div>';
  }).join('');
}

function annexDefeatedFaction(faction) {
  const mine = activeFaction();
  if (!mine || !faction) return;
  const key = warKey(mine, faction);
  const st = warSettlement(key);
  if (st.annexed) return;
  if (!state.layer) return;
  const color = eraColor(mine, state.currentYear) || '#d8b26a';
  let added = 0;
  for (const feature of state.layer.features) {
    if (!feature || feature.subject !== faction || !feature.raw) continue;
    for (const poly of feature.raw) {
      if (!Array.isArray(poly) || !Array.isArray(poly[0]) || poly[0].length < 3) continue;
      state.conquests.push({ owner: mine, color: color, fromFaction: faction, rings: poly, at: ringCenter(poly[0]), year: state.currentYear });
      added++;
    }
  }
  if (!added) { toast('没有可并入的领土。', 'war', 2600); return; }
  if (state.conquests.length > MAX_CONQUESTS) state.conquests.splice(0, state.conquests.length - MAX_CONQUESTS);
  state.map.setConquests(state.conquests);

  // 该国残军解除武装
  if (state.armies.some((a) => a.faction === faction)) {
    const removed = new Set(state.armies.filter((a) => a.faction === faction).map((a) => a.id));
    state.armies = state.armies.filter((a) => a.faction !== faction);
    state.map.setArmies(state.armies);
    if (state.selectedArmy && removed.has(state.selectedArmy.id)) clearSelection(true);
    renderMyArmies(true);
  }
  st.annexed = true;

  const nameMine = eraPolityName(mine, state.currentYear);
  const nameFoe = eraPolityName(faction, state.currentYear);
  state.wars.delete(key);
  if (!playerAtWar()) setGameMode('build', true);
  updateModeSwitchUI();
  addEvent(nameMine + ' 吞并 ' + nameFoe + '，其领土并入版图');
  worldBroadcast(nameMine + ' 吞并了 ' + nameFoe, 'win');
  toast('已并入版图：' + nameFoe, 'good', 3200);
  renderDiplomacy();
  renderPowerList();
  renderStats();
}

function collectWarReparations(faction) {
  const mine = activeFaction();
  if (!mine || !faction) return;
  const key = warKey(mine, faction);
  const st = warSettlement(key);
  if (st.reparations) return;
  const eco = ensureEconomy(mine);
  if (!eco) return;
  const foeEco = ensureEconomy(faction);
  if (foeEco) {
    foeEco.money = Math.max(0, (Number(foeEco.money) || 0) - WAR_REPARATIONS.money);
    foeEco.manpower = Math.max(0, (Number(foeEco.manpower) || 0) - WAR_REPARATIONS.manpower);
  }
  eco.money += WAR_REPARATIONS.money;
  eco.manpower += WAR_REPARATIONS.manpower;
  st.reparations = true;
  addEvent(eraPolityName(mine, state.currentYear) + ' 向 ' + eraPolityName(faction, state.currentYear) + ' 收取战争赔款：' + nf.format(WAR_REPARATIONS.money) + ' 金 · ' + nf.format(WAR_REPARATIONS.manpower) + ' 人力');
  toast('已收取战争赔款：' + nf.format(WAR_REPARATIONS.money) + ' 金 · ' + nf.format(WAR_REPARATIONS.manpower) + ' 人力', 'good', 3200);
  updateResourceUI();
  renderDiplomacy();
}

function checkWarSpoils() {
  if (!state.initialized) return;
  const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  if (state._spoilsAt && now - state._spoilsAt < 2500) return;
  state._spoilsAt = now;
  const list = warSpoilCandidates();
  const sig = list.map((c) => c.faction + (c.st.annexed ? 'A' : '') + (c.st.reparations ? 'R' : '')).join(',');
  if (sig !== state._spoilsSig) {
    state._spoilsSig = sig;
    if (list.length) toast('⚔ 战后处置：' + list.map((c) => c.name).join('、') + ' 已瓦解，可「并入版图」或「收取战争赔款」（外交面板）', 'good', 4600);
  }
  if (ui['diplomacy-panel'] && !ui['diplomacy-panel'].classList.contains('hidden')) renderWarSpoils();
}

function openDiplomacy() {
  if (!activeFaction()) return;
  if (state.deployMode) setDeployMode(false);
  closeTechTree();
  renderDiplomacy();
  ui['diplomacy-panel'].classList.remove('hidden');
  ui['diplomacy-panel'].setAttribute('aria-hidden', 'false');
}

function closeDiplomacy() {
  ui['diplomacy-panel'].classList.add('hidden');
  ui['diplomacy-panel'].setAttribute('aria-hidden', 'true');
}

function renderDiplomacy() {
  if (!ui['diplomacy-list']) return;
  const faction = activeFaction();
  if (!faction) {
    ui['diplomacy-summary'].textContent = '尚未掌握任何国家。';
    ui['diplomacy-list'].innerHTML = '';
    return;
  }
  const selfArmies = state.armies.filter((a) => a.faction === faction);
  const anchor = capitalFor(faction) || (selfArmies[0] ? [selfArmies[0].lon, selfArmies[0].lat] : null);
  const groups = new Map();
  for (const army of state.armies) {
    if (army.faction === faction || isRebelFaction(army.faction)) continue;
    let g = groups.get(army.faction);
    if (!g) {
      const center = capitalFor(army.faction) || [army.lon, army.lat];
      g = { faction: army.faction, name: eraPolityName(army.faction, state.currentYear), troops: 0, count: 0, center, distance: anchor ? getDistanceKm(anchor, center) : 0 };
      groups.set(army.faction, g);
    }
    g.troops += army.troops; g.count++;
  }
  const list = Array.from(groups.values()).sort((a, b) => a.distance - b.distance || b.troops - a.troops);
  const allies = allianceCount(faction);
  const _ecoNow = ensureEconomy(faction);
  ui['diplomacy-summary'].textContent = eraPolityName(faction, state.currentYear) + ' · 盟友 ' + allies + ' / ' + MAX_ALLIANCES + ' · 政治力量 ' + nf.format(Math.floor(_ecoNow ? _ecoNow.politics || 0 : 0)) + '（宣战 ' + WAR_DECLARE_COST + '）· 默认不交战，宣战后才能占领';
  const allyFactions = [];
  for (const key of state.alliances) {
    const parts = key.split('||');
    if (!parts.includes(faction)) continue;
    const other = parts[0] === faction ? parts[1] : parts[0];
    if (other) allyFactions.push(other);
  }
  ui['diplomacy-allies'].innerHTML = allyFactions.map((f) => '<span class="ally-chip">' + esc(eraPolityName(f, state.currentYear)) + '<button data-ally-faction="' + esc(f) + '">取消结盟</button></span>').join('');
  ui['diplomacy-list'].innerHTML = list.map((g) => {
    const allied = areAllied(faction, g.faction);
    const atWar = areAtWar(faction, g.faction);
    const disabled = !allied && allies >= MAX_ALLIANCES;
    const warBtn = allied ? '' : '<button data-war-faction="' + esc(g.faction) + '" class="' + (atWar ? 'atwar' : '') + '">' + (atWar ? '停战' : '宣战') + '</button>';
    return '<div class="diplomacy-row"><div><b>' + esc(g.name) + (atWar ? ' <em class="war-flag">⚔ 交战中</em>' : '') + '</b><small>' + num(g.distance) + ' km · ' + g.count + ' 支军团 · ' + num(g.troops) + ' 人</small></div>' +
      '<span class="diplomacy-actions">' + warBtn + '<button data-ally-faction="' + esc(g.faction) + '" class="' + (allied ? 'allied' : '') + '"' + (disabled ? ' disabled' : '') + '>' + (allied ? '取消结盟' : '结盟') + '</button></span></div>';
  }).join('');
  if (ui['war-target']) {
    const cur = ui['war-target'].value;
    ui['war-target'].innerHTML = '<option value="">— 选择要宣战的国家 —</option>' + list.filter((g) => !areAllied(faction, g.faction)).map((g) => '<option value="' + esc(g.faction) + '">' + esc(eraPolityName(g.faction, state.currentYear)) + (areAtWar(faction, g.faction) ? '（交战中）' : '') + '</option>').join('');
    if (cur && Array.from(ui['war-target'].options).some((o) => o.value === cur)) ui['war-target'].value = cur;
    if (ui['war-declare-btn']) ui['war-declare-btn'].disabled = (Number(_ecoNow && _ecoNow.politics) || 0) < WAR_DECLARE_COST;
  }
  renderWarSpoils();
}

function toggleAlliance(faction) {
  const self = activeFaction();
  if (!self || !faction || self === faction || isRebelFaction(faction)) return;
  const key = allianceKey(self, faction);
  if (state.alliances.has(key)) {
    state.alliances.delete(key);
    addEvent(eraPolityName(self, state.currentYear) + ' 与 ' + eraPolityName(faction, state.currentYear) + ' 解除同盟');
    toast('已解除与 ' + eraPolityName(faction, state.currentYear) + ' 的同盟。', '', 2600);
  } else {
    if (allianceCount(self) >= MAX_ALLIANCES) { toast('最多同时与 ' + MAX_ALLIANCES + ' 个国家结盟。', 'war', 2600); return; }
    state.alliances.add(key);
    addEvent(eraPolityName(self, state.currentYear) + ' 与 ' + eraPolityName(faction, state.currentYear) + ' 结盟');
    worldBroadcast(eraPolityName(self, state.currentYear) + ' 与 ' + eraPolityName(faction, state.currentYear) + ' 结盟', 'win');
    toast('已与 ' + eraPolityName(faction, state.currentYear) + ' 结盟。', 'good', 2600);
  }
  renderDiplomacy();
}

function bindDiplomacy() {
  ui['diplomacy-btn'].addEventListener('click', openDiplomacy);
  ui['diplomacy-close'].addEventListener('click', closeDiplomacy);
  const handleAlly = (e) => {
    const btn = e.target.closest('button[data-ally-faction]');
    if (btn) toggleAlliance(btn.dataset.allyFaction);
  };
  ui['diplomacy-list'].addEventListener('click', handleAlly);
  ui['diplomacy-allies'].addEventListener('click', handleAlly);
  ui['diplomacy-list'].addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-war-faction]');
    if (btn) toggleWar(btn.dataset.warFaction);
  });
  if (ui['mode-switch']) {
    ui['mode-switch'].addEventListener('click', (e) => {
      const b = e.target.closest('[data-gamemode]');
      if (b) setGameMode(b.dataset.gamemode);
    });
  }
  if (ui['war-declare-btn']) {
    ui['war-declare-btn'].addEventListener('click', () => {
      const self = activeFaction();
      const target = ui['war-target'] ? ui['war-target'].value : '';
      if (!self) return;
      if (!target) { toast('先在「宣战对象」下拉框里选择一个国家。', '', 2600); return; }
      if (areAtWar(self, target)) { toast('已经与 ' + eraPolityName(target, state.currentYear) + ' 交战中，可在下面列表里点「停战」。', '', 2600); return; }
      const eco = ensureEconomy(self);
      if (!eco || (Number(eco.politics) || 0) < WAR_DECLARE_COST) {
        toast('宣战需要 ' + nf.format(WAR_DECLARE_COST) + ' 政治力量（当前 ' + nf.format(Math.floor(eco ? eco.politics || 0 : 0)) + '）。', 'war', 3000);
        return;
      }
      const nm = eraPolityName(target, state.currentYear);
      if (typeof window.confirm === 'function' && !window.confirm('确定向 ' + nm + ' 宣战？将花费 ' + WAR_DECLARE_COST + ' 政治力量。')) return;
      toggleWar(target);
    });
  }
  if (ui['war-spoils']) {
    ui['war-spoils'].addEventListener('click', (e) => {
      const ab = e.target.closest('[data-spoil-annex]');
      if (ab) { annexDefeatedFaction(ab.dataset.spoilAnnex); return; }
      const rb = e.target.closest('[data-spoil-reparations]');
      if (rb) collectWarReparations(rb.dataset.spoilReparations);
    });
  }
  updateModeSwitchUI();
}

function openTechTree() {
  if (!activeFaction()) return;
  if (state.deployMode) setDeployMode(false);
  closeDiplomacy();
  renderTechTree();
  ui['tech-tree-panel'].classList.remove('hidden');
  ui['tech-tree-panel'].setAttribute('aria-hidden', 'false');
}

function closeTechTree() {
  ui['tech-tree-panel'].classList.add('hidden');
  ui['tech-tree-panel'].setAttribute('aria-hidden', 'true');
}

function renderTechTree() {
  if (!ui['tech-nodes']) return;
  const faction = activeFaction();
  if (!faction) {
    ui['tech-summary'].textContent = '尚未掌握任何国家。';
    ui['tech-nodes'].innerHTML = '';
    return;
  }
  const tech = ensureTechForFaction(faction);
  const eco = ensureEconomy(faction);
  const cap = techCapForYear(state.currentYear);
  const current = WEAPON_TIERS[Math.min(tech.level, WEAPON_TIERS.length - 1)];
  const next = tech.level + 1;
  const nextCost = next < WEAPON_TIERS.length ? techCost(next) : 0;
  ui['tech-summary'].textContent = cnName(faction) + ' · 当前装备「' + (current ? current.name : '—') + '」 · 金钱 ' + (eco ? nf.format(Math.floor(eco.money)) : '—') + (next < WEAPON_TIERS.length && next <= cap ? ' · 下一级 ' + nf.format(nextCost) + ' 金' : '');
  ui['tech-nodes'].innerHTML = WEAPON_TIERS.map((tier, i) => {
    const owned = i <= tech.level;
    const available = i === tech.level + 1 && i <= cap;
    const locked = i > cap;
    const cls = owned ? 'owned' : available ? 'available' : 'locked';
    let action = '';
    if (owned) action = '<span class="tech-status">已掌握</span>';
    else if (available) {
      const cost = techCost(i);
      const disabled = !eco || eco.money < cost;
      action = '<button class="tech-buy" data-tech-buy="' + i + '"' + (disabled ? ' disabled' : '') + '>' + nf.format(cost) + ' 金</button>';
    } else if (locked) action = '<span class="tech-status">' + formatYear(tier.from) + ' 解锁</span>';
    else action = '<span class="tech-status">需先研发前一级</span>';
    return '<div class="tech-node ' + cls + '"><i>' + (owned ? '✓' : i + 1) + '</i><div><h4>' + tier.name + '</h4><p>' + (i === 0 ? '最初级的军备' : '时代门槛 ' + formatYear(tier.from)) + '</p></div>' + action + '</div>';
  }).join('');
}

function buyTechNode(index) {
  const faction = activeFaction();
  if (!faction) return;
  const tech = ensureTechForFaction(faction);
  const eco = ensureEconomy(faction);
  const cap = techCapForYear(state.currentYear);
  if (index !== tech.level + 1) { toast('需要按时代顺序研发。', 'war'); return; }
  if (index > cap) { toast('这一级尚未在当前时代解锁。', 'war'); return; }
  const cost = techCost(index);
  if (!eco || eco.money < cost) { toast('金钱不足：还需要 ' + nf.format(cost - (eco ? Math.floor(eco.money) : 0)) + ' 金。', 'war', 2800); return; }
  eco.money -= cost;
  tech.level = index;
  addEvent(cnName(faction) + ' 研发出 ' + WEAPON_TIERS[index].name);
  toast('军备升级 · ' + WEAPON_TIERS[index].name, 'good', 3200);
  updateResourceUI();
  renderTechTree();
  refreshArmyPanel();
}

function researchSelectedTech() {
  openTechTree();
}

function polygonArea(ring) {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    area += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return Math.abs(area / 2);
}

function clipRingHalfPlane(ring, cut, dir) {
  const out = [];
  if (!Array.isArray(ring) || ring.length < 3) return out;
  const points = [];
  for (const p of ring) {
    if (!Array.isArray(p)) continue;
    const pt = [Number(p[0]), Number(p[1])];
    if (!Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) continue;
    if (!points.length || Math.abs(points[points.length - 1][0] - pt[0]) + Math.abs(points[points.length - 1][1] - pt[1]) > 1e-7) points.push(pt);
  }
  if (points.length > 2) {
    const first = points[0], last = points[points.length - 1];
    if (first[0] === last[0] && first[1] === last[1]) points.pop();
  }
  const d = (p) => (p[0] - cut[0]) * dir[0] + (p[1] - cut[1]) * dir[1];
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[j], b = points[i];
    const da = d(a), db = d(b);
    const ina = da <= 0, inb = db <= 0;
    if (ina) out.push(a);
    if (ina !== inb) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

function findNearestPolygon(faction, at, maxDist, excludeFaction, preferContaining) {
  if (!state.layer || !Array.isArray(state.layer.features)) return null;
  let best = null;
  for (const feature of state.layer.features) {
    if (!feature || !feature.raw) continue;
    if (faction && feature.subject !== faction) continue;
    if (excludeFaction && feature.subject === excludeFaction) continue;
    if (excludeFaction && areAllied(excludeFaction, feature.subject)) continue;
    const contains = preferContaining ? pointInRaw(feature.raw, at[0], at[1]) : false;
    for (const poly of feature.raw) {
      if (!Array.isArray(poly) || !Array.isArray(poly[0]) || poly[0].length < 3) continue;
      const center = ringCenter(poly[0]);
      const dist = getDistanceKm(at, center);
      if (dist > maxDist && !contains) continue;
      const score = contains ? -100000 + dist : dist;
      if (!best || score < best.score) best = { feature, poly, center, dist, contains, score };
    }
  }
  return best;
}

function captureTerritory(attacker, targetFaction, at, from) {
  if (!attacker || !at || attacker.naval) return null;
  // 己方基础领土不再重复占领；但己方征服区不能把整片地图误判为“已经控制”。
  if (pointInBaseControl(attacker.faction, at[0], at[1])) return null;
  let targetFactionName = targetFaction;
  const target = findNearestPolygon(targetFactionName, at, targetFactionName ? 1500 : 900, targetFactionName ? null : attacker.faction, !targetFactionName);
  if (!target) return null;
  if (!targetFactionName) targetFactionName = target.feature.subject;
  if (!targetFactionName || targetFactionName === attacker.faction || areAllied(attacker.faction, targetFactionName)) return null;
  if (!areAtWar(attacker.faction, targetFactionName)) return null; // 必须宣战才能占领他国领土
  let dx = at[0] - (from ? from[0] : at[0]);
  let dy = at[1] - (from ? from[1] : at[1]);
  if (Math.abs(dx) > 180) dx = dx > 0 ? dx - 360 : dx + 360;
  let len = Math.sqrt(dx * dx + dy * dy);
  if (len < 0.15) {
    dx = target.center[0] - at[0];
    dy = target.center[1] - at[1];
    len = Math.sqrt(dx * dx + dy * dy) || 1;
  }
  const dir = [dx / len, dy / len];
  const troopScale = clamp((Number(attacker.troops) || 0) / 100000, 0.25, 1.1);
  const depth = (targetFaction ? 0.85 : 0.5) * troopScale;
  const cut = [at[0] + dir[0] * depth, at[1] + dir[1] * depth];
  const clipped = clipRingHalfPlane(target.poly[0], cut, dir);
  let ring = compactRing(clipped);
  const controlScale = clamp((Number(attacker.troops) || 0) / 100000, 0.15, 1.05);
  if (controlScale < 0.999 && ring.length >= 4) {
    ring = compactRing(ring.map((p) => [at[0] + shortestLonDelta(Number(p[0]), at[0]) * controlScale, at[1] + (Number(p[1]) - at[1]) * controlScale]));
  }
  if (ring.length < 4 || polygonArea(ring) < 0.015) return null;
  const territory = {
    owner: attacker.faction,
    color: attacker.color,
    fromFaction: targetFactionName,
    rings: [ring],
    at: [Number(at[0].toFixed(3)), Number(at[1].toFixed(3))],
    year: state.currentYear
  };
  state.conquests.push(territory);
  if (state.conquests.length > MAX_CONQUESTS) state.conquests.shift();
  state.map.setConquests(state.conquests);
  return territory;
}

const worldBroadcastQueue = [];
let worldBroadcastTimer = 0;
let worldBroadcastVisible = false;

function worldBroadcast(text, kind) {
  if (!text || !ui['world-broadcast']) return;
  const last = worldBroadcastQueue[worldBroadcastQueue.length - 1];
  if (last && last.text === text) return;
  worldBroadcastQueue.push({ text, kind: kind || '' });
  if (worldBroadcastQueue.length > 6) worldBroadcastQueue.shift();
  if (!worldBroadcastVisible) showNextWorldBroadcast();
}

function showNextWorldBroadcast() {
  if (worldBroadcastVisible || !worldBroadcastQueue.length || !ui['world-broadcast']) return;
  const item = worldBroadcastQueue.shift();
  worldBroadcastVisible = true;
  const el = ui['world-broadcast'];
  el.classList.remove('win', 'loss', 'era', 'conquest');
  if (item.kind) el.classList.add(item.kind);
  ui['world-broadcast-text'].textContent = item.text;
  el.classList.add('show');
  clearTimeout(worldBroadcastTimer);
  worldBroadcastTimer = setTimeout(hideWorldBroadcast, 6800);
}

function hideWorldBroadcast() {
  if (!ui['world-broadcast']) return;
  ui['world-broadcast'].classList.remove('show');
  worldBroadcastVisible = false;
  clearTimeout(worldBroadcastTimer);
  if (worldBroadcastQueue.length) worldBroadcastTimer = setTimeout(showNextWorldBroadcast, 650);
}

let battleResultTimer = 0;

function showBattleResult(text, attackerWins, forcedTitle) {
  if (!ui['battle-result']) return;
  ui['battle-result-title'].textContent = forcedTitle || (attackerWins ? '破阵' : '击退敌人');
  ui['battle-result-text'].textContent = text;
  ui['battle-result'].classList.toggle('win', !!attackerWins);
  ui['battle-result'].classList.toggle('loss', !attackerWins);
  ui['battle-result'].classList.add('show');
  clearTimeout(battleResultTimer);
  battleResultTimer = setTimeout(hideBattleResult, 4600);
}

function hideBattleResult() {
  if (!ui['battle-result']) return;
  ui['battle-result'].classList.remove('show');
  clearTimeout(battleResultTimer);
}

let combatTimer = null;

function startCombatLoop() {
  if (combatTimer) return;
  combatTimer = setInterval(combatTick, COMBAT_TICK_MS);
}

function beginCombatContact(a, b) {
  if (!a || !b) return;
  if (!areAtWar(a.faction, b.faction)) return;
  const first = a.status !== '交战中' && b.status !== '交战中';
  a.status = '交战中';
  b.status = '交战中';
  if (first) {
    addEvent(a.shortTitle + ' 与 ' + b.shortTitle + ' 在 ' + coordText((a.lon + b.lon) / 2, (a.lat + b.lat) / 2) + ' 交战');
  }
}

function moraleCombatFactor(morale) {
  return 0.6 + clamp(Number(morale) || 0, 0, 100) / 125;
}

function combatPowerOf(army) {
  if (!army) return 0;
  const tech = ensureTechForFaction(army.faction);
  const techMul = 1 + Math.max(0, tech.level) * 0.06;
  return Math.max(1, army.troops) * moraleCombatFactor(army.morale) * techMul * (Number(army.weight) || 1);
}

function aiShouldRetreat(army, enemy) {
  if (!army || !enemy) return false;
  const mine = combatPowerOf(army);
  const theirs = combatPowerOf(enemy);
  if (army.troops < 1500) return true;
  if (mine < theirs * 0.68) return true;
  if (army.morale < 28 && mine < theirs * 1.15) return true;
  return false;
}

function findRetreatTarget(army, enemy) {
  const from = [army.lon, army.lat];
  const naval = !!army.naval;
  const awayLon = from[0] - enemy.lon;
  const awayLat = from[1] - enemy.lat;
  const baseAngle = Math.atan2(awayLat, awayLon);
  let best = null;
  const offsets = [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35, Math.PI];
  for (const distance of [4, 6, 9, 13]) {
    for (const offset of offsets) {
      const angle = baseAngle + offset;
      const cosLat = Math.max(0.35, Math.cos(from[1] * Math.PI / 180));
      const lon = ((from[0] + Math.cos(angle) * distance / cosLat + 180) % 360 + 360) % 360 - 180;
      const lat = clamp(from[1] + Math.sin(angle) * distance, -78, 80);
      if (naval ? isLandAt(lon, lat) : !isLandAt(lon, lat)) continue;
      if (getDistanceKm([lon, lat], [enemy.lon, enemy.lat]) < 450) continue;
      const own = pointInOwnControl(army.faction, lon, lat);
      const nearestEnemy = state.armies
        .filter((x) => x.faction !== army.faction && !areAllied(army.faction, x.faction) && !!x.naval === naval)
        .reduce((min, x) => Math.min(min, getDistanceKm([lon, lat], [x.lon, x.lat])), Infinity);
      if (nearestEnemy < 320) continue;
      const score = distance + (own ? -3 : 0) + nearestEnemy / 500;
      if (!best || score < best.score) best = { target: [lon, lat], score };
    }
  }
  return best ? best.target : null;
}

function aiTryRetreat(army, enemy) {
  const now = performance.now();
  if (!army || !enemy || isHumanFaction(army.faction)) return false;
  if (now < (army.retreatCooldownUntil || 0)) return false;
  const target = findRetreatTarget(army, enemy);
  if (!target) return false;
  if (!startMarch(army, target, false, true)) return false;
  army.retreating = true;
  army.retreatUntil = now + 9000;
  army.retreatCooldownUntil = now + 22000;
  addEvent((isHumanFaction(enemy.faction) ? 'AI · ' : '') + army.shortTitle + ' 判断不敌，脱离战斗后撤');
  return true;
}

function combatTick() {
  if (state.cardBattle?.active) return;
  if (!state.initialized || !state.playing || document.hidden) return;
  const armies = state.armies;
  if (armies.length < 2) return;
  const engaged = new Set();
  const pairs = [];
  const now = performance.now();
  for (const army of state.armies) {
    if (army.retreating && now > (army.retreatUntil || 0)) army.retreating = false;
  }
  for (let i = 0; i < armies.length; i++) {
    for (let j = i + 1; j < armies.length; j++) {
      const a = armies[i], b = armies[j];
      if (a.faction === b.faction || areAllied(a.faction, b.faction)) continue;
      if (!areAtWar(a.faction, b.faction)) continue; // 默认和平：只有宣战的国家才会交战
      if (getDistanceKm([a.lon, a.lat], [b.lon, b.lat]) > COMBAT_RANGE_KM) continue;
      if (!(a.status === '交战中' || b.status === '交战中' || a.march || b.march)) continue;
      if (a.retreating || b.retreating) continue;
      pairs.push([a, b]);
    }
  }
  for (const [a, b] of pairs) {
    if (!state.armies.includes(a) || !state.armies.includes(b)) continue;
    if (aiShouldRetreat(a, b) && aiTryRetreat(a, b)) continue;
    if (aiShouldRetreat(b, a) && aiTryRetreat(b, a)) continue;
    beginCombatContact(a, b);
    applyCombatDamage(a, b);
    engaged.add(a.id);
    engaged.add(b.id);
    if (a.troops <= 100 || b.troops <= 100) {
      const aScore = a.troops + a.morale * 8;
      const bScore = b.troops + b.morale * 8;
      const winner = aScore >= bScore ? a : b;
      const loser = winner === a ? b : a;
      endCombat(winner, loser, [(a.lon + b.lon) / 2, (a.lat + b.lat) / 2]);
    }
  }
  for (const army of state.armies) {
    if (army.status !== '交战中' || engaged.has(army.id)) continue;
    if (army.march) {
      const sea = Number(army.march.seaKm) || 0;
      army.status = army.march.remote ? (sea > 20 ? '友军航渡' : '友军行军') : (sea > 20 ? '航渡中' : '行军中');
    } else {
      army.status = army.ambush ? '伏击中' : '驻守';
    }
    army.combatEventRolled = false;
    army.ambushUsed = false;
    army.ambushBoostUntil = 0;
  }
  if (engaged.size) refreshArmyPanel();
}

function triggerCombatEvent(a, b) {
  const roll = Math.random();
  const human = isHumanFaction(a.faction) || isHumanFaction(b.faction);
  const weightA = Math.max(0.1, Number(a.weight) || 1);
  const weightB = Math.max(0.1, Number(b.weight) || 1);
  const totalWeight = weightA + weightB;
  const pickStrong = () => (Math.random() < weightA / totalWeight ? a : b);
  const pickWeak = () => (Math.random() < weightB / totalWeight ? a : b);
  let text = '';
  if (roll < 0.34) {
    const victim = pickWeak();
    const loss = Math.max(80, Math.round(victim.troops * (0.06 + Math.random() * 0.05)));
    victim.troops = Math.max(0, victim.troops - loss);
    victim.morale = Math.max(0, victim.morale - 10);
    text = victim.shortTitle + ' 军中发生叛逃，损失 ' + num(loss) + ' 人';
  } else if (roll < 0.67) {
    const victim = pickWeak();
    const loss = Math.max(60, Math.round(victim.troops * (0.04 + Math.random() * 0.05)));
    victim.troops = Math.max(0, victim.troops - loss);
    victim.morale = Math.max(0, victim.morale - 6);
    text = '夜间营地遭袭，' + victim.shortTitle + ' 损失 ' + num(loss) + ' 人';
  } else {
    const winner = pickStrong();
    const gain = Math.max(100, Math.round(winner.troops * 0.04));
    winner.troops = Math.min(200000, winner.troops + gain);
    winner.morale = Math.min(100, winner.morale + 5);
    text = winner.shortTitle + ' 抓住战机，士气上升并补充 ' + num(gain) + ' 人';
  }
  addEvent('战场事件 · ' + text);
  if (human) {
    toast('战场事件 · ' + text, 'war', 3200);
    if (state.selectedArmy) renderArmyPanel();
  }
}

function applyCombatDamage(a, b) {
  const now = performance.now();
  const techA = techMultiplier(a.faction);
  const techB = techMultiplier(b.faction);
  const weightA = Number(a.weight) || 1;
  const weightB = Number(b.weight) || 1;
  let powerA = Math.max(1, a.troops) * moraleCombatFactor(a.morale) * techA * weightA * fortCombatMultiplier(a) * cityDefenseMultiplier(a);
  let powerB = Math.max(1, b.troops) * moraleCombatFactor(b.morale) * techB * weightB * fortCombatMultiplier(b) * cityDefenseMultiplier(b);
  if (a.ambush && !a.ambushUsed) {
    const zone = terrainAt(a.lon, a.lat);
    a.ambushUsed = true;
    a.ambushBoostUntil = now + 3000;
    addEvent(a.shortTitle + (zone && zone.type === 'plateau' ? ' 在高原发动伏击' : ' 发动伏击'));
  }
  if (b.ambush && !b.ambushUsed) {
    const zone = terrainAt(b.lon, b.lat);
    b.ambushUsed = true;
    b.ambushBoostUntil = now + 3000;
    addEvent(b.shortTitle + (zone && zone.type === 'plateau' ? ' 在高原发动伏击' : ' 发动伏击'));
  }
  if (a.ambushBoostUntil && now < a.ambushBoostUntil) powerA *= 2;
  if (b.ambushBoostUntil && now < b.ambushBoostUntil) powerB *= 2;
  const shareA = powerB / (powerA + powerB);
  const shareB = powerA / (powerA + powerB);
  const rateA = clamp(0.012 + shareA * 0.052, 0.012, 0.062);
  const rateB = clamp(0.012 + shareB * 0.052, 0.012, 0.062);
  const lossA = Math.max(25, Math.round(a.troops * rateA));
  const lossB = Math.max(25, Math.round(b.troops * rateB));
  a.troops = Math.max(0, a.troops - lossA);
  b.troops = Math.max(0, b.troops - lossB);
  a.morale = Math.max(0, a.morale - (0.5 + shareA * 1.5));
  b.morale = Math.max(0, b.morale - (0.5 + shareB * 1.5));
  a.status = '交战中';
  b.status = '交战中';
  if (!a.combatEventRolled && !b.combatEventRolled) {
    a.combatEventRolled = true;
    b.combatEventRolled = true;
    if (Math.random() < 1 / 3) triggerCombatEvent(a, b);
  }
  if (isHumanFaction(a.faction) || isHumanFaction(b.faction)) {
    state.map.addEffect({
      kind: 'battle', lon: (a.lon + b.lon) / 2, lat: (a.lat + b.lat) / 2,
      dur: 1250, color: a.color, text: '交战中'
    });
  }
}

function endCombat(winner, loser, at) {
  if (!winner || !loser || winner.id === loser.id) return;
  const loserAt = [loser.lon, loser.lat];
  const liberated = liberateOwnTerritory(winner, loserAt);
  const territory = liberated ? null : captureTerritory(winner, loser.faction, loserAt, [winner.lon, winner.lat]);
  loser.troops = 0;
  state.armies = state.armies.filter((a) => a.id !== loser.id);
  state.map.setArmies(state.armies);
  if (state.selectedArmy && state.selectedArmy.id === loser.id) clearSelection(true);
  const text = winner.shortTitle + ' 在 ' + coordText(loserAt[0], loserAt[1]) + ' 全歼 ' + loser.shortTitle;
  addEvent((!isHumanFaction(winner.faction) && !isHumanFaction(loser.faction) ? 'AI · ' : '') + text);
  state.map.addEffect({ kind: 'battle', lon: at[0], lat: at[1], dur: 2600, color: winner.color, text: '全歼' });
  const playerWon = isHumanFaction(winner.faction);
  const involved = playerWon || isHumanFaction(loser.faction);
  if (involved) showBattleResult(text, playerWon, playerWon ? '全歼' : '全军覆没');
  const major = involved || winner.troops >= 30000 || !!territory;
  if (major) worldBroadcast(text, !involved || playerWon ? 'win' : 'loss');
  const payload = {
    faction: winner.faction, enemyFaction: loser.faction,
    attackerId: winner.id, defenderId: loser.id, winner: 'attacker',
    attackerTroops: winner.troops, defenderTroops: 0,
    at: [winner.lon, winner.lat], defenderPos: loserAt,
    location: at, territory: territory, ai: !isHumanFaction(winner.faction) && !isHumanFaction(loser.faction),
    major: major, eliminatedId: loser.id, text: text
  };
  if (state.netStatus === 'online' && state.room) state.net.send({ type: 'battle', payload: payload });
  renderStats();
  renderPowerList();
  refreshArmyPanel();
  renderMyArmies(true);
}

function resolveBattle(attacker, defender, at, from) {
  const powerA = attacker.troops * (0.9 + Math.random() * 0.2) * (1 + (attacker.morale - 80) / 500);
  const powerD = defender.troops * (0.9 + Math.random() * 0.2) * (1 + (defender.morale - 80) / 500) * 1.05;
  const attackerWins = powerA > powerD;
  const aiBattle = !isHumanFaction(attacker.faction) && !isHumanFaction(defender.faction);
  const battlePoint = [(attacker.lon + defender.lon) / 2, (attacker.lat + defender.lat) / 2];
  let territory = null;
  let defenderPos = [defender.lon, defender.lat];
  let attackerPos = [attacker.lon, attacker.lat];
  if (attackerWins) {
    const lossA = Math.round(attacker.troops * (0.08 + Math.random() * 0.1));
    const lossD = Math.round(defender.troops * (0.3 + Math.random() * 0.16));
    attacker.troops = Math.max(1200, attacker.troops - lossA);
    defender.troops = Math.max(900, defender.troops - lossD);
    attacker.morale = Math.min(100, attacker.morale + 5);
    defender.morale = Math.max(20, defender.morale - 18);
    defenderPos = moveAway(defender.lon, defender.lat, attacker.lon, attacker.lat, 2.3);
    defender.lon = defenderPos[0];
    defender.lat = defenderPos[1];
    defender.status = '败退';
    territory = captureTerritory(attacker, defender.faction, at, from);
  } else {
    const lossA = Math.round(attacker.troops * (0.3 + Math.random() * 0.15));
    const lossD = Math.round(defender.troops * (0.08 + Math.random() * 0.09));
    attacker.troops = Math.max(900, attacker.troops - lossA);
    defender.troops = Math.max(1200, defender.troops - lossD);
    attacker.morale = Math.max(20, attacker.morale - 16);
    defender.morale = Math.min(100, defender.morale + 4);
    attackerPos = moveAway(attacker.lon, attacker.lat, defender.lon, defender.lat, 2.1);
    attacker.lon = attackerPos[0];
    attacker.lat = attackerPos[1];
    attacker.status = '败退';
  }
  attacker.lon = attackerPos[0];
  attacker.lat = attackerPos[1];
  state.map.addEffect({
    kind: 'battle', lon: battlePoint[0], lat: battlePoint[1], dur: 2600,
    color: attackerWins ? attacker.color : defender.color,
    text: attackerWins ? '破阵' : '却敌'
  });
  const resultText = attackerWins
    ? attacker.shortTitle + ' 在 ' + coordText(at[0], at[1]) + ' 击败 ' + defender.shortTitle
    : defender.shortTitle + ' 击退了 ' + attacker.shortTitle;
  addEvent((aiBattle ? 'AI · ' : '') + resultText);
  if (!aiBattle) showBattleResult(resultText, attackerWins);
  const totalTroops = attacker.troops + defender.troops;
  const major = isHumanFaction(attacker.faction) || isHumanFaction(defender.faction) || totalTroops >= 40000 || (!!territory && totalTroops >= 26000);
  if (major) worldBroadcast(resultText, attackerWins ? 'win' : 'loss');
  const payload = {
    faction: attacker.faction, enemyFaction: defender.faction, attackerId: attacker.id, defenderId: defender.id, winner: attackerWins ? 'attacker' : 'defender',
    attackerTroops: attacker.troops, defenderTroops: defender.troops,
    at: attackerPos, defenderPos: defenderPos, location: battlePoint,
    territory: territory, ai: aiBattle, major: major, text: resultText
  };
  if (state.netStatus === 'online' && state.room) state.net.send({ type: 'battle', payload: payload });
  if (isHumanFaction(attacker.faction)) selectArmy(attacker);
  else refreshArmyPanel();
}

function segmentIntersectionT(a, b, c, d) {
  const rx = b[0] - a[0], ry = b[1] - a[1];
  const sx = d[0] - c[0], sy = d[1] - c[1];
  const denom = rx * sy - ry * sx;
  if (Math.abs(denom) < 1e-12) return null;
  const qx = c[0] - a[0], qy = c[1] - a[1];
  const t = (qx * sy - qy * sx) / denom;
  const u = (qx * ry - qy * rx) / denom;
  if (t <= 0 || t >= 1 || u < 0 || u > 1) return null;
  return t;
}

function findRiverCrossings(from, to, army) {
  if (!state.rivers || !state.rivers.length) return [];
  const refLon = from[0];
  const toLon = refLon + (((to[0] - refLon + 540) % 360 + 360) % 360 - 180);
  const A = [refLon, from[1]];
  const B = [toLon, to[1]];
  const hits = [];
  for (const river of state.rivers) {
    for (const line of river.lines || []) {
      if (!Array.isArray(line) || line.length < 2) continue;
      let prev = null;
      for (const pt of line) {
        if (!Array.isArray(pt)) continue;
        const lon = refLon + (((pt[0] - refLon + 540) % 360 + 360) % 360 - 180);
        const cur = [lon, Number(pt[1])];
        if (prev) {
          if (Math.abs(cur[0] - prev[0]) < 90) {
            const t = segmentIntersectionT(A, B, prev, cur);
            if (t !== null && t > 0.025 && t < 0.985) {
              const clon = A[0] + (B[0] - A[0]) * t;
              const clat = A[1] + (B[1] - A[1]) * t;
              hits.push({ t: t, name: river.zh || river.name || '河流', river: river.name || '', lon: clon, lat: clat, own: !!(army && pointInOwnControl(army.faction, clon, clat)) });
            }
          }
        }
        prev = cur;
      }
      if (hits.length > 120) break;
    }
    if (hits.length > 120) break;
  }
  hits.sort((a, b) => a.t - b.t);
  const out = [];
  for (const hit of hits) {
    const last = out[out.length - 1];
    if (last && Math.abs(last.t - hit.t) < 0.04) continue;
    out.push(hit);
    if (out.length >= 4) break;
  }
  return out;
}

function processRiverCrossings() {
  if (!state.initialized) return;
  const now = performance.now();
  for (const army of state.armies) {
    const m = army.march;
    if (!m || !m.crossings || !m.crossings.length) continue;
    const p = clamp((now - m.t0) / m.dur, 0, 1);
    applyPendingRiverCrossings(army, easeInOutCubic(p));
  }
}

function applyPendingRiverCrossings(army, q) {
  const m = army.march;
  if (!m || !m.crossings || !m.crossings.length) return;
  for (const c of m.crossings) {
    if (c.done || q < c.t) continue;
    c.done = true;
    if (!c.own) applyRiverAttrition(army, c);
  }
}

function applyRiverAttrition(army, crossing) {
  const seed = subjectSeed(army.faction + '|' + crossing.name + '|' + Number(crossing.t).toFixed(3));
  const lossPct = 0.03 + (seed % 45) / 1000;
  const loss = Math.max(25, Math.round(army.troops * lossPct));
  army.troops = Math.max(100, army.troops - loss);
  const moraleLoss = 6 + (seed % 5);
  army.morale = Math.max(10, army.morale - moraleLoss);
  const ai = !isHumanFaction(army.faction);
  const text = army.shortTitle + ' 渡过 ' + crossing.name + '，损失 ' + num(loss) + ' 兵，士气 -' + moraleLoss;
  addEvent((ai ? 'AI · ' : '') + text);
  if (!ai || (state.selectedArmy && state.selectedArmy.id === army.id)) toast(text, 'war', 3000);
  state.map.addEffect({ kind: 'river', lon: army.lon, lat: army.lat, color: '#77bcc8', text: '渡河 -' + num(loss), dur: 1900 });
  refreshArmyPanel();
}

function refreshArmyPanel() {
  if (state.selectedArmy) renderArmyPanel();
}

function renderArmyPanel() {
  const a = state.selectedArmy;
  if (!a) { clearSelectionUI(); return; }
  applyPanelState();
  ui['hint-panel'].classList.add('hidden');
  ui['army-period'].textContent = formatYearShort(a.year || state.snapshotYear);
  ui['army-swatch'].style.background = a.color;
  ui['army-faction'].textContent = a.factionCn + ' · ' + a.faction;
  ui['army-title'].textContent = a.title;
  ui['army-troops'].textContent = num(a.troops);
  ui['army-morale'].textContent = Math.round(a.morale) + '%';
  ui['army-morale-bar'].style.width = clamp(a.morale, 0, 100) + '%';
  const supplying = armyInSupplyArea(a);
  ui['army-supply'].classList.toggle('hidden', !supplying);
  if (supplying) {
    const max = Math.round(a.maxTroops || a.troops);
    ui['army-supply-text'].textContent = (a.troops >= max - 1 && a.morale >= 99.5) ? '补给已满' : (a.march ? '行军补给中' : '自动补给中');
  }
  const tech = ensureTechForFaction(a.faction);
  const cap = techCapForYear(state.currentYear);
  if (tech) {
    const tier = WEAPON_TIERS[Math.min(tech.level, WEAPON_TIERS.length - 1)];
    ui['army-tech-name'].textContent = tier ? tier.name : '—';
    if (tech.level >= cap) ui['army-tech-points'].textContent = '本时代已到顶';
    else ui['army-tech-points'].textContent = '下一级 ' + nf.format(techCost(tech.level + 1)) + ' 金';
    ui['army-tech-research'].disabled = false;
    ui['army-tech-research'].textContent = '科技树';
  }
  const cmd = canCommand(a);
  const human = isHumanFaction(a.faction);
  if (a.march) {
    const sea = Number(a.march.seaKm) || 0;
    ui['army-status'].textContent = a.march.remote ? (sea > 20 ? '友军航渡' : '友军行军') : (sea > 20 ? '航渡中' : '行军中');
    const upcoming = (a.march.crossings || []).filter((c) => !c.done && !c.own);
    ui['army-order'].textContent = '正在前往 ' + coordText(a.march.to[0], a.march.to[1]) + '。抵达后将自动判定遭遇战。' + (sea > 20 ? (a.naval ? ' 海上航行 ' + Math.round(sea) + ' km，速度与陆军相同。' : ' 含海上航渡 ' + Math.round(sea) + ' km，速度为陆地的 1/3。') : '') + (upcoming.length ? ' 路线将渡过 ' + upcoming.map((c) => c.name).join('、') + '，渡河会减员。' : '');
  } else {
    ui['army-status'].textContent = a.status || '驻守';
    ui['army-order'].textContent = cmd
      ? '点击地图任意位置，下达行军命令。抵达敌军附近将自动交战。'
      : (state.room ? '此军团由另一位统帅节制。你可以观察它的动向，但不能下达命令。' : '此军团由 AI 控制。你可以在单机模式中接管这个国家。');
  }
  ui['army-badge'].textContent = cmd ? '受你节制' : (state.room ? (human ? '他国统帅' : 'AI 控制') : 'AI 控制');
  ui['army-badge'].classList.toggle('locked', !cmd);
  ui['army-lock'].classList.toggle('hidden', cmd);
  ui['army-lock'].textContent = cmd ? '' : (state.room ? '此军团由其他统帅节制' : '此军团由 AI 控制。接管后，你的旧国家将交由 AI。');
  ui['army-takeover'].classList.toggle('hidden', cmd || !!state.room);
  ui['army-focus'].disabled = false;
  ui['army-stop'].classList.toggle('hidden', !cmd || !a.march);
  if (ui['army-claim']) {
    ui['army-claim'].classList.toggle('hidden', !cmd || a.naval || !!a.march);
    ui['army-claim'].textContent = state.claimMode ? '结束划线' : '划线占领';
    ui['army-claim'].classList.toggle('active', !!state.claimMode);
  }
  ui['army-ambush'].classList.toggle('hidden', !cmd);
  ui['army-ambush'].textContent = a.ambush ? '解除伏击' : '设伏';
  ui['army-explore'].classList.toggle('hidden', !cmd || !a.naval || a.troops < 12000);
  const ownFort = nearestOwnFort(a);
  const nextFortLevel = ownFort ? ownFort.level + 1 : 1;
  ui['army-fort'].classList.toggle('hidden', !cmd || a.naval || a.march || nextFortLevel > 3);
  ui['army-fort'].textContent = ownFort ? '升级工事 Lv' + nextFortLevel : '修建工事';
  ui['army-fort-remove'].classList.toggle('hidden', !cmd || !ownFort);
  ui['army-card'].classList.toggle('hidden', !cmd);
  ui['army-colony'].classList.toggle('hidden', !cmd || !a.explorer);
  ui['army-develop'].classList.toggle('hidden', !cmd || !a.explorer);
  const recruitEco = ensureEconomy(a.faction);
  const canRecruit = cmd && recruitEco && recruitEco.money >= RECRUIT_COST_MONEY && recruitEco.manpower >= RECRUIT_COST_MANPOWER;
  ui['army-recruit'].disabled = !canRecruit;
  ui['army-recruit'].style.opacity = canRecruit ? '1' : '0.38';
  ui['army-recruit'].title = '征兵需要 ' + nf.format(RECRUIT_COST_MONEY) + ' 金和 ' + nf.format(RECRUIT_COST_MANPOWER) + ' 人力';
  ui['mode-banner'].classList.toggle('hidden', !cmd);
  if (cmd) ui['mode-text'].textContent = state.claimMode
    ? '划线占领 · 拖一条线或绕一圈 · 只并入与己方控制区相连、且不在敌军强控区内的陆地 · Esc 结束'
    : (a.march ? '正在前往 ' + coordText(a.march.to[0], a.march.to[1]) : '点击地图或敌军军队图标行军 · 点自己的军队图标取消');
  state.map.selectedFaction = a.faction;
  state.map.commandAllowed = cmd;
  state.map.needsDraw = true;
}

function bindArmyPanel() {
  ui['army-cancel'].addEventListener('click', () => clearSelection());
  ui['army-stop'].addEventListener('click', () => { if (state.selectedArmy) stopArmyMarch(state.selectedArmy); });
  if (ui['army-claim']) ui['army-claim'].addEventListener('click', () => setClaimMode(!state.claimMode));
  ui['army-ambush'].addEventListener('click', () => { if (state.selectedArmy) toggleAmbush(state.selectedArmy.id); });
  ui['army-explore'].addEventListener('click', () => { if (state.selectedArmy) detachExplorer(state.selectedArmy); });
  ui['army-colony'].addEventListener('click', () => { if (state.selectedArmy) foundColony(state.selectedArmy); });
  ui['army-fort'].addEventListener('click', () => { if (state.selectedArmy) buildFort(state.selectedArmy); });
  ui['army-fort-remove'].addEventListener('click', () => { if (state.selectedArmy) removeFort(state.selectedArmy); });
  ui['army-card'].addEventListener('click', () => { if (state.selectedArmy) startCardBattle(state.selectedArmy); });
  ui['army-develop'].addEventListener('click', () => { if (state.selectedArmy) developRegion(state.selectedArmy); });
  ui['army-focus'].addEventListener('click', () => {
    if (!state.selectedArmy) return;
    const a = state.selectedArmy;
    state.map.flyTo(a.lon, a.lat, Math.max(2.4, state.map.zoom), 750);
    state.map.addEffect({ kind: 'ping', lon: a.lon, lat: a.lat, color: a.color });
  });
  ui['army-tech-research'].addEventListener('click', researchSelectedTech);
  ui['tech-tree-close'].addEventListener('click', closeTechTree);
  ui['tech-nodes'].addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tech-buy]');
    if (btn) buyTechNode(Number(btn.dataset.techBuy));
  });
  ui['army-recruit'].addEventListener('click', () => {
    const a = state.selectedArmy;
    if (!a) return;
    if (!canCommand(a)) { toast('此军团受另一位统帅节制', 'war'); return; }
    const eco = ensureEconomy(a.faction);
    if (!eco || eco.money < RECRUIT_COST_MONEY || eco.manpower < RECRUIT_COST_MANPOWER) {
      toast('征兵需要 ' + nf.format(RECRUIT_COST_MONEY) + ' 金和 ' + nf.format(RECRUIT_COST_MANPOWER) + ' 人力。', 'war', 3000);
      return;
    }
    const add = Math.round(a.maxTroops * 0.08 / 100) * 100;
    if (add <= 0 || a.troops >= 200000) { toast('这支军团已经达到兵力上限。', '', 2200); return; }
    eco.money -= RECRUIT_COST_MONEY;
    eco.manpower -= RECRUIT_COST_MANPOWER;
    a.troops = Math.min(200000, a.troops + add);
    a.maxTroops = Math.max(a.maxTroops, Math.min(200000, a.troops));
    a.morale = Math.min(100, a.morale + 3);
    addEvent(a.shortTitle + ' 征募新兵 ' + num(add) + ' 人');
    toast(a.shortTitle + ' 补充了 ' + num(add) + ' 名新兵。', 'good', 2200);
    recordRecruit(a.faction);
    updateResourceUI();
    renderArmyPanel();
  });
  ui['mode-exit'].addEventListener('click', () => { if (state.deployMode) setDeployMode(false); else clearSelection(); });
  ui['army-takeover'].addEventListener('click', () => {
    if (!state.selectedArmy || state.room) return;
    setPlayerFaction(state.selectedArmy.faction);
  });
}

/* -------------------------------------------------- campaign reset */
function resetCampaign() {
  state.rebuildArmies = true;
  state.conquests = [];
  state.tech = new Map();
  state.economy = new Map();
  state.alliances = new Set();
  state.wars = new Set();
  state.warMode = false;
  state.warSettlements = {};
  state._spoilsSig = '';
  state._spoilsAt = 0;
  document.body.classList.remove('war-mode');
  document.body.classList.add('build-mode');
  if (state.map) { state.map.setArmyVisibility(false); state.map.capitalClickable = true; }
  state.ports = [];
  state.forts = [];
  state.cities = [];
  state.routes = [];
  if (state.map) { state.map.setPorts([]); state.map.setForts([]); state.map.setCustomCities([]); }
  state.recruitTimes = new Map();
  state.deployMode = false;
  state.mergeSourceId = null;
  closeRenameArmy();
  closeDiplomacy();
  if (state.map) state.map.deployMode = false;
  closeTechTree();
  state.deployMode = false;
  state.economyLast = performance.now();
  updateResourceUI();
  state.sessionEvents = [];
  state.map.setConquests([]);
  state.map.addEffect({ kind: 'ping', lon: state.map.lon, lat: state.map.lat, color: '#d9b26b' });
  clearSelection(true);
  const y = state.currentYear;
  state.snapshotYear = null;
  state.map.setYear(y, true);
  renderEvents();
  toast('历史线已重置，所有军团回到这个时代的起点。', 'good', 3600);
}

/* -------------------------------------------------- drawer + help */
function bindDrawer() {
  ui['settings-btn'].addEventListener('click', () => openDrawer('display'));
  ui['saves-btn'].addEventListener('click', () => openDrawer('save'));
  ui['settings-close'].addEventListener('click', closeDrawer);
  ui['drawer-scrim'].addEventListener('click', closeDrawer);
  document.querySelectorAll('.settings-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.settings-tab').forEach((t) => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + tab.dataset.tab));
      if (tab.dataset.tab === 'save') renderSaveList();
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.body.classList.contains('hud-hidden')) { setHUD(false); return; }
      if (state.commandTargeting) { cancelCommandTargeting(); return; }
      if (state.claimMode) { setClaimMode(false); return; }
      if (state.deployMode) { setDeployMode(false); return; }
      if (!ui['diplomacy-panel'].classList.contains('hidden')) { closeDiplomacy(); return; }
      if (!ui['tech-tree-panel'].classList.contains('hidden')) { closeTechTree(); return; }
      if (!ui['help-overlay'].classList.contains('hidden')) closeHelp();
      else if (ui['settings-drawer'].classList.contains('open')) closeDrawer();
      else if (state.selectedArmy) clearSelection();
    }
  });
}

function openDrawer(tab) {
  if (state.hudHidden) setHUD(false);
  if (tab) {
    const t = document.querySelector('.settings-tab[data-tab="' + tab + '"]');
    if (t) t.click();
  }
  ui['settings-drawer'].classList.add('open');
  ui['drawer-scrim'].classList.add('open');
  ui['settings-drawer'].setAttribute('aria-hidden', 'false');
  ui['settings-btn'].setAttribute('aria-expanded', 'true');
}

function closeDrawer() {
  ui['settings-drawer'].classList.remove('open');
  ui['drawer-scrim'].classList.remove('open');
  ui['settings-drawer'].setAttribute('aria-hidden', 'true');
  ui['settings-btn'].setAttribute('aria-expanded', 'false');
}

function bindHelp() {
  ui['help-btn'].addEventListener('click', openHelp);
  ui['guide-link'].addEventListener('click', openHelp);
  ui['help-close'].addEventListener('click', closeHelp);
  ui['help-overlay'].addEventListener('click', (e) => { if (e.target === ui['help-overlay']) closeHelp(); });
}
function openHelp() { ui['help-overlay'].classList.remove('hidden'); }
function closeHelp() { ui['help-overlay'].classList.add('hidden'); }

/* -------------------------------------------------- HUD + saves */
function readPanelHidden() {
  try {
    const raw = JSON.parse(localStorage.getItem(PANELS_KEY) || '{}');
    return {
      chronicle: !!raw.chronicle, army: !!raw.army,
      resource: !!raw.resource, hint: !!raw.hint, timeline: !!raw.timeline
    };
  } catch (e) {
    return { chronicle: false, army: false, resource: false, hint: false, timeline: false };
  }
}

function persistPanelHidden() {
  try { localStorage.setItem(PANELS_KEY, JSON.stringify(state.panelHidden)); } catch (e) {}
}

function applyPanelState() {
  if (!ui['chronicle'] || !ui['army-panel']) return;
  const chronicleHidden = !!state.panelHidden.chronicle;
  ui['chronicle'].classList.toggle('panel-collapsed', chronicleHidden);
  ui['chronicle-reveal'].classList.toggle('hidden', !chronicleHidden);
  ui['chronicle-hide'].setAttribute('aria-expanded', String(!chronicleHidden));
  ui['chronicle-reveal'].setAttribute('aria-expanded', String(chronicleHidden));
  const armyHidden = !!state.panelHidden.army;
  const hasArmy = !!state.selectedArmy;
  ui['army-panel'].classList.toggle('hidden', !hasArmy || armyHidden);
  ui['army-reveal'].classList.toggle('hidden', !(hasArmy && armyHidden));
  ui['army-hide'].setAttribute('aria-expanded', String(!(!hasArmy || armyHidden)));
  ui['army-reveal'].setAttribute('aria-expanded', String(hasArmy && armyHidden));
  const resourceHidden = !!state.panelHidden.resource;
  ui['resource-dock'].classList.toggle('panel-collapsed', resourceHidden);
  if (ui['construction-panel']) ui['construction-panel'].classList.toggle('panel-collapsed', resourceHidden);
  ui['resource-reveal'].classList.toggle('hidden', !resourceHidden);
  ui['resource-hide'].setAttribute('aria-expanded', String(!resourceHidden));
  ui['resource-reveal'].setAttribute('aria-expanded', String(resourceHidden));
  const hintHidden = !!state.panelHidden.hint;
  ui['hint-panel'].classList.toggle('panel-collapsed', hintHidden);
  ui['hint-reveal'].classList.toggle('hidden', !(hintHidden && !hasArmy));
  ui['hint-hide'].setAttribute('aria-expanded', String(!hintHidden));
  ui['hint-reveal'].setAttribute('aria-expanded', String(hintHidden && !hasArmy));
  const timelineHidden = !!state.panelHidden.timeline;
  ui['timeline-dock'].classList.toggle('panel-collapsed', timelineHidden);
  ui['timeline-reveal'].classList.toggle('hidden', !timelineHidden);
  ui['timeline-hide'].setAttribute('aria-expanded', String(!timelineHidden));
  ui['timeline-reveal'].setAttribute('aria-expanded', String(timelineHidden));
}

function setPanelHidden(key, hidden, announce) {
  if (!['chronicle', 'army', 'resource', 'hint', 'timeline'].includes(key)) return;
  state.panelHidden[key] = !!hidden;
  persistPanelHidden();
  applyPanelState();
  if (hidden && announce !== false) {
    const msgs = {
      chronicle: '时代档案已收起，点击左侧页签恢复。',
      army: '军团档案已收起，点击右侧页签恢复。',
      resource: '国力与建设栏已收起，点击右侧页签恢复。',
      hint: '统帅手册已收起，点击右侧页签恢复。',
      timeline: '时间轴已收起，点击底部中央的页签恢复。'
    };
    toast(msgs[key] || '面板已收起。', '', 2200);
  }
}

function readReplays() {
  try {
    const raw = JSON.parse(localStorage.getItem(REPLAYS_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((r) => r && Array.isArray(r.frames) && r.frames.length) : [];
  } catch (e) { return []; }
}

function writeReplays() {
  try {
    const raw = JSON.stringify(state.replays);
    if (raw.length > 4500000) {
      state.replays = state.replays.slice(0, Math.max(1, state.replays.length - 1));
      return writeReplays();
    }
    localStorage.setItem(REPLAYS_KEY, raw);
  } catch (e) {}
}

function cloneJson(value) {
  try { return JSON.parse(JSON.stringify(value)); } catch (e) { return null; }
}

function captureReplayFrame() {
  if (!state.recording) return;
  if (state.recording.frames.length >= MAX_RECORD_FRAMES) {
    stopRecording(true);
    return;
  }
  const frame = {
    year: Math.round(state.currentYear),
    playerFaction: state.playerFaction || null,
    armies: state.armies.map((a) => ({
      id: a.id, faction: a.faction, factionCn: a.factionCn, title: a.title, shortTitle: a.shortTitle,
      color: a.color, lon: a.lon, lat: a.lat, troops: a.troops, maxTroops: a.maxTroops,
      morale: a.morale, status: a.status, unit: a.unit, unitName: a.unitName,
      attack: a.attack, defense: a.defense, speed: a.speed, weight: a.weight,
      naval: !!a.naval, air: !!a.air, explorer: !!a.explorer, ambush: !!a.ambush,
      ordinal: a.ordinal, armyCount: a.armyCount, subjectArea: a.subjectArea, year: a.year
    })),
    conquests: cloneJson(state.conquests) || [],
    ports: cloneJson(state.ports) || [],
    forts: cloneJson(state.forts) || [],
    cities: cloneJson(state.cities) || [],
    routes: cloneJson(state.routes) || []
  };
  state.recording.frames.push(frame);
  renderRecorderPanel();
}

function startRecording() {
  if (state.replayMode) return;
  if (state.recording) return;
  if (!state.initialized) { toast('地图仍在加载。', '', 2000); return; }
  const nameInput = ui['recorder-name'];
  const name = (nameInput && nameInput.value || '').trim().slice(0, 24) || ('历史录像 ' + (state.replays.length + 1));
  state.recording = { id: 'replay-' + Date.now().toString(36), name, createdAt: Date.now(), frames: [] };
  captureReplayFrame();
  state.recordTimer = setInterval(captureReplayFrame, RECORD_FRAME_MS);
  ui['recorder-toggle'].classList.add('recording');
  ui['rec-toggle-label'].textContent = '录制中';
  ui['recorder-start'].classList.add('hidden');
  ui['recorder-stop'].classList.remove('hidden');
  renderRecorderPanel();
  toast('开始录制历史。', 'good', 2200);
}

function stopRecording(auto) {
  if (!state.recording) return;
  clearInterval(state.recordTimer);
  state.recordTimer = null;
  const recording = state.recording;
  state.recording = null;
  if (recording.frames.length >= 2) {
    state.replays.unshift(recording);
    state.replays = state.replays.slice(0, 10);
    writeReplays();
    toast((auto ? '已达到录制上限，' : '') + '录像已保存：' + recording.name, 'good', 2800);
  } else {
    toast('录像太短，已丢弃。', '', 2200);
  }
  ui['recorder-toggle'].classList.remove('recording');
  ui['rec-toggle-label'].textContent = '录制';
  ui['recorder-start'].classList.remove('hidden');
  ui['recorder-stop'].classList.add('hidden');
  renderRecorderPanel();
}

function renderRecorderPanel() {
  if (!ui['recorder-panel']) return;
  const recording = state.recording;
  if (recording) {
    ui['recorder-status'].textContent = '正在录制 · ' + recording.frames.length + ' 帧 · ' + Math.round(recording.frames.length * RECORD_FRAME_MS / 1000) + ' 秒';
  } else {
    ui['recorder-status'].textContent = state.replayMode ? '录像播放中' : '尚未开始录制';
  }
  const list = state.replays.filter((r) => r && Array.isArray(r.frames));
  if (!list.length) {
    ui['recorder-list'].innerHTML = '<div class="recorder-empty">还没有录像</div>';
    return;
  }
  ui['recorder-list'].innerHTML = list.map((r) => '<div class="recorder-row"><div class="recorder-row-main"><b>' + esc(r.name || '历史录像') + '</b><small>' + r.frames.length + ' 帧 · ' + Math.round(r.frames.length * RECORD_FRAME_MS / 1000) + ' 秒</small></div><button data-replay-act="play" data-replay-id="' + esc(r.id) + '">播放</button><button data-replay-act="delete" data-replay-id="' + esc(r.id) + '">删除</button></div>').join('');
}

function openRecorder() {
  if (state.replayMode) { toast('正在播放录像，请先退出。', '', 2200); return; }
  if (state.recording) { renderRecorderPanel(); ui['recorder-panel'].classList.remove('hidden'); return; }
  ui['recorder-name'].value = '历史录像 ' + (state.replays.length + 1);
  renderRecorderPanel();
  ui['recorder-panel'].classList.remove('hidden');
  ui['recorder-panel'].setAttribute('aria-hidden', 'false');
}

function closeRecorder() {
  ui['recorder-panel'].classList.add('hidden');
  ui['recorder-panel'].setAttribute('aria-hidden', 'true');
}

function applyReplayFrame(frame) {
  if (!frame || !state.replayMode) return;
  state.currentYear = Math.round(Number(frame.year) || state.currentYear);
  state.snapshotYear = state.currentYear;
  state.playerFaction = frame.playerFaction || state.playerFaction;
  state.map.setYear(state.currentYear);
  state.armies = (frame.armies || []).map((a) => Object.assign({}, a, { march: null, destination: null, combatEventRolled: false, ambushUsed: false, ambushBoostUntil: 0 }));
  state.conquests = cloneJson(frame.conquests) || [];
  state.ports = cloneJson(frame.ports) || [];
  state.forts = cloneJson(frame.forts) || [];
  state.cities = cloneJson(frame.cities) || [];
  state.routes = cloneJson(frame.routes) || [];
  state.map.setCustomCities(state.cities);
  state.map.setArmies(state.armies);
  state.map.setConquests(state.conquests);
  state.map.setPorts(state.ports);
  state.map.setForts(state.forts);
  state.map.setMyFaction(state.playerFaction);
  state.map.selectArmy(null);
  state.selectedArmy = null;
  renderEra(getEra(state.currentYear), true);
  renderSnapshotUI();
  renderStats();
  renderPowerList();
  renderMyArmies(true);
  updateTimelineUI();
  updateResourceUI();
  ui['replay-seek'].max = String(Math.max(0, state.replay.frames.length - 1));
  ui['replay-seek'].value = String(state.replay.index);
  ui['replay-time'].textContent = (state.replay.index + 1) + ' / ' + state.replay.frames.length;
}

function startReplay(recording) {
  if (!recording || !Array.isArray(recording.frames) || !recording.frames.length) return;
  if (state.recording) stopRecording();
  if (!state.replayMode) {
    state.replayBackup = {
      currentYear: state.currentYear,
      snapshotYear: state.snapshotYear,
      playerFaction: state.playerFaction,
      armies: cloneJson(state.armies) || [],
      conquests: cloneJson(state.conquests) || [],
      ports: cloneJson(state.ports) || [],
      forts: cloneJson(state.forts) || [],
      cities: cloneJson(state.cities) || [],
      routes: cloneJson(state.routes) || [],
      playing: state.playing
    };
  }
  state.replayMode = true;
  state.playing = false;
  state.replay = { recording, frames: recording.frames, index: 0, playing: true, speed: 1 };
  closeRecorder();
  ui['replay-bar'].classList.remove('hidden');
  ui['replay-speed'].textContent = '1×';
  applyReplayFrame(state.replay.frames[0]);
  startReplayTimer();
  toast('录像播放中：可以自由拖拽视角。', '', 3000);
}

function startReplayTimer() {
  clearInterval(state.replayTimer);
  if (!state.replay || !state.replay.playing) return;
  state.replayTimer = setInterval(() => {
    if (!state.replay || !state.replay.playing || !state.replayMode) return;
    if (state.replay.index >= state.replay.frames.length - 1) {
      state.replay.playing = false;
      ui['replay-play'].textContent = '▶';
      return;
    }
    state.replay.index++;
    applyReplayFrame(state.replay.frames[state.replay.index]);
  }, RECORD_FRAME_MS / state.replay.speed);
}

function toggleReplayPlay() {
  if (!state.replay) return;
  state.replay.playing = !state.replay.playing;
  ui['replay-play'].textContent = state.replay.playing ? '❚❚' : '▶';
  startReplayTimer();
}

function exitReplay() {
  if (!state.replayMode) return;
  clearInterval(state.replayTimer);
  state.replayTimer = null;
  ui['replay-bar'].classList.add('hidden');
  state.replayMode = false;
  const backup = state.replayBackup;
  state.replay = null;
  state.replayBackup = null;
  if (backup) {
    state.currentYear = backup.currentYear;
    state.snapshotYear = backup.snapshotYear;
    state.playerFaction = backup.playerFaction;
    state.playing = false;
    state.map.setYear(state.currentYear, true);
    state.armies = backup.armies;
    state.conquests = backup.conquests;
    state.ports = backup.ports;
    state.forts = backup.forts || [];
    state.cities = backup.cities || [];
    state.routes = backup.routes || [];
    state.map.setCustomCities(state.cities);
    state.map.setArmies(state.armies);
    state.map.setConquests(state.conquests);
    state.map.setPorts(state.ports);
    state.map.setForts(state.forts);
    state.map.setMyFaction(state.playerFaction);
    state.selectedArmy = null;
    state.map.selectArmy(null);
    renderEra(getEra(state.currentYear), true);
    renderSnapshotUI();
    renderStats();
    renderPowerList();
    renderMyArmies(true);
    updateTimelineUI();
    updateResourceUI();
  }
  toast('已退出录像模式。', '', 2400);
}

function bindRecorder() {
  state.replays = readReplays();
  if (ui['recorder-toggle']) ui['recorder-toggle'].addEventListener('click', openRecorder);
  if (ui['recorder-close']) ui['recorder-close'].addEventListener('click', closeRecorder);
  if (ui['recorder-start']) ui['recorder-start'].addEventListener('click', startRecording);
  if (ui['recorder-stop']) ui['recorder-stop'].addEventListener('click', () => stopRecording(false));
  if (ui['recorder-list']) ui['recorder-list'].addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-replay-act]');
    if (!btn) return;
    const rec = state.replays.find((r) => r.id === btn.dataset.replayId);
    if (!rec) return;
    if (btn.dataset.replayAct === 'play') startReplay(rec);
    else if (btn.dataset.replayAct === 'delete') {
      state.replays = state.replays.filter((r) => r.id !== rec.id);
      writeReplays();
      renderRecorderPanel();
    }
  });
  if (ui['replay-play']) ui['replay-play'].addEventListener('click', toggleReplayPlay);
  if (ui['replay-exit']) ui['replay-exit'].addEventListener('click', exitReplay);
  if (ui['replay-speed']) ui['replay-speed'].addEventListener('click', () => {
    if (!state.replay) return;
    state.replay.speed = state.replay.speed === 1 ? 2 : state.replay.speed === 2 ? 4 : 1;
    ui['replay-speed'].textContent = state.replay.speed + '×';
    startReplayTimer();
  });
  if (ui['replay-seek']) ui['replay-seek'].addEventListener('input', () => {
    if (!state.replay) return;
    state.replay.index = clamp(Number(ui['replay-seek'].value) || 0, 0, state.replay.frames.length - 1);
    applyReplayFrame(state.replay.frames[state.replay.index]);
  });
  if (ui['recorder-panel']) renderRecorderPanel();
}

const PANEL_POS_KEY = 'ifhistory.panels.pos.v1';

function readPanelPositions() {
  try { return JSON.parse(localStorage.getItem(PANEL_POS_KEY) || '{}') || {}; } catch (e) { return {}; }
}

function writePanelPosition(key, pos) {
  const all = readPanelPositions();
  all[key] = { left: Math.round(pos.left), top: Math.round(pos.top) };
  try { localStorage.setItem(PANEL_POS_KEY, JSON.stringify(all)); } catch (e) {}
}

function applyFixedPanelPosition(panel, left, top, width) {
  const maxLeft = Math.max(8, window.innerWidth - Math.max(160, width) - 8);
  const maxTop = Math.max(8, window.innerHeight - 70);
  panel.style.position = 'fixed';
  panel.style.left = clamp(left, 8, maxLeft) + 'px';
  panel.style.top = clamp(top, 8, maxTop) + 'px';
  panel.style.right = 'auto';
  panel.style.bottom = 'auto';
  panel.style.width = Math.round(width) + 'px';
  panel.style.zIndex = '35';
}

function bindPanelDrag(panel, key) {
  if (!panel) return;
  const handle = panel.querySelector('.panel-topline');
  if (!handle) return;
  panel.classList.add('panel-draggable');
  const saved = readPanelPositions()[key];
  if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
    const width = panel.getBoundingClientRect().width || (key === 'chronicle' ? 296 : 292);
    applyFixedPanelPosition(panel, saved.left, saved.top, width);
  }
  let drag = null;
  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('button, input, select, textarea, a')) return;
    const rect = panel.getBoundingClientRect();
    drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, left: rect.left, top: rect.top, width: rect.width, moved: false };
    try { handle.setPointerCapture(e.pointerId); } catch (err) {}
    panel.classList.add('panel-dragging');
    e.preventDefault();
  });
  handle.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    applyFixedPanelPosition(panel, drag.left + dx, drag.top + dy, drag.width);
  });
  const end = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const rect = panel.getBoundingClientRect();
    panel.classList.remove('panel-dragging');
    if (drag.moved) writePanelPosition(key, { left: rect.left, top: rect.top });
    drag = null;
    if (e && e.pointerId != null) { try { handle.releasePointerCapture(e.pointerId); } catch (err) {} }
  };
  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);
}

function bindPanelDragging() {
  bindPanelDrag(ui['chronicle'], 'chronicle');
  bindPanelDrag(ui['army-panel'], 'army');
}

function bindPanelHiding() {
  state.panelHidden = readPanelHidden();
  ui['chronicle-hide'].addEventListener('click', () => setPanelHidden('chronicle', true));
  ui['chronicle-reveal'].addEventListener('click', () => setPanelHidden('chronicle', false, false));
  ui['army-hide'].addEventListener('click', () => setPanelHidden('army', true));
  ui['army-reveal'].addEventListener('click', () => setPanelHidden('army', false, false));
  ui['resource-hide'].addEventListener('click', () => setPanelHidden('resource', true));
  ui['resource-reveal'].addEventListener('click', () => setPanelHidden('resource', false, false));
  ui['hint-hide'].addEventListener('click', () => setPanelHidden('hint', true));
  ui['hint-reveal'].addEventListener('click', () => setPanelHidden('hint', false, false));
  ui['timeline-hide'].addEventListener('click', () => setPanelHidden('timeline', true));
  ui['timeline-reveal'].addEventListener('click', () => setPanelHidden('timeline', false, false));
  applyPanelState();
}

function bindHudAndSaves() {
  ui['hide-hud'].addEventListener('click', () => setHUD(true));
  ui['battle-result-close'].addEventListener('click', hideBattleResult);
  ui['world-broadcast-close'].addEventListener('click', hideWorldBroadcast);
  ui['hud-top-btn'].addEventListener('click', () => setHUD(true));
  ui['hud-restore'].addEventListener('click', () => setHUD(false));
  ui['enter-immersive'].addEventListener('click', () => setHUD(true));
  ui['save-new'].addEventListener('click', saveNewGame);
  ui['save-list'].addEventListener('click', onSaveAction);
  document.addEventListener('keydown', (e) => {
    const target = e.target;
    const typing = target && /INPUT|TEXTAREA|SELECT/.test(target.tagName || '');
    const interactive = target && /INPUT|TEXTAREA|SELECT|BUTTON|A/.test(target.tagName || '');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      setHUD(false);
      openDrawer('save');
      return;
    }
    if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'h') {
      e.preventDefault();
      setHUD(!state.hudHidden);
      return;
    }
    if (e.code === 'Space' && !interactive) {
      e.preventDefault();
      togglePlay();
    }
  });
  renderSaveList();
}

function setHUD(hidden) {
  const value = !!hidden;
  if (state.hudHidden === value) return;
  state.hudHidden = value;
  if (value) {
    closeDrawer();
    closeHelp();
    closeTechTree();
    closeDiplomacy();
    if (state.deployMode) setDeployMode(false);
  }
  document.body.classList.toggle('hud-hidden', value);
  ui['hud-restore'].classList.toggle('hidden', !value);
  ui['hide-hud'].setAttribute('aria-pressed', String(value));
}

function makeThumbnail() {
  try {
    const src = state.map && state.map.compositeCanvas ? state.map.compositeCanvas() : (state.map && state.map.canvas);
    if (!src || !src.width) return '';
    const c = document.createElement('canvas');
    c.width = 320; c.height = 200;
    const ctx = c.getContext('2d');
    ctx.drawImage(src, 0, 0, src.width, src.height, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.68);
  } catch (e) {
    return '';
  }
}

function readSaves() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVES_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter((s) => s && s.id && Number.isFinite(Number(s.year))).sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0));
  } catch (e) {
    return [];
  }
}

function writeSaves(list) {
  try {
    localStorage.setItem(SAVES_KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    toast('浏览器存储空间不足，无法保存。请删除旧存档后重试。', 'war', 4600);
    return false;
  }
}

function autoSaveName(saves) {
  const base = formatYear(state.currentYear, true) + ' · ' + getEra(state.currentYear).title;
  const used = new Set(saves.map((s) => s.name));
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(base + '（' + n + '）')) n++;
  return base + '（' + n + '）';
}

function buildSaveRecord(id, name, createdAt) {
  const now = Date.now();
  return {
    version: 1,
    id: id,
    name: name,
    createdAt: createdAt || now,
    updatedAt: now,
    year: Math.round(state.currentYear),
    era: getEra(state.currentYear).title,
    playerFaction: state.playerFaction,
    snapshotYear: state.snapshotYear,
    tech: Array.from(state.tech.entries()),
    economy: Array.from(state.economy.entries()),
    alliances: Array.from(state.alliances),
    wars: Array.from(state.wars),
    warMode: !!state.warMode,
    warSettlements: state.warSettlements || {},
    ports: state.ports.map((p) => ({ id: p.id, owner: p.owner, name: p.name, lon: p.lon, lat: p.lat, color: p.color, cargo: p.cargo || 0, passenger: p.passenger || 0 })),
    forts: state.forts.map((f) => ({ id: f.id, owner: f.owner, name: f.name, lon: f.lon, lat: f.lat, level: f.level, color: f.color })),
    cities: state.cities.map((c) => ({ id: c.id, owner: c.owner, name: c.name, lon: c.lon, lat: c.lat, level: c.level, color: c.color, capital: !!c.capital })),
    routes: state.routes.map((r) => ({ id: r.id, owner: r.owner, fromPortId: r.fromPortId, toFaction: r.toFaction, toLon: r.toLon, toLat: r.toLat })),
    newArmyCounter: state.newArmyCounter,
    rebelCounter: state.rebelCounter,
    view: {
      lon: Number(state.map.lon.toFixed(3)),
      lat: Number(state.map.lat.toFixed(3)),
      zoom: Number(state.map.zoom.toFixed(3)),
      start: Math.round(state.viewStart),
      end: Math.round(state.viewEnd),
      span: Math.round(state.span)
    },
    armies: state.armies.map((a) => ({
      id: a.id, faction: a.faction, factionCn: a.factionCn, title: a.title, shortTitle: a.shortTitle, color: a.color,
      ordinal: a.ordinal || 0, armyCount: a.armyCount || 1, subjectArea: a.subjectArea || 0, year: a.year,
      lon: Number(a.lon.toFixed(3)), lat: Number(a.lat.toFixed(3)),
      troops: Math.round(a.troops), maxTroops: Math.round(a.maxTroops || a.troops), morale: Math.round(a.morale), status: a.status || '驻守',
      ambush: !!a.ambush,
      customName: a.customName || '', customShort: a.customShort || '', explorer: !!a.explorer, colonyId: a.colonyId || null,
      unit: a.unit || '', unitName: a.unitName || '', attack: a.attack || 1, defense: a.defense || 1, speed: a.speed || 1, weight: a.weight || 1, naval: !!a.naval, air: !!a.air
    })),
    conquests: state.conquests.map((c) => ({ id: c.id, owner: c.owner, color: c.color, fromFaction: c.fromFaction, rings: c.rings, at: c.at, year: c.year, colony: !!c.colony, development: c.development || 0, name: c.name || '' })),
    events: state.sessionEvents.slice(0, 14).map((e) => ({ text: e.text, year: e.year, at: e.at || Date.now() })),
    selectedId: state.selectedArmy ? state.selectedArmy.id : null,
    thumbnail: makeThumbnail()
  };
}

function saveNewGame() {
  if (!state.initialized) { toast('地图仍在加载，请稍候。', '', 2000); return; }
  const saves = readSaves();
  if (saves.length >= SAVE_LIMIT) { toast('存档已满（最多 ' + SAVE_LIMIT + ' 个），请先删除旧存档。', 'war', 4000); return; }
  const input = (ui['save-name'].value || '').trim().slice(0, 40);
  const name = input || autoSaveName(saves);
  const record = buildSaveRecord('save-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, null);
  saves.push(record);
  if (!writeSaves(saves)) return;
  ui['save-name'].value = '';
  renderSaveList();
  toast('已保存：' + name, 'good', 3200);
}

function overwriteSave(id) {
  const saves = readSaves();
  const old = saves.find((s) => s.id === id);
  if (!old) return;
  const record = buildSaveRecord(old.id, old.name, old.createdAt);
  const next = saves.map((s) => s.id === id ? record : s);
  if (!writeSaves(next)) return;
  renderSaveList();
  toast('已覆盖：' + old.name, 'good', 2600);
}

function deleteSave(id) {
  const saves = readSaves();
  const old = saves.find((s) => s.id === id);
  if (!old) return;
  if (!writeSaves(saves.filter((s) => s.id !== id))) return;
  renderSaveList();
  toast('已删除存档：' + old.name, '', 2400);
}

function renderSaveList() {
  if (!ui['save-list']) return;
  clearSaveConfirm();
  const saves = readSaves();
  ui['save-count'].textContent = saves.length + ' / ' + SAVE_LIMIT;
  ui['save-empty'].classList.toggle('hidden', saves.length > 0);
  const dateText = (ts) => {
    try { return new Date(ts).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  };
  ui['save-list'].innerHTML = saves.map((s) => {
    const armyCount = Array.isArray(s.armies) ? s.armies.length : 0;
    const conquests = Array.isArray(s.conquests) ? s.conquests.length : 0;
    const thumb = s.thumbnail ? '<img alt="" src="' + esc(s.thumbnail) + '">' : '';
    return '<div class="save-card" data-id="' + esc(s.id) + '">' +
      '<div class="save-thumb">' + thumb + '<span>' + esc(formatYearShort(Number(s.year))) + '</span></div>' +
      '<div class="save-info"><h4>' + esc(s.name || '未命名存档') + '</h4>' +
      '<p class="save-meta">' + esc(formatYear(Number(s.year), true)) + ' · ' + esc(s.era || '') + ' · ' + armyCount + ' 军团 · ' + conquests + ' 战果</p>' +
      '<time class="save-time">' + esc(dateText(s.updatedAt)) + '</time></div>' +
      '<div class="save-actions"><button class="save-load" data-act="load">载入</button><button data-act="overwrite">覆盖</button><button class="save-delete" data-act="delete">删除</button></div>' +
      '</div>';
  }).join('');
}

let pendingSaveConfirm = null;
let pendingSaveTimer = 0;

function clearSaveConfirm() {
  if (pendingSaveTimer) clearTimeout(pendingSaveTimer);
  pendingSaveTimer = 0;
  if (!pendingSaveConfirm) return;
  const { btn, label } = pendingSaveConfirm;
  if (btn && btn.isConnected) {
    btn.dataset.confirm = '';
    btn.textContent = label;
    btn.classList.remove('confirming');
  }
  pendingSaveConfirm = null;
}

function askSaveConfirm(btn, id, act) {
  clearSaveConfirm();
  const labels = { load: '确认载入', overwrite: '确认覆盖', delete: '确认删除' };
  pendingSaveConfirm = { btn, label: btn.textContent, id, act };
  btn.dataset.confirm = '1';
  btn.textContent = labels[act] || '确认';
  btn.classList.add('confirming');
  pendingSaveTimer = setTimeout(clearSaveConfirm, 3600);
  toast('再次点击「' + (labels[act] || '确认') + '」完成操作。', '', 2200);
}

function onSaveAction(e) {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const card = btn.closest('.save-card');
  if (!card) return;
  const id = card.dataset.id;
  const saves = readSaves();
  const save = saves.find((s) => s.id === id);
  if (!save) return;
  const act = btn.dataset.act;
  if (!act) return;
  if (btn.dataset.confirm !== '1') {
    askSaveConfirm(btn, id, act);
    return;
  }
  clearSaveConfirm();
  if (act === 'load') loadSaveGame(save);
  else if (act === 'overwrite') overwriteSave(id);
  else if (act === 'delete') deleteSave(id);
}

function loadSaveGame(save) {
  if (state.room) { toast('联机房间中不能载入本地存档，请先离开房间。', 'war', 4200); return; }
  if (!state.initialized) { toast('地图仍在加载，请稍候。', '', 2000); return; }
  if (!save || !Number.isFinite(Number(save.year))) { toast('存档格式无法识别。', 'war', 3000); return; }
  const resumePlaying = state.playing;
  state.playing = false;
  state.loadingSave = true;
  ui['play-btn'].classList.remove('playing');
  setHUD(false);
  closeDrawer();
  closeHelp();
  state.sessionEvents = [];
  state.conquests = [];
  state.deployMode = false;
  if (state.map) state.map.deployMode = false;
  closeTechTree();
  clearSelection(true);
  state.rebuildArmies = false;
  const year = Math.round(clamp(Number(save.year), MIN_YEAR, MAX_YEAR));
  setYear(year, { fromNetwork: true, forceSnapshot: true });
  const view = save.view || {};
  let start = Number(view.start);
  let end = Number(view.end);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end - start < 1) {
    start = Math.max(MIN_YEAR, Math.min(MAX_YEAR - 500, year - 200));
    end = Math.min(MAX_YEAR, start + 1500);
  }
  state.viewStart = Math.round(clamp(start, MIN_YEAR, MAX_YEAR - 1));
  state.viewEnd = Math.round(clamp(end, state.viewStart + 1, MAX_YEAR));
  state.span = state.viewEnd - state.viewStart;
  updateTimelineLabels();
  updateTimelineUI();
  state.tech = new Map(Array.isArray(save.tech) ? save.tech : []);
  state.economy = new Map(Array.isArray(save.economy) ? save.economy : []);
  state.alliances = new Set(Array.isArray(save.alliances) ? save.alliances : []);
  state.wars = new Set(Array.isArray(save.wars) ? save.wars : []);
  state.warMode = !!save.warMode;
  state.warSettlements = (save.warSettlements && typeof save.warSettlements === 'object') ? save.warSettlements : {};
  state._spoilsSig = '';
  state._spoilsAt = 0;
  if (state.map) { state.map.setArmyVisibility(state.warMode); state.map.capitalClickable = !state.warMode; }
  document.body.classList.toggle('war-mode', state.warMode);
  document.body.classList.toggle('build-mode', !state.warMode);
  updateModeSwitchUI();
  state.ports = Array.isArray(save.ports) ? save.ports.filter((p) => p && p.owner && Number.isFinite(Number(p.lon)) && Number.isFinite(Number(p.lat))).map((p) => ({ id: p.id || ('port-' + Math.random().toString(36).slice(2, 8)), owner: p.owner, name: p.name || '港口', lon: Number(p.lon), lat: Number(p.lat), color: p.color || '#d9b26b', cargo: Number(p.cargo) || 0, passenger: Number(p.passenger) || 0 })) : [];
  state.map.setPorts(state.ports);
  state.forts = Array.isArray(save.forts) ? save.forts.filter((f) => f && f.owner && Number.isFinite(Number(f.lon)) && Number.isFinite(Number(f.lat))).map((f) => ({ id: f.id || ('fort-' + Math.random().toString(36).slice(2, 8)), owner: f.owner, name: f.name || '要塞', lon: Number(f.lon), lat: Number(f.lat), level: clamp(Number(f.level) || 1, 1, 3), color: f.color || '#c9a766' })) : [];
  state.map.setForts(state.forts);
  state.cities = Array.isArray(save.cities) ? save.cities.filter((c) => c && c.owner && Number.isFinite(Number(c.lon)) && Number.isFinite(Number(c.lat))).map((c) => ({ id: c.id || ('city-' + Math.random().toString(36).slice(2, 8)), owner: c.owner, name: c.name || '新城', lon: Number(c.lon), lat: Number(c.lat), level: Number(c.level) || 1, color: c.color || '#d9b26b', capital: !!c.capital })) : [];
  state.map.setCustomCities(state.cities);
  rebuildCapitals();
  state.routes = Array.isArray(save.routes) ? save.routes.filter((r) => r && r.owner && r.fromPortId && r.toFaction).map((r) => ({ id: r.id || ('route-' + Math.random().toString(36).slice(2, 8)), owner: r.owner, fromPortId: r.fromPortId, toFaction: r.toFaction, toLon: Number(r.toLon) || 0, toLat: Number(r.toLat) || 0 })) : [];
  state.recruitTimes = new Map();
  state.newArmyCounter = Number(save.newArmyCounter) || 0;
  state.rebelCounter = Number(save.rebelCounter) || 0;
  for (const f of new Set(state.armies.map((a) => a.faction))) ensureEconomy(f);
  state.economyLast = performance.now();
  updateResourceUI();
  const restored = [];
  const usedIds = new Set();
  if (Array.isArray(save.armies)) {
    for (const item of save.armies) {
      if (!item || !item.faction) continue;
      const faction = String(item.faction);
      const unit = unitById(String(item.unit || 'heavy-inf'), year) || unitsForYear(year).find((u) => !u.naval);
      let lon = Number(item.lon);
      let lat = Number(item.lat);
      if (!Number.isFinite(lon)) lon = 0;
      if (!Number.isFinite(lat)) lat = 0;
      const isNavalSaved = !!item.naval;
      if (isNavalSaved) {
        if (isLandAt(lon, lat)) { const sea = nearestSeaPoint(lon, lat); if (sea) { lon = sea[0]; lat = sea[1]; } }
      } else if (!isLandAt(lon, lat)) {
        const land = nearestLandPoint(lon, lat);
        if (land) { lon = land[0]; lat = land[1]; }
      }
      const troops = Math.max(0, Math.round(Number(item.troops) || 0));
      let id = String(item.id || ('army-restored-' + restored.length));
      while (usedIds.has(id)) id += '-r';
      usedIds.add(id);
      const customName = item.customName ? String(item.customName).slice(0, 28) : '';
      const customShort = item.customShort ? String(item.customShort).slice(0, 28) : customName;
      const army = {
        id,
        faction,
        factionCn: item.factionCn || eraPolityName(faction, year),
        title: customName || item.title || (armyTitle(faction) + ' · 新军'),
        shortTitle: customShort || item.shortTitle || armyTitle(faction),
        color: item.color || eraColor(faction, year),
        lon, lat, home: [lon, lat],
        troops,
        maxTroops: Math.max(troops, Number(item.maxTroops) || troops),
        morale: clamp(Number(item.morale) || INITIAL_MORALE, 0, 100),
        status: item.status && item.status.indexOf('行军') < 0 ? item.status : '驻守',
        march: null,
        destination: null,
        ambush: !!item.ambush,
        ambushUsed: false,
        customName,
        customShort,
        ordinal: Number(item.ordinal) || 0,
        armyCount: Number(item.armyCount) || 1,
        subjectArea: Number(item.subjectArea) || 0,
        year: Number(item.year) || year,
        index: restored.length,
        unit: String(item.unit || unit.id),
        unitName: item.unitName || unit.name,
        attack: Number(item.attack) || unit.attack,
        defense: Number(item.defense) || unit.defense,
        speed: Number(item.speed) || unit.speed,
        weight: Number(item.weight) || unit.weight,
        naval: !!item.naval, air: !!item.air, explorer: !!item.explorer, colonyId: item.colonyId || null
      };
      ensureTechForFaction(faction);
      ensureEconomy(faction);
      restored.push(army);
    }
  }
  state.armies = restored;
  state.map.setArmies(state.armies);
  state.landRouteCache = new Map();
  if (save.playerFaction) state.playerFaction = save.playerFaction;
  else if (!state.playerFaction) state.playerFaction = chooseDefaultPlayerFaction(state.armies);
  state.map.setMyFaction(activeFaction());
  state.conquests = Array.isArray(save.conquests) ? save.conquests.filter((c) => c && Array.isArray(c.rings) && c.rings.length).map((c) => ({
    id: c.id || ('colony-' + Math.random().toString(36).slice(2, 9)), owner: c.owner || c.faction || 'conquest', color: c.color || '#d8b26a', fromFaction: c.fromFaction || '',
    rings: c.rings, at: Array.isArray(c.at) ? c.at : [0, 0], year: Number(c.year) || year,
    colony: !!c.colony, development: Number(c.development) || 0, name: c.name || ''
  })) : [];
  state.map.setConquests(state.conquests);
  updateResourceUI();
  renderMyArmies(true);
  state.sessionEvents = Array.isArray(save.events) ? save.events.slice(0, 14).map((e) => ({ text: String(e.text || ''), year: Number(e.year) || year, at: Number(e.at) || Date.now() })) : [];
  renderSaveList();
  renderEvents();
  renderStats();
  renderPowerList();
  renderArmyPanel();
  const camera = save.view || {};
  state.map.setView(Number(camera.lon), Number(camera.lat), Number(camera.zoom));
  if (save.selectedId) {
    const target = state.armies.find((a) => a.id === save.selectedId);
    if (target) selectArmy(target);
    else clearSelection(true);
  } else {
    clearSelectionUI();
  }
  state.loadingSave = false;
  state.playing = !!resumePlaying;
  state.playingLast = performance.now();
  ui['play-btn'].classList.toggle('playing', state.playing);
  updateNetworkChrome();
  toast('已载入存档：' + (save.name || '未命名存档'), 'good', 3400);
}

/* -------------------------------------------------- friendly coordination */
function nearestEnemyFor(army, range) {
  let best = null;
  for (const enemy of state.armies) {
    if (!enemy || enemy.faction === army.faction || areAllied(army.faction, enemy.faction)) continue;
    if (!!enemy.naval !== !!army.naval) continue;
    const d = getDistanceKm([army.lon, army.lat], [enemy.lon, enemy.lat]);
    if (d > range) continue;
    if (!best || d < best.d) best = { enemy, d };
  }
  return best;
}

function ownDefensePoint(faction, at) {
  const candidates = [];
  for (const fort of state.forts || []) if (fort.owner === faction) candidates.push([fort.lon, fort.lat]);
  for (const city of state.cities || []) if (city.owner === faction) candidates.push([city.lon, city.lat]);
  const cap = capitalFor(faction);
  if (cap) candidates.push(cap);
  if (!candidates.length) return null;
  candidates.sort((x, y) => getDistanceKm(at, x) - getDistanceKm(at, y));
  return candidates[0];
}

function friendlyCoordTick() {
  if (!state.initialized || !state.playing || state.replayMode || document.hidden) return;
  const faction = activeFaction();
  const selected = state.selectedArmy;
  if (!faction || !selected || selected.faction !== faction || !canCommand(selected)) return;
  const selectedNearest = nearestEnemyFor(selected, 900);
  const ownArmies = state.armies.filter((a) => a.faction === faction && a.id !== selected.id && !a.march && !a.ambush && a.troops > 800);
  if (!ownArmies.length) return;
  // 队友的自动协同也只让一部分出动：同样受配额和“判定”限制，其余默认驻守。
  const factionPool = state.armies.filter((a) => a.faction === faction && !a.naval);
  const factionQuota = Math.max(1, Math.ceil(factionPool.length * AI_SORTIE_RATIO));
  const factionActive = factionPool.filter((a) => a.march && !a.order).length;
  if (factionActive >= factionQuota) return;
  const maxAct = Math.max(1, factionQuota - factionActive);
  let acted = 0;
  for (const army of ownArmies) {
    if (army.status === '交战中') continue;
    if (army.order) continue;
    if (Math.random() > 0.55) continue;
    const threat = nearestEnemyFor(army, 1400);
    const selectedThreat = selectedNearest && selectedNearest.d < 620 ? selectedNearest.enemy : null;
    let role = null;
    let target = null;
    if (selectedThreat) {
      role = 'support';
      target = [selectedThreat.lon, selectedThreat.lat];
    } else {
      for (const city of state.cities || []) {
        if (city.owner !== faction) continue;
        const enemy = nearestEnemyFor({ ...army, lon: city.lon, lat: city.lat }, 420);
        if (enemy) { role = 'defend'; target = [city.lon, city.lat]; break; }
      }
      if (!target) {
        for (const fort of state.forts || []) {
          if (fort.owner !== faction) continue;
          const enemy = nearestEnemyFor({ ...army, lon: fort.lon, lat: fort.lat }, 420);
          if (enemy) { role = 'defend'; target = [fort.lon, fort.lat]; break; }
        }
      }
      if (!target && threat) {
        const myPower = combatPowerOf(army);
        const theirPower = combatPowerOf(threat.enemy);
        if (myPower > theirPower * 1.18 && threat.d < 1100) {
          role = 'attack';
          target = [threat.enemy.lon, threat.enemy.lat];
        } else if (threat.d < 650 || myPower < theirPower * 0.75) {
          role = 'retreat';
          target = ownDefensePoint(faction, [army.lon, army.lat]);
        }
      }
      if (!target && selected.march && selected.march.to) {
        role = 'support';
        target = [selected.march.to[0], selected.march.to[1]];
      }
    }
    if (!target) continue;
    if (getDistanceKm([army.lon, army.lat], target) < 110) continue;
    if (startMarch(army, target, false, true)) {
      army.coordinationRole = role;
      acted++;
      if (acted >= maxAct) break;
    }
  }
}

function startCoordinationLoop() {
  if (state.coordinationTimer) return;
  state.coordinationTimer = setInterval(friendlyCoordTick, COORD_TICK_MS);
}

/* -------------------------------------------------- AI commanders */
function aiStrengthLabel(value) {
  const v = clamp(Number(value) || 0, 0, 1);
  if (v <= 0.01) return '只巡逻';
  if (v < 0.45) return '温和';
  if (v < 0.72) return '积极';
  return '强硬';
}

function aiStrength() { return clamp(Number(state.settings.aiStrength) || 0, 0, 1); }

let aiTimer = null;

function startAILoop() {
  if (aiTimer) return;
  aiTimer = setInterval(aiTick, AI_TICK_MS);
}

function aiBuildArmy(faction) {
  const eco = ensureEconomy(faction);
  const unitPool = unitsForYear(state.currentYear).filter((u) => !u.naval);
  const unit = unitPool[Math.floor(Math.random() * unitPool.length)] || unitPool[0];
  const cost = unitCost(unit);
  if (!eco || eco.money < cost.money || eco.manpower < cost.manpower) return false;
  if (state.armies.length >= 520) return false;
  const existing = state.armies.filter((a) => a.faction === faction);
  if (existing.length >= 6) return false;
  const base = capitalFor(faction) || (existing[0] ? [existing[0].lon, existing[0].lat] : [0, 0]);
  const angle = Math.random() * Math.PI * 2;
  const cosLat = Math.max(0.45, Math.cos(base[1] * Math.PI / 180));
  let lon = ((base[0] + Math.cos(angle) * 2.0 / cosLat + 180) % 360 + 360) % 360 - 180;
  let lat = clamp(base[1] + Math.sin(angle) * 1.5, -78, 80);
  if (!isLandAt(lon, lat)) {
    const land = nearestLandPoint(lon, lat);
    if (land) { lon = land[0]; lat = land[1]; }
  }
  eco.money -= cost.money;
  eco.manpower -= cost.manpower;
  state.newArmyCounter = (state.newArmyCounter || 0) + 1;
  const seed = hashSeed(faction) + state.newArmyCounter * 977;
  const troops = clamp(Math.round((90000 + (seed % 10001)) / 100) * 100, 90000, 100000);
  const baseTitle = armyTitle(faction);
  const total = existing.length;
  const army = {
    id: 'army-' + slug(faction) + '-new-' + state.newArmyCounter + '-' + Date.now().toString(36),
    faction: faction, factionCn: eraPolityName(faction, state.currentYear),
    title: baseTitle + ' · 新军 · ' + unit.name,
    shortTitle: baseTitle + '·新军',
    color: eraColor(faction, state.snapshotYear || state.currentYear),
    lon, lat, home: [lon, lat], troops, maxTroops: troops,
    unit: unit.id, unitName: unit.name, attack: unit.attack, defense: unit.defense, speed: unit.speed, weight: unit.weight, naval: !!unit.naval, air: !!unit.air,
    morale: INITIAL_MORALE,
    status: '驻守', march: null, ordinal: total, armyCount: total + 1,
    subjectArea: 0, year: state.snapshotYear, index: state.armies.length
  };
  ensureTechForFaction(faction);
  state.armies.push(army);
  state.map.setArmies(state.armies);
  renderStats();
  renderPowerList();
  return true;
}

function aiRecruitArmy(faction) {
  const eco = ensureEconomy(faction);
  if (!eco || eco.money < RECRUIT_COST_MONEY || eco.manpower < RECRUIT_COST_MANPOWER) return false;
  const army = state.armies.find((a) => a.faction === faction && a.troops < 200000);
  if (!army) return false;
  const add = Math.round(army.maxTroops * 0.08 / 100) * 100;
  if (add <= 0 || army.troops >= 200000) return false;
  eco.money -= RECRUIT_COST_MONEY;
  eco.manpower -= RECRUIT_COST_MANPOWER;
  army.troops = Math.min(200000, army.troops + add);
  army.maxTroops = Math.max(army.maxTroops, Math.min(200000, army.troops));
  army.morale = Math.min(100, army.morale + 3);
  return true;
}

function aiFindPortSpot(faction) {
  const seeds = [];
  const cap = capitalFor(faction);
  if (cap) seeds.push(cap);
  for (const army of state.armies) {
    if (army.faction !== faction || army.naval) continue;
    seeds.push([army.lon, army.lat]);
    if (seeds.length >= 8) break;
  }
  for (const seed of seeds) {
    for (let radius = 0.4; radius <= 6; radius += 0.5) {
      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2;
        const cosLat = Math.max(0.35, Math.cos(seed[1] * Math.PI / 180));
        const lon = ((seed[0] + Math.cos(angle) * radius / cosLat + 180) % 360 + 360) % 360 - 180;
        const lat = clamp(seed[1] + Math.sin(angle) * radius, -78, 80);
        if (!isLandAt(lon, lat) || !isCoastalLand(lon, lat)) continue;
        if (!pointInOwnControl(faction, lon, lat)) continue;
        return [lon, lat];
      }
    }
  }
  return null;
}

function aiBuildPort(faction) {
  if (state.ports.some((p) => p.owner === faction)) return false;
  const eco = ensureEconomy(faction);
  if (!eco || eco.money < PORT_COST_MONEY) return false;
  const spot = aiFindPortSpot(faction);
  if (!spot) return false;
  eco.money -= PORT_COST_MONEY;
  state.ports.push({ id: 'port-' + slug(faction) + '-' + Date.now().toString(36), owner: faction, name: eraPolityName(faction, state.currentYear) + '港口', lon: spot[0], lat: spot[1], color: eraColor(faction, state.currentYear) });
  state.map.setPorts(state.ports);
  return true;
}

function aiBuildNavy(faction) {
  const ports = state.ports.filter((p) => p.owner === faction);
  if (!ports.length) return false;
  if (state.armies.some((a) => a.faction === faction && a.naval)) return false;
  const eco = ensureEconomy(faction);
  const unit = unitById('navy', state.currentYear);
  const cost = unitCost(unit);
  if (!eco || eco.money < cost.money || eco.manpower < cost.manpower) return false;
  const port = ports[Math.floor(Math.random() * ports.length)];
  const sea = nearestSeaPoint(port.lon, port.lat);
  if (!sea) return false;
  eco.money -= cost.money;
  eco.manpower -= cost.manpower;
  state.newArmyCounter = (state.newArmyCounter || 0) + 1;
  const seed = hashSeed(faction) + state.newArmyCounter * 977;
  const troops = clamp(Math.round((90000 + (seed % 10001)) / 100) * 100, 90000, 100000);
  const total = state.armies.filter((a) => a.faction === faction).length;
  ensureTechForFaction(faction);
  const army = {
    id: 'army-' + slug(faction) + '-navy-' + state.newArmyCounter + '-' + Date.now().toString(36),
    faction, factionCn: eraPolityName(faction, state.currentYear),
    title: armyTitle(faction) + ' · 海军', shortTitle: armyTitle(faction) + '·海军',
    color: eraColor(faction, state.snapshotYear || state.currentYear),
    lon: sea[0], lat: sea[1], home: [sea[0], sea[1]], troops, maxTroops: troops,
    unit: unit.id, unitName: unit.name, attack: unit.attack, defense: unit.defense, speed: unit.speed, weight: unit.weight, naval: true,
    morale: INITIAL_MORALE, status: '驻守', march: null, ordinal: total, armyCount: total + 1,
    subjectArea: 0, year: state.snapshotYear, index: state.armies.length
  };
  state.armies.push(army);
  state.map.setArmies(state.armies);
  return true;
}

function aiBuildFort(faction) {
  const eco = ensureEconomy(faction);
  if (!eco) return false;
  const candidates = state.armies.filter((a) => a.faction === faction && !a.naval && !a.march && pointInOwnControl(faction, a.lon, a.lat));
  if (!candidates.length) return false;
  const army = candidates[Math.floor(Math.random() * candidates.length)];
  const existing = nearestOwnFort(army);
  if (existing && existing.level >= 3) return false;
  const nextLevel = existing ? existing.level + 1 : 1;
  const cost = FORT_LEVELS[nextLevel - 1];
  if (eco.money < cost.money || eco.manpower < cost.manpower) return false;
  eco.money -= cost.money;
  eco.manpower -= cost.manpower;
  if (existing) existing.level = nextLevel;
  else state.forts.push({ id: 'fort-' + slug(faction) + '-' + Date.now().toString(36), owner: faction, name: eraPolityName(faction, state.currentYear) + '要塞', lon: army.lon, lat: army.lat, level: 1, color: eraColor(faction, state.currentYear) });
  state.map.setForts(state.forts);
  return true;
}

function aiBuildShip(faction) {
  const ports = state.ports.filter((p) => p.owner === faction);
  if (!ports.length) return false;
  const eco = ensureEconomy(faction);
  if (!eco) return false;
  let port = null;
  for (const p of ports) {
    if ((Number(p.cargo) || 0) < 1 || (Number(p.passenger) || 0) < 1) { port = p; break; }
  }
  if (!port) port = ports[Math.floor(Math.random() * ports.length)];
  const cargo = Number(port.cargo) || 0;
  const passenger = Number(port.passenger) || 0;
  const type = cargo <= passenger ? 'cargo' : 'passenger';
  const cost = type === 'cargo' ? CARGO_COST : PASSENGER_COST;
  if (eco.money < cost.money || eco.manpower < cost.manpower) return false;
  eco.money -= cost.money;
  eco.manpower -= cost.manpower;
  if (type === 'cargo') port.cargo = cargo + 1;
  else port.passenger = passenger + 1;
  return true;
}

function aiBuildRoute(faction) {
  const ports = state.ports.filter((p) => p.owner === faction);
  if (!ports.length) return false;
  const groups = state.layer ? state.layer.groups.filter((g) => g.subject && g.subject !== faction && !isRebelFaction(g.subject)) : [];
  if (!groups.length) return false;
  const port = ports[Math.floor(Math.random() * ports.length)];
  const candidates = groups.filter((g) => !state.routes.some((r) => r.owner === faction && r.fromPortId === port.id && r.toFaction === g.subject));
  if (!candidates.length) return false;
  const group = candidates[Math.floor(Math.random() * candidates.length)];
  const target = capitalFor(group.subject) || [group.cx, group.cy];
  state.routes.push({ id: 'route-' + slug(faction) + '-' + Date.now().toString(36), owner: faction, fromPortId: port.id, toFaction: group.subject, toLon: target[0], toLat: target[1] });
  return true;
}

function aiDevelop(humans) {
  const factions = Array.from(new Set(state.armies.map((a) => a.faction))).filter((f) => !humans.has(f) && !isRebelFaction(f));
  if (!factions.length) return;
  const faction = factions[Math.floor(Math.random() * factions.length)];
  if (aiBuildPort(faction)) {
    aiBuildShip(faction);
    aiBuildShip(faction);
    aiBuildRoute(faction);
    return;
  }
  if (aiBuildRoute(faction)) return;
  if (aiBuildShip(faction)) return;
  if (aiBuildNavy(faction)) return;
  if (Math.random() < 0.30 && aiBuildFort(faction)) return;
  const count = state.armies.filter((a) => a.faction === faction).length;
  if (count < 3 && Math.random() < 0.55) {
    if (aiBuildArmy(faction)) return;
  }
  if (aiRecruitArmy(faction)) return;
  aiBuildArmy(faction);
}

function aiDefensiveTarget(army) {
  if (!army) return null;
  const ownCities = (state.cities || []).filter((c) => c.owner === army.faction);
  const ownForts = (state.forts || []).filter((f) => f.owner === army.faction);
  for (const place of ownCities.concat(ownForts)) {
    let threat = null;
    for (const enemy of state.armies) {
      if (!enemy || enemy.faction === army.faction || areAllied(army.faction, enemy.faction)) continue;
      if (!!enemy.naval !== !!army.naval) continue;
      const d = getDistanceKm([place.lon, place.lat], [enemy.lon, enemy.lat]);
      if (d < 430 && (!threat || d < threat.d)) threat = { enemy, d };
    }
    if (threat) {
      if (army.naval) return nearestSeaPoint(place.lon, place.lat);
      return [place.lon, place.lat];
    }
  }
  return null;
}

function aiHistoricalTarget(army) {
  const enemies = state.armies.filter((a) => a.faction !== army.faction && !areAllied(army.faction, a.faction) && (army.naval || !a.naval));
  let nearestArmy = null;
  let nearestFree = null;
  for (const enemy of enemies) {
    const d = getDistanceKm([army.lon, army.lat], [enemy.lon, enemy.lat]);
    const cand = { enemy: enemy, d: d };
    if (!nearestArmy || d < nearestArmy.d) nearestArmy = cand;
    // 已经有友军更靠近这个敌人时，让给友军，别几支军团挤同一个目标
    let contested = false;
    for (const mate of state.armies) {
      if (!mate || mate === army || mate.faction !== army.faction) continue;
      if (!!mate.naval !== !!army.naval) continue;
      const dm = getDistanceKm([mate.lon, mate.lat], [enemy.lon, enemy.lat]);
      if (dm > 320) continue;
      if (dm <= d + 60) { contested = true; break; }
    }
    if (!contested && (!nearestFree || d < nearestFree.d)) nearestFree = cand;
  }
  if (nearestFree && (!nearestArmy || nearestFree.d < nearestArmy.d * 1.6)) nearestArmy = nearestFree;
  const defense = aiDefensiveTarget(army);
  if (defense && getDistanceKm([army.lon, army.lat], defense) > 120) return defense;

  if (nearestArmy) {
    const myPower = combatPowerOf(army);
    const theirPower = combatPowerOf(nearestArmy.enemy);
    const favorable = myPower > theirPower * 1.28;
    if (nearestArmy.d < 480 && favorable) {
      if (!army.naval || !isLandAt(nearestArmy.enemy.lon, nearestArmy.enemy.lat)) return [nearestArmy.enemy.lon, nearestArmy.enemy.lat];
      const sea = nearestSeaPoint(nearestArmy.enemy.lon, nearestArmy.enemy.lat);
      if (sea) return sea;
    }
    // 附近有敌军但未必打得过时，先回防，不再越过敌军盲目远征。
    if (nearestArmy.d < 680) {
      const homePoint = ownDefensePoint(army.faction, [army.lon, army.lat]);
      if (homePoint) {
        return army.naval ? nearestSeaPoint(homePoint[0], homePoint[1]) : homePoint;
      }
      return null;
    }
  }

  const ownGroup = state.layer ? state.layer.groups.find((g) => g.subject === army.faction) : null;
  const home = capitalFor(army.faction) || (ownGroup ? [ownGroup.cx, ownGroup.cy] : [army.lon, army.lat]);
  let best = null;
  let bestFree = null;
  if (state.layer) {
    for (const g of state.layer.groups) {
      if (!g.subject || g.subject === army.faction || areAllied(army.faction, g.subject)) continue;
      let center = capitalFor(g.subject) || [g.cx, g.cy];
      if (army.naval) {
        const sea = nearestSeaPoint(center[0], center[1]);
        if (!sea || getDistanceKm(sea, center) > COMBAT_RANGE_KM) continue;
        center = sea;
      }
      if (!Number.isFinite(center[0]) || !Number.isFinite(center[1])) continue;
      const dArmy = getDistanceKm([army.lon, army.lat], center);
      const dHome = getDistanceKm(home, center);
      if (dArmy > 4200 || dHome > 2900) continue;
      const route = routeSeaStats([army.lon, army.lat], center, dArmy);
      if (route.seaKm > 500 && route.seaKm > dArmy * 0.30) continue;
      const priority = priorityFor(g.subject);
      // AI 非必要不穿过敌方强控区：能绕开就绕开，只有所有方向都被挡住时才硬穿。
      const blocked = !army.naval && routeHoldBlockers(army, [army.lon, army.lat], center).length > 0;
      const score = dArmy * 0.62 + dHome * 0.38
        - Math.min(120, priority * 0.006)
        - Math.min(60, Math.max(0, g.area || 0) * 0.015)
        + (blocked ? 850 : 0)
        + crowdPenalty(army, center);
      const cand = { center, score, dArmy, dHome, blocked };
      if (!best || score < best.score) best = cand;
      if (!blocked && (!bestFree || score < bestFree.score)) bestFree = cand;
    }
  }
  if (bestFree) return bestFree.center;
  if (best) return best.center;
  return null;
}

function aiSortieQuota(faction) {
  const list = state.armies.filter((a) => a.faction === faction && !a.naval);
  return Math.max(1, Math.ceil(list.length * AI_SORTIE_RATIO));
}

function aiSortieActiveCount(faction) {
  // 正在外面执行任务的军团（不计玩家指挥下令的）
  return state.armies.filter((a) => a.faction === faction && !a.naval && a.march && !a.order).length;
}

function aiMobilizationScore(army) {
  let nearest = Infinity;
  for (const e of state.armies) {
    if (!e || e.faction === army.faction || areAllied(army.faction, e.faction)) continue;
    if (!!e.naval !== !!army.naval) continue;
    const d = getDistanceKm([army.lon, army.lat], [e.lon, e.lat]);
    if (d < nearest) nearest = d;
  }
  let score = 8 + aiStrength() * 24 + Math.random() * 26;
  if (nearest < 500) score += 30;
  else if (nearest < 900) score += 16;
  score += clamp((Number(army.troops) || 0) / 100000, 0, 1) * 12;
  return score;
}

function aiTick() {
  if (state.cardBattle?.active) return;
  if (!state.initialized || !state.playing || document.hidden) return;
  if (state.room && state.netStatus !== 'online') return;
  if (state.room && !state.isHost) return;
  const strength = aiStrength();
  if (Math.random() > 0.14 + strength * 0.56) return;
  const humans = humanFactionSet();
  // —— 出动判定：默认驻守。先看该势力在外的军团是否已占满配额（最多约三分之一），
  //    再给每支军团算“出动意愿”，只有过线的少数才会出动，不再倾巢而出。
  const eligible = state.armies.filter((a) => !humans.has(a.faction) && !a.march && a.troops > 800
    && aiSortieActiveCount(a.faction) < aiSortieQuota(a.faction));
  if (eligible.length) {
    const judged = eligible.map((a) => ({ a: a, s: aiMobilizationScore(a) }))
      .filter((x) => x.s >= 46)
      .sort((x, y) => y.s - x.s);
    if (judged.length) {
      const army = judged[Math.floor(Math.random() * Math.min(4, judged.length))].a;
      const target = aiHistoricalTarget(army);
      if (target) {
        let to = [target[0] + (Math.random() - 0.5) * 0.8, clamp(target[1] + (Math.random() - 0.5) * 0.8, -72, 78)];
        let valid = Number.isFinite(to[0]) && Number.isFinite(to[1]);
        if (valid && army.naval && isLandAt(to[0], to[1])) {
          const sea = nearestSeaPoint(to[0], to[1]);
          if (!sea) valid = false; else to = sea;
        }
        // 别和友军扎堆：把落点从友军堆里推开，再吸附回陆地/海面
        if (valid) {
          to = spreadPoint(army, to);
          if (army.naval) {
            if (isLandAt(to[0], to[1])) {
              const sea = nearestSeaPoint(to[0], to[1]);
              if (!sea) valid = false; else to = sea;
            }
          } else if (!isLandAt(to[0], to[1])) {
            const land = nearestLandPoint(to[0], to[1]);
            if (!land) valid = false; else to = land;
          }
        }
        if (valid) startMarch(army, to, false, true);
      }
    }
  }
  if (strength > 0.01 && Math.random() < 0.14 + strength * 0.62) aiDevelop(humans);
}

/* -------------------------------------------------- 指挥模式（军团卡片指令） */
const COMMAND_ORDERS = { attack: '进攻', defend: '防守', rally: '集结', reinforce: '增援' };
let commandDockSig = '';

function commandArmyRank(a) {
  const mine = activeFaction();
  if (mine && a.faction === mine) return 0;
  if (mine && areAllied(a.faction, mine)) return 1;
  return 2;
}

function commandArmiesList() {
  const mine = activeFaction();
  const list = state.armies.filter((a) => {
    if (state.commandFilter === 'mine') return a.faction === mine;
    if (state.commandFilter === 'ally') return !!mine && a.faction !== mine && areAllied(a.faction, mine);
    if (state.commandFilter === 'other') return !mine || (a.faction !== mine && !areAllied(a.faction, mine));
    return true;
  });
  return list.slice().sort((a, b) => commandArmyRank(a) - commandArmyRank(b) || (b.troops || 0) - (a.troops || 0));
}

function commandOrderLabel(a) {
  if (!a || !a.order) return '';
  const label = COMMAND_ORDERS[a.order.kind] || '';
  return a.order.arrived ? label + ' ✓' : label;
}

function renderCommandDock(force) {
  if (!state.commandMode || !ui['command-cards']) return;
  const list = commandArmiesList();
  const sig = state.commandFilter + '|' + state.commandArmyId + '|' + JSON.stringify(state.commandTargeting) + '|' +
    list.map((a) => a.id + ':' + Math.round((a.troops || 0) / 500) + ':' + (a.march ? 1 : 0) + ':' + (a.order ? a.order.kind + (a.order.arrived ? 1 : 0) : '') + ':' + (a.status || '')).join(',');
  if (!force && sig === commandDockSig) return;
  commandDockSig = sig;
  let html = '';
  for (const a of list) {
    const sel = a.id === state.commandArmyId;
    const stateText = a.march ? '行军中' : (a.status || '驻守');
    const order = commandOrderLabel(a);
    html += '<button class="command-card' + (sel ? ' selected' : '') + '" data-command-army="' + esc(a.id) + '" style="border-left-color:' + esc(a.color || '#d8b26a') + '" title="' + esc((a.title || a.shortTitle || '') + ' · ' + Math.round(a.troops || 0) + ' 人') + '">' +
      '<span class="cc-title">' + esc(a.shortTitle || a.title || a.faction) + '</span>' +
      '<span class="cc-meta"><span>' + Math.round((a.troops || 0) / 1000) + 'k · ' + esc(stateText) + '</span>' + (order ? '<em>' + esc(order) + '</em>' : '') + '</span>' +
      '</button>';
  }
  const sc = ui['command-cards'].scrollLeft;
  ui['command-cards'].innerHTML = html || '<div class="command-empty">没有符合条件的军团</div>';
  ui['command-cards'].scrollLeft = sc;
  const army = state.armies.find((a) => a.id === state.commandArmyId) || null;
  if (ui['command-selected']) ui['command-selected'].textContent = army
    ? '已选：' + (army.shortTitle || army.title) + ' · ' + nf.format(Math.round(army.troops || 0)) + ' 人 · ' + (army.march ? '行军中' : (army.status || '驻守'))
    : '尚未选择军团（点上面任意一张卡片）';
  document.querySelectorAll('#command-orders [data-order]').forEach((b) => {
    b.classList.toggle('active', !!(state.commandTargeting && state.commandTargeting.kind === b.dataset.order));
    b.disabled = !army;
  });
  if (ui['command-cancel-order']) ui['command-cancel-order'].classList.toggle('hidden', !state.commandTargeting);
  updateCommandBanner();
}

function updateCommandBanner() {
  if (!state.commandMode) return;
  if (state.commandTargeting) {
    const a = state.armies.find((x) => x.id === state.commandTargeting.armyId);
    ui['mode-banner'].classList.remove('hidden');
    ui['mode-text'].textContent = '指挥 · ' + (a ? (a.shortTitle || a.title) : '') + ' → ' + (COMMAND_ORDERS[state.commandTargeting.kind] || '') + ' · 点击地图选择目标地点（Esc 取消）';
  } else if (!state.selectedArmy) {
    ui['mode-banner'].classList.add('hidden');
  }
}

function setCommandMode(value) {
  const on = !!value;
  if (state.commandMode === on) { if (on) renderCommandDock(true); return; }
  state.commandMode = on;
  state.commandTargeting = null;
  if (!on) state.commandArmyId = null;
  document.body.classList.toggle('command-mode', on);
  if (ui['command-dock']) ui['command-dock'].classList.toggle('hidden', !on);
  if (ui['command-toggle']) ui['command-toggle'].classList.toggle('active', on);
  if (on) {
    if (state.deployMode) setDeployMode(false);
    if (state.claimMode) setClaimMode(false);
    renderCommandDock(true);
    toast('已进入指挥模式：点军团卡片 → 选指令 → 点地图目标', '', 3000);
  } else {
    ui['mode-banner'].classList.add('hidden');
    if (state.selectedArmy) renderArmyPanel();
    toast('已退出指挥模式', '', 1800);
  }
}

function cancelCommandTargeting() {
  if (!state.commandTargeting) return false;
  state.commandTargeting = null;
  renderCommandDock(true);
  return true;
}

function completeCommandOrder(ll) {
  const targeting = state.commandTargeting;
  if (!targeting) return;
  state.commandTargeting = null;
  const army = state.armies.find((a) => a.id === targeting.armyId);
  if (!army) { renderCommandDock(true); return; }
  let target = [Number(ll[0]), Number(ll[1])];
  if (!Number.isFinite(target[0]) || !Number.isFinite(target[1])) { renderCommandDock(true); return; }
  if (army.naval) {
    if (isLandAt(target[0], target[1])) {
      const sea = nearestSeaPoint(target[0], target[1]);
      if (!sea) { toast('目标附近没有可供海军进入的海面。', 'war', 2800); renderCommandDock(true); return; }
      target = sea;
    }
  } else if (!isLandAt(target[0], target[1])) {
    const land = nearestLandPoint(target[0], target[1]);
    if (!land) { toast('目标附近没有陆地。', 'war', 2600); renderCommandDock(true); return; }
    target = land;
  }
  if (getDistanceKm([army.lon, army.lat], target) < 60) {
    toast((army.shortTitle || army.title) + ' 已经在这附近了。', '', 2400);
    renderCommandDock(true);
    return;
  }
  const kind = targeting.kind;
  const ok = startMarch(army, target, false, false);
  if (ok) {
    army.order = { kind: kind, at: [target[0], target[1]], year: state.currentYear };
    addEvent('指挥 · ' + (army.shortTitle || army.title) + ' → ' + (COMMAND_ORDERS[kind] || kind) + ' ' + coordText(target[0], target[1]));
    toast((army.shortTitle || army.title) + ' 接到「' + (COMMAND_ORDERS[kind] || kind) + '」指令 · 前往 ' + coordText(target[0], target[1]), 'good', 2800);
  }
  renderCommandDock(true);
}

function bindCommandMode() {
  if (ui['command-toggle']) ui['command-toggle'].addEventListener('click', () => setCommandMode(!state.commandMode));
  if (ui['command-exit']) ui['command-exit'].addEventListener('click', () => setCommandMode(false));
  if (ui['command-filters']) ui['command-filters'].addEventListener('click', (e) => {
    const b = e.target.closest('[data-cmd-filter]');
    if (!b) return;
    state.commandFilter = b.dataset.cmdFilter;
    ui['command-filters'].querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
    commandDockSig = '';
    renderCommandDock(true);
  });
  if (ui['command-cards']) ui['command-cards'].addEventListener('click', (e) => {
    const card = e.target.closest('[data-command-army]');
    if (!card) return;
    const id = card.getAttribute('data-command-army');
    state.commandArmyId = state.commandArmyId === id ? null : id;
    state.commandTargeting = null;
    renderCommandDock(true);
  });
  if (ui['command-orders']) ui['command-orders'].addEventListener('click', (e) => {
    const b = e.target.closest('[data-order]');
    if (b) {
      const army = state.armies.find((a) => a.id === state.commandArmyId);
      if (!army) { toast('先点一张军团卡片', '', 2200); return; }
      state.commandTargeting = { kind: b.dataset.order, armyId: army.id };
      renderCommandDock(true);
      return;
    }
    if (e.target.closest('#command-cancel-order')) cancelCommandTargeting();
  });
  setInterval(() => { if (state.commandMode) renderCommandDock(); }, 1600);
}

/* -------------------------------------------------- networking */
function setupNetwork() {
  ui['server-address'].textContent = (location.host || '127.0.0.1:4173') + '/ws';
  try {
    ui['player-name'].value = localStorage.getItem(NAME_KEY) || ('统帅' + String(Math.floor(Math.random() * 90) + 10));
  } catch (e) {
    ui['player-name'].value = '无名统帅';
  }
  state.net = new NetworkClient({
    status: onNetStatus,
    welcome: onWelcome,
    room: onRoom,
    error: onNetError,
    action: onRemoteAction,
    battle: onRemoteBattle,
    year: onRemoteYear,
    system: onSystem,
    chat: () => {},
    pong: () => {}
  });
  updateNetworkChrome();
}

function bindNetworkUI() {
  ui['create-room'].addEventListener('click', () => createRoom());
  ui['join-room'].addEventListener('click', () => joinRoom());
  ui['leave-room'].addEventListener('click', () => leaveRoom());
  ui['claim-country'].addEventListener('click', () => {
    if (state.netStatus !== 'online') { toast('尚未连接房间', 'war'); return; }
    const faction = ui['country-select'].value;
    if (!faction) { toast('请先选择一个国家', 'war'); return; }
    state.net.send({ type: 'claim', faction: faction });
  });
  ui['copy-room'].addEventListener('click', () => {
    const code = ui['room-code-display'].textContent;
    if (!code) return;
    if (navigator.clipboard) navigator.clipboard.writeText(code).then(() => toast('房间口令已复制', 'good', 1600)).catch(() => {});
    else toast('房间口令：' + code, '', 3000);
  });
  ui['chat-send'].addEventListener('click', sendChat);
  ui['chat-input'].addEventListener('keydown', (e) => { if (e.key === 'Enter') sendChat(); });
  ui['room-code-input'].addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
  ui['player-name'].addEventListener('change', () => {
    try { localStorage.setItem(NAME_KEY, ui['player-name'].value.trim().slice(0, 16)); } catch (e) {}
  });
}

function playerName() {
  const value = (ui['player-name'].value || '').trim().slice(0, 16);
  return value || '无名统帅';
}

function randomRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

async function createRoom() {
  if (state.netStatus === 'connecting') return;
  const code = randomRoomCode();
  await connectRoom(code, true);
}

async function joinRoom() {
  if (state.netStatus === 'connecting') return;
  const code = (ui['room-code-input'].value || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{4,8}$/.test(code)) { ui['net-error'].textContent = '请输入 4—8 位房间口令'; return; }
  await connectRoom(code, false);
}

async function connectRoom(code, isCreate) {
  ui['net-error'].textContent = '';
  ui['create-room'].disabled = true;
  ui['join-room'].disabled = true;
  ui['create-room'].textContent = '连接中…';
  try {
    await state.net.connect(playerName(), code, state.currentYear);
    state.roomCode = code;
    ui['room-code-input'].value = code;
    if (isCreate) toast('房间已创建，等待其他统帅加入。', 'good', 2600);
  } catch (e) {
    ui['net-error'].textContent = e.message || '无法连接联机服务';
    setNetStatus('error');
    toast('无法连接联机服务。请确认已运行 node server.mjs。', 'war', 4600);
  } finally {
    ui['create-room'].disabled = false;
    ui['join-room'].disabled = false;
    ui['create-room'].textContent = '创建房间';
  }
}

function onNetStatus(status, wasJoined) {
  if (status === 'open') { setNetStatus('connecting'); return; }
  setNetStatus(status);
  if (status === 'error') {
    ui['net-error'].textContent = '连接失败，请检查联机服务。';
  }
  if (status === 'closed') {
    ui['net-error'].textContent = wasJoined ? '与房间的连接已断开。' : '';
    if (state.room) {
      state.room = null;
      state.myFaction = null;
      if (state.map) state.map.setMyFaction(activeFaction());
      if (wasJoined) {
        toast('已离开联机房间。', '', 2600);
        state.joinedOnce = false;
        renderRoom();
        updateNetworkChrome();
        clearSelection(true);
      }
    }
  }
}

function setNetStatus(status) {
  state.netStatus = status;
  const dot = ui['net-dot'];
  dot.classList.remove('online', 'connecting', 'error');
  if (status === 'online') dot.classList.add('online');
  else if (status === 'connecting') dot.classList.add('connecting');
  else if (status === 'error') dot.classList.add('error');
  if (status === 'online') {
    ui['net-status'].textContent = state.room ? '在房间中' : '已连接';
    ui['live-dot'].classList.add('online');
    ui['connection-label'].textContent = state.roomCode ? '联机 · ' + state.roomCode : '联机';
  } else if (status === 'connecting') {
    ui['net-status'].textContent = '正在连接…';
    ui['live-dot'].classList.remove('online');
    ui['connection-label'].textContent = '连接中';
  } else if (status === 'error') {
    ui['net-status'].textContent = '连接失败';
    ui['live-dot'].classList.remove('online');
    ui['connection-label'].textContent = '联机失败';
  } else {
    ui['net-status'].textContent = '尚未联机';
    ui['live-dot'].classList.remove('online');
    ui['connection-label'].textContent = '单机推演';
  }
  updateNetworkChrome();
  updateTimelineUI();
}

function onWelcome(msg) {
  state.selfId = msg.id;
  state.roomCode = msg.room || state.roomCode;
  setNetStatus('online');
}

function onRoom(msg) {
  if (!msg.room) return;
  const room = msg.room;
  const first = !state.room;
  state.room = room;
  state.roomCode = room.code || state.roomCode;
  state.selfId = state.selfId || msg.you || null;
  state.isHost = !!(state.selfId && room.hostId === state.selfId);
  const claims = room.claims || {};
  let my = null;
  for (const key of Object.keys(claims)) if (claims[key] === state.selfId) my = key;
  state.myFaction = my;
  if (state.map) state.map.setMyFaction(my);
  setNetStatus('online');
  renderRoom();
  updateNetworkChrome();
  if (first && room.year != null && Number(room.year) !== state.currentYear) {
    state.joinedOnce = true;
    setYear(Number(room.year), { fromNetwork: true });
    toast('已加入房间，时间轴同步到 ' + formatYear(room.year, true), '', 2800);
  }
  if (first && state.isHost && state.netStatus === 'online') {
    state.net.send({ type: 'year', year: Math.round(state.currentYear) });
  }
  if (my && first) toast('你已进入房间。选择国家后即可指挥军团。', 'good', 3200);
  renderArmyPanel();
  populateCountrySelect();
}

function onNetError(message, code) {
  ui['net-error'].textContent = message || '联机错误';
  toast(message || '联机错误', 'war', 3400);
}

function onRemoteYear(msg) {
  if (!msg || msg.year == null) return;
  if (msg.from && state.selfId && msg.from === state.selfId) return;
  setYear(Number(msg.year), { fromNetwork: true });

}

function onRemoteAction(msg) {
  if (!msg || !msg.action || !state.room) return;
  if (msg.from && state.selfId && msg.from === state.selfId) return;
  const action = msg.action;
  if (action.kind === 'stop') {
    const army = state.armies.find((a) => a.id === action.armyId) || state.armies.find((a) => a.faction === action.faction);
    if (army) {
      army.march = null;
      army.destination = null;
      army.status = army.ambush ? '伏击中' : '驻守';
      state.map.needsDraw = true;
      renderArmyPanel();
      renderMyArmies(true);
    }
    return;
  }
  if (action.kind !== 'move') return;
  const army = state.armies.find((a) => a.id === action.armyId) || state.armies.find((a) => a.faction === action.faction);
  if (!army) return;
  if (army.march) return;
  startMarch(army, action.to, true, !!action.ai);
  if (!action.ai) {
    addEvent('友军 ' + army.shortTitle + ' 向 ' + coordText(action.to[0], action.to[1]) + ' 移动');
    toast((msg.fromName || '一位统帅') + ' 的 ' + army.shortTitle + ' 开始行军', '', 2600);
  }
}

function onRemoteBattle(msg) {
  if (!msg || !msg.payload || !state.room) return;
  if (msg.from && state.selfId && msg.from === state.selfId) return;
  applyBattleOutcome(msg.payload);
}

function applyBattleOutcome(p) {
  const attacker = (p.attackerId && state.armies.find((a) => a.id === p.attackerId)) || state.armies.find((a) => a.faction === p.faction);
  const defender = p.enemyFaction ? ((p.defenderId && state.armies.find((a) => a.id === p.defenderId)) || state.armies.find((a) => a.faction === p.enemyFaction)) : null;
  if (attacker && p.attackerTroops != null) attacker.troops = p.attackerTroops;
  if (defender && p.defenderTroops != null) defender.troops = p.defenderTroops;
  if (attacker && p.at) { attacker.lon = p.at[0]; attacker.lat = p.at[1]; attacker.march = null; attacker.status = '驻守'; }
  if (defender && p.defenderPos) { defender.lon = p.defenderPos[0]; defender.lat = p.defenderPos[1]; defender.march = null; defender.status = '驻守'; }
  if (p.eliminatedId) {
    state.armies = state.armies.filter((a) => a.id !== p.eliminatedId);
    state.map.setArmies(state.armies);
    if (state.selectedArmy && state.selectedArmy.id === p.eliminatedId) clearSelection(true);
    renderStats();
    renderPowerList();
    renderMyArmies(true);
  }
  if (p.territory) {
    const t = p.territory;
    if (Array.isArray(t.rings) && t.rings.length) {
      state.conquests.push({
        owner: t.owner || p.faction, color: t.color || (attacker ? attacker.color : '#d9b26b'),
        fromFaction: t.fromFaction || p.enemyFaction || '', rings: t.rings,
        at: Array.isArray(t.at) ? t.at : [0, 0], year: Number(t.year) || state.currentYear
      });
      if (state.conquests.length > MAX_CONQUESTS) state.conquests.shift();
      state.map.setConquests(state.conquests);
    }
  }
  if (p.location) state.map.addEffect({ kind: 'battle', lon: p.location[0], lat: p.location[1], color: attacker ? attacker.color : '#d9b26b', text: p.winner === 'attacker' ? '破阵' : '却敌', dur: 2600 });
  addEvent((p.ai ? 'AI · ' : '') + (p.text || '远方传来战报'));
  const playerWon = p.faction && isHumanFaction(p.faction);
  const involved = playerWon || (p.enemyFaction && isHumanFaction(p.enemyFaction));
  if (involved) showBattleResult(p.text || '远方传来战报', playerWon, playerWon ? '全歼' : '全军覆没');
  if (p.major) worldBroadcast(p.text || '远方传来战报', !involved || playerWon ? 'win' : 'loss');
  refreshArmyPanel();
}

function onSystem(msg) {
  if (!msg || !msg.text) return;
  if (msg.level === 'info') toast(msg.text, '', 2600);
}

function queueYearSync() {
  if (state.netStatus !== 'online' || !state.room || !state.isHost) return;
  if (state.pendingSync) return;
  state.pendingSync = setTimeout(() => {
    state.pendingSync = null;
    if (state.netStatus === 'online' && state.room && state.isHost) {
      state.net.send({ type: 'year', year: Math.round(state.currentYear) });
    }
  }, 260);
}

function leaveRoom() {
  clearSelection(true);
  if (state.net) state.net.close(false);
  state.room = null;
  state.roomCode = '';
  state.isHost = false;
  state.myFaction = null;
  state.selfId = null;
  state.joinedOnce = false;
  if (state.map) state.map.setMyFaction(activeFaction());
  state.netStatus = 'offline';
  renderRoom();
  updateNetworkChrome();
  setNetStatus('offline');
  toast('已离开房间，回到单机推演。', '', 2600);
}

function updateNetworkChrome() {
  const online = state.netStatus === 'online' && state.room;
  ui['online-chip'].classList.toggle('live', !!online);
  if (online) {
    const count = state.room.members ? state.room.members.length : 1;
    ui['online-text'].textContent = '房间 ' + state.roomCode + ' · ' + count + ' 人';
    ui['online-sub'].textContent = state.isHost ? '你是房主 · 掌控共同时间轴' : (state.myFaction ? '节制 ' + cnName(state.myFaction) : '请认领一个国家');
    ui['live-dot'].classList.add('online');
    ui['connection-label'].textContent = '联机 · ' + state.roomCode;
  } else {
    const player = state.playerFaction;
    ui['online-text'].textContent = player ? '你的国家 · ' + cnName(player) : '单机推演';
    const ownCount = player ? state.armies.filter((a) => a.faction === player).length : 0;
    const aiCount = Math.max(0, state.armies.length - ownCount);
    ui['online-sub'].textContent = state.netStatus === 'connecting' ? '正在接入房间…' : (player ? '其余 ' + aiCount + ' 支军团由 AI 控制' : '等待选择国家');
  }
  const locked = isTimelineLocked();
  ui['play-btn'].disabled = locked;
  ui['play-btn'].style.opacity = locked ? '0.45' : '1';
  const rate = 4 * (SPEEDS[state.speedIndex] || 1);
  ui['timeline-lock'].textContent = locked ? '房主控制共同时间轴' : (state.playing ? rate + ' 年 / 分钟 · 自动推进' : '已暂停 · 点击播放继续');
  ui['timeline-dock'].classList.toggle('locked', locked);
  if (state.room) populateCountrySelect();
  updateTimelineUI();
}

function renderRoom() {
  const room = state.room;
  const box = ui['room-box'];
  const form = document.querySelector('.net-form');
  if (!room) {
    box.classList.add('hidden');
    if (form) form.classList.remove('hidden');
    ui['members-list'].innerHTML = '';
    ui['room-code-display'].textContent = '——';
    return;
  }
  box.classList.remove('hidden');
  if (form) form.classList.add('hidden');
  ui['room-code-display'].textContent = room.code || state.roomCode;
  ui['room-role'].textContent = state.isHost ? '你是房主 · 时间轴由你控制' : '房主在掌控共同时间轴 · 你只控制自己的国家';
  const members = room.members || [];
  ui['member-count'].textContent = members.length + ' 人';
  const claims = room.claims || {};
  const claimOf = {};
  for (const key of Object.keys(claims)) claimOf[claims[key]] = key;
  ui['members-list'].innerHTML = members.map((m) => {
    const country = claimOf[m.id] ? cnName(claimOf[m.id]) : '尚未认领';
    const role = m.id === room.hostId ? '房主' : (m.id === state.selfId ? '你' : '统帅');
    return '<div class="member-row"><span class="member-avatar">' + esc((m.name || '?').slice(0, 1)) + '</span>' +
      '<span class="member-name">' + esc(m.name || '无名') + '</span>' +
      '<span class="member-country">' + esc(country) + '</span>' +
      '<span class="member-role">' + role + '</span></div>';
  }).join('');
  renderChat(room.events || []);
  populateCountrySelect();
}

function populateCountrySelect() {
  const select = ui['country-select'];
  if (!state.room) return;
  const claims = state.room.claims || {};
  const previous = select.value;
  const options = ['<option value="">选择你的国家…</option>'];
  const seenFactions = new Set();
  for (const a of state.armies) {
    if (isRebelFaction(a.faction)) continue;
    if (seenFactions.has(a.faction)) continue;
    seenFactions.add(a.faction);
    const owner = claims[a.faction];
    const mine = owner && owner === state.selfId;
    const other = owner && owner !== state.selfId;
    options.push('<option value="' + esc(a.faction) + '"' + (other ? ' disabled' : '') + (mine ? ' selected' : '') + '>' +
      esc(a.factionCn) + (other ? ' · 已被认领' : mine ? ' · 你的国家' : '') + '</option>');
  }
  select.innerHTML = options.join('');
  if (state.myFaction) select.value = state.myFaction;
  else if (previous) {
    let stillThere = false;
    for (const opt of select.options) if (opt.value === previous) stillThere = true;
    select.value = stillThere ? previous : '';
  }
}

function sendChat() {
  const text = (ui['chat-input'].value || '').trim();
  if (!text || !state.room) return;
  if (!state.net.send({ type: 'chat', text: text })) { toast('当前未连接房间', 'war'); return; }
  ui['chat-input'].value = '';
}

function renderChat(events) {
  const log = ui['room-chat-log'];
  if (!events || !events.length) {
    log.innerHTML = '<div class="chat-line" style="color:#5f716e">房间已建立，发一条消息试试。</div>';
    return;
  }
  log.innerHTML = events.slice(-40).map((e) => {
    if (e.kind === 'system') return '<div class="chat-line"><b>·</b>' + esc(e.text) + '</div>';
    return '<div class="chat-line"><b>' + esc(e.name || '战报') + '</b>' + esc(e.text) + '</div>';
  }).join('');
  log.scrollTop = log.scrollHeight;
}

/* -------------------------------------------------- debug hook */
window.__ifhistory = {
  get state() { return state; },
  get map() { return state.map; },
  get music() { return music; },
  aiStep: function () { return aiTick(); },
  coordinateStep: function () { return friendlyCoordTick(); },
  startCardBattle: function (index) { return startCardBattle(state.armies[index]); },
  setYear: function (year) { return setYear(year, { fromNetwork: true }); },
  selectArmy: function (index) { return selectArmy(state.armies[index]); },
  startMarch: function (index, lon, lat) { if (state.armies[index]) startMarch(state.armies[index], [lon, lat], false); },
  capture: function (index, lon, lat) {
    const army = state.armies[index];
    return army ? captureTerritory(army, null, [lon, lat], [lon - 1, lat]) : null;
  },
  debugClip: function (faction, at, from) {
    const t = findNearestPolygon(faction, at, 5000);
    if (!t) return { error: 'no target' };
    let dx = at[0] - from[0]; let dy = at[1] - from[1];
    if (Math.abs(dx) > 180) dx = dx > 0 ? dx - 360 : dx + 360;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const dir = [dx / len, dy / len];
    const cut = [at[0] + dir[0] * 0.85, at[1] + dir[1] * 0.85];
    const clipped = clipRingHalfPlane(t.poly[0], cut, dir);
    return { subject: t.feature.subject, dist: t.dist, center: t.center, rawPoints: t.poly[0].length, clippedPoints: clipped.length, clippedArea: polygonArea(clipped), start: t.poly[0].slice(0, 3), cut: cut, dir: dir };
  }
};

/* -------------------------------------------------- kickoff */
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
