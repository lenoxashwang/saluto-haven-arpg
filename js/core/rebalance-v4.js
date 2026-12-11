// ============================================================================
// SALUTO HAVEN v4 — COMPREHENSIVE NUMERICAL REBALANCE, BUG FIXES & LOCAL SAVE
// ============================================================================

// 1. Replace the 2 duplicate Keystone definitions (ks_divine_flesh / ks_eldritch_battery) with 2 distinct Keystones on the 629-node rim
(function deduplicate28Keystones() {
  const fixNode = (id, name, color, desc) => {
    const nd = ZODIAC_GRAPH && ZODIAC_GRAPH.nodes && ZODIAC_GRAPH.nodes[id];
    if (nd) { nd.name = name; nd.color = color; nd.desc = desc; }
    const kl = KEYSTONES_LIST.find(k => k.kId === id);
    if (kl) { kl.name = name; kl.color = color; kl.desc = desc; }
  };
  fixNode(
    'ks_divine_flesh',
    '坚定铁躯 (Unwavering Stance)',
    '#f59e0b',
    '【重装霸体基石】完全免疫一切眩晕与击退，物理伤害额外减免 +12%，总护甲值额外 ×1.30（无法闪避攻击）！'
  );
  fixNode(
    'ks_eldritch_battery',
    '奥术潮汐 (Arcane Surge)',
    '#38bdf8',
    '【法系永动基石】消耗魔力施放技能时常驻奥术潮汐：法术总伤害 ×1.22，施法速度 +18%，每秒额外回复 3.5% 最大魔力！'
  );
})();

// 2. Rebalance Descent Raid Boss Base Pools (20~35s Posture Break & Safe Dome fights instead of 0.1s one-shots)
RAID_BOSSES.magroth.hpBase = 3200000;
RAID_BOSSES.magroth.dmgBase = 235;
RAID_BOSSES.magroth.staggerMax = 1450;
RAID_BOSSES.vilam.hpBase = 4200000;
RAID_BOSSES.vilam.dmgBase = 265;
RAID_BOSSES.vilam.staggerMax = 1650;

// 3. Smooth Polynomial Level XP Curve (Lv.1 ~ Lv.100)
function calcBalancedXpNext(lv) {
  const endgameFactor = lv >= 85 ? Math.pow(1.09, lv - 84) : 1.0;
  return Math.round((900 + Math.pow(Math.max(1, lv), 2.25) * 2.8) * endgameFactor);
}

// 4. Boost High-iLvl Rare/Legendary Base Stats & Add Caster Spell Damage Bases
const _v3GenGear = generateGearItem;
generateGearItem = function(ilvl = 75, forceRarity = null, forceSlot = null) {
  const it = _v3GenGear(ilvl, forceRarity, forceSlot);
  if (!it || it.rarity === 'unique') return it;
  const endgameScale = 0.72 + Math.pow(Math.max(1, ilvl) / 72, 1.35);
  if (it.slot === 'weapon') {
    it.baseStat.atkMin = Math.round((46 + (ilvl >= 85 ? 24 : 8)) * endgameScale);
    it.baseStat.atkMax = Math.round((98 + (ilvl >= 85 ? 46 : 16)) * endgameScale);
    it.baseStat.spellMin = Math.round((38 + (ilvl >= 85 ? 20 : 6)) * endgameScale);
    it.baseStat.spellMax = Math.round((84 + (ilvl >= 85 ? 38 : 14)) * endgameScale);
    it.baseStat.crit = +(6.8 + (ilvl >= 80 ? 1.0 : 0.4)).toFixed(1);
  } else if (it.slot === 'offhand') {
    it.baseStat.armor = Math.round(195 * endgameScale);
    it.baseStat.es = Math.round(105 * endgameScale);
    it.baseStat.spellMin = Math.round(18 * endgameScale);
    it.baseStat.spellMax = Math.round(38 * endgameScale);
    it.baseStat.block = 25;
  } else if (['helmet', 'body', 'gloves', 'boots'].includes(it.slot)) {
    const mult = it.slot === 'body' ? 1.95 : 1.05;
    it.baseStat.armor = Math.round(165 * endgameScale * mult);
    it.baseStat.evasion = Math.round(145 * endgameScale * mult);
    it.baseStat.es = Math.round(78 * endgameScale * mult);
  } else {
    it.baseStat.hp = Math.round(48 * endgameScale);
    it.baseStat.resAll = Math.min(18, Math.round(10 * endgameScale));
  }
  syncItemStatsFromOptions(it);
  return it;
};

UNIQUE_ITEMS.forEach(u => {
  if (u.slot === 'weapon' && u.baseStat) {
    const isCasterUnique = u.uId === 'stormWhisper' || ['arch_mana', 'int_archmage', 'coc_turbo', 'brand_over', 'prism_trinity', 'fire_meteor', 'freeze_shatter', 'poison_plague'].includes(u.uMech);
    u.baseStat.spellMin = isCasterUnique ? Math.round((u.baseStat.atkMin || 45) * 1.35 + 32) : Math.round((u.baseStat.atkMin || 50) * 0.65);
    u.baseStat.spellMax = isCasterUnique ? Math.round((u.baseStat.atkMax || 95) * 1.45 + 68) : Math.round((u.baseStat.atkMax || 100) * 0.65);
  } else if (u.slot === 'offhand' && u.baseStat) {
    u.baseStat.spellMin = 24;
    u.baseStat.spellMax = 54;
  }
});

const _v3SyncOpts = syncItemStatsFromOptions;
syncItemStatsFromOptions = function(item) {
  _v3SyncOpts(item);
  if (item && item.rarity !== 'unique' && item.modStats && item.modStats.atkMax) {
    item.modStats.spellMin = item.modStats.atkMin || 0;
    item.modStats.spellMax = item.modStats.atkMax || 0;
  }
  return item;
};

// 5. Clean Single-Pass getHexSkillProfile (soft-cap on extreme 6-link stacking & spell level base scaling)
getHexSkillProfile = function(skillId) {
  const def = ACTIVE_SKILLS[skillId] || ACTIVE_SKILLS.whirlwind;
  const s = STATE.derived || {};
  const p = STATE.player;
  const isSpell = def.tags.includes('法术') && !def.tags.includes('攻击');

  let hexCell = null, cellData = null;
  HEX_CELLS.forEach(c => {
    const d = STATE.hexBoard[c.idx];
    if (d && d.kind === 'active' && d.id === skillId) { hexCell = c; cellData = d; }
  });

  const baseLevel = cellData ? cellData.level : 20;
  const awkKey = cellData ? cellData.awaken : null;
  const awkObj = (awkKey && def.awakenings[awkKey]) ? def.awakenings[awkKey] : null;

  let extraLevel = 0;
  let rawMore = 1.0;
  let manaMult = 1.0, areaMult = 1.0, spdMult = 1.0, cdMult = 1.0;
  let extraProj = 0, pierce = 0, extraChain = 0;
  let critChanceAdd = 0, critMultiAdd = 0, penAdd = 0, leechAdd = 0;
  let staggerMult = def.staggerMult || 1.0;
  let flatBonus = 0;
  let hasCoC = false, cocTriggeredSpell = null, cocCd = 0.15;
  let hasCwC = false, cwcSpell = null, cwcCd = 0.32;
  let hasCwDT = false, cwdtSpell = null;
  let hasCastOnDodge = false, dodgeSpell = null;
  let hasCoK = false, cokSpell = null;
  let hasManaforged = false, manaforgedSkill = null;
  let hasCoH = false, hasEcho = false, meteorProc = false, celeneFrost = false, karthusCull = false;
  let isSpellTotem = false, useLifetap = false, returnProj = false;
  let extraMinionsFromSupp = 0, extraTotemsFromSupp = 0, extraBrandsFromSupp = 0;
  const linkedNames = [];

  if (awkObj) {
    if (awkObj.more) rawMore *= awkObj.more;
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
        const isVerity = nd.awaken === 'verity';
        linkedNames.push(sup.name + (nd.awaken ? '★' : ''));
        let sMore = sup.more || 1.0;
        let sMana = sup.manaMult || 1.15;
        if (nd.awaken === 'source') sMana = 1.0;
        if (isVerity) sMore += 0.08;
        if (nd.awaken === 'transcend') extraLevel += 1;

        rawMore *= sMore;
        manaMult *= sMana;
        if (sup.extraProj) extraProj += sup.extraProj + (isVerity ? 1 : 0);
        if (sup.areaMult) areaMult *= sup.areaMult;
        if (sup.spdMult) spdMult *= sup.spdMult;
        if (sup.pierce) pierce += sup.pierce;
        if (sup.extraChain) extraChain += sup.extraChain + (nd.awaken === 'source' ? 2 : 0);
        if (sup.critChance) critChanceAdd += sup.critChance;
        if (sup.critMulti) critMultiAdd += sup.critMulti + (isVerity ? 20 : 0);
        if (sup.pen) penAdd += sup.pen + (isVerity ? 6 : 0);
        if (sup.leech) leechAdd += sup.leech;
        if (sup.staggerBonus) staggerMult *= (1 + sup.staggerBonus);
        if (sup.flatEle) flatBonus += (sup.flatEle[0] + sup.flatEle[1]) * 0.5 * (isVerity ? 1.75 : 1);
        if (sup.echo && def.tags.includes('法术')) hasEcho = true;
        if (sup.returnProj) returnProj = true;
        if (sup.lifetap) useLifetap = true;
        if (sup.isSpellTotem && def.tags.includes('法术')) isSpellTotem = true;
        if (sup.minionBoost) extraMinionsFromSupp += (nd.awaken === 'source' ? 3 : 2);
        if (sup.extraTotem) extraTotemsFromSupp += sup.extraTotem;
        if (sup.extraBrand) extraBrandsFromSupp += sup.extraBrand;

        if (sup.archmage) flatBonus += Math.round(Math.max(0, p.maxMp || 200) * (isVerity ? 0.20 : 0.14));
        if (sup.energyBlade) flatBonus += Math.round(Math.max(0, p.maxEs || 0) * (isVerity ? 0.18 : 0.12));
        if (sup.strScale) rawMore *= 1 + Math.min(0.85, Math.floor(Math.max(0, s.str || 35) / 100) * (isVerity ? 0.07 : 0.05));
        if (sup.dexScale) flatBonus += Math.floor(Math.max(0, s.dex || 35) / 50) * 16;
        if (sup.shieldScale) flatBonus += Math.round(Math.max(0, s.armor || 100) * (isVerity ? 0.08 : 0.055));

        const findAdjTriggered = wantSpell => {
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

        if (sup.id === 'coh') hasCoH = true;
        if (sup.id === 'coc' && def.tags.includes('攻击')) {
          hasCoC = true;
          cocCd = (isVerity ? 0.10 : 0.15) * (s.activeMechs && s.activeMechs.has('coc_turbo') ? 0.78 : 1.0);
          cocTriggeredSpell = findAdjTriggered(true) || 'frostNova';
        } else if (sup.id === 'cwc') {
          hasCwC = true;
          cwcCd = (isVerity ? 0.22 : 0.32) * (s.activeMechs && s.activeMechs.has('coc_turbo') ? 0.78 : 1.0);
          cwcSpell = findAdjTriggered(true) || 'frostNova';
        } else if (sup.id === 'cwdt') {
          hasCwDT = true; cwdtSpell = skillId;
        } else if (sup.id === 'castOnDodge') {
          hasCastOnDodge = true; dodgeSpell = skillId;
        } else if (sup.id === 'cok') {
          hasCoK = true; cokSpell = findAdjTriggered(true) || 'frostNova';
        } else if (sup.id === 'manaforged') {
          hasManaforged = true; manaforgedSkill = findAdjTriggered(false) || 'lightningArrow';
        }
      } else if (nd.kind === 'sacred') {
        const sac = SACRED_RUNESTONES[nd.id];
        if (sac) {
          linkedNames.push(sac.name);
          rawMore *= sac.more;
          if (nd.id === 'magrothStone') { meteorProc = true; staggerMult *= 1.25; }
          if (nd.id === 'vilamStone') cdMult *= 0.82;
          if (nd.id === 'celeneStone') { critChanceAdd += 5; penAdd += 12; celeneFrost = true; }
          if (nd.id === 'karthusStone') { leechAdd += 0.015; staggerMult *= 1.20; karthusCull = true; }
          if (nd.id === 'serpensStone') { extraLevel += 2; penAdd += 10; }
          if (nd.id === 'genesisStone') spdMult *= 1.16;
        }
      }
    });
  }

  const finalLevel = baseLevel + extraLevel + (s.uniquesActive && s.uniquesActive.has('zodiacCrown') ? 2 : 0);
  const spellLvFlatScale = isSpell ? Math.pow(1.072, Math.max(0, finalLevel - 1)) : 1.0;
  const levelMore = isSpell ? (1 + (finalLevel - 1) * 0.022) : (1 + (finalLevel - 1) * 0.048);

  let moreMult = rawMore * levelMore;
  if (moreMult > 5.5) {
    moreMult = 5.5 + Math.pow(moreMult - 5.5, 0.72);
  }

  return {
    def, level: finalLevel, spellLvFlatScale, awkKey, awkObj, moreMult, manaMult,
    extraProj, areaMult, spdMult, cdMult, pierce, extraChain,
    critChanceAdd, critMultiAdd, penAdd, leechAdd, staggerMult, flatBonus,
    hasCoC, cocTriggeredSpell, cocCd, hasCwC, cwcSpell, cwcCd,
    hasCwDT, cwdtSpell, hasCastOnDodge, dodgeSpell, hasCoK, cokSpell,
    hasManaforged, manaforgedSkill, hasCoH, hasEcho, meteorProc,
    celeneFrost, karthusCull,
    isSpellTotem, useLifetap, returnProj,
    extraMinionsFromSupp, extraTotemsFromSupp, extraBrandsFromSupp, linkedNames
  };
};

