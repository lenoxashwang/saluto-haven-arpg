// Global STATE, Item/Charm/Unique Generators, Croco T1~T10 Schema, Hex Profile & Stat Aggregation

const STATE = {
 zone: {
 type: 'town', // 'town' | 'map' | 'abyss' | 'raid'
 name: '萨鲁托主城圣港',
 tier: 1,
 level: 68,
 quant: 0,
 rare: 0,
 monsterMore: 1.0,
 abyssDepth: 1,
 abyssHighest: 1,
 abyssKills: 0,
 abyssGoal: 28,
 raidId: null,
 raidHard: false,
 raidRevivesLeft: 3
 },
 // Persisted active map instance when player portals to Saluto Town or dies!
 savedDungeon: null, // { zoneSnap, monsters, groundLoot, interactables, portalsLeft, portalsMax, playerReturnX, playerReturnY }

 player: {
 x: 0, y: 40, vx: 0, vy: 0, radius: 18, facing: 0,
 level: 25, xp: 1400, xpNext: 5000,
 hp: 1200, maxHp: 1200, es: 250, maxEs: 250, mp: 260, maxMp: 260,
 isDead: false,
 invulnTimer: 0,
 dodgeCd: 0, dodgeTimer: 0, dodgeDx: 0, dodgeDy: 0,
 eoTimer: 0, // Elemental Overload 8s buff
 bvStacks: 0, bvTimer: 0,
 cocCdTimer: 0,
 esRechargeDelay: 0,
 baseStr: 35, baseDex: 35, baseInt: 35,
 allocatedStr: 0, allocatedDex: 0, allocatedInt: 0,
 attrPoints: 25,
 passivePoints: 28,
 skillSlots: ['whirlwind', 'frostNova', 'leapSlam', 'arc'],
 skillCds: [0, 0, 0, 0],
 hhBuffs: [] // Headhunter stolen buffs { name, timer }
 },

 gold: 18500,
 eventCoins: 28,
 resurrectionScrolls: 5,
 currencies: {
 transmute: 30, alteration: 40, regal: 18, alchemy: 20, chaos: 25,
 exalted: 8, divine: 6, vaal: 10, whetstone: 35,
 skillEngrave: 4, linkEngrave: 4, unityLink: 3, charmEssence: 5
 },

 // 196-Node Hybrid Zodiac-Passive Allocations
 allocatedPassives: new Set(['origin', 'sp_0', 'sp_2', 'hw_3', 'hw_4', 'zc_0_w0', 'zc_0_w1', 'zc_0_w2']),
 masteryChoices: {}, // nodeId -> masteryOptionId
 jewelSockets: {}, // jw_0 -> jewelObj

 // 37-Cell Hex Board: cellIdx -> { kind: 'active'|'support'|'sacred', id, level, awaken: null|'source'|'verity'|'transcend' }
 hexBoard: {},
 runeBenchStock: ['summonArmy', 'ancestralTotem', 'righteousFire', 'flickerStrike', 'stormBrand', 'multishot', 'fireball', 'toxicRain', 'bladeVortex', 'earthshatter', 'gmp', 'conc', 'eleFocus', 'pierce', 'spellEcho', 'addedCold', 'addedChaos', 'brutality'],
 sacredBag: ['magrothStone'],
 selectedHexIdx: 0,

 // Equipment & 32-Slot Bag
 equipment: {},
 bag: [],
 selectedBagUid: null,
 selectedCraftUid: null,

 // Lacrima 3-Slot Unique-Devouring Altar
 lacrima: [
 { slotType: 'weapon', label: '第一圣物眼 · 兵刃共鸣槽', item: null, rate: 1.0 },
 { slotType: 'armor', label: '第二圣物躯 · 圣甲共鸣槽', item: null, rate: 1.0 },
 { slotType: 'any', label: '第三神话魔眼 · 万象跨界槽', item: null, rate: 1.05 }
 ],

 // 6-Wedge Zodiac Charm Wheel & Central Chaos Star
 charmWheel: {
 slotLevels: [1, 1, 1, 0, 0, 0],
 wedges: [null, null, null, null, null, null],
 chaosStar: null,
 charmBag: []
 },

 // Ascendancy & Twelve Gods Sanctum
 sanctum: {
 ascClass: 'slayer',
 unlockedAscNodes: new Set(['sl_1', 'sl_2']),
 ascPointsLeft: 2,
 activeGodPact: 'casthor'
 },

 // Flasks (4 slots)
 flasks: [
 { name: '不朽生命圣瓶', charges: 45, maxCharges: 45, cost: 15, activeTimer: 0, dur: 3.5, autoMode: 'hpLow', desc: '立即恢复 38% 最大生命并在3.5秒内持续回血' },
 { name: '永恒魔力圣瓶', charges: 45, maxCharges: 45, cost: 12, activeTimer: 0, dur: 3.5, autoMode: 'mpLow', desc: '立即恢复 45% 最大魔力并提高魔力再生' },
 { name: '行云水银药剂', charges: 40, maxCharges: 40, cost: 20, activeTimer: 0, dur: 5.0, autoMode: 'onElite', desc: '移动速度 +38%，攻击与施法速度 +16%' },
 { name: '星辰坚岩药剂', charges: 40, maxCharges: 40, cost: 20, activeTimer: 0, dur: 5.0, autoMode: 'onElite', desc: '+1200 护甲值，+12% 全元素抗性，+10% 格挡率' }
 ],

 // Companion Pet & Loot Filter / Auto-Salvage
 pet: {
 activeId: 'owl',
 x: -35, y: 55,
 enabled: true,
 pickGoldAndCoins: true,
 pickCurrencyAndScarab: true,
 pickRuneAndEssence: true,
 pickCharmAndJewel: true,
 pickUnique: true,
 pickRare: true,
 minRareIlvl: 60,
 pickMagic: false,
 pickNormal: false,
 autoSalvageFiltered: true,
 groundLabelMode: 'smart', // 'all' | 'smart' | 'strict'
 statsPicked: 0,
 statsSalvaged: 0,
 statsGoldEarned: 0,
 targetLootId: null
 },

 // Atlas Map Device, Scarabs & Interactive 38-Node Atlas Passive Tree
 atlas: {
 selectedTier: 10,
 selectedCraft: 'kc_fortune',
 scarabSlots: ['sc_abyss', 'sc_shrine', null, null],
 scarabStock: { sc_abyss: 5, sc_titan: 3, sc_shrine: 5, sc_strongbox: 4, sc_rune: 4, sc_festival: 4 },
 atlasPointsAllocated: 14,
 atlasPointsMax: 38,
 treeAllocated: ['at_sc_1', 'at_sc_2', 'at_br_1', 'at_br_2', 'at_dl_1', 'at_bx_1', 'at_sh_1', 'at_bs_1'],
 raidClears: { magroth: 0, vilam: 0, celene: 0, karthus: 0 },
 breachClears: 0,
 deliriumBestTier: 0
 },

 // Merchant Brown Refreshable Shop
 merchantStock: [],

 // Combat Runtime Entities
 monsters: [],
 projectiles: [],
 groundEffects: [],
 groundLoot: [],
 interactables: [],
 particles: [],
 floatTexts: [],

 // Telemetry & DPS Meter
 telemetry: {
 skillDmg: {},
 dmgTakenBySource: {},
 recentDpsWindow: [],
 lastDeathReport: null
 },

 // Backup snapshot before Preset Trial
 personalSaveBackup: null,
 derived: {}
};