// 6. Clean Unified recomputeStats() — ZERO Double-Counting, Full Defense & Accurate Multi-Archetype Sheet DPS
recomputeStats = function() {
  const p = STATE.player;
  p.xpNext = calcBalancedXpNext(p.level || 1);

  const s = {
    str: p.baseStr + (p.allocatedStr || 0),
    dex: p.baseDex + (p.allocatedDex || 0),
    int: p.baseInt + (p.allocatedInt || 0),
    flatHp: 260 + p.level * 16, incHp: 0,
    flatEs: 0, incEs: 0, esMult: 1.0,
    flatMp: 110 + p.level * 6, incMp: 0,
    armor: 80, evasion: 80, evadeChance: 0, suppressChance: 0, block: 0, physDr: 0,
    resFire: 15, resCold: 15, resLight: 15, chaosRes: 0, maxRes: 75, maxChaosRes: 75,
    atkMin: 20, atkMax: 38, spellMin: 16, spellMax: 32,
    baseCrit: 6.5, incCrit: 0, critMulti: 150,
    incDmg: 0, moreMult: 1.0, dotMoreMult: 1.0,
    atkSpd: 0, castSpd: 0, moveSpd: 0, cdr: 0,
    areaPct: 0, extraProj: 0, pierce: 0, extraChain: 0, pen: 0, stagger: 0,
    leechPct: 0.6, leechCapRate: 0.22, regenPct: 1.2, lifeOnHit: 0, esOnHit: 0, killLifePct: 0,
    manaCostRed: 0, momPct: 0, goldFind: 0, mfQuant: 0, mfRare: 0,
    extraMinion: 0, extraTotem: 0, extraBrand: 0, thorns: 0,
    uniquesActive: new Set(), activeMechs: new Set(), keystones: new Set()
  };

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
    if (dict.resAll) { s.resFire += dict.resAll * mult; s.resCold += dict.resAll * mult; s.resLight += dict.resAll * mult; }
    if (dict.chaosRes) s.chaosRes += dict.chaosRes * mult;
    if (dict.maxRes) s.maxRes += dict.maxRes * mult;
    if (dict.atkMin) s.atkMin += Math.round(dict.atkMin * mult);
    if (dict.atkMax) s.atkMax += Math.round(dict.atkMax * mult);
    if (dict.spellMin) s.spellMin += Math.round(dict.spellMin * mult);
    if (dict.spellMax) s.spellMax += Math.round(dict.spellMax * mult);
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

  let dupMechStacks = 0;
  const registerUniqueItem = (it, statMult) => {
    if (!it) return;
    addDict(it.baseStat, statMult);
    addDict(it.modStats, 1.0);
    if (it.uId) s.uniquesActive.add(it.uId);
    const mech = it.uMech || (it.uId && (UNIQUE_ITEMS.find(x => x.uId === it.uId) || {}).uMech);
    if (mech) {
      if (s.activeMechs.has(mech)) dupMechStacks++;
      else s.activeMechs.add(mech);
    }
  };

  Object.values(STATE.equipment).forEach(it => {
    if (!it) return;
    const qMult = 1 + ((it.quality || 0) + (it.bonusQuality || 0)) / 100;
    const bodyJuggMult = (it.slot === 'body' && STATE.sanctum.unlockedAscNodes.has('ju_1')) ? 1.5 : 1.0;
    registerUniqueItem(it, qMult * bodyJuggMult);
  });
  STATE.lacrima.forEach(slot => {
    if (slot.item) registerUniqueItem(slot.item, slot.rate || 1.0);
  });
  if (dupMechStacks > 0) {
    s.incDmg += dupMechStacks * 14;
    s.flatHp += dupMechStacks * 35;
  }

  const m = s.activeMechs;
  const masteryAmp = m.has('zodiac_mastery') ? 1.30 : 1.0;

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
      const authAmp = s.keystones.has('ks_transcendence') && node.kind === 'notable' ? 1.10 : 1.0;
      addDict(node.stats, authAmp);
    }
  });

  const deityTotals = {};
  const ringBonus = s.uniquesActive.has('hollowPalm') ? 1.15 : 1.0;
  STATE.charmWheel.wedges.forEach((ch, idx) => {
    if (!ch) return;
    const sectorDeity = DEITIES[idx].id;
    const matchMult = (ch.deityId === sectorDeity ? 1.25 : 1.0) * (1 + (STATE.charmWheel.slotLevels[idx] || 0) * 0.06) * ringBonus * masteryAmp;
    const bVal = Math.round(ch.blessing * matchMult);
    deityTotals[ch.deityId] = (deityTotals[ch.deityId] || 0) + bVal;
    s.incDmg += Math.round(ch.incDmg * matchMult);
    s.flatHp += ch.hp || 25;
    if (ch.isLegendary) { s.moreMult *= 1.07; s.resFire += 8; s.resCold += 8; s.resLight += 8; }
  });
  if (STATE.charmWheel.chaosStar) {
    const cs = STATE.charmWheel.chaosStar;
    s.moreMult *= (1 + (cs.morePct || 16) / 100);
    s.flatHp += 95; s.flatEs += 95;
    DEITIES.forEach(d => { deityTotals[d.id] = (deityTotals[d.id] || 0) + cs.allBlessing; });
  }
  const pactId = STATE.sanctum.activeGodPact;
  if (pactId) {
    deityTotals[pactId] = (deityTotals[pactId] || 0) + 30;
    if (pactId === 'casthor') { s.incDmg += 18; s.stagger += 12; }
    else if (pactId === 'alyssa') { s.critMulti += 24; s.pen += 6; }
    else if (pactId === 'boreal') { s.atkSpd += 10; s.castSpd += 10; s.moveSpd += 8; }
    else if (pactId === 'vesper') { s.dotMoreMult *= 1.14; s.chaosRes += 18; }
    else if (pactId === 'seraphim') { s.resFire += 10; s.resCold += 10; s.resLight += 10; s.regenPct += 1.5; }
    else if (pactId === 'aquila') { s.goldFind += 30; s.mfRare += 25; }
  }
  s.deityTotals = deityTotals;
  DEITIES.forEach(d => {
    const v = deityTotals[d.id] || 0;
    if (v >= 40) {
      if (d.id === 'casthor') s.incDmg += 22;
      if (d.id === 'alyssa') { s.incDmg += 25; s.incCrit += 25; }
      if (d.id === 'boreal') { s.atkSpd += 14; s.castSpd += 14; s.moveSpd += 10; }
      if (d.id === 'vesper') { s.incDmg += 26; s.dotMoreMult *= 1.08; }
      if (d.id === 'seraphim') { s.incHp += 16; s.incEs += 16; }
      if (d.id === 'aquila') { s.goldFind += 35; s.mfQuant += 25; }
    }
    if (v >= 80) {
      if (d.id === 'casthor') s.pen += 10;
      if (d.id === 'alyssa') s.critMulti += 35;
      if (d.id === 'boreal') { s.cdr += 20; s.extraChain += 1; }
      if (d.id === 'vesper') s.chaosRes += 25;
      if (d.id === 'seraphim') { s.block += 8; s.maxRes += 3; }
      if (d.id === 'aquila') s.mfRare += 45;
    }
    if (v >= 140) {
      s.moreMult *= 1.15;
      if (d.id === 'vesper') s.dotMoreMult *= 1.14;
      if (d.id === 'seraphim') s.physDr += 10;
    }
  });

  if (m.has('omni_all')) { s.str += 65; s.dex += 65; s.int += 65; }
  const asc = STATE.sanctum.unlockedAscNodes;
  if (asc.has('ju_4')) s.str = Math.round(s.str * 1.15);
  if (m.has('str_chaos')) s.str = Math.round(s.str * 1.15);
  if (m.has('dex_speed')) s.dex = Math.round(s.dex * 1.15);
  if (m.has('int_archmage')) s.int = Math.round(s.int * 1.15);

  const dexEff = s.keystones.has('ks_wind_dancer') ? 1.35 : 1.0;
  s.flatHp += Math.round(s.str * 2.0);
  s.incDmg += Math.round((s.str + s.dex + s.int) * 0.20);
  s.atkSpd += +(s.dex * 0.055 * dexEff).toFixed(1);
  s.evasion += Math.round(s.dex * 2.6 * dexEff);
  s.flatEs += Math.round(s.int * 1.6);
  s.flatMp += Math.round(s.int * 1.4);

  if (asc.has('sl_1')) s.moreMult *= 1.15;
  if (asc.has('sl_2')) { s.regenPct += 2.5; s.leechCapRate = 0.32; }
  if (asc.has('sl_3')) { s.baseCrit = Math.max(s.baseCrit, 8.5); s.critMulti += 45; }
  if (asc.has('sl_4')) { s.areaPct += 28; s.moreMult *= 1.18; }
  if (asc.has('oc_1')) s.flatEs += 200;
  if (asc.has('oc_3')) s.pen += 20;
  if (asc.has('oc_4')) { s.moreMult *= 1.22; s.dotMoreMult *= 1.20; s.areaPct += 25; }
  if (asc.has('de_1')) { s.moveSpd += 20; s.atkSpd += 20; s.castSpd += 20; }
  if (asc.has('de_2')) { s.extraProj += 2; s.areaPct += 20; }
  if (asc.has('de_3')) s.extraChain += 1;
  if (asc.has('de_4')) { s.moreMult *= 1.16; s.physDr += 8; }
  if (asc.has('ne_1')) { s.extraMinion += 3; s.resFire += 25; s.resCold += 25; s.resLight += 25; s.atkSpd += 20; s.castSpd += 20; }
  if (asc.has('ne_2')) s.block += 22;
  if (asc.has('ne_3')) s.moreMult *= 1.22;
  if (asc.has('hi_1')) { s.extraTotem += 2; s.moreMult *= (1 + Math.min(8, STATE.totems.length) * 0.06); s.regenPct += Math.min(8, STATE.totems.length) * 1.0; }
  if (asc.has('hi_2')) { s.flatMp += 220; s.momPct += 20; s.moreMult *= 1.18; }
  if (asc.has('hi_3')) { s.flatEs += Math.round(s.flatMp * 0.30); s.manaCostRed += 35; }
  if (asc.has('hi_4')) { s.extraBrand += 1; s.pen += 12; }
  if (asc.has('ju_1')) { s.armor = Math.round(s.armor * 1.35); s.physDr += 10; }
  if (asc.has('ju_2')) { s.regenPct += 5.5; s.maxRes += 5; s.moreMult *= 1.22; s.dotMoreMult *= 1.25; }
  if (asc.has('ju_3')) { s.block += 20; s.thorns += Math.round(s.armor * 0.90); }
  if (asc.has('ju_4')) { s.areaPct += Math.floor(s.str / 80) * 6; s.stagger += Math.floor(s.str / 80) * 8; }

  const petDef = PET_COMPANIONS[STATE.pet.activeId] || PET_COMPANIONS.owl;
  s.goldFind += petDef.goldBonus;
  s.mfQuant += petDef.currBonus;

  const hasMageblood = m.has('mb_flask') || s.uniquesActive.has('mageblood');
  if (hasMageblood) { STATE.flasks[2].activeTimer = 9.9; STATE.flasks[3].activeTimer = 9.9; }
  const flaskEff = hasMageblood ? 1.25 : 1.0;
  if (STATE.flasks[2].activeTimer > 0) { s.moveSpd += 38 * flaskEff; s.atkSpd += 16 * flaskEff; s.castSpd += 16 * flaskEff; }
  if (STATE.flasks[3].activeTimer > 0) { s.armor += Math.round(1350 * flaskEff); s.resFire += Math.round(14 * flaskEff); s.resCold += Math.round(14 * flaskEff); s.resLight += Math.round(14 * flaskEff); s.block += 10; }
  if (p._tempestBuffTimer && p._tempestBuffTimer > 0) s.block += 15;

  if (p.hhBuffs.length > 0) {
    const n = Math.min(12, p.hhBuffs.length);
    s.incDmg += n * 24; s.atkSpd += n * 8; s.castSpd += n * 8; s.moveSpd += Math.min(72, n * 10); s.incEs += n * 10;
  }

  if (m.has('void_tri')) s.moreMult *= 1.48;
  if (m.has('str_chaos')) { const k = Math.floor(s.str / 80); s.atkMin += k * 20; s.atkMax += k * 72; }
  if (m.has('dex_speed')) { const k = Math.floor(s.dex / 100); s.atkSpd += k * 6; s.moveSpd += k * 5; s.atkMin += k * 14; s.atkMax += k * 34; }
  if (m.has('int_archmage')) { const k = Math.floor(s.int / 100); s.flatEs += k * 55; s.spellMin += k * 12; s.spellMax += k * 28; s.moreMult *= (1 + Math.min(0.60, k * 0.055)); }
  if (m.has('omni_all')) s.pen += Math.min(40, Math.floor((s.str + s.dex + s.int) / 150) * 5);
  if (m.has('shav_ci')) s.esMult *= 1.22;
  if (m.has('aegis_block')) s.block += 14;
  if (m.has('thorns_quake')) s.thorns += Math.round(s.armor * 2.0);
  if (m.has('rf_solar')) { s.maxRes += 4; s.resFire += 18; s.regenPct += 2.8; s.moreMult *= 1.22; s.dotMoreMult *= 1.24; }
  if (m.has('minion_legion')) { s.extraMinion += 3; s.moreMult *= 1.22; }
  if (m.has('totem_bastion')) { s.extraTotem += 2; s.physDr += Math.min(20, STATE.totems.length * 4); s.moreMult *= (1 + Math.min(6, STATE.totems.length) * 0.06); }
  if (m.has('brand_over')) { s.extraBrand += 2; s.castSpd += 24; s.moreMult *= 1.18; }
  if (m.has('nimis_return')) s.extraProj += 2;
  if (m.has('chain_fork')) { s.extraChain += 3; s.pierce += 2; s.moreMult *= 1.20; }
  if (m.has('coc_turbo')) { s.cdr += 28; s.moreMult *= 1.20; }
  if (m.has('blood_sac')) { s.incHp += 18; s.critMulti += 60; s.moreMult *= 1.20; }
  if (m.has('arch_mana')) s.flatMp += 240;
  if (m.has('shield_scale')) {
    const eqOff = STATE.equipment.offhand;
    const shDef = eqOff ? ((eqOff.baseStat.armor || 0) + (eqOff.baseStat.es || 0)) : 280;
    s.armor = Math.round(s.armor * 1.25);
    s.atkMin += Math.round(shDef * 0.14); s.atkMax += Math.round(shDef * 0.24);
  }
  if (m.has('bleed_rupture')) { s.moreMult *= 1.20; s.dotMoreMult *= 1.35; }
  if (m.has('poison_plague')) { s.moreMult *= 1.20; s.dotMoreMult *= 1.32; }
  if (m.has('freeze_shatter')) { s.pen += 15; s.baseCrit += 1.5; }
  if (m.has('fire_meteor')) { s.pen += 15; s.moreMult *= 1.18; }
  if (m.has('stagger_titan')) { s.stagger += 48; s.moreMult *= 1.18; }
  if (m.has('flicker_frenzy')) { s.atkSpd += 24; s.moreMult *= 1.20; }
  if (m.has('cull_reaper')) s.killLifePct += 5;
  if (m.has('zodiac_mastery')) { s.moreMult *= 1.16; s.manaCostRed += 18; }
  if (m.has('blackhole_pull')) s.areaPct += 28;
  if (m.has('greed_jackpot')) { s.goldFind += 65; s.mfRare += 50; }
  if (m.has('immortal_ward')) { s.maxRes += 3; s.physDr += 8; }
  if (m.has('prism_trinity')) { s.pen += 12; s.moreMult *= 1.22; }
  if (s.uniquesActive.has('hyrrisIre')) s.suppressChance += 30;
  if (s.uniquesActive.has('deathsDoor')) s.regenPct += 2.5;

  if (s.keystones.has('ks_wind_dancer')) s.evasion = Math.round(s.evasion * 1.40);
  if (s.keystones.has('ks_ir')) { s.armor = Math.round((s.armor + s.evasion) * 1.25); s.evasion = 0; }
  if (s.keystones.has('ks_divine_flesh')) { s.armor = Math.round(s.armor * 1.30); s.physDr += 12; s.evasion = 0; }
  if (s.keystones.has('ks_acro')) { s.armor = Math.round(s.armor * 0.75); s.suppressChance += 25; s.block += 8; }
  if (s.keystones.has('ks_magebane')) { s.suppressChance += Math.min(45, Math.floor(s.dex / 15) * 3); s.moveSpd += 10; }
  if (s.keystones.has('ks_bm')) s.incHp += 35;
  if (s.keystones.has('ks_ci')) { s.esMult *= 1.45; s.chaosRes = 100; s.maxChaosRes = 100; }
  if (s.keystones.has('ks_df')) { s.maxChaosRes = Math.min(90, s.maxChaosRes + 8); s.chaosRes += 20; }
  if (s.keystones.has('ks_rt')) s.moreMult *= 1.22;
  if (s.keystones.has('ks_eo') && p.eoTimer > 0) s.moreMult *= 1.38;
  if (s.keystones.has('ks_pa') && (s.keystones.has('ks_ci') || p.hp <= p.maxHp * 0.52)) s.moreMult *= 1.28;
  if (s.keystones.has('ks_mom')) s.momPct = Math.min(60, s.momPct + 35);
  if (s.keystones.has('ks_eb')) { s.castSpd += 16; s.manaCostRed += 25; }
  if (s.keystones.has('ks_eldritch_battery')) { s.moreMult *= 1.22; s.castSpd += 18; }
  if (s.keystones.has('ks_zodiac')) {
    const tiers = Math.min(18, Math.floor((s.str + s.dex + s.int) / 40));
    s.moreMult *= Math.pow(1.025, tiers);
  }
  if (s.keystones.has('ks_vp')) { s.leechPct *= 2.0; s.leechCapRate = 0.45; s.regenPct = 0; }
  if (s.keystones.has('ks_gr')) s.leechCapRate = Math.max(s.leechCapRate, 0.36);
  if (s.keystones.has('ks_glancing_blows')) { s.block = Math.min(75, s.block * 2); s.thorns = Math.round((s.thorns + 260) * 1.5); }
  if (s.keystones.has('ks_versatile_combatant') && s.block > 50) {
    const over = s.block - 50;
    s.maxRes += Math.min(4, Math.floor(over / 6));
    s.moreMult *= 1.22;
  }
  if (s.keystones.has('ks_ancestral_bond')) s.moreMult *= 1.20;
  if (s.keystones.has('ks_necromantic_aegis')) s.moreMult *= 1.24;
  if (s.keystones.has('ks_runebinder')) s.moreMult *= 1.22;
  if (s.keystones.has('ks_crimson')) s.dotMoreMult *= 1.30;
  if (s.keystones.has('ks_solipsism')) { s.moreMult *= 1.22; s.dotMoreMult *= 1.25; s.areaPct += 25; }
  if (s.keystones.has('ks_eternal_youth')) s.regenPct += 4.2;
  if (s.keystones.has('ks_transcendence')) { s.maxRes += 3; s.physDr += 10; }
  if (p.rfActive) s.moreMult *= 1.24;

  p.maxHp = s.keystones.has('ks_ci') ? 1 : Math.max(60, Math.round(s.flatHp * (1 + s.incHp / 100)));
  p.maxEs = Math.max(0, Math.round(s.flatEs * (1 + s.incEs / 100) * s.esMult));
  p.maxMp = s.keystones.has('ks_bm') ? 0 : Math.max(50, Math.round(s.flatMp * (1 + s.incMp / 100)));

  if (m.has('arch_mana')) {
    const mpAdd = Math.round(p.maxMp * 0.12);
    s.spellMin += mpAdd; s.spellMax += Math.round(mpAdd * 1.8);
  }
  if (m.has('energy_blade')) {
    const eb = Math.round(p.maxEs * 0.14);
    s.atkMin += eb; s.atkMax += Math.round(eb * 1.9);
    s.spellMin += eb; s.spellMax += Math.round(eb * 1.9);
  }

  s.maxRes = Math.min(88, s.maxRes);
  s.resFire = Math.min(s.maxRes, Math.round(s.resFire));
  s.resCold = Math.min(s.maxRes, Math.round(s.resCold));
  s.resLight = Math.min(s.maxRes, Math.round(s.resLight));
  s.chaosRes = s.keystones.has('ks_ci') ? 100 : Math.min(s.maxChaosRes, Math.round(s.chaosRes));
  s.block = Math.min(78, Math.round(s.block));
  s.suppressChance = Math.min(75, Math.round(s.suppressChance));

  const zoneAcc = 240 + (STATE.zone.level || 68) * 14;
  s.evadeChance = s.evasion > 0 ? Math.min(75, Math.round((s.evasion / (s.evasion + zoneAcc)) * 100)) : 0;

  if (!p.isDead) {
    if (p.hp > p.maxHp) p.hp = p.maxHp;
    if (p.es > p.maxEs) p.es = p.maxEs;
    if (p.mp > p.maxMp) p.mp = p.maxMp;
  }

  s.critChance = s.keystones.has('ks_rt') ? 0 : Math.min(95, +(s.baseCrit * (1 + s.incCrit / 100)).toFixed(1));
  if (s.keystones.has('ks_eo')) s.critMulti = 100;

  const prof0 = getHexSkillProfile(p.skillSlots[0]);
  const def0 = prof0.def;
  const isSpell0 = def0.tags.includes('法术') && !def0.tags.includes('攻击');
  const skillAvg = ((def0.baseDmg[0] + def0.baseDmg[1]) * 0.5) * (prof0.spellLvFlatScale || 1.0);
  const gearAvg = isSpell0 ? ((s.spellMin + s.spellMax) * 0.44) : ((s.atkMin + s.atkMax) * 0.44);
  const avgBase = skillAvg + gearAvg + prof0.flatBonus;
  const critFactor = 1 + (Math.min(95, s.critChance + prof0.critChanceAdd) / 100) * (((s.critMulti + prof0.critMultiAdd) - 100) / 100);
  const spdBonus = 1 + (isSpell0 ? s.castSpd : s.atkSpd) / 100;
  const cdrBonus = 1 + s.cdr / 100;
  const castsPerSec = (1 / Math.max(0.07, def0.cd * prof0.cdMult)) * spdBonus * prof0.spdMult * Math.min(1.6, Math.sqrt(cdrBonus));

  let modeMult = 1.0;
  if (def0.tags.includes('召唤')) {
    const mCnt = 6 + s.extraMinion + prof0.extraMinionsFromSupp;
    modeMult = mCnt * 0.42;
  } else if (def0.tags.includes('图腾') || prof0.isSpellTotem) {
    const tCnt = 3 + s.extraTotem + prof0.extraTotemsFromSupp + (s.keystones.has('ks_ancestral_bond') ? 2 : 0);
    modeMult = tCnt * 0.52;
  } else if (def0.tags.includes('烙印')) {
    const bCnt = s.keystones.has('ks_runebinder') ? 3.2 : 2.0;
    modeMult = bCnt * 0.85;
  } else if (def0.id === 'righteousFire') {
    modeMult = 1.6 + (p.maxHp + p.maxEs) / 2200;
  } else if (def0.tags.includes('投射物')) {
    const pCnt = (def0.projCount || 1) + s.extraProj + prof0.extraProj;
    modeMult = (1 + Math.min(1.2, (pCnt - 1) * 0.12)) * ((m.has('nimis_return') || prof0.returnProj) ? 1.45 : 1.0);
  }
  if (prof0.hasCoC || prof0.hasCwC || prof0.hasManaforged) modeMult *= 1.55;
  if (prof0.hasEcho) modeMult *= 1.45;

  s.sheetDps = Math.max(1, Math.round(avgBase * (1 + s.incDmg / 100) * s.moreMult * prof0.moreMult * critFactor * castsPerSec * modeMult));
  STATE.derived = s;
  return s;
};

// 7. Rebalanced Monster & Boss Curve (T1~T16, Abyss, Raid & 50M Training Dummies)
const _v3EnterTown = enterSalutoTown;
enterSalutoTown = function(keepActiveDungeon = true) {
  _v3EnterTown(keepActiveDungeon);
  STATE.monsters.forEach(d => {
    if (d.isDummy) {
      d.hp = 50000000;
      d.maxHp = 50000000;
      d.staggerMax = d.id === 'dummy_1' ? 1800 : 900;
    }
  });
};

generateDungeonMonsters = function(lv, count, moreMult = 1.0, boostBoss = false) {
  const list = [];
  const tierOffset = Math.max(0, lv - 68);
  const scaleHp = Math.pow(1.165, tierOffset) * moreMult;
  const scaleDmg = Math.pow(1.058, tierOffset) * Math.sqrt(moreMult);
  const mobTemplates = [
    { name: '深渊骸骨狂战', elem: '物理', hp: 2200, dmg: 52, spd: 98, color: '#cbd5e1', r: 15 },
    { name: '炽炎异教祭司', elem: '火焰', hp: 1750, dmg: 58, spd: 84, color: '#fb7185', r: 15, ranged: true },
    { name: '凛冬霜魂猎犬', elem: '冰霜', hp: 1950, dmg: 54, spd: 124, color: '#38bdf8', r: 14 },
    { name: '虚空蛇神毒卫', elem: '混沌', hp: 2050, dmg: 55, spd: 92, color: '#4ade80', r: 16, ranged: true },
    { name: '雷霆星界魔偶', elem: '闪电', hp: 2550, dmg: 62, spd: 80, color: '#818cf8', r: 18 }
  ];
  for (let i = 0; i < count; i++) {
    const tpl = mobTemplates[i % mobTemplates.length];
    const ang = Math.random() * Math.PI * 2;
    const dist = 220 + Math.random() * 760;
    const isRare = i % 7 === 0;
    const isMagic = !isRare && (i % 3 === 0);
    const tierHp = isRare ? 5.2 : isMagic ? 2.2 : 1.0;
    const tierDmg = isRare ? 1.42 : isMagic ? 1.16 : 1.0;
    list.push({
      id: nextUid(),
      name: (isRare ? '★稀有·' : isMagic ? '魔法·' : '') + tpl.name,
      affixLabel: isRare ? '【狂暴·吸血·强韧】' : isMagic ? '【强韧】' : '',
      elem: tpl.elem,
      x: Math.cos(ang) * dist, y: Math.sin(ang) * dist,
      radius: tpl.r * (isRare ? 1.32 : 1.0),
      hp: Math.round(tpl.hp * scaleHp * tierHp),
      maxHp: Math.round(tpl.hp * scaleHp * tierHp),
      dmg: Math.round(tpl.dmg * scaleDmg * tierDmg),
      spd: tpl.spd * (isRare ? 1.16 : 1.0),
      ranged: !!tpl.ranged, isRare, isMagic,
      atkCd: 0.8 + Math.random(),
      chillTimer: 0, shockTimer: 0, curseTimer: 0, bleedStacks: 0, bleedTimer: 0, bleedDps: 0, poisonStacks: 0, poisonTimer: 0, poisonDps: 0,
      color: isRare ? '#facc15' : isMagic ? '#60a5fa' : tpl.color
    });
  }
  const bossHp = Math.round(115000 * scaleHp * (boostBoss ? 1.65 : 1.0));
  list.push({
    id: nextUid(),
    name: '☠ 异界裂隙领主 · 萨鲁托堕落审判官',
    affixLabel: boostBoss ? '【泰坦圣甲虫增幅·双倍神威掉落】' : '【异界守关首领】',
    elem: '混沌', x: 0, y: -760, radius: 32,
    hp: bossHp, maxHp: bossHp,
    dmg: Math.round(112 * scaleDmg), spd: 96,
    isBoss: true, isRare: true, boostBoss,
    stagger: 0, staggerMax: Math.round(780 + tierOffset * 40), stunnedTimer: 0, slamTimer: 4.0, atkCd: 1.2,
    chillTimer: 0, shockTimer: 0, curseTimer: 0, bleedStacks: 0, bleedTimer: 0, bleedDps: 0, poisonStacks: 0, poisonTimer: 0, poisonDps: 0,
    color: '#ef4444'
  });
  return list;
};