function addLog(html, color = '#e2e8f0') {
 const box = document.getElementById('combatLogBox');
 if (!box) return;
 const div = document.createElement('div');
 div.className = 'log-line';
 div.style.color = color;
 div.innerHTML = html;
 box.appendChild(div);
 while (box.children.length > 42) box.removeChild(box.firstChild);
 box.scrollTop = box.scrollHeight;
}

function spawnFloatText(x, y, txt, color = '#fff', size = 14) {
 if (STATE.floatTexts.length > 55) STATE.floatTexts.shift();
 STATE.floatTexts.push({ x, y, txt, color, size, life: 1.05, maxLife: 1.05, vy: -38 });
}

// Item & Charm Generators
const AFFIX_POOL = [
 { key: 'hp', label: '最大生命', min: 35, max: 115, fmt: v => `+${v} 最大生命` },
 { key: 'es', label: '最大能量护盾', min: 30, max: 120, fmt: v => `+${v} 最大能量护盾` },
 { key: 'incDmg', label: '全伤害提升', min: 16, max: 46, fmt: v => `+${v}% 全技能伤害` },
 { key: 'atkSpd', label: '攻施速度', min: 6, max: 18, fmt: v => `+${v}% 攻击与施法速度` },
 { key: 'critMulti', label: '暴击伤害', min: 18, max: 45, fmt: v => `+${v}% 暴击伤害加成` },
 { key: 'incCrit', label: '暴击率', min: 18, max: 42, fmt: v => `+${v}% 暴击几率` },
 { key: 'resAll', label: '全元素抗性', min: 8, max: 22, fmt: v => `+${v}% 全部元素抗性` },
 { key: 'chaosRes', label: '混沌抗性', min: 10, max: 28, fmt: v => `+${v}% 混沌抗性` },
 { key: 'str', label: '力量', min: 15, max: 48, fmt: v => `+${v} 力量` },
 { key: 'dex', label: '敏捷', min: 15, max: 48, fmt: v => `+${v} 敏捷` },
 { key: 'int', label: '智力', min: 15, max: 48, fmt: v => `+${v} 智力` },
 { key: 'moveSpd', label: '移动速度', min: 12, max: 30, fmt: v => `+${v}% 移动速度` }
];

function generateGearItem(ilvl = 70, forceRarity = null, forceSlot = null) {
 const slotObj = forceSlot ? EQUIP_SLOTS.find(s => s.key === forceSlot) : EQUIP_SLOTS[Math.floor(Math.random() * EQUIP_SLOTS.length)];
 let rarity = forceRarity;
 if (!rarity) {
 const r = Math.random();
 rarity = r < 0.035 ? 'unique' : r < 0.34 ? 'rare' : r < 0.72 ? 'magic' : 'normal';
 }
 if (rarity === 'unique') return generateUniqueItem(null, ilvl);

 const scale = 0.55 + Math.min(1.45, ilvl / 75);
 const baseStat = {};
 if (slotObj.key === 'weapon') {
 baseStat.atkMin = Math.round((28 + Math.random()*16) * scale);
 baseStat.atkMax = Math.round((62 + Math.random()*32) * scale);
 baseStat.crit = +(6.2 + Math.random()*1.8).toFixed(1);
 } else if (slotObj.key === 'offhand') {
 baseStat.armor = Math.round(140 * scale);
 baseStat.es = Math.round(65 * scale);
 baseStat.block = 22;
 } else if (['helmet','body','gloves','boots'].includes(slotObj.key)) {
 const mult = slotObj.key === 'body' ? 1.8 : 1.0;
 baseStat.armor = Math.round(125 * scale * mult);
 baseStat.evasion = Math.round(95 * scale * mult);
 baseStat.es = Math.round(52 * scale * mult);
 } else {
 baseStat.hp = Math.round(35 * scale);
 baseStat.resAll = Math.round(8 * scale);
 }

 const affixCount = rarity === 'rare' ? (4 + Math.floor(Math.random()*3)) : rarity === 'magic' ? (1 + Math.floor(Math.random()*2)) : 0;
 const chosen = [];
 const pool = [...AFFIX_POOL].sort(() => Math.random() - 0.5);
 const affixes = [];
 const modStats = {};
 for (let i = 0; i < affixCount && i < pool.length; i++) {
 const a = pool[i];
 const tierScale = 0.55 + Math.random() * 0.55 * Math.min(1.25, ilvl / 78);
 const val = Math.max(1, Math.round(a.min + (a.max - a.min) * tierScale));
 const tierNum = val >= a.max * 0.88 ? 'T1' : val >= a.max * 0.68 ? 'T2' : 'T3';
 modStats[a.key] = (modStats[a.key] || 0) + val;
 affixes.push(`[${tierNum}] ${a.fmt(val)}`);
 chosen.push({ key: a.key, val });
 }
 const prefixTitle = rarity === 'rare' ? '黄道星铸·' : rarity === 'magic' ? '精良·' : '朴素·';
 return {
 uid: nextUid(), name: prefixTitle + slotObj.name, slot: slotObj.key, ico: slotObj.ico,
 rarity, ilvl, quality: 0, corrupted: false,
 baseStat, modStats, affixes, uniqueEffect: null, priceGold: Math.round((180 + ilvl * 8) * (rarity === 'rare' ? 2.4 : 1.1))
 };
}

function generateUniqueItem(uId = null, ilvl = 82) {
 const tpl = uId ? (UNIQUE_ITEMS.find(u => u.uId === uId) || UNIQUE_ITEMS[0]) : UNIQUE_ITEMS[Math.floor(Math.random() * UNIQUE_ITEMS.length)];
 return {
 uid: nextUid(), uId: tpl.uId, name: tpl.name, slot: tpl.slot, ico: tpl.ico,
 rarity: 'unique', ilvl, quality: Math.floor(Math.random() * 12), corrupted: false,
 baseStat: Object.assign({}, tpl.baseStat), modStats: {},
 affixes: [...tpl.affixes], uniqueEffect: tpl.uniqueEffect, priceGold: 4200
 };
}

function generateCharm(tier = 6, forceDeity = null, isLegendary = false) {
 const deity = forceDeity ? DEITIES.find(d => d.id === forceDeity) : DEITIES[Math.floor(Math.random() * DEITIES.length)];
 const blessing = Math.round((16 + Math.random() * 14) * (tier / 6) * (isLegendary ? 1.32 : 1.0));
 const statVal = Math.round((14 + Math.random() * 16) * (isLegendary ? 1.45 : 1.0));
 return {
 uid: nextUid(),
 name: `${isLegendary ? '🌟传说·' : '稀有·'}${deity.name.split(' ')[0]}神威护符 T${tier}`,
 deityId: deity.id, deityName: deity.name, color: deity.color,
 tier, isLegendary, blessing,
 incDmg: statVal, hp: isLegendary ? 45 : 22,
 legendAffix: isLegendary ? '【传说神威】总伤害 ×1.08 且全元素抗性 +8%' : null
 };
}

function refreshMerchantStock() {
 const lv = Math.max(60, STATE.player.level + 45);
 STATE.merchantStock = [
 generateGearItem(lv, 'rare', 'weapon'),
 generateGearItem(lv, 'rare', 'body'),
 generateGearItem(lv, 'rare', 'boots'),
 generateGearItem(lv, 'rare', 'ring1'),
 generateGearItem(lv, 'magic', 'amulet'),
 generateGearItem(lv, 'rare', 'helmet')
 ];
}