startDescentRaid = function(raidId, isHard = false) {
  const rb = RAID_BOSSES[raidId] || RAID_BOSSES.magroth;
  closeAllPanels();
  STATE.zone.type = 'raid';
  STATE.zone.raidId = rb.id;
  STATE.zone.raidHard = isHard;
  STATE.zone.raidRevivesLeft = 3;
  STATE.zone.level = isHard ? rb.lvHard : rb.lvNormal;
  STATE.zone.name = `降临突袭 · ${rb.name} (${isHard ? '困难' : '普通'})`;
  const hpMult = isHard ? 3.90 : 1.0;
  const dmgMult = isHard ? 1.68 : 1.0;
  STATE.monsters = [{
    id: 'raid_boss', raidId: rb.id, name: rb.name, x: 0, y: -180, radius: 46,
    hp: Math.round(rb.hpBase * hpMult), maxHp: Math.round(rb.hpBase * hpMult),
    dmg: Math.round(rb.dmgBase * dmgMult),
    isBoss: true, isRaidBoss: true, color: rb.color,
    stagger: 0, staggerMax: Math.round(rb.staggerMax * (isHard ? 1.35 : 1.0)), stunnedTimer: 0,
    wipeCastTimer: 0, wipeCooldown: 10.5, slamTimer: 3.0, safeDome: null,
    chillTimer: 0, shockTimer: 0, curseTimer: 0, bleedStacks: 0, bleedTimer: 0, bleedDps: 0, poisonStacks: 0, poisonTimer: 0, poisonDps: 0
  }];
  STATE.groundLoot = [];
  STATE.interactables = [];
  STATE.projectiles = [];
  STATE.groundEffects = [];
  STATE.player.x = 0; STATE.player.y = 140; STATE.player.invulnTimer = 2.5;
  addLog(`⚔️ 【恶月十三·降临突袭】讨伐开始！首领血量 ${formatNum(STATE.monsters[0].maxHp)} — 蓄力灭团技时请集火打满紫色破韧条或躲入金色圣光护罩！`, '#fb923c');
};