// Compute Linked Active Skill Profiles from 37-Cell Hex Board
function getHexSkillProfile(skillId) {
 const def = ACTIVE_SKILLS[skillId] || ACTIVE_SKILLS.whirlwind;
 let hexCell = null;
 let cellData = null;
 HEX_CELLS.forEach(c => {
 const d = STATE.hexBoard[c.idx];
 if (d && d.kind === 'active' && d.id === skillId) { hexCell = c; cellData = d; }
 });

 const level = cellData ? cellData.level : 20;
 const awkKey = cellData ? cellData.awaken : null;
 const awkObj = (awkKey && def.awakenings[awkKey]) ? def.awakenings[awkKey] : null;

 let moreMult = 1 + (level - 1) * 0.065;
 let manaMult = 1.0;
 let extraProj = 0;
 let areaMult = 1.0;
 let spdMult = 1.0;
 let cdMult = 1.0;
 let pierce = 0;
 let extraChain = 0;
 let critChanceAdd = 0;
 let critMultiAdd = 0;
 let penAdd = 0;
 let leechAdd = 0;
 let staggerMult = def.staggerMult || 1.0;
 let flatBonus = 0;
 let hasCoC = false, cocTriggeredSpell = null, cocCd = 0.15;
 let hasCoH = false;
 let hasEcho = false;
 let meteorProc = false;
 let extraLevel = 0;
 const linkedNames = [];

 if (awkObj) {
 if (awkObj.more) moreMult *= awkObj.more;
 if (awkObj.radMult) areaMult *= awkObj.radMult;
 if (awkObj.spdMult) spdMult *= awkObj.spdMult;
 if (awkObj.cdMult) cdMult *= awkObj.cdMult;
 if (awkObj.extraProj) extraProj += awkObj.extraProj;
 if (awkObj.pierce) pierce += awkObj.pierce;
 if (awkObj.extraChain) extraChain += awkObj.extraChain;
 if (awkObj.baseCrit) critChanceAdd += awkObj.baseCrit;
 if (awkObj.critMulti) critMultiAdd += awkObj.critMulti;
 if (awkObj.pen) penAdd += awkObj.pen;
 if (awkObj.stag) staggerMult *= awkObj.stag;
 }

 if (hexCell) {
 HEX_CELLS.forEach(nb => {
 if (!areHexNeighbors(hexCell, nb)) return;
 const nd = STATE.hexBoard[nb.idx];
 if (!nd) return;
 if (nd.kind === 'support') {
 const sup = SUPPORT_RUNES[nd.id];
 if (!sup) return;
 linkedNames.push(sup.name + (nd.awaken ? '★' : ''));
 let sMore = sup.more || 1.0;
 let sMana = sup.manaMult || 1.15;
 if (nd.awaken === 'source') sMana = 1.0;
 if (nd.awaken === 'verity') sMore += 0.12;
 if (nd.awaken === 'transcend') extraLevel += 1;

 moreMult *= sMore;
 manaMult *= sMana;
 if (sup.extraProj) extraProj += sup.extraProj + (nd.awaken === 'verity' ? 1 : 0);
 if (sup.areaMult) areaMult *= sup.areaMult;
 if (sup.spdMult) spdMult *= sup.spdMult;
 if (sup.pierce) pierce += sup.pierce;
 if (sup.critChance) critChanceAdd += sup.critChance;
 if (sup.critMulti) critMultiAdd += sup.critMulti + (nd.awaken === 'verity' ? 25 : 0);
 if (sup.leech) leechAdd += sup.leech;
 if (sup.staggerBonus) staggerMult *= (1 + sup.staggerBonus);
 if (sup.flatEle) flatBonus += (sup.flatEle[0] + sup.flatEle[1]) * 0.5 * (nd.awaken === 'verity' ? 2 : 1);
 if (sup.echo && def.tags.includes('法术')) hasEcho = true;
 if (sup.id === 'coh') hasCoH = true;
 if (sup.id === 'coc' && def.tags.includes('攻击')) {
 hasCoC = true;
 if (nd.awaken === 'verity') cocCd = 0.10;
 // Find any Active Spell adjacent to this CoC cell!
 HEX_CELLS.forEach(nb2 => {
 if (!areHexNeighbors(nb, nb2)) return;
 const d2 = STATE.hexBoard[nb2.idx];
 if (d2 && d2.kind === 'active' && ACTIVE_SKILLS[d2.id] && ACTIVE_SKILLS[d2.id].tags.includes('法术')) {
 cocTriggeredSpell = d2.id;
 }
 });
 if (!cocTriggeredSpell) cocTriggeredSpell = 'frostNova';
 }
 } else if (nd.kind === 'sacred') {
 const sac = SACRED_RUNESTONES[nd.id];
 if (sac) {
 linkedNames.push(sac.name);
 moreMult *= sac.more;
 if (nd.id === 'magrothStone') { meteorProc = true; staggerMult *= 1.25; }
 if (nd.id === 'vilamStone') cdMult *= 0.82;
 if (nd.id === 'serpensStone') { extraLevel += 2; penAdd += 10; }
 if (nd.id === 'genesisStone') spdMult *= 1.16;
 }
 }
 });
 }

 if (extraLevel > 0) moreMult *= (1 + extraLevel * 0.08);

 return {
 def, level: level + extraLevel, awkKey, awkObj, moreMult, manaMult,
 extraProj, areaMult, spdMult, cdMult, pierce, extraChain,
 critChanceAdd, critMultiAdd, penAdd, leechAdd, staggerMult, flatBonus,
 hasCoC, cocTriggeredSpell, cocCd, hasCoH, hasEcho, meteorProc, linkedNames
 };
}

// Master Stat Aggregation
function recomputeStats() {
 const p = STATE.player;
 const s = {
 str: p.baseStr + (p.allocatedStr || 0),
 dex: p.baseDex + (p.allocatedDex || 0),
 int: p.baseInt + (p.allocatedInt || 0),
 flatHp: 220 + p.level * 14, incHp: 0,
 flatEs: 0, incEs: 0, esMult: 1.0,
 flatMp: 95 + p.level * 5, incMp: 0,
 armor: 60, evasion: 50, block: 0, physDr: 0,
 resFire: 15, resCold: 15, resLight: 15, chaosRes: 0, maxRes: 75, maxChaosRes: 75,
 atkMin: 18, atkMax: 34, baseCrit: 6.5, incCrit: 0, critMulti: 150,
 incDmg: 0, moreMult: 1.0, atkSpd: 0, castSpd: 0, moveSpd: 0, cdr: 0,
 areaPct: 0, extraProj: 0, pierce: 0, extraChain: 0, pen: 0, stagger: 0,
 leechPct: 0.5, regenPct: 1.0, lifeOnHit: 0, esOnHit: 0, killLifePct: 0,
 manaCostRed: 0, momPct: 0, goldFind: 0, mfQuant: 0, mfRare: 0,
 extraMinion: 0, extraTotem: 0, extraBrand: 0, thorns: 0, uniquesActive: new Set(), keystones: new Set()
 };

 // Helper to apply stat dictionary
 const addDict = (dict, mult = 1.0) => {
 if (!dict) return;
 if (dict.str) s.str += Math.round(dict.str * mult);
 if (dict.dex) s.dex += Math.round(dict.dex * mult);
 if (dict.int) s.int += Math.round(dict.int * mult);
 if (dict.hp) s.flatHp += Math.round(dict.hp * mult);
 if (dict.incHp) s.incHp += dict.incHp * mult;
 if (dict.es) s.flatEs += Math.round(dict.es * mult);
 if (dict.incEs) s.incEs += dict.incEs * mult;
 if (dict.mp) s.flatMp += Math.round(dict.mp * mult);
 if (dict.incMp) s.incMp += dict.incMp * mult;
 if (dict.armor) s.armor += Math.round(dict.armor * mult);
 if (dict.evasion) s.evasion += Math.round(dict.evasion * mult);
 if (dict.block) s.block += dict.block * mult;
 if (dict.physDr) s.physDr += dict.physDr * mult;
 if (dict.resAll) { s.resFire += dict.resAll*mult; s.resCold += dict.resAll*mult; s.resLight += dict.resAll*mult; }
 if (dict.chaosRes) s.chaosRes += dict.chaosRes * mult;
 if (dict.maxRes) s.maxRes += dict.maxRes * mult;
 if (dict.atkMin) s.atkMin += Math.round(dict.atkMin * mult);
 if (dict.atkMax) s.atkMax += Math.round(dict.atkMax * mult);
 if (dict.crit) s.baseCrit = Math.max(s.baseCrit, dict.crit);
 if (dict.baseCrit) s.baseCrit += dict.baseCrit * mult;
 if (dict.incCrit) s.incCrit += dict.incCrit * mult;
 if (dict.critMulti) s.critMulti += dict.critMulti * mult;
 if (dict.incDmg) s.incDmg += dict.incDmg * mult;
 if (dict.moreDmg) s.moreMult *= (1 + (dict.moreDmg * mult) / 100);
 if (dict.atkSpd) s.atkSpd += dict.atkSpd * mult;
 if (dict.castSpd) s.castSpd += dict.castSpd * mult;
 if (dict.moveSpd) s.moveSpd += dict.moveSpd * mult;
 if (dict.cdr) s.cdr += dict.cdr * mult;
 if (dict.areaPct) s.areaPct += dict.areaPct * mult;
 if (dict.extraProj) s.extraProj += Math.round(dict.extraProj * mult);
 if (dict.pierce) s.pierce += Math.round(dict.pierce * mult);
 if (dict.extraChain) s.extraChain += Math.round(dict.extraChain * mult);
 if (dict.pen) s.pen += dict.pen * mult;
 if (dict.stagger) s.stagger += dict.stagger * mult;
 if (dict.leechPct) s.leechPct += dict.leechPct * mult;
 if (dict.regenPct) s.regenPct += dict.regenPct * mult;
 if (dict.lifeOnHit) s.lifeOnHit += dict.lifeOnHit * mult;
 if (dict.esOnHit) s.esOnHit += dict.esOnHit * mult;
 if (dict.killLifePct) s.killLifePct += dict.killLifePct * mult;
 if (dict.manaCostRed) s.manaCostRed += dict.manaCostRed * mult;
 if (dict.momPct) s.momPct += dict.momPct * mult;
 if (dict.goldFind) s.goldFind += dict.goldFind * mult;
 if (dict.mfQuant) s.mfQuant += dict.mfQuant * mult;
 if (dict.mfRare) s.mfRare += dict.mfRare * mult;
 if (dict.extraMinion) s.extraMinion += Math.round(dict.extraMinion * mult);
 if (dict.extraTotem) s.extraTotem += Math.round(dict.extraTotem * mult);
 if (dict.extraBrand) s.extraBrand += Math.round(dict.extraBrand * mult);
 if (dict.thorns) s.thorns += Math.round(dict.thorns * mult);
 };

 // 1. Equipment (with Blacksmith Quality +0%~+20% scaling base defense/weapon!)
 Object.values(STATE.equipment).forEach(it => {
 if (!it) return;
 const qMult = 1 + ((it.quality || 0) + (it.bonusQuality || 0)) / 100;
 addDict(it.baseStat, qMult);
 addDict(it.modStats, 1.0);
 if (it.uId) s.uniquesActive.add(it.uId);
 });

 // 2. Lacrima 3-Slot Unique Devouring
 STATE.lacrima.forEach(slot => {
 if (!slot.item) return;
 addDict(slot.item.baseStat, slot.rate || 1.0);
 if (slot.item.uId) s.uniquesActive.add(slot.item.uId);
 });

 const masteryAmp = s.uniquesActive.has('zodiacCrown') ? 1.35 : 1.0;

 // 3. 196-Node Hybrid Zodiac-Passive Star Web + PoE Masteries + Keystones
 STATE.allocatedPassives.forEach(nid => {
 const node = ZODIAC_GRAPH.nodes[nid];
 if (!node) return;
 if (node.kind === 'keystone') {
 s.keystones.add(node.id);
 } else if (node.kind === 'mastery') {
 const mPick = STATE.masteryChoices[nid];
 const opt = node.masteryOptions && node.masteryOptions.find(o => o.id === mPick);
 if (opt) addDict(opt.stats, masteryAmp);
 } else {
 addDict(node.stats, 1.0);
 }
 });

 // 4. 6-Wedge Zodiac Charm Wheel & Central Chaos Star
 const deityTotals = {};
 const ringBonus = s.uniquesActive.has('hollowPalm') ? 1.15 : 1.0;
 STATE.charmWheel.wedges.forEach((ch, idx) => {
 if (!ch) return;
 const sectorDeity = DEITIES[idx].id;
 const matchMult = (ch.deityId === sectorDeity ? 1.25 : 1.0) * (1 + (STATE.charmWheel.slotLevels[idx] || 0) * 0.06) * ringBonus;
 const bVal = Math.round(ch.blessing * matchMult);
 deityTotals[ch.deityId] = (deityTotals[ch.deityId] || 0) + bVal;
 s.incDmg += Math.round(ch.incDmg * matchMult);
 s.flatHp += ch.hp || 20;
 if (ch.isLegendary) { s.moreMult *= 1.08; s.resFire += 8; s.resCold += 8; s.resLight += 8; }
 });
 if (STATE.charmWheel.chaosStar) {
 const cs = STATE.charmWheel.chaosStar;
 s.moreMult *= (1 + cs.morePct / 100);
 s.flatHp += 90; s.flatEs += 90;
 DEITIES.forEach(d => { deityTotals[d.id] = (deityTotals[d.id] || 0) + cs.allBlessing; });
 }
 s.deityTotals = deityTotals;
 DEITIES.forEach(d => {
 const v = deityTotals[d.id] || 0;
 if (v >= 40) {
 if (d.id === 'casthor') s.incDmg += 22;
 if (d.id === 'alyssa') { s.incDmg += 25; s.incCrit += 25; }
 if (d.id === 'boreal') { s.atkSpd += 14; s.castSpd += 14; s.moveSpd += 10; }
 if (d.id === 'vesper') s.incDmg += 26;
 if (d.id === 'seraphim') { s.incHp += 16; s.incEs += 16; }
 if (d.id === 'aquila') { s.goldFind += 35; s.mfQuant += 25; }
 }
 if (v >= 80) {
 if (d.id === 'casthor') s.pen += 10;
 if (d.id === 'alyssa') s.critMulti += 35;
 if (d.id === 'boreal') { s.cdr += 20; s.extraChain += 1; }
 if (d.id === 'vesper') s.chaosRes += 25;
 if (d.id === 'seraphim') { s.block += 8; s.maxRes += 4; }
 if (d.id === 'aquila') s.mfRare += 45;
 }
 if (v >= 140) {
 s.moreMult *= 1.18;
 if (d.id === 'seraphim') s.physDr += 12;
 }
 });

 // 5. Ascendancy & Twelve Gods Pact
 const asc = STATE.sanctum.unlockedAscNodes;
 if (asc.has('sl_1')) s.moreMult *= 1.15;
 if (asc.has('sl_2')) s.regenPct += 2.2;
 if (asc.has('sl_3')) { s.baseCrit = Math.max(s.baseCrit, 8.5); s.critMulti += 45; }
 if (asc.has('sl_4')) { s.areaPct += 28; s.moreMult *= 1.20; }
 if (asc.has('oc_1')) s.flatEs += 180;
 if (asc.has('oc_3')) s.pen += 20;
 if (asc.has('oc_4')) { s.moreMult *= 1.24; s.areaPct += 25; }
 if (asc.has('de_1')) { s.moveSpd += 20; s.atkSpd += 20; s.castSpd += 20; }
 if (asc.has('de_2')) { s.extraProj += 2; s.areaPct += 20; }
 if (asc.has('de_3')) s.extraChain += 1;
 if (asc.has('de_4')) s.moreMult *= 1.16;
 if (asc.has('ne_1')) { s.resFire += 25; s.resCold += 25; s.resLight += 25; s.atkSpd += 20; s.castSpd += 20; }
 if (asc.has('ne_2')) { s.block += 22; }
 if (asc.has('ne_3')) { s.moreMult *= 1.22; }
 if (asc.has('hi_1')) { s.moreMult *= (1 + STATE.totems.length * 0.06); s.regenPct += STATE.totems.length * 1.0; }
 if (asc.has('hi_2')) { s.flatMp += 180; s.momPct += 20; s.moreMult *= 1.20; }
 if (asc.has('hi_3')) { s.flatEs += Math.round((s.flatMp + s.int * 1.2) * 0.30); s.manaCostRed += 35; }
 if (asc.has('hi_4')) { s.pen += 12; }
 if (asc.has('ju_1')) { s.armor = Math.round(s.armor * 1.35); s.physDr += 10; }
 if (asc.has('ju_2')) { s.regenPct += 5.5; s.maxRes += 5; s.moreMult *= 1.24; }
 if (asc.has('ju_3')) { s.block += 20; s.thorns += Math.round(s.armor * 0.85); }
 if (asc.has('ju_4')) { s.str = Math.round(s.str * 1.15); s.areaPct += Math.floor(s.str / 80) * 6; s.stagger += Math.floor(s.str / 80) * 8; }
 if (p.rfActive) { s.moreMult *= 1.28; }

 // 6. Pet Companion Passive Bonus
 const petDef = PET_COMPANIONS[STATE.pet.activeId] || PET_COMPANIONS.owl;
 s.goldFind += petDef.goldBonus;
 s.mfQuant += petDef.currBonus;

 // 7. Flasks (Mageblood makes utility flasks 2 & 3 permanent!)
 const hasMageblood = s.uniquesActive.has('mageblood');
 if (hasMageblood) { STATE.flasks[2].activeTimer = 9.9; STATE.flasks[3].activeTimer = 9.9; }
 const flaskEff = hasMageblood ? 1.25 : 1.0;
 if (STATE.flasks[2].activeTimer > 0) { s.moveSpd += 38 * flaskEff; s.atkSpd += 16 * flaskEff; s.castSpd += 16 * flaskEff; }
 if (STATE.flasks[3].activeTimer > 0) { s.armor += Math.round(1200 * flaskEff); s.resFire += 12; s.resCold += 12; s.resLight += 12; s.block += 10; }

 // 8. Headhunter Stolen Buffs
 if (p.hhBuffs.length > 0) {
 const n = p.hhBuffs.length;
 s.incDmg += n * 28; s.atkSpd += n * 10; s.castSpd += n * 10; s.moveSpd += Math.min(80, n * 12); s.incEs += n * 12;
 }

 // 9. UNDECEMBER Attribute Scaling (STR -> HP + MeleeDmg, DEX -> Speed + Evade, INT -> ES + MP + SpellDmg)
 if (s.uniquesActive.has('alberon')) s.str = Math.round(s.str * 1.18);
 s.flatHp += Math.round(s.str * 1.8);
 s.incDmg += Math.round((s.str + s.dex + s.int) * 0.22);
 s.atkSpd += +(s.dex * 0.06).toFixed(1);
 s.evasion += Math.round(s.dex * 2.2);
 s.flatEs += Math.round(s.int * 1.4);
 s.flatMp += Math.round(s.int * 1.2);

 // Alberon Chaos per 80 STR
 if (s.uniquesActive.has('alberon')) {
 const stacks = Math.floor(s.str / 80);
 s.atkMin += stacks * 12;
 s.atkMax += stacks * 68;
 }
 if (s.uniquesActive.has('voidforge')) s.moreMult *= 1.85;

 // 10. Apply Keystones!
 if (s.keystones.has('ks_ir')) { s.armor = Math.round((s.armor + s.evasion) * 1.25); s.evasion = 0; }
 if (s.keystones.has('ks_acro')) { s.armor = Math.round(s.armor * 0.75); s.physDr += 15; s.block += 8; }
 if (s.keystones.has('ks_bm')) { s.incHp += 35; }
 if (s.keystones.has('ks_ci')) { s.esMult *= 1.45; s.chaosRes = 100; s.maxChaosRes = 100; }
 if (s.keystones.has('ks_df')) { s.maxChaosRes = Math.min(90, s.maxChaosRes + 5); }
 if (s.keystones.has('ks_rt')) { s.moreMult *= 1.20; }
 if (s.keystones.has('ks_eo') && p.eoTimer > 0) { s.moreMult *= 1.40; }
 if (s.keystones.has('ks_pa') && (s.keystones.has('ks_ci') || p.hp <= p.maxHp * 0.5)) { s.moreMult *= 1.30; }
 if (s.keystones.has('ks_mom')) { s.momPct = Math.min(60, s.momPct + 35); }
 if (s.keystones.has('ks_eb')) { s.castSpd += 16; }
 if (s.keystones.has('ks_zodiac')) {
 const tiers = Math.floor((s.str + s.dex + s.int) / 30);
 s.moreMult *= Math.pow(1.04, Math.min(24, tiers));
 }
 if (s.keystones.has('ks_vp')) { s.leechPct *= 2.0; s.regenPct = 0; }
 if (s.keystones.has('ks_glancing_blows')) { s.block = Math.min(75, s.block * 2); s.thorns = Math.round((s.thorns + 240) * 1.6); }
 if (s.keystones.has('ks_ancestral_bond')) { s.moreMult *= 1.18; }
 if (s.keystones.has('ks_necromantic_aegis')) { s.moreMult *= 1.22; }
 if (s.keystones.has('ks_divine_flesh')) { s.maxChaosRes = Math.min(90, s.maxChaosRes + 10); s.chaosRes += 20; }
 if (s.keystones.has('ks_eldritch_battery')) { s.castSpd += 18; s.manaCostRed += 40; }
 if (s.keystones.has('ks_runebinder')) { s.moreMult *= 1.20; }
 if (s.keystones.has('ks_solipsism')) { s.moreMult *= 1.24; s.areaPct += 25; }
 if (s.keystones.has('ks_eternal_youth')) { s.regenPct += 4.0; }
 if (s.keystones.has('ks_transcendence')) { s.maxRes += 3; s.physDr += 12; }

 // Finalize Pools & Caps
 s.maxRes = Math.min(88, s.maxRes);
 s.resFire = Math.min(s.maxRes, Math.round(s.resFire));
 s.resCold = Math.min(s.maxRes, Math.round(s.resCold));
 s.resLight = Math.min(s.maxRes, Math.round(s.resLight));
 s.chaosRes = s.keystones.has('ks_ci') ? 100 : Math.min(s.maxChaosRes, Math.round(s.chaosRes));
 s.block = Math.min(78, Math.round(s.block));

 p.maxHp = s.keystones.has('ks_ci') ? 1 : Math.max(50, Math.round(s.flatHp * (1 + s.incHp / 100)));
 p.maxEs = Math.max(0, Math.round(s.flatEs * (1 + s.incEs / 100) * s.esMult));
 p.maxMp = s.keystones.has('ks_bm') ? 0 : Math.max(40, Math.round(s.flatMp * (1 + s.incMp / 100)));

 if (!p.isDead) {
 if (p.hp > p.maxHp) p.hp = p.maxHp;
 if (p.es > p.maxEs) p.es = p.maxEs;
 if (p.mp > p.maxMp) p.mp = p.maxMp;
 }

 s.critChance = s.keystones.has('ks_rt') ? 0 : Math.min(95, +(s.baseCrit * (1 + s.incCrit / 100)).toFixed(1));
 if (s.keystones.has('ks_eo')) s.critMulti = 100;

 // Estimate Sheet DPS of Primary Slot 0
 const prof0 = getHexSkillProfile(p.skillSlots[0]);
 const avgBase = (prof0.def.baseDmg[0] + prof0.def.baseDmg[1]) * 0.5 + (s.atkMin + s.atkMax) * 0.65 + prof0.flatBonus;
 const critFactor = 1 + (s.critChance / 100) * ((s.critMulti - 100) / 100);
 const castsPerSec = (1 / Math.max(0.08, prof0.def.cd * prof0.cdMult)) * (1 + (s.atkSpd + s.castSpd) * 0.006) * prof0.spdMult;
 s.sheetDps = Math.round(avgBase * (1 + s.incDmg / 100) * s.moreMult * prof0.moreMult * critFactor * castsPerSec);

 STATE.derived = s;
 return s;
}