// 8. Outgoing Hit, Attack/Spell Flat Separation, Dynamic Bleed/Poison & Leech Rate Cap
dealSkillDamageToMonster = function(m, prof, dmgScale = 1.0) {
  if (!m || m.hp <= 0) return;
  const p = STATE.player;
  const s = STATE.derived;
  const def = prof.def;
  const mechs = s.activeMechs || new Set();
  const isSpell = def.tags.includes('法术') && !def.tags.includes('攻击');

  const rawMin = def.baseDmg[0] * (prof.spellLvFlatScale || 1.0);
  const rawMax = def.baseDmg[1] * (prof.spellLvFlatScale || 1.0);
  const skillRoll = rawMin + Math.random() * (rawMax - rawMin);
  const gearRoll = isSpell
    ? ((s.spellMin || 0) + Math.random() * Math.max(0, (s.spellMax || 0) - (s.spellMin || 0))) * 0.85
    : (s.atkMin + Math.random() * Math.max(0, s.atkMax - s.atkMin)) * 0.82;
  const baseRoll = skillRoll + gearRoll + prof.flatBonus;

  const effCrit = Math.min(96, s.critChance + prof.critChanceAdd + (m.curseTimer > 0 ? 6 : 0));
  const isCrit = !s.keystones.has('ks_rt') && (Math.random() * 100 < effCrit);
  if (isCrit && s.keystones.has('ks_eo')) p.eoTimer = 8.0;

  const abPenalty = (s.keystones.has('ks_ancestral_bond') && !def.tags.includes('图腾') && !prof.isSpellTotem && !def.tags.includes('召唤') && def.id !== 'righteousFire') ? 0.35 : 1.0;

  let mult = (1 + s.incDmg / 100) * s.moreMult * prof.moreMult * dmgScale * abPenalty;
  if (isCrit && !s.keystones.has('ks_eo')) {
    mult *= (s.critMulti + prof.critMultiAdd) / 100;
  }
  if (s.keystones.has('ks_pb') && def.tags.includes('投射物')) {
    const d = Math.hypot(m.x - p.x, m.y - p.y);
    mult *= d < 220 ? 1.30 : 0.92;
  }
  if (m.shockTimer > 0) mult *= (s.uniquesActive.has('starforge') ? 1.35 : 1.22);
  if (m.curseTimer > 0) mult *= 1.18;
  if ((m.bleedTimer > 0 || m.poisonTimer > 0) && mechs.has('bleed_rupture')) mult *= 1.20;
  if (m.stunnedTimer && m.stunnedTimer > 0) mult *= (mechs.has('stagger_titan') ? 1.85 : 1.65);

  const occPen = STATE.sanctum.unlockedAscNodes.has('oc_3') ? 15 : 0;
  const pen = s.pen + prof.penAdd + occPen;
  const mobRes = Math.max(-50, (m.isRaidBoss ? 38 : m.isBoss ? 30 : 12) - pen);
  mult *= (1 - mobRes / 100);

  const wasAlive = m.hp > 0;
  const finalDmg = Math.max(1, Math.round(baseRoll * mult));
  m.hp -= finalDmg;
  m.hitFlash = isCrit ? 0.14 : 0.08;

  if (typeof SOUND_ENGINE !== 'undefined') {
    SOUND_ENGINE.chime(isCrit ? 'crit' : 'hit');
  }
  if (isCrit && typeof spawnBurstSparks === 'function') {
    spawnBurstSparks(m.x, m.y, m.isBoss ? '#fde047' : '#fef08a', m.isBoss ? 7 : 4);
    if (m.isBoss && typeof addScreenShake === 'function') addScreenShake(2.2);
  }

  const sName = def.name;
  STATE.telemetry.skillDmg[sName] = (STATE.telemetry.skillDmg[sName] || 0) + finalDmg;
  STATE.telemetry.recentDpsWindow.push({ t: performance.now(), dmg: finalDmg });

  if (Math.random() < 0.42 || isCrit || m.isBoss) {
    spawnFloatText(m.x + (Math.random() - 0.5) * 18, m.y - 18, isCrit ? `💥${formatNum(finalDmg)}` : `${formatNum(finalDmg)}`, isCrit ? '#fde047' : '#f8fafc', isCrit ? 15 : 12);
  }

  if (prof.hasCoH) m.curseTimer = 6.0;
  if (isCrit && prof.celeneFrost) {
    m.chillTimer = Math.max(m.chillTimer || 0, 3.5);
    if (Math.random() < 0.25) addRingVisual(m.x, m.y, 92, '#38bdf8', 0.28);
  }
  if (s.keystones.has('ks_crimson') || mechs.has('bleed_rupture') || (prof.awkObj && prof.awkObj.bleed) || def.id === 'reapScythe') {
    const maxBleed = s.keystones.has('ks_crimson') ? 8 : 3;
    m.bleedStacks = Math.min(maxBleed, (m.bleedStacks || 0) + 1);
    m.bleedTimer = 4.5;
    const snapBleed = Math.round(baseRoll * (1 + s.incDmg / 100) * s.moreMult * (s.dotMoreMult || 1) * 0.55);
    m.bleedDps = Math.max(m.bleedDps || 0, snapBleed);
  }
  if (def.tags.includes('混沌') || mechs.has('poison_plague')) {
    m.poisonStacks = Math.min(12, (m.poisonStacks || 0) + 1);
    m.poisonTimer = 4.0;
    const snapPoison = Math.round(baseRoll * (1 + s.incDmg / 100) * s.moreMult * (s.dotMoreMult || 1) * 0.42);
    m.poisonDps = Math.max(m.poisonDps || 0, snapPoison);
  }

  if (!p.isDead) {
    const nowSec = performance.now() * 0.001;
    if (!p._leechWinAt || nowSec - p._leechWinAt >= 0.25) {
      p._leechWinAt = nowSec;
      p._leechedThisQuarter = 0;
    }
    const targetPool = (s.keystones.has('ks_gr') || s.keystones.has('ks_ci')) ? p.maxEs : p.maxHp;
    const quarterCap = Math.max(25, Math.round(targetPool * (s.leechCapRate || 0.22) * 0.25));
    const rawLeech = Math.round(finalDmg * (s.leechPct / 100 + prof.leechAdd) * 0.08);
    const allowedLeech = Math.max(0, Math.min(rawLeech, quarterCap - (p._leechedThisQuarter || 0)));
    p._leechedThisQuarter = (p._leechedThisQuarter || 0) + allowedLeech;

    const totalGain = allowedLeech + s.lifeOnHit;
    if (s.keystones.has('ks_gr') || s.keystones.has('ks_ci')) {
      p.es = Math.min(p.maxEs, p.es + totalGain + s.esOnHit);
    } else {
      p.hp = Math.min(p.maxHp, p.hp + totalGain);
      if (s.esOnHit > 0) p.es = Math.min(p.maxEs, p.es + s.esOnHit);
    }
  }

  const nowSec = performance.now() * 0.001;
  if (isCrit && p.cocCdTimer <= 0) {
    if (prof.hasCoC && prof.cocTriggeredSpell) {
      p.cocCdTimer = prof.cocCd;
      trySafeTriggerSkill(prof.cocTriggeredSpell, m.x, m.y, m.x, m.y, 0.88);
    } else if ((s.uniquesActive.has('cospri') || mechs.has('cospri_nova')) && def.tags.includes('近战')) {
      p.cocCdTimer = 0.16;
      trySafeTriggerSkill('frostNova', m.x, m.y, m.x, m.y, 0.82);
    }
  }
  if (_TRIGGER_DEPTH === 0 && mechs.has('mjolner_arc') && def.tags.includes('攻击') && (nowSec - (p._lastUniqueProcAt || 0)) >= 0.24) {
    p._lastUniqueProcAt = nowSec;
    trySafeTriggerSkill('arc', m.x, m.y, m.x, m.y, 0.78);
  }
  if ((isCrit && prof.meteorProc && Math.random() < 0.25) || (isCrit && mechs.has('fire_meteor') && Math.random() < 0.22)) {
    addRingVisual(m.x, m.y, 98, '#f97316', 0.30);
  }

  if (m.staggerMax && (!m.stunnedTimer || m.stunnedTimer <= 0)) {
    const wipeBonus = (m.wipeCastTimer && m.wipeCastTimer > 0) ? 2.15 : 1.0;
    const atBonus = (typeof getAtlasTreeBonuses === 'function') ? getAtlasTreeBonuses() : { raidStaggerBonus: 0 };
    const stagGain = (10 + Math.log10(finalDmg + 10) * 5.2) * prof.staggerMult * (1 + (s.stagger + (atBonus.raidStaggerBonus || 0)) / 100) * wipeBonus;
    m.stagger = Math.min(m.staggerMax, (m.stagger || 0) + stagGain);
    if (m.stagger >= m.staggerMax) {
      m.stagger = 0;
      m.stunnedTimer = 6.0;
      if (typeof SOUND_ENGINE !== 'undefined') SOUND_ENGINE.chime('stagger');
      if (typeof addScreenShake === 'function') addScreenShake(7.5);
      if (typeof spawnBurstSparks === 'function') spawnBurstSparks(m.x, m.y, '#67e8f9', 18);
      if (m.wipeCastTimer > 0) {
        m.wipeCastTimer = 0;
        m.safeDome = null;
        addLog(`⚡ 【破韧打断成功！】${m.name} 的灭团吟唱被击碎，陷入 6 秒瘫痪易伤！`, '#67e8f9');
      } else {
        addLog(`💫 【首领破韧瘫痪！】${m.name} 陷入 6 秒眩晕易伤状态！`, '#c084fc');
      }
      spawnFloatText(m.x, m.y - 42, '⚡ 破韧眩晕 6.0s！', '#67e8f9', 16);
    }
  }

  if (m.isDummy) {
    if (m.hp < m.maxHp * 0.15) m.hp = m.maxHp;
    return;
  }
  const cullPct = Math.max(
    STATE.sanctum.unlockedAscNodes.has('sl_1') ? 0.20 : 0,
    mechs.has('cull_reaper') ? 0.15 : 0,
    prof.karthusCull ? 0.12 : 0
  );
  if (cullPct > 0 && m.hp > 0 && m.hp <= m.maxHp * cullPct) {
    m.hp = 0;
    spawnFloatText(m.x, m.y - 34, '🩸 斩杀处决！', '#ef4444', 15);
  }

  if (_TRIGGER_DEPTH === 0 && prof.hasCoK && prof.cokSpell && (nowSec - (p._lastCokAt || 0)) >= 0.42) {
    if ((wasAlive && m.hp <= 0) || (m.isBoss && isCrit && Math.random() < 0.30)) {
      p._lastCokAt = nowSec;
      trySafeTriggerSkill(prof.cokSpell, m.x, m.y, m.x, m.y, 0.85);
    }
  }

  if (m.hp <= 0 && !m._deadHandled) handleMonsterKill(m);
};