STATE.minions = [];
STATE.totems = [];
STATE.brands = [];
STATE.minimapCollapsed = false;
STATE.player.rfActive = false;
STATE.player.walkTargetNpc = null;
STATE.player.swingTimer = 0;
STATE.player.facing = 1;
STATE.hoveredMonsterId = null;

STATE.essences = {
 magicImbue: 28, // 魔法赋予精华 (蓝装+1词缀)
 disintegrate: 16, // 消灭精华 (随机剥离1条非锁定词缀)
 reversion: 24, // 回归精华 (洗回普通白板，保留品质与权能)
 prefixBirth: 18, // ▲ 前缀诞生精华 (保留后缀，仅重洗前缀!)
 suffixBirth: 18, // ▼ 后缀诞生精华 (保留前缀，仅重洗后缀!)
 alyssa: 8, // ❄ 艾莉莎固定精华 (锁定1条选定词缀，重洗其余满6词缀且高阶率翻倍!)
 vesper: 5, // 🐍 维斯佩尔升阶精华 (保持现有词缀种类不变，重洗阶位且必出至少1条顶阶T10!)
 qualBirth: 20, // 品质诞生精华 (0~+20%)
 qualMod: 12, // 改造品质精华 (-2%~+10% 额外品质，总品质最高 +30%!)
 authority: 6, // 十二神权能刻印精华
 legendaryUp: 4 // 🔥 传说上升精华 (稀有黄装 -> 传说红装 + 第7条传说终局词缀!)
};

function getMaxTierForIlvl(ilvl) {
 if (ilvl >= 85) return 10;
 if (ilvl >= 78) return 9;
 if (ilvl >= 70) return 8;
 if (ilvl >= 62) return 7;
 return 6;
}

function getPoolForSlot(side, slotKey) {
 const raw = side === 'prefix' ? UD_PREFIX_POOL : UD_SUFFIX_POOL;
 return raw.filter(a => a.slots === 'all' || a.slots.includes(slotKey));
}

function getTierBracket(affixDef, tier) {
 const span = affixDef.baseMax - affixDef.baseMin;
 const lo = Math.max(1, Math.round(affixDef.baseMin + span * ((tier - 1) / 10)));
 const hi = Math.max(lo, Math.round(affixDef.baseMin + span * (tier / 10)));
 return [lo, hi];
}

function rollTierByIlvl(ilvl, boostHigh = false, forceMax = false) {
 const maxT = getMaxTierForIlvl(ilvl);
 if (forceMax) return maxT;
 const eligible = UD_TIER_WEIGHTS.filter(t => t.tier <= maxT).map(t => ({
 tier: t.tier,
 w: (boostHigh && t.tier >= 8) ? t.weight * 2.6 : t.weight
 }));
 const sum = eligible.reduce((s, x) => s + x.w, 0);
 let r = Math.random() * sum;
 for (const e of eligible) {
 r -= e.w;
 if (r <= 0) return e.tier;
 }
 return eligible[eligible.length - 1].tier;
}

function rollSingleUdOption(side, slotKey, ilvl, excludeKeys = new Set(), opts = {}) {
 const pool = getPoolForSlot(side, slotKey).filter(a => !excludeKeys.has(a.key));
 if (pool.length === 0) return null;
 const totalW = pool.reduce((s, a) => s + a.weight, 0);
 let r = Math.random() * totalW;
 let picked = pool[0];
 for (const a of pool) {
 r -= a.weight;
 if (r <= 0) { picked = a; break; }
 }
 const tier = rollTierByIlvl(ilvl, opts.boostHigh, opts.forceMax);
 const [min, max] = getTierBracket(picked, tier);
 const val = min + Math.floor(Math.random() * (max - min + 1));
 return {
 optId: nextUid(),
 side,
 key: picked.key,
 label: picked.label,
 tier,
 val,
 min,
 max,
 locked: false
 };
}

function syncItemStatsFromOptions(item) {
 if (!item || item.rarity === 'unique') return item;
 item.prefixes = item.prefixes || [];
 item.suffixes = item.suffixes || [];
 item.bonusQuality = item.bonusQuality || 0;

 const modStats = {};
 const affixes = [];

 if (item.authority) {
 const au = UD_AUTHORITIES.find(x => x.id === item.authority);
 if (au) {
 affixes.push(`${au.ico} ${au.implicit}`);
 Object.entries(au.stats).forEach(([k, v]) => { modStats[k] = (modStats[k] || 0) + v; });
 }
 }

 const applyOpt = (opt) => {
 const pool = opt.side === 'prefix' ? UD_PREFIX_POOL : UD_SUFFIX_POOL;
 const def = pool.find(x => x.key === opt.key) || UD_PREFIX_POOL[0];
 const chev = opt.side === 'prefix' ? '▲' : '▼';
 const star = opt.tier >= 10 ? '★' : '';
 affixes.push(`${chev}[T${opt.tier}${star}] ${def.fmt(opt.val)} (${opt.min}~${opt.max})`);

 if (opt.key === 'atkFlat') {
 modStats.atkMin = (modStats.atkMin || 0) + Math.round(opt.val * 0.75);
 modStats.atkMax = (modStats.atkMax || 0) + Math.round(opt.val * 1.35);
 } else if (opt.key === 'leechPct') {
 modStats.lifeOnHit = (modStats.lifeOnHit || 0) + opt.val;
 modStats.esOnHit = (modStats.esOnHit || 0) + Math.round(opt.val * 0.8);
 } else if (opt.key === 'atkSpd') {
 modStats.atkSpd = (modStats.atkSpd || 0) + opt.val;
 modStats.castSpd = (modStats.castSpd || 0) + opt.val;
 } else if (opt.key === 'stagger') {
 modStats.stagger = (modStats.stagger || 0) + opt.val;
 modStats.incDmg = (modStats.incDmg || 0) + Math.round(opt.val * 0.65);
 } else {
 modStats[opt.key] = (modStats[opt.key] || 0) + opt.val;
 }
 };

 item.prefixes.forEach(applyOpt);
 item.suffixes.forEach(applyOpt);

 if (item.legendaryAffix) {
 affixes.push(item.legendaryAffix.text);
 Object.entries(item.legendaryAffix.stats).forEach(([k, v]) => { modStats[k] = (modStats[k] || 0) + v; });
 }
 if (item.corrupted && item.vaalText) {
 affixes.push(item.vaalText);
 modStats.incDmg = (modStats.incDmg || 0) + 25;
 }

 item.modStats = modStats;
 item.affixes = affixes;
 return item;
}