// 9. Complete Player Defense Chain
applyDamageToPlayer = function(mobName, skillName, elem, rawDmg) {
  const p = STATE.player;
  if (p.isDead || p.invulnTimer > 0 || STATE.zone.type === 'town') return;
  const s = STATE.derived;
  const isWipe = skillName.includes('灭世');

  if (!isWipe && s.evadeChance > 0 && Math.random() * 100 < s.evadeChance) {
    spawnFloatText(p.x, p.y - 24, '🍃 闪避', '#86efac', 11);
    return;
  }

  const triggerThornsNova = mult => {
    if ((s.thorns || 0) <= 0 && !STATE.sanctum.unlockedAscNodes.has('ju_3')) return;
    const brassAmp = s.uniquesActive.has('brassDome') ? 1.5 : 1.0;
    const tDmg = Math.round(((s.thorns || 220) + s.armor * 1.25) * mult * brassAmp * (1 + s.incDmg / 100) * Math.min(2.5, s.moreMult));
    addRingVisual(p.x, p.y, 190, '#f43f5e', 0.24);
    STATE.monsters.forEach(m => {
      if (m.hp > 0 && Math.hypot(m.x - p.x, m.y - p.y) <= 195 + m.radius) {
        m.hp = Math.max(m.isDummy ? 1 : 0, m.hp - tDmg);
        STATE.telemetry.skillDmg['🛡 荆棘反震盾墙'] = (STATE.telemetry.skillDmg['🛡 荆棘反震盾墙'] || 0) + tDmg;
        STATE.telemetry.recentDpsWindow.push({ t: performance.now(), dmg: tDmg });
        if (!m.isDummy && m.hp <= 0 && !m._deadHandled) handleMonsterKill(m);
      }
    });
  };

  let glancingMult = 1.0;
  if (!isWipe && Math.random() * 100 < s.block) {
    const isGlancing = s.keystones.has('ks_glancing_blows');
    triggerThornsNova(isGlancing ? 1.85 : 1.30);
    if (STATE.sanctum.unlockedAscNodes.has('ne_2')) {
      p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.04));
      p.es = Math.min(p.maxEs, p.es + Math.round(p.maxEs * 0.04));
    }
    if (s.activeMechs.has('aegis_block') || s.uniquesActive.has('aegisAurora')) {
      const esGain = Math.max(20, Math.round(s.armor * 0.028));
      p.es = Math.min(p.maxEs, p.es + esGain);
      spawnFloatText(p.x, p.y - 24, `🛡 极光格挡 +${esGain} ES`, '#67e8f9', 12);
    } else if (!isGlancing) {
      spawnFloatText(p.x, p.y - 24, '🛡 格挡', '#cbd5e1', 11);
    }
    if (!isGlancing) return;
    glancingMult = 0.35;
  }

  let dmg = rawDmg * glancingMult;
  if (elem === '物理') {
    const armorDr = s.armor / (s.armor + 8 * Math.max(1, dmg));
    const totalDr = Math.min(0.86, armorDr + s.physDr / 100);
    dmg *= (1 - totalDr);
  } else if (elem === '混沌') {
    if (s.keystones.has('ks_ci')) return;
    dmg *= (1 - s.chaosRes / 100);
  } else {
    const res = elem === '火焰' ? s.resFire : elem === '冰霜' ? s.resCold : s.resLight;
    if (s.keystones.has('ks_df')) {
      dmg = dmg * 0.5 * (1 - res / 100) + dmg * 0.5 * (1 - s.chaosRes / 100);
    } else {
      dmg *= (1 - res / 100);
    }
    const eleArmorRatio = (STATE.sanctum.unlockedAscNodes.has('ju_1') ? 0.08 : 0) + (s.keystones.has('ks_transcendence') ? 0.15 : 0);
    if (eleArmorRatio > 0) {
      const effArmor = s.armor * eleArmorRatio;
      dmg *= (1 - Math.min(0.55, effArmor / (effArmor + 8 * Math.max(1, dmg))));
    }
  }

  if (!isWipe && elem !== '物理' && s.suppressChance > 0 && Math.random() * 100 < s.suppressChance) {
    dmg *= 0.60;
  }
  if (s.keystones.has('ks_wind_dancer') && (p._sinceHitTimer || 0) >= 3.5) {
    dmg *= 0.75;
  }
  p._sinceHitTimer = 0;

  const finalDmg = Math.max(1, Math.round(dmg));
  STATE.telemetry.dmgTakenBySource[`${mobName}(${elem})`] = (STATE.telemetry.dmgTakenBySource[`${mobName}(${elem})`] || 0) + finalDmg;
  p.esRechargeDelay = STATE.sanctum.unlockedAscNodes.has('oc_1') ? 0 : 1.8;

  let rem = finalDmg;
  const chaosBypassesEs = (elem === '混沌') && !s.activeMechs.has('shav_ci') && !s.uniquesActive.has('shavronne') && !s.keystones.has('ks_ci');
  if (!chaosBypassesEs && p.es > 0) {
    const esAbsorb = Math.min(p.es, rem);
    p.es -= esAbsorb;
    rem -= esAbsorb;
  }
  if (rem > 0 && s.momPct > 0 && p.mp > 0 && !s.keystones.has('ks_bm')) {
    const mpShare = Math.min(p.mp, Math.round(rem * (s.momPct / 100)));
    p.mp -= mpShare;
    rem -= mpShare;
  }
  if (rem > 0) {
    p.hp -= rem;
    spawnFloatText(p.x, p.y - 18, `-${finalDmg}`, '#f87171', 13);
    if (p.hp > 0 && p.hp < p.maxHp * 0.55 && STATE.flasks[0].autoMode === 'hpLow' && STATE.flasks[0].activeTimer <= 0) {
      useFlask(0);
    }
  }

  const nowSec = performance.now() * 0.001;
  if (!p.isDead && _TRIGGER_DEPTH === 0 && (nowSec - (p._lastCwdtAt || 0)) >= 0.42) {
    for (let i = 0; i < 4; i++) {
      const sid = p.skillSlots[i];
      if (sid && getHexSkillProfile(sid).hasCwDT) {
        p._lastCwdtAt = nowSec;
        trySafeTriggerSkill(sid, p.x, p.y, INPUT.worldMouseX, INPUT.worldMouseY, 0.90);
        break;
      }
    }
  }

  if (p.hp <= 0) {
    triggerPlayerDeath(mobName, skillName, elem, rawDmg, finalDmg);
  }
};

// 10. Tick Dynamic Bleed/Poison DoTs & Smooth Monster XP Rewards
const _v3HandleKill = handleMonsterKill;
handleMonsterKill = function(m) {
  if (m._deadHandled) return;
  const p = STATE.player;
  const bonusXp = Math.round((55 + Math.pow(Math.max(1, STATE.zone.level || 68), 1.85) * 0.55) * (m.isRaidBoss ? 45 : m.isBoss ? 18 : m.isRare ? 4.8 : 1.0));
  p.xp += bonusXp;
  _v3HandleKill(m);
};