function ensureItemUndecemberSchema(item) {
 if (!item || item.rarity === 'unique') return item;
 if (Array.isArray(item.prefixes) && Array.isArray(item.suffixes)) return item;
 item.prefixes = [];
 item.suffixes = [];
 item.bonusQuality = item.bonusQuality || 0;
 item.authority = item.authority || null;
 item.legendaryAffix = item.legendaryAffix || null;

 const targetCnt = item.rarity === 'rare' ? (4 + Math.floor(Math.random() * 3)) : (item.rarity === 'magic' ? (1 + Math.floor(Math.random() * 2)) : 0);
 const used = new Set();
 for (let i = 0; i < targetCnt; i++) {
 const wantPrefix = (item.prefixes.length < 3 && (item.suffixes.length >= 3 || i % 2 === 0));
 const side = wantPrefix ? 'prefix' : 'suffix';
 const maxCap = item.rarity === 'magic' ? 1 : 3;
 if (side === 'prefix' && item.prefixes.length >= maxCap) continue;
 if (side === 'suffix' && item.suffixes.length >= maxCap) continue;
 const opt = rollSingleUdOption(side, item.slot, item.ilvl || 75, used);
 if (opt) {
 used.add(opt.key);
 if (side === 'prefix') item.prefixes.push(opt);
 else item.suffixes.push(opt);
 }
 }
 syncItemStatsFromOptions(item);
 return item;
}

// Upgrade generateGearItem so all newly dropped/gambled/forged items natively use UNDECEMBER Prefix/Suffix T1~T10!
const _origGenerateGearItem = generateGearItem;
generateGearItem = function(ilvl = 75, forceRarity = null, forceSlot = null) {
 const it = _origGenerateGearItem(ilvl, forceRarity, forceSlot);
 if (it && it.rarity !== 'unique') {
 delete it.prefixes;
 delete it.suffixes;
 ensureItemUndecemberSchema(it);
 const slotObj = EQUIP_SLOTS.find(s => s.key === it.slot) || EQUIP_SLOTS[0];
 const pTitle = it.rarity === 'rare' ? '黄道星铸·' : (it.rarity === 'magic' ? '魔纹·' : '萨鲁托·');
 it.name = pTitle + slotObj.name;
 }
 return it;
};

STATE.uniqueVault = STATE.uniqueVault || {};

const _origGenUnique500 = generateUniqueItem;
generateUniqueItem = function(uId = null, ilvl = 84) {
 const it = _origGenUnique500(uId, ilvl);
 const tpl = UNIQUE_ITEMS.find(u => u.uId === it.uId);
 if (tpl) {
 it.uMech = tpl.uMech;
 it.mechTag = tpl.mechTag || '传奇特效';
 }
 return it;
};

function storeBagUniqueToVault(uid) {
 const idx = STATE.bag.findIndex(i => i.uid === uid && i.rarity === 'unique');
 if (idx < 0) return;
 const it = STATE.bag[idx];
 STATE.uniqueVault[it.uId] = it;
 STATE.bag.splice(idx, 1);
 addLog(`🏛 已将传奇暗金【${it.name}】永久珍藏至传奇圣物宝库 [U]（随时可取出穿戴或供魔像吞噬）！`, '#fb923c');
 renderBagPanel();
}

function withdrawUniqueFromVault(uId, equipNow = false) {
 const tpl = UNIQUE_ITEMS.find(u => u.uId === uId);
 if (!tpl) return;
 const copy = STATE.uniqueVault[uId] ? Object.assign({}, STATE.uniqueVault[uId], { uid: nextUid() }) : generateUniqueItem(uId, 85);
 STATE.uniqueVault[uId] = copy;
 if (equipNow) {
 const prev = STATE.equipment[copy.slot];
 STATE.equipment[copy.slot] = copy;
 if (prev && STATE.bag.length < 32) STATE.bag.push(prev);
 recomputeStats();
 addLog(`⚔️ 已从圣物库调取并穿戴传奇装备：【${copy.name}】！`, '#fb923c');
 } else {
 if (STATE.bag.length >= 32) {
 addLog('🎒 32格行囊已满，请先拆解白蓝黄装或直接点击【立即穿戴】！', '#f87171');
 return;
 }
 STATE.bag.push(copy);
 addLog(`🎁 已调取传奇暗金【${copy.name}】放入行囊！`, '#fb923c');
 }
 if (document.getElementById('panelCompendium').classList.contains('open')) renderCompendiumPanel();
}

const _origRecompute500 = recomputeStats;
recomputeStats = function() {
 const s = _origRecompute500();
 const p = STATE.player;
 s.activeMechs = new Set();

 const collectMech = it => {
 if (!it) return;
 if (it.uMech) s.activeMechs.add(it.uMech);
 else if (it.uId) {
 const tpl = UNIQUE_ITEMS.find(x => x.uId === it.uId);
 if (tpl && tpl.uMech) s.activeMechs.add(tpl.uMech);
 }
 };
 Object.values(STATE.equipment).forEach(collectMech);
 STATE.lacrima.forEach(sl => collectMech(sl.item));

 const m = s.activeMechs;
 if (m.has('mb_flask')) { STATE.flasks[2].activeTimer = 9.9; STATE.flasks[3].activeTimer = 9.9; }
 if (m.has('void_tri')) s.moreMult *= 1.42;
 if (m.has('str_chaos')) { s.str = Math.round(s.str * 1.12); const k = Math.floor(s.str / 80); s.atkMin += k * 22; s.atkMax += k * 78; }
 if (m.has('dex_speed')) { s.dex = Math.round(s.dex * 1.12); const k = Math.floor(s.dex / 100); s.atkSpd += k * 6; s.moveSpd += k * 5; s.atkMax += k * 36; }
 if (m.has('int_archmage')) { s.int = Math.round(s.int * 1.12); const k = Math.floor(s.int / 100); s.flatEs += k * 55; s.moreMult *= (1 + k * 0.06); }
 if (m.has('omni_all')) { s.str += 65; s.dex += 65; s.int += 65; s.pen += Math.floor((s.str + s.dex + s.int) / 150) * 5; }
 if (m.has('shav_ci')) { p.maxEs = Math.round(p.maxEs * 1.22); }
 if (m.has('aegis_block')) { s.block = Math.min(78, s.block + 14); }
 if (m.has('thorns_quake')) { s.thorns = (s.thorns || 0) + Math.round(s.armor * 2.2); }
 if (m.has('rf_solar')) { s.maxRes = Math.min(88, s.maxRes + 4); s.resFire = Math.min(s.maxRes, s.resFire + 15); s.regenPct += 2.8; s.moreMult *= 1.26; }
 if (m.has('minion_legion')) { s.extraMinion = (s.extraMinion || 0) + 3; s.moreMult *= 1.22; }
 if (m.has('totem_bastion')) { s.extraTotem = (s.extraTotem || 0) + 2; s.physDr += Math.min(20, (STATE.totems ? STATE.totems.length : 0) * 4); s.moreMult *= (1 + Math.min(6, (STATE.totems ? STATE.totems.length : 0)) * 0.08); }
 if (m.has('brand_over')) { s.extraBrand = (s.extraBrand || 0) + 2; s.castSpd += 25; s.moreMult *= 1.20; }
 if (m.has('nimis_return')) { s.extraProj += 2; }
 if (m.has('chain_fork')) { s.extraChain += 3; s.pierce += 2; s.moreMult *= 1.22; }
 if (m.has('coc_turbo')) { s.cdr += 28; s.moreMult *= 1.24; }
 if (m.has('blood_sac')) { p.maxHp = Math.round(p.maxHp * 1.18); s.critMulti += 65; s.moreMult *= 1.22; }
 if (m.has('arch_mana')) { p.maxMp += 240; s.atkMin += Math.round(p.maxMp * 0.08); s.atkMax += Math.round(p.maxMp * 0.16); }
 if (m.has('shield_scale')) { const eqOff = STATE.equipment.offhand; const shDef = eqOff ? ((eqOff.baseStat.armor || 0) + (eqOff.baseStat.es || 0)) : 260; s.armor = Math.round(s.armor * 1.25); s.atkMin += Math.round(shDef * 0.14); s.atkMax += Math.round(shDef * 0.24); }
 if (m.has('bleed_rupture')) { s.moreMult *= 1.25; }
 if (m.has('poison_plague')) { s.moreMult *= 1.24; }
 if (m.has('freeze_shatter')) { s.pen += 15; s.critChance = Math.min(96, +(s.critChance + 3.5).toFixed(1)); }
 if (m.has('fire_meteor')) { s.pen += 15; s.moreMult *= 1.20; }
 if (m.has('stagger_titan')) { s.stagger += 48; s.moreMult *= 1.20; }
 if (m.has('flicker_frenzy')) { s.atkSpd += 24; s.moreMult *= 1.22; }
 if (m.has('energy_blade')) { const eb = Math.round(p.maxEs * 0.15); s.atkMin += eb; s.atkMax += eb * 2; }
 if (m.has('cull_reaper')) { s.killLifePct += 5; }
 if (m.has('zodiac_mastery')) { s.moreMult *= 1.20; s.manaCostRed += 18; }
 if (m.has('blackhole_pull')) { s.areaPct += 28; }
 if (m.has('greed_jackpot')) { s.goldFind += 65; s.mfRare += 50; }
 if (m.has('immortal_ward')) { s.maxRes = Math.min(88, s.maxRes + 3); s.physDr += 8; }
 if (m.has('prism_trinity')) { s.pen += 12; s.moreMult *= 1.26; }

 // Recompute accurate Sheet DPS after Unique multipliers
 const prof0 = getHexSkillProfile(p.skillSlots[0]);
 const avgBase = (prof0.def.baseDmg[0] + prof0.def.baseDmg[1]) * 0.5 + (s.atkMin + s.atkMax) * 0.65 + prof0.flatBonus;
 const critFactor = 1 + (s.critChance / 100) * ((s.critMulti - 100) / 100);
 const castsPerSec = (1 / Math.max(0.08, prof0.def.cd * prof0.cdMult)) * (1 + (s.atkSpd + s.castSpd) * 0.006) * prof0.spdMult;
 s.sheetDps = Math.max(1, Math.round(avgBase * (1 + s.incDmg / 100) * s.moreMult * prof0.moreMult * critFactor * castsPerSec));

 if (!p.isDead) {
 if (p.hp > p.maxHp) p.hp = p.maxHp;
 if (p.es > p.maxEs) p.es = p.maxEs;
 if (p.mp > p.maxMp) p.mp = p.maxMp;
 }
 STATE.derived = s;
 return s;
};

let _TRIGGER_DEPTH = 0;

const _origGetHexProf29 = getHexSkillProfile;
getHexSkillProfile = function(skillId) {
 const prof = _origGetHexProf29(skillId);
 const s = STATE.derived || {};
 const p = STATE.player;

 prof.hasCwC = false; prof.cwcSpell = null; prof.cwcCd = 0.32;
 prof.hasCwDT = false; prof.cwdtSpell = null;
 prof.hasCastOnDodge = false; prof.dodgeSpell = null;
 prof.hasCoK = false; prof.cokSpell = null;
 prof.hasManaforged = false; prof.manaforgedSkill = null;
 prof.isSpellTotem = false;
 prof.useLifetap = false;
 prof.returnProj = false;
 prof.extraMinionsFromSupp = 0;
 prof.extraTotemsFromSupp = 0;
 prof.extraBrandsFromSupp = 0;

 let hexCell = null;
 HEX_CELLS.forEach(c => {
 const d = STATE.hexBoard[c.idx];
 if (d && d.kind === 'active' && d.id === skillId) hexCell = c;
 });

 if (hexCell) {
 HEX_CELLS.forEach(nb => {
 if (!areHexNeighbors(hexCell, nb)) return;
 const nd = STATE.hexBoard[nb.idx];
 if (!nd || nd.kind !== 'support') return;
 const sup = SUPPORT_RUNES[nd.id];
 if (!sup) return;
 const isVerity = nd.awaken === 'verity';

 if (sup.pen) prof.penAdd += sup.pen + (isVerity ? 8 : 0);
 if (sup.extraChain) prof.extraChain += sup.extraChain + (nd.awaken === 'source' ? 2 : 0);
 if (sup.returnProj) prof.returnProj = true;
 if (sup.lifetap) prof.useLifetap = true;
 if (sup.isSpellTotem && prof.def.tags.includes('法术')) prof.isSpellTotem = true;
 if (sup.minionBoost) prof.extraMinionsFromSupp += (nd.awaken === 'source' ? 3 : 2);
 if (sup.extraTotem) prof.extraTotemsFromSupp += sup.extraTotem;
 if (sup.extraBrand) prof.extraBrandsFromSupp += sup.extraBrand;

 if (sup.archmage) {
 const mpPool = Math.max(0, p.maxMp || 200);
 prof.flatBonus += Math.round(mpPool * (isVerity ? 0.24 : 0.16));
 }
 if (sup.energyBlade) {
 const esPool = Math.max(0, p.maxEs || 0);
 prof.flatBonus += Math.round(esPool * (isVerity ? 0.22 : 0.14));
 }
 if (sup.strScale) {
 const strVal = Math.max(0, s.str || p.baseStr || 35);
 prof.moreMult *= 1 + Math.floor(strVal / 100) * (isVerity ? 0.09 : 0.06);
 }
 if (sup.dexScale) {
 const dexVal = Math.max(0, s.dex || p.baseDex || 35);
 prof.flatBonus += Math.floor(dexVal / 50) * 18;
 }
 if (sup.shieldScale) {
 const armorVal = Math.max(0, s.armor || 100);
 prof.flatBonus += Math.round(armorVal * (isVerity ? 0.12 : 0.08));
 }

 const findAdjTriggered = (wantSpell) => {
 let found = null;
 HEX_CELLS.forEach(nb2 => {
 if (nb2.idx === hexCell.idx || !areHexNeighbors(nb, nb2)) return;
 const d2 = STATE.hexBoard[nb2.idx];
 if (d2 && d2.kind === 'active' && ACTIVE_SKILLS[d2.id]) {
 if (!wantSpell || ACTIVE_SKILLS[d2.id].tags.includes('法术')) found = d2.id;
 }
 });
 return found;
 };

 if (sup.id === 'cwc') {
 prof.hasCwC = true;
 prof.cwcCd = isVerity ? 0.22 : 0.32;
 prof.cwcSpell = findAdjTriggered(true) || 'frostNova';
 } else if (sup.id === 'cwdt') {
 prof.hasCwDT = true;
 prof.cwdtSpell = skillId;
 } else if (sup.id === 'castOnDodge') {
 prof.hasCastOnDodge = true;
 prof.dodgeSpell = skillId;
 } else if (sup.id === 'cok') {
 prof.hasCoK = true;
 prof.cokSpell = findAdjTriggered(true) || 'frostNova';
 } else if (sup.id === 'manaforged') {
 prof.hasManaforged = true;
 prof.manaforgedSkill = findAdjTriggered(false) || 'lightningArrow';
 }
 });
 }
 return prof;
};