const _v3UpdatePersist = updatePersistentBdEntities;
updatePersistentBdEntities = function(dt) {
  const p = STATE.player;
  p._sinceHitTimer = (p._sinceHitTimer || 0) + dt;
  if (p._tempestBuffTimer && p._tempestBuffTimer > 0) p._tempestBuffTimer = Math.max(0, p._tempestBuffTimer - dt);
  if (STATE.derived && STATE.derived.keystones && STATE.derived.keystones.has('ks_eldritch_battery') && !p.isDead) {
    p.mp = Math.min(p.maxMp, p.mp + p.maxMp * 0.035 * dt);
  }
  for (let i = STATE.monsters.length - 1; i >= 0; i--) {
    const m = STATE.monsters[i];
    if (!m || m.hp <= 0) continue;
    let dotTick = 0;
    if (m.bleedTimer > 0 && m.bleedDps > 0) {
      const bDmg = Math.round(m.bleedDps * (m.bleedStacks || 1) * dt);
      dotTick += bDmg;
      STATE.telemetry.skillDmg['🩸 撕裂流血腐蚀'] = (STATE.telemetry.skillDmg['🩸 撕裂流血腐蚀'] || 0) + bDmg;
    }
    if (m.poisonTimer > 0 && m.poisonDps > 0) {
      m.poisonTimer -= dt;
      const pDmg = Math.round(m.poisonDps * (m.poisonStacks || 1) * dt);
      dotTick += pDmg;
      STATE.telemetry.skillDmg['🧪 剧毒凋零腐蚀'] = (STATE.telemetry.skillDmg['🧪 剧毒凋零腐蚀'] || 0) + pDmg;
      if (m.poisonTimer <= 0) m.poisonStacks = 0;
    }
    if (dotTick > 0) {
      m.hp -= dotTick;
      STATE.telemetry.recentDpsWindow.push({ t: performance.now(), dmg: dotTick });
      if (m.isDummy && m.hp < m.maxHp * 0.15) m.hp = m.maxHp;
      else if (!m.isDummy && m.hp <= 0 && !m._deadHandled) {
        handleMonsterKill(m);
      }
    }
  }
  _v3UpdatePersist(dt);
};

// 11. Complete 10-Slot Full Loadout + 6-Charm Wheel + Full Backup on all 14 Build Presets [B]
const _v3RestoreBackup = restorePersonalSave;
restorePersonalSave = function() {
  const bk = STATE.personalSaveBackup;
  if (!bk) return;
  if (bk.charmWedges) STATE.charmWheel.wedges = bk.charmWedges;
  if (bk.chaosStar !== undefined) STATE.charmWheel.chaosStar = bk.chaosStar;
  if (bk.lacrimaAll) {
    bk.lacrimaAll.forEach((it, idx) => { STATE.lacrima[idx].item = it; });
  }
  if (bk.skillSlots) STATE.player.skillSlots = [...bk.skillSlots];
  if (bk.ascClass) STATE.sanctum.ascClass = bk.ascClass;
  if (bk.ascNodes) STATE.sanctum.unlockedAscNodes = new Set(bk.ascNodes);
  _v3RestoreBackup();
};

const _v3ApplyPreset = applyEndgamePreset;
applyEndgamePreset = function(presetId) {
  if (!STATE.personalSaveBackup) {
    STATE.personalSaveBackup = {
      level: STATE.player.level, baseStr: STATE.player.baseStr, baseDex: STATE.player.baseDex, baseInt: STATE.player.baseInt,
      allocatedStr: STATE.player.allocatedStr, allocatedDex: STATE.player.allocatedDex, allocatedInt: STATE.player.allocatedInt,
      passivePoints: STATE.player.passivePoints, attrPoints: STATE.player.attrPoints,
      equipment: Object.assign({}, STATE.equipment),
      hexBoard: JSON.parse(JSON.stringify(STATE.hexBoard)),
      allocatedPassives: new Set(STATE.allocatedPassives),
      masteryChoices: Object.assign({}, STATE.masteryChoices),
      lacrimaItem: STATE.lacrima[2].item,
      lacrimaAll: STATE.lacrima.map(s => s.item),
      charmWedges: [...STATE.charmWheel.wedges],
      chaosStar: STATE.charmWheel.chaosStar,
      skillSlots: [...STATE.player.skillSlots],
      ascClass: STATE.sanctum.ascClass,
      ascNodes: new Set(STATE.sanctum.unlockedAscNodes)
    };
  }
  _v3ApplyPreset(presetId);

  EQUIP_SLOTS.forEach(sl => {
    if (!STATE.equipment[sl.key]) {
      const rarePiece = generateGearItem(86, 'rare', sl.key);
      rarePiece.quality = 20;
      rarePiece.prefixes = [
        { optId: nextUid(), side: 'prefix', key: 'hp', label: '最大生命', tier: 9, val: 112, min: 105, max: 122, locked: false },
        { optId: nextUid(), side: 'prefix', key: 'es', label: '最大能量护盾', tier: 9, val: 115, min: 105, max: 126, locked: false },
        { optId: nextUid(), side: 'prefix', key: 'incDmg', label: '全技能伤害提高', tier: 9, val: 48, min: 44, max: 52, locked: false }
      ];
      rarePiece.suffixes = [
        { optId: nextUid(), side: 'suffix', key: 'resAll', label: '全部元素抗性', tier: 10, val: 24, min: 22, max: 26, locked: false },
        { optId: nextUid(), side: 'suffix', key: 'chaosRes', label: '混沌抗性', tier: 9, val: 26, min: 24, max: 30, locked: false },
        { optId: nextUid(), side: 'suffix', key: 'atkSpd', label: '攻击与施法速度', tier: 9, val: 19, min: 18, max: 22, locked: false }
      ];
      syncItemStatsFromOptions(rarePiece);
      STATE.equipment[sl.key] = rarePiece;
    }
  });

  DEITIES.forEach((d, idx) => {
    STATE.charmWheel.wedges[idx] = generateCharm(7, d.id, true);
  });
  STATE.charmWheel.chaosStar = { name: '创世六神·璀璨混沌之星 T8', allBlessing: 26, morePct: 18 };

  recomputeStats();
  STATE.player.hp = STATE.player.maxHp;
  STATE.player.es = STATE.player.maxEs;
  STATE.player.mp = STATE.player.maxMp;
  resetAllControlInputs();
};

// 12. Upgrade Stats Panel [C] with Full Save Code Export / Import & Endgame Telemetry
const _v3RenderStats = renderStatsPanel;
renderStatsPanel = function() {
  _v3RenderStats();
  const body = document.getElementById('statsModalBody');
  if (!body) return;
  const s = STATE.derived;
  const pactObj = DEITIES.find(d => d.id === STATE.sanctum.activeGodPact);
  const rc = STATE.atlas.raidClears || {};
  const totalRaidClears = (rc.magroth || 0) + (rc.vilam || 0) + (rc.celene || 0) + (rc.karthus || 0);
  const extraCard = document.createElement('div');
  extraCard.className = 'card';
  extraCard.style.borderColor = 'rgba(103,232,249,0.45)';
  extraCard.innerHTML = `
    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:12px;color:#e2e8f0;">
      <span>⚔️ <b>攻击武器点伤：</b>${s.atkMin} ~ ${s.atkMax}</span>
      <span>🪄 <b>法术施法点伤：</b>${s.spellMin} ~ ${s.spellMax}</span>
      <span>🍃 <b>闪避值 / 闪避率：</b>${s.evasion} (${s.evadeChance}%)</span>
      <span>🛡 <b>法术压制率：</b>${s.suppressChance}% (减免40%法术伤)</span>
      <span>🩸 <b>每秒偷取上限：</b>${Math.round((s.leechCapRate || 0.22) * 100)}%/s</span>
      <span>🏛 <b>缔约主神：</b><b style="color:#fde047;">${pactObj ? pactObj.name : '未缔约'}</b></span>
    </div>
    <div style="margin-top:7px;display:flex;gap:12px;flex-wrap:wrap;font-size:11.5px;color:#cbd5e1;">
      <span>🌋 <b>降临突袭总讨伐：</b>${totalRaidClears} 次 (玛${rc.magroth||0}/维${rc.vilam||0}/塞${rc.celene||0}/卡${rc.karthus||0})</span>
      <span>🟣 <b>紫晶裂隙净化：</b>${STATE.atlas.breachClears || 0} 次</span>
      <span>🌫️ <b>惊惧迷雾最高阶：</b>Lv.${STATE.atlas.deliriumBestTier || 0}</span>
      <span>🌌 <b>异界星图已点亮：</b>${(STATE.atlas.treeAllocated || []).length} / 38 节点</span>
    </div>
    <div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.08);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <span style="font-size:11.5px;color:#86efac;">💾 v5 完整自动存档已启用（含星盘珠宝、符文库、38点星图与音效偏好）</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button class="btn btn-emerald" onclick="saveProgressToLocal(true)">💾 立即保存</button>
        <button class="btn btn-gold" onclick="exportSaveCodeToClipboard()">📤 导出存档码</button>
        <button class="btn btn-arcane" onclick="downloadSaveJsonFile()">⬇ 下载JSON</button>
        <button class="btn" onclick="openImportSavePrompt()">📥 导入存档码</button>
        <button class="btn btn-crimson" onclick="resetProgressFromLocal()">🗑 重置新档</button>
      </div>
    </div>
    <div id="saveCodeBoxWrap" style="display:none;margin-top:8px;">
      <textarea id="saveCodeTextarea" rows="3" onkeydown="if(event.key==='Escape'){this.blur();closeAllPanels();}" style="width:100%;box-sizing:border-box;background:#0b101b;color:#a7f3d0;border:1px solid rgba(103,232,249,0.4);border-radius:6px;padding:6px 8px;font-family:monospace;font-size:11px;" placeholder="粘贴 SALUTO_V5 存档码或 JSON 字符串..."></textarea>
      <div style="display:flex;gap:6px;margin-top:5px;">
        <button class="btn btn-emerald" onclick="importSaveFromTextarea()">✓ 确认覆盖并载入存档</button>
        <button class="btn" onclick="document.getElementById('saveCodeBoxWrap').style.display='none'">取消</button>
      </div>
    </div>
  `;
  body.prepend(extraCard);
};

// 13. Balanced Starter Loadout + v5 Full LocalStorage Auto-Save & Cross-Device Save Code Export/Import
const SAVE_STORAGE_KEY = 'saluto_haven_arpg_v4_save';

function buildFullSavePayload() {
  return {
    v: 5,
    savedAt: Date.now(),
    gold: STATE.gold,
    eventCoins: STATE.eventCoins,
    resurrectionScrolls: STATE.resurrectionScrolls,
    currencies: STATE.currencies,
    essences: STATE.essences,
    player: {
      level: STATE.player.level, xp: STATE.player.xp,
      baseStr: STATE.player.baseStr, baseDex: STATE.player.baseDex, baseInt: STATE.player.baseInt,
      allocatedStr: STATE.player.allocatedStr, allocatedDex: STATE.player.allocatedDex, allocatedInt: STATE.player.allocatedInt,
      attrPoints: STATE.player.attrPoints, passivePoints: STATE.player.passivePoints,
      skillSlots: STATE.player.skillSlots
    },
    allocatedPassives: [...STATE.allocatedPassives],
    masteryChoices: STATE.masteryChoices,
    jewelSockets: STATE.jewelSockets || {},
    hexBoard: STATE.hexBoard,
    runeBenchStock: STATE.runeBenchStock || [],
    selectedHexIdx: STATE.selectedHexIdx || 0,
    sacredBag: STATE.sacredBag,
    equipment: STATE.equipment,
    bag: STATE.bag,
    uniqueVault: STATE.uniqueVault,
    lacrima: STATE.lacrima,
    charmWheel: STATE.charmWheel,
    flasks: STATE.flasks.map(f => ({ charges: f.charges, autoMode: f.autoMode })),
    sanctum: {
      ascClass: STATE.sanctum.ascClass,
      unlockedAscNodes: [...STATE.sanctum.unlockedAscNodes],
      ascPointsLeft: STATE.sanctum.ascPointsLeft,
      activeGodPact: STATE.sanctum.activeGodPact
    },
    pet: {
      activeId: STATE.pet.activeId, enabled: STATE.pet.enabled,
      pickGoldAndCoins: STATE.pet.pickGoldAndCoins, pickCurrencyAndScarab: STATE.pet.pickCurrencyAndScarab,
      pickRuneAndEssence: STATE.pet.pickRuneAndEssence, pickCharmAndJewel: STATE.pet.pickCharmAndJewel,
      pickUnique: STATE.pet.pickUnique, pickRare: STATE.pet.pickRare, minRareIlvl: STATE.pet.minRareIlvl,
      pickMagic: STATE.pet.pickMagic, pickNormal: STATE.pet.pickNormal,
      autoSalvageFiltered: STATE.pet.autoSalvageFiltered, groundLabelMode: STATE.pet.groundLabelMode
    },
    atlas: STATE.atlas,
    abyssHighest: STATE.zone.abyssHighest || 1,
    soundMuted: typeof SOUND_ENGINE !== 'undefined' ? !!SOUND_ENGINE.muted : false
  };
}

function applyFullSavePayload(d) {
  if (!d || (d.v !== 4 && d.v !== 5)) return false;
  STATE.gold = d.gold ?? STATE.gold;
  STATE.eventCoins = d.eventCoins ?? STATE.eventCoins;
  STATE.resurrectionScrolls = d.resurrectionScrolls ?? STATE.resurrectionScrolls;
  if (d.currencies) Object.assign(STATE.currencies, d.currencies);
  if (d.essences) Object.assign(STATE.essences, d.essences);
  if (d.player) Object.assign(STATE.player, d.player);
  if (Array.isArray(d.allocatedPassives)) STATE.allocatedPassives = new Set(d.allocatedPassives);
  if (d.masteryChoices) STATE.masteryChoices = d.masteryChoices;
  if (d.jewelSockets && typeof d.jewelSockets === 'object') STATE.jewelSockets = d.jewelSockets;
  if (d.hexBoard) STATE.hexBoard = d.hexBoard;
  if (Array.isArray(d.runeBenchStock)) STATE.runeBenchStock = d.runeBenchStock;
  if (typeof d.selectedHexIdx === 'number') STATE.selectedHexIdx = d.selectedHexIdx;
  if (Array.isArray(d.sacredBag)) STATE.sacredBag = d.sacredBag;
  if (d.equipment) STATE.equipment = d.equipment;
  if (Array.isArray(d.bag)) STATE.bag = d.bag;
  if (d.uniqueVault) STATE.uniqueVault = d.uniqueVault;
  if (Array.isArray(d.lacrima)) STATE.lacrima = d.lacrima;
  if (d.charmWheel) Object.assign(STATE.charmWheel, d.charmWheel);
  if (Array.isArray(d.flasks)) {
    d.flasks.forEach((f, idx) => {
      if (STATE.flasks[idx] && f) {
        if (typeof f.charges === 'number') STATE.flasks[idx].charges = Math.min(STATE.flasks[idx].maxCharges, Math.max(0, f.charges));
        if (f.autoMode) STATE.flasks[idx].autoMode = f.autoMode;
      }
    });
  }
  if (d.sanctum) {
    STATE.sanctum.ascClass = d.sanctum.ascClass || 'slayer';
    STATE.sanctum.unlockedAscNodes = new Set(d.sanctum.unlockedAscNodes || ['sl_1', 'sl_2']);
    STATE.sanctum.ascPointsLeft = d.sanctum.ascPointsLeft ?? 2;
    STATE.sanctum.activeGodPact = d.sanctum.activeGodPact || 'casthor';
  }
  if (d.pet) Object.assign(STATE.pet, d.pet);
  if (d.atlas) {
    Object.assign(STATE.atlas, d.atlas);
    if (!Array.isArray(STATE.atlas.treeAllocated)) STATE.atlas.treeAllocated = ['at_sc_1', 'at_sc_2', 'at_br_1', 'at_br_2', 'at_dl_1', 'at_bx_1', 'at_sh_1', 'at_bs_1'];
    if (!STATE.atlas.raidClears) STATE.atlas.raidClears = { magroth: 0, vilam: 0, celene: 0, karthus: 0 };
  }
  if (d.abyssHighest) STATE.zone.abyssHighest = d.abyssHighest;
  if (typeof d.soundMuted === 'boolean' && typeof SOUND_ENGINE !== 'undefined') {
    SOUND_ENGINE.muted = d.soundMuted;
    const btn = document.getElementById('btnSoundToggle');
    if (btn) btn.innerHTML = SOUND_ENGINE.muted ? '🔇 静音' : '🔊 音效';
  }
  return true;
}

function saveProgressToLocal(showToast = false) {
  try {
    if (STATE.personalSaveBackup) {
      if (showToast) addLog('⚠️ 当前处于【毕业试穿模式】，请先还原个人存档后再保存！', '#fb923c');
      return;
    }
    const data = buildFullSavePayload();
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
    if (showToast) addLog('💾 v5 完整角色存档已保存至浏览器本地存储！', '#4ade80');
  } catch (e) {}
}

function loadProgressFromLocal() {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return false;
    return applyFullSavePayload(JSON.parse(raw));
  } catch (e) {
    return false;
  }
}

function exportSaveCodeToClipboard() {
  if (STATE.personalSaveBackup) {
    addLog('⚠️ 请先在演武圣柜 [B] 还原个人存档后再导出存档码！', '#fb923c');
    return;
  }
  try {
    const json = JSON.stringify(buildFullSavePayload());
    const b64 = 'SALUTO_V5:' + btoa(unescape(encodeURIComponent(json)));
    const wrap = document.getElementById('saveCodeBoxWrap');
    const ta = document.getElementById('saveCodeTextarea');
    if (wrap && ta) {
      wrap.style.display = 'block';
      ta.value = b64;
      ta.select();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(b64).catch(() => {});
    }
    addLog('📤 已生成 SALUTO_V5 存档码并复制到剪贴板（也可直接从下方文本框复制备份）！', '#fde047');
  } catch (e) {
    addLog('❌ 导出存档码失败：' + e.message, '#f87171');
  }
}

function downloadSaveJsonFile() {
  if (STATE.personalSaveBackup) {
    addLog('⚠️ 请先在演武圣柜 [B] 还原个人存档后再下载 JSON！', '#fb923c');
    return;
  }
  try {
    const json = JSON.stringify(buildFullSavePayload(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saluto_arpg_v5_lv${STATE.player.level}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    addLog('⬇ 已下载萨鲁托猎人 JSON 存档文件！', '#67e8f9');
  } catch (e) {
    addLog('❌ 下载存档失败：' + e.message, '#f87171');
  }
}

function openImportSavePrompt() {
  const wrap = document.getElementById('saveCodeBoxWrap');
  const ta = document.getElementById('saveCodeTextarea');
  if (wrap && ta) {
    wrap.style.display = 'block';
    ta.value = '';
    ta.focus();
  }
}

function importSaveFromTextarea() {
  const ta = document.getElementById('saveCodeTextarea');
  if (!ta) return;
  const raw = ta.value.trim();
  if (!raw) { addLog('❌ 请先粘贴存档码或 JSON 内容！', '#f87171'); return; }
  try {
    let jsonStr = raw;
    if (raw.startsWith('SALUTO_V5:')) {
      jsonStr = decodeURIComponent(escape(atob(raw.slice('SALUTO_V5:'.length))));
    }
    const parsed = JSON.parse(jsonStr);
    if (!applyFullSavePayload(parsed)) {
      addLog('❌ 存档格式校验失败（需要 v4 或 v5 有效存档）！', '#f87171');
      return;
    }
    STATE.personalSaveBackup = null;
    recomputeStats();
    STATE.player.hp = STATE.player.maxHp;
    STATE.player.es = STATE.player.maxEs;
    STATE.player.mp = STATE.player.maxMp;
    saveProgressToLocal(false);
    renderStatsPanel();
    addLog(`📥 成功导入萨鲁托猎人存档（Lv.${STATE.player.level} · 金币 ${STATE.gold.toLocaleString()}）！`, '#4ade80');
  } catch (e) {
    addLog('❌ 存档码解析失败，请检查是否复制完整！', '#f87171');
  }
}

function resetProgressFromLocal() {
  try { localStorage.removeItem(SAVE_STORAGE_KEY); } catch (e) {}
  location.reload();
}

const _v3InitStarter = initStarterLoadout;
initStarterLoadout = function() {
  STATE.player.level = 60;
  STATE.player.xp = 0;
  STATE.player.xpNext = calcBalancedXpNext(60);
  STATE.player.baseStr = 55;
  STATE.player.baseDex = 55;
  STATE.player.baseInt = 55;
  STATE.player.passivePoints = 32;
  STATE.player.attrPoints = 30;
  STATE.atlas.selectedTier = 1;

  _v3InitStarter();

  EQUIP_SLOTS.forEach(sl => {
    if (!STATE.equipment[sl.key]) {
      STATE.equipment[sl.key] = generateGearItem(68, 'rare', sl.key);
    }
  });

  const restored = loadProgressFromLocal();
  recomputeStats();
  enterSalutoTown(false);
  if (restored) {
    addLog('💾 已自动读取上次保存的萨鲁托猎人进度！（可在面板 [C] 导出/导入存档码或重置）', '#4ade80');
  } else {
    addLog('✨ v5 终局拓展与视觉音画重制版已就绪：新增 38 节点异界星图、四大降临突袭首领、紫晶裂隙/惊惧迷雾动态玩法、装备对比悬浮窗与 WebAudio 音画反馈！', '#67e8f9');
  }
  setInterval(() => saveProgressToLocal(false), 12000);
  window.addEventListener('beforeunload', () => saveProgressToLocal(false));
};
