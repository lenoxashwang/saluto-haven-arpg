// 2.5D Combat Simulation, Atlas 6-Portal Dungeon, Endless Abyss, Descent Raid Boss AI & Pet Auto-Salvage

// Zone Management: Saluto Town Hub vs Active 6-Portal Dungeon / Abyss / Raid
function enterSalutoTown(keepActiveDungeon = true) {
 if (keepActiveDungeon && STATE.zone.type === 'map' && STATE.savedDungeon) {
 STATE.savedDungeon.monsters = STATE.monsters;
 STATE.savedDungeon.groundLoot = STATE.groundLoot;
 STATE.savedDungeon.interactables = STATE.interactables;
 STATE.savedDungeon.playerReturnX = STATE.player.x;
 STATE.savedDungeon.playerReturnY = STATE.player.y;
 if (STATE.savedDungeon.zoneSnap) {
 STATE.savedDungeon.zoneSnap.breaches = Array.isArray(STATE.zone.breaches) ? STATE.zone.breaches : [];
 STATE.savedDungeon.zoneSnap.delirium = STATE.zone.delirium || null;
 }
 }
 STATE.zone.type = 'town';
 STATE.zone.name = '萨鲁托主城圣港';
 STATE.zone.breaches = [];
 STATE.zone.delirium = null;
 STATE.projectiles = [];
 STATE.groundEffects = [];
 STATE.groundLoot = [];
 STATE.interactables = [];
 STATE.player.x = 0;
 STATE.player.y = 65;
 STATE.player.isDead = false;
 STATE.player.hp = STATE.player.maxHp;
 STATE.player.es = STATE.player.maxEs;
 STATE.player.mp = STATE.player.maxMp;
 STATE.pet.x = -38;
 STATE.pet.y = 80;

 // Spawn 3 South-Courtyard DPS Training Dummies right inside Saluto Town!
 STATE.monsters = [
 { id: 'dummy_1', name: '🎯 萨鲁托首领试炼木桩', x: -95, y: 265, radius: 24, hp: 5000000, maxHp: 5000000, isDummy: true, isBoss: true, stagger: 0, staggerMax: 1000, stunnedTimer: 0, color: '#eab308' },
 { id: 'dummy_2', name: '🎯 集群木桩·左翼', x: -165, y: 280, radius: 19, hp: 5000000, maxHp: 5000000, isDummy: true, stagger: 0, staggerMax: 500, stunnedTimer: 0, color: '#a3e635' },
 { id: 'dummy_3', name: '🎯 集群木桩·右翼', x: -25, y: 280, radius: 19, hp: 5000000, maxHp: 5000000, isDummy: true, stagger: 0, staggerMax: 500, stunnedTimer: 0, color: '#a3e635' }
 ];
 const tqb = document.getElementById('townQuickBar');
 if (tqb) tqb.style.display = 'none';
 document.getElementById('bossHud').style.display = 'none';
 const leh = document.getElementById('leagueEventHud');
 if (leh) leh.style.display = 'none';
}

function castTownPortal() {
 if (STATE.player.isDead) return;
 if (STATE.zone.type === 'town') {
 addLog('🏰 你当前已身处【萨鲁托主城圣港】安全区。', '#fde047');
 return;
 }
 closeAllPanels();
 addLog('🌀 开启时空回城门，已返回【萨鲁托主城圣港】！（异界进度与剩余传送门已保留）', '#38bdf8');
 enterSalutoTown(true);
}

// Open 6-Portal Map at Chaos Statue!
function activateAtlasMapInTown(autoEnterFirstPortal = false) {
 const tier = STATE.atlas.selectedTier;
 const craft = KIRAC_CRAFTS.find(c => c.id === STATE.atlas.selectedCraft) || KIRAC_CRAFTS[0];
 if (STATE.currencies.chaos < craft.costChaos) {
 addLog(`❌ 混沌石不足（需要 ${craft.costChaos} 颗混沌石）！`, '#f87171');
 return;
 }
 STATE.currencies.chaos -= craft.costChaos;

 let quant = 20 + tier * 6 + (craft.quant || 0) + STATE.atlas.atlasPointsAllocated * 3;
 let rare = 25 + tier * 7 + (craft.rare || 0) + STATE.atlas.atlasPointsAllocated * 4;
 let extraBoxes = craft.boxes || 1;
 let extraShrines = craft.shrines || 1;
 let bossBoost = false, runeBoost = false, festBoost = false;

 STATE.atlas.scarabSlots.forEach((scId, idx) => {
 if (!scId) return;
 if ((STATE.atlas.scarabStock[scId] || 0) > 0) {
 STATE.atlas.scarabStock[scId]--;
 const sc = SCARABS_DB.find(s => s.id === scId);
 if (sc) {
 quant += sc.bonusQuant || 0;
 rare += sc.bonusRare || 0;
 if (scId === 'sc_shrine') extraShrines += 3;
 if (scId === 'sc_strongbox') extraBoxes += 3;
 if (scId === 'sc_titan') bossBoost = true;
 if (scId === 'sc_rune') runeBoost = true;
 if (scId === 'sc_festival') festBoost = true;
 }
 } else {
 STATE.atlas.scarabSlots[idx] = null;
 }
 });

 const lv = 67 + tier;
 const zoneSnap = {
 type: 'map', name: `异界裂隙 T${tier} · 黄道星墟`, tier, level: lv,
 quant, rare, monsterMore: craft.monsterMore || 1.0,
 bossBoost, runeBoost, festBoost
 };

 // Generate fresh dungeon population
 const dMonsters = generateDungeonMonsters(lv, 36 + Math.floor(quant * 0.18), zoneSnap.monsterMore, bossBoost);
 const dInteractables = [];
 for (let i = 0; i < extraBoxes; i++) {
 const a = Math.random() * Math.PI * 2, r = 240 + Math.random() * 520;
 dInteractables.push({ uid: nextUid(), kind: 'strongbox', name: '🧰 异界暗金秘宝箱', x: Math.cos(a)*r, y: Math.sin(a)*r, used: false });
 }
 for (let i = 0; i < extraShrines; i++) {
 const a = Math.random() * Math.PI * 2, r = 200 + Math.random() * 500;
 dInteractables.push({ uid: nextUid(), kind: 'shrine', name: '⛩️ 流放神速暴击神龛', x: Math.cos(a)*r, y: Math.sin(a)*r, used: false });
 }

 STATE.savedDungeon = {
 zoneSnap,
 monsters: dMonsters,
 groundLoot: [],
 interactables: dInteractables,
 portalsLeft: 6,
 portalsMax: 6,
 playerReturnX: 0,
 playerReturnY: 0
 };

 closeAllPanels();
 addLog(`🌀 萨鲁托混沌雕像已开启【T${tier} 异界裂隙】（物品数量 +${quant}% / 稀有度 +${rare}%），6 扇实体传送门已在雕像周围展开！`, '#67e8f9');
 if (STATE.zone.type !== 'town') enterSalutoTown(false);
 if (autoEnterFirstPortal) consumePortalAndEnterDungeon();
}

function consumePortalAndEnterDungeon() {
 const sd = STATE.savedDungeon;
 if (!sd || sd.portalsLeft <= 0) {
 addLog('❌ 当前没有可用的异界传送门！请在混沌雕像 [M] 开启新地图。', '#f87171');
 return;
 }
 sd.portalsLeft--;
 Object.assign(STATE.zone, sd.zoneSnap);
 STATE.monsters = sd.monsters;
 STATE.groundLoot = sd.groundLoot;
 STATE.interactables = sd.interactables;
 STATE.projectiles = [];
 STATE.groundEffects = [];
 STATE.player.x = sd.playerReturnX || 0;
 STATE.player.y = sd.playerReturnY || 0;
 STATE.player.invulnTimer = 2.0;
 STATE.pet.x = STATE.player.x - 30;
 STATE.pet.y = STATE.player.y + 30;
 document.getElementById('townQuickBar').style.display = 'none';
 addLog(`🚪 踏入异界传送门（剩余传送门：${sd.portalsLeft}/${sd.portalsMax}）—— 当前区域：【${STATE.zone.name}】！`, '#fde047');
}

function startEndlessAbyss() {
 closeAllPanels();
 const depth = STATE.zone.abyssHighest || 1;
 STATE.zone.type = 'abyss';
 STATE.zone.abyssDepth = depth;
 STATE.zone.name = `无尽深渊裂隙 · 第 ${depth} 层`;
 STATE.zone.level = 68 + depth * 2;
 STATE.zone.abyssKills = 0;
 STATE.zone.abyssGoal = 24;
 STATE.telemetry.skillDmg = {};
 STATE.telemetry.dmgTakenBySource = {};
 STATE.monsters = generateDungeonMonsters(STATE.zone.level, 30, 1 + depth * 0.09, true);
 STATE.groundLoot = [];
 STATE.interactables = [];
 STATE.player.x = 0; STATE.player.y = 0; STATE.player.invulnTimer = 2.0;
 document.getElementById('townQuickBar').style.display = 'none';
 addLog(`🕳️ 潜入【无尽深渊裂隙 · 第 ${depth} 层】！击杀精英推进层数，面板 [C] 实时记录各技能伤害占比！`, '#c084fc');
}

function startDescentRaid(raidId, isHard = false) {
 const rb = RAID_BOSSES[raidId] || RAID_BOSSES.magroth;
 closeAllPanels();
 STATE.zone.type = 'raid';
 STATE.zone.raidId = rb.id;
 STATE.zone.raidHard = isHard;
 STATE.zone.raidRevivesLeft = 3;
 STATE.zone.level = isHard ? rb.lvHard : rb.lvNormal;
 STATE.zone.name = `降临突袭 · ${rb.name} (${isHard ? '困难' : '普通'})`;
 const mult = isHard ? 2.35 : 1.0;
 STATE.monsters = [{
 id: 'raid_boss', raidId: rb.id, name: rb.name, x: 0, y: -180, radius: 46,
 hp: Math.round(rb.hpBase * mult), maxHp: Math.round(rb.hpBase * mult),
 dmg: Math.round(rb.dmgBase * (isHard ? 1.55 : 1.0)),
 isBoss: true, isRaidBoss: true, color: rb.color,
 stagger: 0, staggerMax: rb.staggerMax, stunnedTimer: 0,
 wipeCastTimer: 0, wipeCooldown: 11.0, slamTimer: 3.2, safeDome: null
 }];
 STATE.groundLoot = [];
 STATE.interactables = [];
 STATE.projectiles = [];
 STATE.groundEffects = [];
 STATE.player.x = 0; STATE.player.y = 140; STATE.player.invulnTimer = 2.5;
 document.getElementById('townQuickBar').style.display = 'none';
 addLog(`⚔️ 【恶月十三·降临突袭】讨伐开始！首领蓄力灭团技时请集火打满紫色破韧条或进入金色圣罩！`, '#fb923c');
}

function generateDungeonMonsters(lv, count, moreMult = 1.0, boostBoss = false) {
 const list = [];
 const scaleHp = Math.pow(1.075, Math.max(0, lv - 65)) * moreMult;
 const scaleDmg = Math.pow(1.042, Math.max(0, lv - 65)) * Math.sqrt(moreMult);
 const mobTemplates = [
 { name: '深渊骸骨狂战', elem: '物理', hp: 580, dmg: 36, spd: 95, color: '#cbd5e1', r: 15 },
 { name: '炽炎异教祭司', elem: '火焰', hp: 460, dmg: 42, spd: 82, color: '#fb7185', r: 15, ranged: true },
 { name: '凛冬霜魂猎犬', elem: '冰霜', hp: 510, dmg: 38, spd: 122, color: '#38bdf8', r: 14 },
 { name: '虚空蛇神毒卫', elem: '混沌', hp: 540, dmg: 40, spd: 90, color: '#4ade80', r: 16, ranged: true },
 { name: '雷霆星界魔偶', elem: '闪电', hp: 680, dmg: 45, spd: 78, color: '#818cf8', r: 18 }
 ];
 for (let i = 0; i < count; i++) {
 const tpl = mobTemplates[i % mobTemplates.length];
 const ang = Math.random() * Math.PI * 2;
 const dist = 220 + Math.random() * 760;
 const isRare = i % 7 === 0;
 const isMagic = !isRare && (i % 3 === 0);
 const tierHp = isRare ? 4.2 : isMagic ? 2.0 : 1.0;
 const tierDmg = isRare ? 1.48 : isMagic ? 1.18 : 1.0;
 const affixLabel = isRare ? '【狂暴·吸血·极速】' : isMagic ? '【强韧】' : '';
 list.push({
 id: nextUid(),
 name: (isRare ? '★稀有·' : isMagic ? '魔法·' : '') + tpl.name,
 affixLabel, elem: tpl.elem,
 x: Math.cos(ang)*dist, y: Math.sin(ang)*dist,
 radius: tpl.r * (isRare ? 1.32 : 1.0),
 hp: Math.round(tpl.hp * scaleHp * tierHp),
 maxHp: Math.round(tpl.hp * scaleHp * tierHp),
 dmg: Math.round(tpl.dmg * scaleDmg * tierDmg),
 spd: tpl.spd * (isRare ? 1.18 : 1.0),
 ranged: !!tpl.ranged, isRare, isMagic,
 atkCd: 0.8 + Math.random(),
 chillTimer: 0, shockTimer: 0, curseTimer: 0, bleedStacks: 0, bleedTimer: 0,
 color: isRare ? '#facc15' : isMagic ? '#60a5fa' : tpl.color
 });
 }
 // Map Boss at outer sanctum
 const bossHp = Math.round(11500 * scaleHp * (boostBoss ? 1.6 : 1.0));
 list.push({
 id: nextUid(),
 name: '☠ 异界裂隙领主 · 萨鲁托堕落审判官',
 affixLabel: boostBoss ? '【泰坦圣甲虫增幅·双倍神威掉落】' : '【异界守关首领】',
 elem: '混沌', x: 0, y: -760, radius: 32,
 hp: bossHp, maxHp: bossHp,
 dmg: Math.round(68 * scaleDmg), spd: 96,
 isBoss: true, isRare: true, boostBoss,
 stagger: 0, staggerMax: 520, stunnedTimer: 0, slamTimer: 4.0, atkCd: 1.2,
 chillTimer: 0, shockTimer: 0, curseTimer: 0, bleedStacks: 0, bleedTimer: 0,
 color: '#ef4444'
 });
 return list;
}

// AUTHENTIC PLAYER DEATH, 10% XP LOSS & PORTAL / SCROLL REVIVAL
function triggerPlayerDeath(killerName, skillLabel, elem, rawDmg, finalDmg) {
 const p = STATE.player;
 if (p.isDead) return;
 p.hp = 0;
 p.es = 0;
 p.isDead = true;

 // Deduct 10% of current level XP progress (floor at 0, never de-level)
 const xpPenalty = Math.min(p.xp, Math.floor(p.xpNext * 0.10));
 p.xp = Math.max(0, p.xp - xpPenalty);

 const s = STATE.derived;
 STATE.telemetry.lastDeathReport = { killerName, skillLabel, elem, rawDmg, finalDmg, xpPenalty };
 addLog(`💀 【你已阵亡】死于 ${killerName} 的「${skillLabel}」(${elem} 实受 ${finalDmg} 伤害)，损失经验值 ${xpPenalty}！`, '#f87171');

 const portalsInfo = (STATE.zone.type === 'map' && STATE.savedDungeon)
 ? `当前异界地图剩余传送门：<b style="color:#67e8f9;">${STATE.savedDungeon.portalsLeft} / ${STATE.savedDungeon.portalsMax}</b> ${STATE.savedDungeon.portalsLeft <= 0 ? '（⚠️ 释放回城后传送门耗尽，本张地图将坍塌关闭！）' : '（回城补给后可踏入主城剩余传送门重返战场）'}`
 : STATE.zone.type === 'raid'
 ? `降临突袭副本剩余原地复苏次数：<b style="color:#c084fc;">${STATE.zone.raidRevivesLeft} / 3</b>`
 : `深渊试炼死亡回城后可随时重新开启挑战`;

 const body = document.getElementById('deathReportBody');
 if (body) {
 body.innerHTML = `
 <div>⚔️ <b>致死凶手：</b><span style="color:#fca5a5;">${killerName}</span> · 技能：<span style="color:#fde047;">${skillLabel} (${elem}伤害)</span></div>
 <div>🩸 <b>致死伤害结算：</b>原始伤害 <b>${rawDmg}</b> → 护甲/抗性减免后实受致命一击 <b style="color:#f87171;">${finalDmg}</b></div>
 <div>🛡 <b>阵亡时防御快照：</b>护甲 ${s.armor} · 格挡 ${s.block}% · 火/冰/电抗 ${s.resFire}%/${s.resCold}%/${s.resLight}% · 混沌抗 ${s.chaosRes}%</div>
 <div>📉 <b>死亡经验惩罚：</b>已扣除当前等级 10% 经验进度（<b>-${xpPenalty} XP</b>，等级保留 Lv.${p.level}）</div>
 <div style="margin-top:6px;padding-top:6px;border-top:1px dashed rgba(255,255,255,0.15);">${portalsInfo}</div>
 `;
 }
 const btnScroll = document.getElementById('btnReviveHere');
 if (btnScroll) {
 const canRaidRevive = STATE.zone.type !== 'raid' || STATE.zone.raidRevivesLeft > 0;
 const ok = STATE.resurrectionScrolls > 0 && canRaidRevive;
 btnScroll.disabled = !ok;
 btnScroll.textContent = ok
 ? `🪶 消耗涅槃复活卷轴 · 原地无敌复苏 (剩余 ${STATE.resurrectionScrolls} 张${STATE.zone.type === 'raid' ? ` · 突袭限 ${STATE.zone.raidRevivesLeft} 次` : ''})`
 : (STATE.resurrectionScrolls <= 0 ? '🪶 涅槃复活卷轴已耗尽 (可在主城商人购买)' : '🪶 本场突袭原地复苏次数已达上限');
 }
 document.getElementById('playerDeathModal').classList.add('open');
}

function respawnInTown() {
 document.getElementById('playerDeathModal').classList.remove('open');
 const wasMap = STATE.zone.type === 'map';
 if (wasMap && STATE.savedDungeon && STATE.savedDungeon.portalsLeft <= 0) {
 STATE.savedDungeon = null;
 enterSalutoTown(false);
 addLog('⚠️ 你的灵魂返回【萨鲁托主城圣港】。由于 6 扇异界传送门已全部耗尽，先前的异界裂隙已彻底坍塌！', '#fb923c');
 } else {
 enterSalutoTown(wasMap);
 if (wasMap && STATE.savedDungeon) {
 addLog(`🏰 你已在【萨鲁托主城圣港】复苏！混沌雕像旁仍保留 ${STATE.savedDungeon.portalsLeft} 扇异界传送门可供重返战场。`, '#4ade80');
 } else {
 addLog('🏰 你已在【萨鲁托主城圣港】安全复苏。', '#4ade80');
 }
 }
 recomputeStats();
}

function respawnHereWithScroll() {
 if (STATE.resurrectionScrolls <= 0) return;
 if (STATE.zone.type === 'raid' && STATE.zone.raidRevivesLeft <= 0) return;
 STATE.resurrectionScrolls--;
 if (STATE.zone.type === 'raid') STATE.zone.raidRevivesLeft--;

 const p = STATE.player;
 p.isDead = false;
 recomputeStats();
 p.hp = p.maxHp;
 p.es = p.maxEs;
 p.mp = p.maxMp;
 p.invulnTimer = 3.0;

 // Knock back nearby monsters on sacred revival
 STATE.monsters.forEach(m => {
 const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1;
 if (d < 220 && !m.isDummy && !m.isRaidBoss) {
 m.x += (dx / d) * 140;
 m.y += (dy / d) * 140;
 }
 });
 document.getElementById('playerDeathModal').classList.remove('open');
 spawnFloatText(p.x, p.y - 30, '🪶 涅槃复苏 · 3秒神圣无敌！', '#fde047', 16);
 addLog(`🪶 消耗 1 张【涅槃复活卷轴】原地满状态复苏，获得 3.0 秒神圣无敌庇护！（剩余卷轴：${STATE.resurrectionScrolls}）`, '#fde047');
}

const INPUT = {
 keys: {},
 mouseX: window.innerWidth * 0.5,
 mouseY: window.innerHeight * 0.5,
 worldMouseX: 0,
 worldMouseY: 0,
 lmbDown: false,
 rmbDown: false
};

function triggerDodgeRoll() {
 const p = STATE.player;
 if (p.isDead || p.dodgeCd > 0) return;
 let dx = (INPUT.keys['KeyD'] ? 1 : 0) - (INPUT.keys['KeyA'] ? 1 : 0);
 let dy = (INPUT.keys['KeyS'] ? 1 : 0) - (INPUT.keys['KeyW'] ? 1 : 0);
 if (dx === 0 && dy === 0) {
 dx = INPUT.worldMouseX - p.x;
 dy = INPUT.worldMouseY - p.y;
 }
 const len = Math.hypot(dx, dy) || 1;
 p.dodgeDx = dx / len;
 p.dodgeDy = dy / len;
 p.dodgeTimer = 0.22;
 p.invulnTimer = Math.max(p.invulnTimer, 0.28);
 p.dodgeCd = 1.15 / (1 + (STATE.derived.cdr || 0) / 100);
 spawnFloatText(p.x, p.y - 22, '💨 闪避无敌', '#67e8f9', 12);
}

function useFlask(idx) {
 const p = STATE.player;
 if (p.isDead) return;
 const f = STATE.flasks[idx];
 if (!f) return;
 if (STATE.derived.uniquesActive && STATE.derived.uniquesActive.has('mageblood') && idx >= 2) return;
 if (f.charges < f.cost) return;
 f.charges -= f.cost;
 f.activeTimer = f.dur;
 if (typeof SOUND_ENGINE !== 'undefined') SOUND_ENGINE.chime('flask');
 if (idx === 0) {
 const heal = Math.round(p.maxHp * 0.38);
 p.hp = Math.min(p.maxHp, p.hp + heal);
 spawnFloatText(p.x, p.y - 24, `+${heal} HP`, '#4ade80', 13);
 } else if (idx === 1) {
 const mana = Math.round(p.maxMp * 0.45);
 p.mp = Math.min(p.maxMp, p.mp + mana);
 spawnFloatText(p.x, p.y - 24, `+${mana} MP`, '#60a5fa', 13);
 }
 recomputeStats();
}

// Cast Active Skill (Supports all 9 Skills x 27 Awakenings + CoC + Shadow Echo!)
function castSlotSkill(slotIdx, isFreeTrigger = false, overrideSkillId = null, targetX = null, targetY = null) {
 const p = STATE.player;
 if (p.isDead) return;
 const skillId = overrideSkillId || p.skillSlots[slotIdx];
 if (!skillId || !ACTIVE_SKILLS[skillId]) return;
 if (!isFreeTrigger && p.skillCds[slotIdx] > 0) return;

 const s = STATE.derived;
 const prof = getHexSkillProfile(skillId);
 const def = prof.def;

 // Pay Mana / Blood Magic / Eldritch Battery
 if (!isFreeTrigger) {
 const rawCost = def.mana * prof.manaMult * Math.max(0.15, 1 - s.manaCostRed / 100);
 const cost = Math.max(1, Math.round(rawCost));
 if (s.keystones.has('ks_bm')) {
 if (p.hp <= cost + 1) return;
 p.hp -= cost;
 } else if (s.keystones.has('ks_eb') && p.es >= cost) {
 p.es -= cost;
 } else {
 if (p.mp < cost) {
 if (STATE.flasks[1].charges >= STATE.flasks[1].cost) useFlask(1);
 if (p.mp < cost) return;
 }
 p.mp -= cost;
 }
 const speedScale = 1 + (def.tags.includes('法术') ? s.castSpd : s.atkSpd) / 100;
 const cdrScale = 1 + s.cdr / 100;
 p.skillCds[slotIdx] = Math.max(0.06, (def.cd * prof.cdMult) / (speedScale * prof.spdMult * cdrScale));
 }

 const tx = targetX !== null ? targetX : INPUT.worldMouseX;
 const ty = targetY !== null ? targetY : INPUT.worldMouseY;
 p.facing = Math.atan2(ty - p.y, tx - p.x);

 executeSkillEffect(prof, p.x, p.y, tx, ty, isFreeTrigger ? 0.85 : 1.0);

 // Spell Echo or UNDECEMBER Shadow Echo Keystone!
 if (!isFreeTrigger && prof.hasEcho) {
 setTimeout(() => { if (!STATE.player.isDead) executeSkillEffect(prof, STATE.player.x, STATE.player.y, tx, ty, 0.85); }, 110);
 }
 if (!isFreeTrigger && s.keystones.has('ks_echo') && Math.random() < 0.30) {
 setTimeout(() => { if (!STATE.player.isDead) executeSkillEffect(prof, p.x, p.y, tx, ty, 0.48); }, 140);
 }
}

function executeSkillEffect(prof, ox, oy, tx, ty, dmgScale = 1.0) {
 STATE.player.swingTimer = 0.22;
 if (typeof executeNewBdSkill === 'function' && executeNewBdSkill(prof, ox, oy, tx, ty, dmgScale)) return;
 const def = prof.def;
 const s = STATE.derived;
 const areaScale = (1 + s.areaPct / 100) * prof.areaMult;
 const awk = prof.awkObj || {};

 if (def.id === 'whirlwind') {
 const rad = def.radius * areaScale;
 addRingVisual(ox, oy, rad, awk.conv === 'cold' ? '#38bdf8' : def.color, 0.22);
 STATE.monsters.forEach(m => {
 const d = Math.hypot(m.x - ox, m.y - oy);
 if (awk.pull && d < 220 && d > 28 && !m.isDummy && !m.isRaidBoss) {
 m.x -= (m.x - ox) * 0.18; m.y -= (m.y - oy) * 0.18;
 }
 if (d <= rad + m.radius) dealSkillDamageToMonster(m, prof, dmgScale);
 });
 if (awk.blades && Math.random() < 0.45) {
 for (let i = 0; i < 6; i++) {
 const a = (Math.PI * 2 * i) / 6 + performance.now() * 0.003;
 spawnProjectile(ox, oy, Math.cos(a), Math.sin(a), prof, 480, 2 + prof.pierce, '#f43f5e', dmgScale * 0.72);
 }
 }
 } else if (def.id === 'frostNova') {
 const cx = awk.atCursor ? tx : ox;
 const cy = awk.atCursor ? ty : oy;
 const rad = def.radius * areaScale;
 addRingVisual(cx, cy, rad, '#38bdf8', 0.34);
 STATE.monsters.forEach(m => {
 if (Math.hypot(m.x - cx, m.y - cy) <= rad + m.radius) {
 m.chillTimer = 3.5;
 dealSkillDamageToMonster(m, prof, dmgScale);
 }
 });
 if (awk.echoNova) {
 setTimeout(() => {
 if (STATE.player.isDead) return;
 addRingVisual(cx, cy, rad * 1.1, '#7dd3fc', 0.28);
 STATE.monsters.forEach(m => { if (Math.hypot(m.x - cx, m.y - cy) <= rad * 1.1 + m.radius) dealSkillDamageToMonster(m, prof, dmgScale * 0.65); });
 }, 200);
 }
 if (awk.vortex) {
 STATE.groundEffects.push({ x: cx, y: cy, r: rad * 0.75, life: 2.8, tickCd: 0.35, prof, dmgScale: 0.42, color: 'rgba(56,189,248,0.22)' });
 }
 } else if (def.id === 'leapSlam') {
 const dx = tx - ox, dy = ty - oy, dist = Math.min(265, Math.hypot(dx, dy));
 const ang = Math.atan2(dy, dx);
 STATE.player.x = clampArena(ox + Math.cos(ang) * dist);
 STATE.player.y = clampArena(oy + Math.sin(ang) * dist);
 const lx = STATE.player.x, ly = STATE.player.y;
 const rad = def.radius * areaScale;
 const strBonus = awk.strScale ? (1 + Math.floor(s.str / 50) * 0.06) : 1.0;
 addRingVisual(lx, ly, rad, '#a855f7', 0.36);
 STATE.monsters.forEach(m => {
 if (Math.hypot(m.x - lx, m.y - ly) <= rad + m.radius) dealSkillDamageToMonster(m, prof, dmgScale * strBonus);
 });
 if (awk.aftershock) {
 setTimeout(() => {
 if (STATE.player.isDead) return;
 addRingVisual(lx, ly, rad * 1.25, '#c084fc', 0.30);
 STATE.monsters.forEach(m => { if (Math.hypot(m.x - lx, m.y - ly) <= rad * 1.25 + m.radius) dealSkillDamageToMonster(m, prof, dmgScale * 0.65); });
 }, 220);
 }
 } else if (def.id === 'arc') {
 const maxChains = def.chains + prof.extraChain + s.extraChain + (s.uniquesActive.has('stormWhisper') ? 2 : 0);
 const visited = new Set();
 let curX = ox, curY = oy;
 for (let c = 0; c < maxChains; c++) {
 let best = null, bestD = 360;
 STATE.monsters.forEach(m => {
 if (visited.has(m.id) || m.hp <= 0) return;
 const d = Math.hypot(m.x - curX, m.y - curY);
 if (d < bestD) { bestD = d; best = m; }
 });
 if (!best) break;
 visited.add(best.id);
 addBeamVisual(curX, curY, best.x, best.y, '#60a5fa');
 const remBonus = (c === 0 && awk.bossFocus && best.isBoss) ? awk.bossFocus : (1 + (maxChains - c) * 0.08);
 best.shockTimer = 4.0;
 dealSkillDamageToMonster(best, prof, dmgScale * remBonus);
 curX = best.x; curY = best.y;
 }
 if (awk.orb) {
 const ang = Math.atan2(ty - oy, tx - ox);
 spawnProjectile(ox, oy, Math.cos(ang), Math.sin(ang), prof, 210, 99, '#93c5fd', dmgScale * 0.65);
 }
 } else if (def.id === 'multishot' || def.id === 'fireball') {
 const count = (def.projCount || 1) + prof.extraProj + s.extraProj;
 const baseAng = Math.atan2(ty - oy, tx - ox);
 const spread = count > 1 ? Math.min(0.95, 0.11 * count) : 0;
 for (let i = 0; i < count; i++) {
 const offset = count === 1 ? 0 : -spread * 0.5 + (spread * i) / (count - 1);
 const a = baseAng + offset;
 spawnProjectile(
 ox, oy, Math.cos(a), Math.sin(a), prof,
 def.id === 'fireball' ? 470 : 620,
 prof.pierce + s.pierce + (def.id === 'multishot' ? 1 : 0),
 def.color, dmgScale, def.id === 'fireball' ? def.radius * areaScale : 0
 );
 }
 } else if (def.id === 'toxicRain') {
 const cx = clampArena(tx), cy = clampArena(ty);
 const rad = def.radius * areaScale;
 addRingVisual(cx, cy, rad, '#4ade80', 0.35);
 STATE.groundEffects.push({ x: cx, y: cy, r: rad, life: 2.4, tickCd: 0.30, prof, dmgScale: dmgScale * 0.55, color: 'rgba(74,222,128,0.20)' });
 STATE.monsters.forEach(m => {
 if (Math.hypot(m.x - cx, m.y - cy) <= rad + m.radius) dealSkillDamageToMonster(m, prof, dmgScale * 0.75);
 });
 } else if (def.id === 'bladeVortex') {
 const cap = awk.radMult ? 15 : 10;
 STATE.player.bvStacks = Math.min(cap, STATE.player.bvStacks + (awk.radMult ? 3 : 2));
 STATE.player.bvTimer = 4.5;
 addRingVisual(ox, oy, def.radius * areaScale, '#e2e8f0', 0.25);
 } else if (def.id === 'earthshatter') {
 const rad = def.radius * areaScale;
 addRingVisual(ox, oy, rad, '#f97316', 0.40);
 STATE.monsters.forEach(m => {
 if (Math.hypot(m.x - ox, m.y - oy) <= rad + m.radius) dealSkillDamageToMonster(m, prof, dmgScale * (awk.ancestors ? 1.25 : 1.0));
 });
 }
}

function spawnProjectile(x, y, dx, dy, prof, speed, pierceLeft, color, dmgScale, explodeRadius = 0) {
 if (STATE.projectiles.length > 90) STATE.projectiles.shift();
 STATE.projectiles.push({
 x, y, ox: x, oy: y, vx: dx * speed, vy: dy * speed,
 prof, pierceLeft, color, dmgScale, explodeRadius,
 life: 1.35, hitSet: new Set(), returned: false
 });
}

function addRingVisual(x, y, maxR, color, dur = 0.3) {
 if (STATE.particles.length > 85) STATE.particles.shift();
 STATE.particles.push({ kind: 'ring', x, y, maxR, color, life: dur, maxLife: dur });
}

function addBeamVisual(x1, y1, x2, y2, color) {
 if (STATE.particles.length > 85) STATE.particles.shift();
 STATE.particles.push({ kind: 'beam', x1, y1, x2, y2, color, life: 0.16, maxLife: 0.16 });
}

function clampArena(v) { return Math.max(-920, Math.min(920, v)); }

// Deal Damage, Stagger Colossal Raid Bosses, Trigger CoC & Cospri, Record Telemetry!
function dealSkillDamageToMonster(m, prof, dmgScale = 1.0) {
 if (!m || m.hp <= 0) return;
 const p = STATE.player;
 const s = STATE.derived;
 const def = prof.def;

 const baseRoll = def.baseDmg[0] + Math.random() * (def.baseDmg[1] - def.baseDmg[0]) + (s.atkMin + Math.random() * (s.atkMax - s.atkMin)) * 0.72 + prof.flatBonus;
 const effCrit = Math.min(96, s.critChance + prof.critChanceAdd + (m.curseTimer > 0 ? 5 : 0));
 const isCrit = !s.keystones.has('ks_rt') && (Math.random() * 100 < effCrit);
 if (isCrit && s.keystones.has('ks_eo')) p.eoTimer = 8.0;

 let mult = (1 + s.incDmg / 100) * s.moreMult * prof.moreMult * dmgScale;
 if (isCrit && !s.keystones.has('ks_eo')) {
 mult *= (s.critMulti + prof.critMultiAdd) / 100;
 }
 if (s.keystones.has('ks_pb') && def.tags.includes('投射物')) {
 const d = Math.hypot(m.x - p.x, m.y - p.y);
 mult *= d < 220 ? 1.30 : 0.92;
 }
 if (m.shockTimer > 0) mult *= 1.22;
 if (m.curseTimer > 0) mult *= 1.18;
 if (m.stunnedTimer && m.stunnedTimer > 0) mult *= 1.65; // Raid Boss Posture Break 1.65x Vulnerability!

 // Pen & Monster Res
 const pen = s.pen + prof.penAdd;
 const mobRes = Math.max(-45, (m.isBoss ? 30 : 12) - pen);
 mult *= (1 - mobRes / 100);

 const finalDmg = Math.max(1, Math.round(baseRoll * mult));
 m.hp -= finalDmg;

 // Slayer 20% Cull!
 if (!m.isDummy && STATE.sanctum.unlockedAscNodes.has('sl_1') && m.hp > 0 && m.hp <= m.maxHp * 0.20) {
 m.hp = 0;
 spawnFloatText(m.x, m.y - 34, '🩸 处刑斩杀！', '#ef4444', 15);
 }

 // Telemetry & Rolling DPS
 const sName = def.name;
 STATE.telemetry.skillDmg[sName] = (STATE.telemetry.skillDmg[sName] || 0) + finalDmg;
 STATE.telemetry.recentDpsWindow.push({ t: performance.now(), dmg: finalDmg });

 if (Math.random() < 0.45 || isCrit || m.isBoss) {
 spawnFloatText(m.x + (Math.random()-0.5)*18, m.y - 18, isCrit ? `💥${finalDmg}` : `${finalDmg}`, isCrit ? '#fde047' : '#f8fafc', isCrit ? 15 : 12);
 }

 // CoH Curse & Bleed
 if (prof.hasCoH) m.curseTimer = 6.0;
 if (s.keystones.has('ks_crimson') || (prof.awkObj && prof.awkObj.bleed)) {
 m.bleedStacks = Math.min(s.keystones.has('ks_crimson') ? 8 : 1, (m.bleedStacks || 0) + 1);
 m.bleedTimer = 4.0;
 }

 // Leech & On-Hit Recovery
 const leechAmt = Math.round(finalDmg * (s.leechPct / 100 + prof.leechAdd) * 0.12) + s.lifeOnHit;
 if (leechAmt > 0 && !p.isDead) {
 if (s.keystones.has('ks_gr') || s.keystones.has('ks_ci')) {
 p.es = Math.min(p.maxEs, p.es + leechAmt);
 } else {
 p.hp = Math.min(p.maxHp, p.hp + leechAmt);
 }
 }
 if (s.esOnHit > 0 && !p.isDead) p.es = Math.min(p.maxEs, p.es + s.esOnHit);

 // CoC & Cospri's Malice Trigger!
 if (isCrit && p.cocCdTimer <= 0) {
 if (prof.hasCoC && prof.cocTriggeredSpell) {
 p.cocCdTimer = prof.cocCd;
 const trigProf = getHexSkillProfile(prof.cocTriggeredSpell);
 executeSkillEffect(trigProf, m.x, m.y, m.x, m.y, 0.92);
 } else if (s.uniquesActive.has('cospri') && def.tags.includes('近战')) {
 p.cocCdTimer = 0.15;
 const fnProf = getHexSkillProfile('frostNova');
 executeSkillEffect(fnProf, m.x, m.y, m.x, m.y, 0.85);
 }
 }
 if (isCrit && prof.meteorProc && Math.random() < 0.25) {
 addRingVisual(m.x, m.y, 95, '#f97316', 0.30);
 }

 // Stagger / Posture Break Bar on Bosses & Raid Colossi!
 if (m.staggerMax && (!m.stunnedTimer || m.stunnedTimer <= 0)) {
 const wipeBonus = (m.wipeCastTimer && m.wipeCastTimer > 0) ? 2.1 : 1.0;
 const stagGain = (12 + Math.log10(finalDmg + 10) * 6) * prof.staggerMult * (1 + s.stagger / 100) * wipeBonus;
 m.stagger = Math.min(m.staggerMax, (m.stagger || 0) + stagGain);
 if (m.stagger >= m.staggerMax) {
 m.stagger = 0;
 m.stunnedTimer = 6.0;
 if (m.wipeCastTimer > 0) {
 m.wipeCastTimer = 0;
 m.safeDome = null;
 addLog(`⚡ 【破韧打断成功！】${m.name} 的灭团吟唱被彻底击碎，进入 6 秒瘫痪易伤（承受 1.65× 伤害）！`, '#67e8f9');
 } else {
 addLog(`💫 【首领破韧瘫痪！】${m.name} 陷入 6 秒眩晕易伤状态！`, '#c084fc');
 }
 spawnFloatText(m.x, m.y - 42, '⚡ 破韧眩晕 6.0s (1.65×易伤)！', '#67e8f9', 16);
 }
 }

 // Dummy never dies (resets at low HP)
 if (m.isDummy) {
 if (m.hp < m.maxHp * 0.15) m.hp = m.maxHp;
 return;
 }

 if (m.hp <= 0) handleMonsterKill(m);
}

function handleMonsterKill(m) {
 const p = STATE.player;
 const s = STATE.derived;

 // XP & Level Up (+1 Passive Point & +5 UNDECEMBER Zodiac Attribute Points!)
 const xpGain = Math.round((28 + STATE.zone.level * 3.5) * (m.isBoss ? 14 : m.isRare ? 4.5 : 1.0));
 p.xp += xpGain;
 p.xpNext = (typeof calcBalancedXpNext === 'function') ? calcBalancedXpNext(p.level) : p.xpNext;
 while (p.xp >= p.xpNext && p.level < 100) {
 p.xp -= p.xpNext;
 p.level++;
 p.xpNext = (typeof calcBalancedXpNext === 'function') ? calcBalancedXpNext(p.level) : Math.round(p.xpNext * 1.18 + 600);
 p.passivePoints += 1;
 p.attrPoints += 5;
 recomputeStats();
 p.hp = p.maxHp; p.es = p.maxEs; p.mp = p.maxMp;
 if (typeof SOUND_ENGINE !== 'undefined') SOUND_ENGINE.chime('levelup');
 addRingVisual(p.x, p.y, 160, '#fde047', 0.55);
 if (typeof addScreenShake === 'function') addScreenShake(5);
 spawnFloatText(p.x, p.y - 40, `🌟 升级 Lv.${p.level}！(+1天赋 +5黄道属性)`, '#fde047', 16);
 addLog(`🌟 恭喜升至 Lv.${p.level}！获得 +1 天赋专精点与 +5 黄道基础属性点！`, '#fde047');
 }

 // Flask Charges & Kill Recovery
 STATE.flasks.forEach(f => { f.charges = Math.min(f.maxCharges, f.charges + (m.isRare ? 6 : 1.5)); });
 if (s.killLifePct > 0) p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * s.killLifePct / 100));
 if (STATE.sanctum.unlockedAscNodes.has('oc_1')) p.es = Math.min(p.maxEs, p.es + Math.round(p.maxEs * 0.04));

 // Occultist / Abyss Grip Chaos Explosion!
 if ((STATE.sanctum.unlockedAscNodes.has('oc_2') || s.uniquesActive.has('abyssGrip')) && Math.random() < 0.42) {
 addRingVisual(m.x, m.y, 115, '#c084fc', 0.28);
 const popDmg = Math.round(m.maxHp * 0.22);
 STATE.monsters.forEach(other => {
 if (other !== m && other.hp > 0 && !other.isDummy && Math.hypot(other.x - m.x, other.y - m.y) < 120) {
 other.hp -= popDmg;
 if (other.hp <= 0) setTimeout(() => { if (other.hp <= 0 && !other._deadHandled) handleMonsterKill(other); }, 0);
 }
 });
 }
 m._deadHandled = true;

 // Headhunter Rare Buff Stealing!
 if (m.isRare && s.uniquesActive.has('headhunter')) {
 p.hhBuffs.push({ name: '猎首狂怒', timer: 20.0 });
 if (p.hhBuffs.length > 12) p.hhBuffs.shift();
 spawnFloatText(p.x, p.y - 30, `💀 猎首窃取词缀 (${p.hhBuffs.length}层)`, '#fb923c', 13);
 }

 // Spawn Ground Loot Drops!
 spawnMonsterLoot(m);

 // Hook v5 Breach & Delirium live progression
 if (typeof onLeagueMonsterKill === 'function') onLeagueMonsterKill(m);

 // Abyssal Rift Progression
 if (STATE.zone.type === 'abyss') {
 STATE.zone.abyssKills += m.isBoss ? 8 : m.isRare ? 3 : 1;
 if (STATE.zone.abyssKills >= STATE.zone.abyssGoal) {
 STATE.zone.abyssDepth++;
 if (STATE.zone.abyssDepth > STATE.zone.abyssHighest) STATE.zone.abyssHighest = STATE.zone.abyssDepth;
 STATE.zone.abyssKills = 0;
 STATE.zone.level = 68 + STATE.zone.abyssDepth * 2;
 STATE.zone.name = `无尽深渊裂隙 · 第 ${STATE.zone.abyssDepth} 层`;
 STATE.eventCoins += 3;
 STATE.monsters = generateDungeonMonsters(STATE.zone.level, 30, 1 + STATE.zone.abyssDepth * 0.10, true);
 if (typeof SOUND_ENGINE !== 'undefined') SOUND_ENGINE.chime('levelup');
 addLog(`🕳️ 突破至【无尽深渊第 ${STATE.zone.abyssDepth} 层】！奖励 +3 庆典讨伐徽记！`, '#c084fc');
 }
 }

 // Raid Boss Victory!
 if (m.isRaidBoss) {
 const rb = RAID_BOSSES[m.raidId] || RAID_BOSSES.magroth;
 const atBonus = (typeof getAtlasTreeBonuses === 'function') ? getAtlasTreeBonuses() : { eventCoinMult: 1 };
 const coinDrop = Math.round((STATE.zone.raidHard ? 28 : 16) * (atBonus.eventCoinMult || 1));
 STATE.eventCoins += coinDrop;
 STATE.sanctum.ascPointsLeft = Math.min(4, STATE.sanctum.ascPointsLeft + 1);
 if (!STATE.atlas.raidClears) STATE.atlas.raidClears = { magroth: 0, vilam: 0, celene: 0, karthus: 0 };
 STATE.atlas.raidClears[rb.id] = (STATE.atlas.raidClears[rb.id] || 0) + 1;
 const stoneId = STATE.zone.raidHard && Math.random() < 0.45 ? 'genesisStone' : rb.dropStone;
 STATE.sacredBag.push(stoneId);
 dropGroundItem(m.x, m.y, { kind: 'gear', item: generateUniqueItem(null, 86) });
 if (typeof SOUND_ENGINE !== 'undefined') SOUND_ENGINE.chime('unique');
 if (typeof addScreenShake === 'function') addScreenShake(9);
 if (typeof spawnBurstSparks === 'function') spawnBurstSparks(m.x, m.y, rb.color || '#fde047', 22);
 addLog(`🏆 【降临突袭讨伐大捷！】击败 ${m.name}！获得限定【${SACRED_RUNESTONES[stoneId].name}】、+${coinDrop} 庆典讨伐徽记与 +1 升华神殿点数！`, '#fde047');
 } else if (m.isBoss && STATE.zone.type === 'map') {
 STATE.atlas.atlasPointsAllocated = Math.min(STATE.atlas.atlasPointsMax, STATE.atlas.atlasPointsAllocated + 1);
 STATE.sanctum.ascPointsLeft = Math.min(4, STATE.sanctum.ascPointsLeft + 1);
 if (typeof SOUND_ENGINE !== 'undefined') SOUND_ENGINE.chime('unique');
 addLog(`🏆 击败异界守关首领！获得 +1 异界星图天赋点（当前可用 ${STATE.atlas.atlasPointsAllocated}/38），可按 [M] 在星图树分配或按 [T] 回城！`, '#fde047');
 }
}

function spawnMonsterLoot(m) {
 const s = STATE.derived;
 const quantMult = (1 + (STATE.zone.quant || 0) / 100) * (1 + s.mfQuant / 100);
 const goldMult = (1 + s.goldFind / 100);

 // 1. Gold Pile
 if (Math.random() < 0.65 || m.isRare || m.isBoss) {
 const amt = Math.round((28 + STATE.zone.level * 2.4) * (m.isBoss ? 12 : m.isRare ? 4 : 1) * goldMult);
 dropGroundItem(m.x, m.y, { kind: 'gold', amount: amt, name: `💰 ${amt} 萨鲁托金币`, color: '#fde047' });
 }
 // 2. Event Coins from Rares & Bosses!
 if (m.isBoss || (m.isRare && Math.random() < 0.55)) {
 const coins = (m.isBoss ? 7 : 2) * (STATE.zone.festBoost ? 2 : 1);
 dropGroundItem(m.x + 18, m.y - 10, { kind: 'eventCoin', amount: coins, name: `🪙 庆典讨伐徽记 ×${coins}`, color: '#f472b6' });
 }
 // 3. Currency / Engraving Stones
 if (Math.random() < 0.24 * quantMult || m.isBoss) {
 const curPool = ['alteration','chaos','alchemy','regal','whetstone','exalted','divine','vaal'];
 const cId = curPool[Math.floor(Math.random() * curPool.length)];
 const cDef = CURRENCIES.find(c => c.id === cId);
 dropGroundItem(m.x - 16, m.y + 12, { kind: 'currency', cId, amount: 1, name: `${cDef.ico} ${cDef.name}`, color: '#38bdf8' });
 }
 if ((m.isBoss || (m.isRare && Math.random() < 0.18)) && (Math.random() < 0.45 || STATE.zone.runeBoost)) {
 const rPool = ['skillEngrave', 'linkEngrave', 'charmEssence', 'unityLink'];
 const cId = rPool[Math.floor(Math.random() * rPool.length)];
 const cDef = CURRENCIES.find(c => c.id === cId);
 dropGroundItem(m.x + 14, m.y + 16, { kind: 'essence', cId, amount: 1, name: `${cDef.ico} ${cDef.name}`, color: '#c084fc' });
 }
 // 4. Charms
 if (m.isBoss || (m.isRare && Math.random() < 0.28)) {
 const ch = generateCharm(Math.min(8, Math.max(4, Math.floor(STATE.zone.level / 12))), null, m.isBoss && Math.random() < 0.35);
 dropGroundItem(m.x - 20, m.y - 14, { kind: 'charm', charm: ch, name: `☯ ${ch.name}`, color: ch.isLegendary ? '#fb923c' : '#a78bfa' });
 }
 // 5. Gear Drops (Normal / Magic / Rare / Unique)
 const dropRolls = m.isBoss ? 4 : m.isRare ? 2 : (Math.random() < 0.35 * quantMult ? 1 : 0);
 for (let i = 0; i < dropRolls; i++) {
 const rareRoll = Math.random() / (1 + ((STATE.zone.rare || 0) + s.mfRare) / 140);
 const rar = rareRoll < (m.isBoss ? 0.22 : 0.025) ? 'unique' : rareRoll < 0.34 ? 'rare' : rareRoll < 0.68 ? 'magic' : 'normal';
 const item = generateGearItem(STATE.zone.level, rar);
 const col = rar === 'unique' ? '#fb923c' : rar === 'rare' ? '#fde047' : rar === 'magic' ? '#60a5fa' : '#cbd5e1';
 dropGroundItem(m.x + (Math.random()-0.5)*46, m.y + (Math.random()-0.5)*46, { kind: 'gear', item, name: `${item.ico} ${item.name}`, color: col });
 }
}

function dropGroundItem(x, y, data) {
 if (STATE.groundLoot.length > 90) STATE.groundLoot.shift();
 STATE.groundLoot.push(Object.assign({ uid: nextUid(), x: clampArena(x), y: clampArena(y) }, data));
}

// Monster Incoming Hit against Player (Armor, Res, Block, MoM, ES, Divine Flesh -> Authentic Death on <= 0 HP!)
function applyDamageToPlayer(mobName, skillName, elem, rawDmg) {
 const p = STATE.player;
 if (p.isDead || p.invulnTimer > 0 || STATE.zone.type === 'town') return;
 const s = STATE.derived;

 // Block Check (Aegis Aurora restores 2.5% of Armor as ES on block!)
 const triggerThornsNova = (mult) => {
 if ((s.thorns || 0) <= 0 && !STATE.sanctum.unlockedAscNodes.has('ju_3')) return;
 const tDmg = Math.round(((s.thorns || 180) + s.armor * 1.2) * mult * (1 + s.incDmg / 100));
 addRingVisual(p.x, p.y, 185, '#f43f5e', 0.24);
 STATE.monsters.forEach(m => {
 if (m.hp > 0 && Math.hypot(m.x - p.x, m.y - p.y) <= 195 + m.radius) {
 m.hp = Math.max(0, m.hp - tDmg);
 STATE.telemetry.skillDmg['🛡 荆棘反震盾墙'] = (STATE.telemetry.skillDmg['🛡 荆棘反震盾墙'] || 0) + tDmg;
 if (m.hp <= 0) handleMonsterKill(m);
 }
 });
 };
 if (Math.random() * 100 < s.block) {
 triggerThornsNova(1.35);
 if (STATE.sanctum.unlockedAscNodes.has('ne_2')) {
 p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.04));
 p.es = Math.min(p.maxEs, p.es + Math.round(p.maxEs * 0.04));
 }
 if (s.uniquesActive.has('aegisAurora')) {
 const esGain = Math.max(15, Math.round(s.armor * 0.025));
 p.es = Math.min(p.maxEs, p.es + esGain);
 spawnFloatText(p.x, p.y - 24, `🛡 极光格挡 +${esGain} ES`, '#67e8f9', 12);
 } else {
 spawnFloatText(p.x, p.y - 24, '🛡 格挡', '#cbd5e1', 11);
 }
 return;
 }

 let dmg = rawDmg;
 if (elem === '物理') {
 const armorDr = s.armor / (s.armor + 10 * rawDmg);
 const totalDr = Math.min(0.85, armorDr + s.physDr / 100);
 dmg = rawDmg * (1 - totalDr);
 } else if (elem === '混沌') {
 if (s.keystones.has('ks_ci')) return; // 100% Chaos Immune!
 dmg = rawDmg * (1 - s.chaosRes / 100);
 } else {
 const res = elem === '火焰' ? s.resFire : elem === '冰霜' ? s.resCold : s.resLight;
 if (s.keystones.has('ks_df')) {
 dmg = rawDmg * 0.5 * (1 - res / 100) + rawDmg * 0.5 * (1 - s.chaosRes / 100);
 } else {
 dmg = rawDmg * (1 - res / 100);
 }
 }
 const finalDmg = Math.max(1, Math.round(dmg));
 STATE.telemetry.dmgTakenBySource[`${mobName}(${elem})`] = (STATE.telemetry.dmgTakenBySource[`${mobName}(${elem})`] || 0) + finalDmg;
 p.esRechargeDelay = 2.0;

 let rem = finalDmg;
 // Chaos bypasses ES UNLESS Shavronne's Wrappings or CI
 const chaosBypassesEs = (elem === '混沌') && !s.uniquesActive.has('shavronne') && !s.keystones.has('ks_ci');
 if (!chaosBypassesEs && p.es > 0) {
 const esAbsorb = Math.min(p.es, rem);
 p.es -= esAbsorb;
 rem -= esAbsorb;
 }
 // Mind Over Matter (MoM)
 if (rem > 0 && s.momPct > 0 && p.mp > 0 && !s.keystones.has('ks_bm')) {
 const mpShare = Math.min(p.mp, Math.round(rem * (s.momPct / 100)));
 p.mp -= mpShare;
 rem -= mpShare;
 }
 if (rem > 0) {
 p.hp -= rem;
 spawnFloatText(p.x, p.y - 18, `-${finalDmg}`, '#f87171', 13);
 // Auto Life Flask if STILL alive and HP < 55%
 if (p.hp > 0 && p.hp < p.maxHp * 0.55 && STATE.flasks[0].autoMode === 'hpLow' && STATE.flasks[0].activeTimer <= 0) {
 useFlask(0);
 }
 }

 // AUTHENTIC DEATH CHECK — NO FAKE AUTO-FULL-HEAL!
 if (p.hp <= 0) {
 triggerPlayerDeath(mobName, skillName, elem, rawDmg, finalDmg);
 }
}

// Pet Evaluation: 'pick' | 'salvage' | 'ignore'
function evaluatePetActionForLoot(loot) {
 const pet = STATE.pet;
 if (!pet.enabled) return 'ignore';
 if (loot.kind === 'gold' || loot.kind === 'eventCoin') return pet.pickGoldAndCoins ? 'pick' : 'ignore';
 if (loot.kind === 'currency') return pet.pickCurrencyAndScarab ? 'pick' : 'ignore';
 if (loot.kind === 'essence') return pet.pickRuneAndEssence ? 'pick' : 'ignore';
 if (loot.kind === 'charm') return pet.pickCharmAndJewel ? 'pick' : 'ignore';
 if (loot.kind === 'gear' && loot.item) {
 const rar = loot.item.rarity;
 if (rar === 'unique') return pet.pickUnique ? 'pick' : 'ignore';
 if (rar === 'rare') {
 if (pet.pickRare && loot.item.ilvl >= pet.minRareIlvl) {
 return STATE.bag.length < 32 ? 'pick' : (pet.autoSalvageFiltered ? 'salvage' : 'ignore');
 }
 return pet.autoSalvageFiltered ? 'salvage' : 'ignore';
 }
 if (rar === 'magic') {
 if (pet.pickMagic && STATE.bag.length < 32) return 'pick';
 return pet.autoSalvageFiltered ? 'salvage' : 'ignore';
 }
 if (rar === 'normal') {
 if (pet.pickNormal && STATE.bag.length < 32) return 'pick';
 return pet.autoSalvageFiltered ? 'salvage' : 'ignore';
 }
 }
 return 'ignore';
}

function collectOrSalvageLoot(loot, byPet = false) {
 const act = byPet ? evaluatePetActionForLoot(loot) : 'pick';
 if (act === 'ignore') return false;

 if (act === 'salvage' && loot.kind === 'gear') {
 const petDef = PET_COMPANIONS[STATE.pet.activeId] || PET_COMPANIONS.owl;
 const gGain = Math.round((32 + loot.item.ilvl * 1.1) * (loot.item.rarity === 'rare' ? 2.2 : loot.item.rarity === 'magic' ? 1.4 : 1.0) * (1 + petDef.goldBonus / 100));
 STATE.gold += gGain;
 STATE.pet.statsSalvaged++;
 STATE.pet.statsGoldEarned += gGain;
 if (Math.random() < (STATE.pet.activeId === 'dragon' ? 0.45 : 0.22)) {
 STATE.currencies.alteration++;
 }
 spawnFloatText(loot.x, loot.y - 12, `♻ 萌宠拆解 +${gGain}G`, '#86efac', 11);
 return true;
 }

 if (loot.kind === 'gold') {
 STATE.gold += loot.amount;
 } else if (loot.kind === 'eventCoin') {
 STATE.eventCoins += loot.amount;
 spawnFloatText(loot.x, loot.y - 14, `🪙 +${loot.amount} 庆典币`, '#f472b6', 13);
 } else if (loot.kind === 'currency' || loot.kind === 'essence') {
 STATE.currencies[loot.cId] = (STATE.currencies[loot.cId] || 0) + loot.amount;
 spawnFloatText(loot.x, loot.y - 14, loot.name, '#67e8f9', 12);
 } else if (loot.kind === 'charm') {
 if (STATE.charmWheel.charmBag.length < 24) STATE.charmWheel.charmBag.push(loot.charm);
 spawnFloatText(loot.x, loot.y - 14, loot.name, loot.color, 12);
 } else if (loot.kind === 'gear') {
 if (STATE.bag.length >= 32) {
 if (!byPet) addLog('🎒 背包已满(32/32)！可在铁匠处批量拆解或开启萌宠自动分解[V]。', '#f87171');
 return false;
 }
 STATE.bag.push(loot.item);
 if (loot.item.rarity === 'unique') {
 addLog(`🌟 拾获传奇暗金装备：【${loot.item.name}】！`, '#fb923c');
 spawnFloatText(loot.x, loot.y - 20, `🌟 ${loot.item.name}`, '#fb923c', 14);
 }
 }
 if (byPet) STATE.pet.statsPicked++;
 return true;
}

function updatePet(dt) {
 const p = STATE.player;
 const pet = STATE.pet;
 const petDef = PET_COMPANIONS[pet.activeId] || PET_COMPANIONS.owl;

 let targetLoot = null;
 if (pet.enabled && !p.isDead && STATE.groundLoot.length > 0) {
 let bestD = petDef.radius;
 for (let i = 0; i < STATE.groundLoot.length; i++) {
 const l = STATE.groundLoot[i];
 const act = evaluatePetActionForLoot(l);
 if (act === 'ignore') continue;
 const dPlayer = Math.hypot(l.x - p.x, l.y - p.y);
 if (dPlayer <= petDef.radius) {
 const dPet = Math.hypot(l.x - pet.x, l.y - pet.y);
 if (dPet < bestD) { bestD = dPet; targetLoot = l; }
 }
 }
 }

 if (targetLoot) {
 const dx = targetLoot.x - pet.x, dy = targetLoot.y - pet.y;
 const d = Math.hypot(dx, dy);
 if (d < 22) {
 if (collectOrSalvageLoot(targetLoot, true)) {
 const idx = STATE.groundLoot.indexOf(targetLoot);
 if (idx >= 0) STATE.groundLoot.splice(idx, 1);
 }
 } else {
 pet.x += (dx / d) * petDef.speed * dt;
 pet.y += (dy / d) * petDef.speed * dt;
 }
 } else {
 // Orbit gently behind player
 const t = performance.now() * 0.0022;
 const goalX = p.x + Math.cos(t) * 42;
 const goalY = p.y + Math.sin(t) * 32 - 12;
 pet.x += (goalX - pet.x) * Math.min(1, dt * 5.5);
 pet.y += (goalY - pet.y) * Math.min(1, dt * 5.5);
 }
}

// Main Simulation Tick
function updateGame(dt) {
 const p = STATE.player;
 const s = STATE.derived;

 // Cooldowns & Buff Timers
 for (let i = 0; i < 4; i++) if (p.skillCds[i] > 0) p.skillCds[i] = Math.max(0, p.skillCds[i] - dt);
 if (p.dodgeCd > 0) p.dodgeCd = Math.max(0, p.dodgeCd - dt);
 if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
 if (p.eoTimer > 0) p.eoTimer = Math.max(0, p.eoTimer - dt);
 if (p.cocCdTimer > 0) p.cocCdTimer = Math.max(0, p.cocCdTimer - dt);
 STATE.flasks.forEach((f, idx) => {
 if (s.uniquesActive && s.uniquesActive.has('mageblood') && idx >= 2) { f.activeTimer = 9.9; return; }
 if (f.activeTimer > 0) f.activeTimer = Math.max(0, f.activeTimer - dt);
 });
 for (let i = p.hhBuffs.length - 1; i >= 0; i--) {
 p.hhBuffs[i].timer -= dt;
 if (p.hhBuffs[i].timer <= 0) p.hhBuffs.splice(i, 1);
 }

 // Halt combat & movement when Player IS DEAD!
 if (p.isDead) {
 updateParticlesAndTexts(dt);
 return;
 }

 // Regeneration (Fast inside Saluto Town Safe Zone!)
 if (STATE.zone.type === 'town') {
 p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.35 * dt);
 p.es = Math.min(p.maxEs, p.es + p.maxEs * 0.45 * dt);
 p.mp = Math.min(p.maxMp, p.mp + p.maxMp * 0.50 * dt);
 STATE.flasks.forEach(f => { f.charges = f.maxCharges; });
 } else {
 if (s.regenPct > 0) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * (s.regenPct / 100) * dt);
 p.mp = Math.min(p.maxMp, p.mp + (8 + p.maxMp * 0.035) * dt);
 if (p.esRechargeDelay > 0) p.esRechargeDelay -= dt;
 else if (p.es < p.maxEs) p.es = Math.min(p.maxEs, p.es + p.maxEs * 0.22 * dt);
 }

 // Pure WASD 8-Way Movement (Decoupled from Mouse Casting!)
 const anyModalOpen = document.querySelector('.modal-panel.open') !== null;
 if (!anyModalOpen) {
 if (p.dodgeTimer > 0) {
 p.dodgeTimer -= dt;
 p.x = clampArena(p.x + p.dodgeDx * 540 * dt);
 p.y = clampArena(p.y + p.dodgeDy * 540 * dt);
 } else {
 let mx = (INPUT.keys['KeyD'] ? 1 : 0) - (INPUT.keys['KeyA'] ? 1 : 0);
 let my = (INPUT.keys['KeyS'] ? 1 : 0) - (INPUT.keys['KeyW'] ? 1 : 0);
 if (mx !== 0 || my !== 0) {
 p.walkTargetNpc = null;
 const len = Math.hypot(mx, my);
 const spd = 215 * (1 + s.moveSpd / 100);
 p.x = clampArena(p.x + (mx / len) * spd * dt);
 p.y = clampArena(p.y + (my / len) * spd * dt);
 }
 }
 if (INPUT.lmbDown) castSlotSkill(0);
 if (INPUT.rmbDown) castSlotSkill(1);
 }

 // Blade Vortex Orbiting Blades Tick
 if (p.bvStacks > 0 && p.bvTimer > 0) {
 p.bvTimer -= dt;
 p._bvTick = (p._bvTick || 0) - dt;
 if (p._bvTick <= 0) {
 p._bvTick = 0.24;
 const bvProf = getHexSkillProfile('bladeVortex');
 const r = 128 * (1 + s.areaPct / 100) * bvProf.areaMult;
 STATE.monsters.forEach(m => {
 if (Math.hypot(m.x - p.x, m.y - p.y) <= r + m.radius) {
 dealSkillDamageToMonster(m, bvProf, 0.35 + p.bvStacks * 0.08);
 }
 });
 }
 if (p.bvTimer <= 0) p.bvStacks = 0;
 }

 // Ground Effects (Frost Vortex, Toxic Rain Pods)
 for (let i = STATE.groundEffects.length - 1; i >= 0; i--) {
 const g = STATE.groundEffects[i];
 g.life -= dt;
 g.tickCd -= dt;
 if (g.tickCd <= 0) {
 g.tickCd = 0.32;
 STATE.monsters.forEach(m => {
 if (Math.hypot(m.x - g.x, m.y - g.y) <= g.r + m.radius) dealSkillDamageToMonster(m, g.prof, g.dmgScale);
 });
 }
 if (g.life <= 0) STATE.groundEffects.splice(i, 1);
 }

 // Projectiles Update (with Nimis Returning Projectiles!)
 for (let i = STATE.projectiles.length - 1; i >= 0; i--) {
 const pr = STATE.projectiles[i];
 pr.life -= dt;
 pr.x += pr.vx * dt;
 pr.y += pr.vy * dt;

 if (pr.isEnemyProj) {
 if (Math.hypot(pr.x - p.x, pr.y - p.y) < p.radius + 8) {
 applyDamageToPlayer(pr.mobName, '远程秘弹', pr.elem, pr.dmg);
 STATE.projectiles.splice(i, 1);
 continue;
 }
 } else {
 for (let j = 0; j < STATE.monsters.length; j++) {
 const m = STATE.monsters[j];
 if (m.hp <= 0 || pr.hitSet.has(m.id)) continue;
 if (Math.hypot(pr.x - m.x, pr.y - m.y) <= m.radius + 10) {
 pr.hitSet.add(m.id);
 if (pr.explodeRadius > 0) {
 addRingVisual(pr.x, pr.y, pr.explodeRadius, '#fb7185', 0.25);
 STATE.monsters.forEach( splash => {
 if (Math.hypot(splash.x - pr.x, splash.y - pr.y) <= pr.explodeRadius + splash.radius) {
 dealSkillDamageToMonster(splash, pr.prof, pr.dmgScale);
 }
 });
 } else {
 dealSkillDamageToMonster(m, pr.prof, pr.dmgScale);
 }
 if (pr.pierceLeft > 0) {
 pr.pierceLeft--;
 } else {
 pr.life = -1;
 break;
 }
 }
 }
 if (pr.life <= 0.1 && !pr.returned && s.uniquesActive.has('nimisRing')) {
 pr.returned = true;
 pr.life = 0.75;
 pr.hitSet.clear();
 const ang = Math.atan2(p.y - pr.y, p.x - pr.x);
 const spd = Math.hypot(pr.vx, pr.vy);
 pr.vx = Math.cos(ang) * spd;
 pr.vy = Math.sin(ang) * spd;
 }
 }
 if (pr.life <= 0) STATE.projectiles.splice(i, 1);
 }

 // Update Monsters & Raid Boss Mechanics
 for (let i = STATE.monsters.length - 1; i >= 0; i--) {
 const m = STATE.monsters[i];
 if (m.hp <= 0) { STATE.monsters.splice(i, 1); continue; }
 if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);
 if (m.chillTimer > 0) m.chillTimer -= dt;
 if (m.shockTimer > 0) m.shockTimer -= dt;
 if (m.curseTimer > 0) m.curseTimer -= dt;
 if (m.bleedTimer > 0) {
 m.bleedTimer -= dt;
 // Only apply legacy bleed tick if dynamic v4/v5 bleedDps is absent (prevents double bleed!)
 if (!m.bleedDps) {
 m.hp -= Math.max(1, Math.round((18 + s.atkMax * 0.4) * (m.bleedStacks || 1) * dt));
 if (m.hp <= 0 && !m.isDummy) { handleMonsterKill(m); STATE.monsters.splice(i, 1); continue; }
 }
 if (m.bleedTimer <= 0) m.bleedStacks = 0;
 }
 if (m.stunnedTimer > 0) { m.stunnedTimer -= dt; continue; }
 if (m.isDummy) continue;

 // Colossal Descent Raid Boss AI (Distinct Signature Attacks + Wipe Cast + Safe Dome!)
 if (m.isRaidBoss) {
 if (m.wipeCastTimer > 0) {
 m.wipeCastTimer -= dt;
 if (m.wipeCastTimer <= 0) {
 const inSafe = m.safeDome && Math.hypot(p.x - m.safeDome.x, p.y - m.safeDome.y) <= m.safeDome.r;
 addRingVisual(m.x, m.y, 680, m.color || '#ef4444', 0.62);
 if (typeof addScreenShake === 'function') addScreenShake(12);
 if (typeof SOUND_ENGINE !== 'undefined') SOUND_ENGINE.chime('stagger');
 if (inSafe) {
 spawnFloatText(p.x, p.y - 28, '🛡 圣光护罩庇护免疫灭团技！', '#fde047', 15);
 } else {
 const wipeElem = m.raidId === 'magroth' ? '火焰' : m.raidId === 'celene' ? '冰霜' : '混沌';
 applyDamageToPlayer(m.name, '灭世审判大招(未破韧且未入护罩)', wipeElem, m.dmg * 5.2);
 }
 m.safeDome = null;
 m.wipeCooldown = 12.5;
 }
 continue;
 }
 m.wipeCooldown -= dt;
 if (m.wipeCooldown <= 0) {
 m.wipeCastTimer = 5.2;
 const da = Math.random() * Math.PI * 2;
 m.safeDome = { x: clampArena(m.x + Math.cos(da) * 230), y: clampArena(m.y + Math.sin(da) * 210), r: 80 };
 const wipeTitle = m.raidId === 'magroth' ? '灭世熔核咆哮'
 : m.raidId === 'vilam' ? '次元坍缩审判'
 : m.raidId === 'celene' ? '绝对零度星陨审判'
 : '蚀日龙息灭世吐息';
 addLog(`⚠️ 【高危预警】${m.name} 正在蓄力【${wipeTitle}】（5.2秒）！请迅速集火打满紫色破韧条打断，或躲入金色圣光护罩！`, '#fb923c');
 continue;
 }
 m.slamTimer -= dt;
 if (m.slamTimer <= 0) {
 const aimToP = Math.atan2(p.y - m.y, p.x - m.x);
 if (m.raidId === 'celene') {
 // Celene: 10-way spiral frost lance + chilling nova ring
 m.slamTimer = 2.75;
 addRingVisual(m.x, m.y, 240, '#38bdf8', 0.42);
 for (let k = 0; k < 10; k++) {
 const a = (Math.PI * 2 * k) / 10 + performance.now() * 0.0022;
 STATE.projectiles.push({ isEnemyProj: true, mobName: m.name, elem: '冰霜', dmg: m.dmg * 1.05, x: m.x, y: m.y, vx: Math.cos(a)*315, vy: Math.sin(a)*315, color: '#38bdf8', life: 2.5 });
 }
 } else if (m.raidId === 'karthus') {
 // Karthus: Targeted 5-way eclipse dragon breath cone + 6-way chaos ring
 m.slamTimer = 2.6;
 addRingVisual(m.x, m.y, 260, '#f43f5e', 0.4);
 if (typeof addScreenShake === 'function') addScreenShake(4.5);
 for (let k = -2; k <= 2; k++) {
 const a = aimToP + k * 0.22;
 STATE.projectiles.push({ isEnemyProj: true, mobName: m.name, elem: '混沌', dmg: m.dmg * 1.25, x: m.x, y: m.y, vx: Math.cos(a)*355, vy: Math.sin(a)*355, color: '#f43f5e', life: 2.2 });
 }
 for (let k = 0; k < 6; k++) {
 const a = (Math.PI * 2 * k) / 6 + aimToP;
 STATE.projectiles.push({ isEnemyProj: true, mobName: m.name, elem: '火焰', dmg: m.dmg * 0.95, x: m.x, y: m.y, vx: Math.cos(a)*245, vy: Math.sin(a)*245, color: '#fb923c', life: 2.6 });
 }
 } else if (m.raidId === 'vilam') {
 // Vilam: Rotating cross void beams + 4 aimed dark orbs
 m.slamTimer = 2.9;
 addRingVisual(m.x, m.y, 210, '#c084fc', 0.35);
 for (let k = 0; k < 8; k++) {
 const a = (Math.PI * 2 * k) / 8 + performance.now() * 0.0014;
 STATE.projectiles.push({ isEnemyProj: true, mobName: m.name, elem: '混沌', dmg: m.dmg * 1.15, x: m.x, y: m.y, vx: Math.cos(a)*305, vy: Math.sin(a)*305, color: '#c084fc', life: 2.5 });
 }
 } else {
 // Magroth: 8-way magma ring + fiery slam
 m.slamTimer = 3.0;
 addRingVisual(m.x, m.y, 220, '#f97316', 0.38);
 if (typeof addScreenShake === 'function') addScreenShake(4);
 for (let k = 0; k < 8; k++) {
 const a = (Math.PI * 2 * k) / 8 + performance.now() * 0.001;
 STATE.projectiles.push({ isEnemyProj: true, mobName: m.name, elem: '火焰', dmg: m.dmg * 1.15, x: m.x, y: m.y, vx: Math.cos(a)*290, vy: Math.sin(a)*290, color: '#f97316', life: 2.4 });
 }
 }
 }
 }

 const dx = p.x - m.x, dy = p.y - m.y;
 const dist = Math.hypot(dx, dy) || 1;
 const chillMult = m.chillTimer > 0 ? 0.65 : 1.0;
 const moveSpd = (m.spd || 85) * chillMult;

 if (m.ranged && dist < 340 && dist > 160) {
 // Hold range & fire
 } else if (dist > m.radius + p.radius + 6) {
 m.x += (dx / dist) * moveSpd * dt;
 m.y += (dy / dist) * moveSpd * dt;
 }

 m.atkCd = (m.atkCd || 0.8) - dt;
 if (m.atkCd <= 0) {
 if (m.ranged && dist < 430) {
 m.atkCd = 1.65;
 STATE.projectiles.push({ isEnemyProj: true, mobName: m.name, elem: m.elem, dmg: m.dmg, x: m.x, y: m.y, vx: (dx/dist)*310, vy: (dy/dist)*310, color: m.color, life: 1.8 });
 } else if (dist <= m.radius + p.radius + 26) {
 m.atkCd = 1.15;
 if (m.isRare && STATE.flasks[2].autoMode === 'onElite') { useFlask(2); useFlask(3); }
 applyDamageToPlayer(m.name, '凶猛重击', m.elem || '物理', m.dmg);
 }
 }
 }

 // Update Companion Pet Auto-Loot & Auto-Salvage!
 updatePet(dt);

 if (typeof updatePersistentBdEntities === 'function') updatePersistentBdEntities(dt);
 updateParticlesAndTexts(dt);
}

function updateParticlesAndTexts(dt) {
 for (let i = STATE.particles.length - 1; i >= 0; i--) {
 const pt = STATE.particles[i];
 pt.life -= dt;
 if (pt.kind === 'spark') {
 pt.x += (pt.vx || 0) * dt;
 pt.y += (pt.vy || 0) * dt;
 pt.vx *= 0.92;
 pt.vy *= 0.92;
 }
 if (pt.life <= 0) STATE.particles.splice(i, 1);
 }
 for (let i = STATE.floatTexts.length - 1; i >= 0; i--) {
 const ft = STATE.floatTexts[i];
 ft.life -= dt;
 ft.y += ft.vy * dt;
 if (ft.life <= 0) STATE.floatTexts.splice(i, 1);
 }
}

// Find Nearest Town NPC, Physical Map Portal, Shrine or Strongbox for [F] Interaction
function findNearestInteractive() {
 const p = STATE.player;
 if (p.isDead) return null;
 let best = null, bestD = 115;

 if (STATE.zone.type === 'town') {
 // Check 6 Physical Map Portals around Chaos Statue first!
 if (STATE.savedDungeon && STATE.savedDungeon.portalsLeft > 0) {
 const portals = getTownPortalCoords(STATE.savedDungeon.portalsLeft, STATE.savedDungeon.portalsMax);
 portals.forEach((pt, idx) => {
 const d = Math.hypot(p.x - pt.x, p.y - pt.y);
 if (d < 68 && d < bestD) {
 bestD = d;
 best = { type: 'portal', label: `[F / 点击] 踏入异界传送门 (${STATE.savedDungeon.zoneSnap.name} · 剩余 ${STATE.savedDungeon.portalsLeft}/6)`, x: pt.x, y: pt.y };
 }
 });
 }
 SALUTO_TOWN_NPCS.forEach(npc => {
 const d = Math.hypot(p.x - npc.x, p.y - npc.y);
 if (d < 105 && d < bestD) {
 bestD = d;
 best = { type: 'npc', npc, label: `[F / 点击] 交谈 · ${npc.ico} ${npc.name} (${npc.role})`, x: npc.x, y: npc.y };
 }
 });
 } else {
 STATE.interactables.forEach(ob => {
 if (ob.used) return;
 const d = Math.hypot(p.x - ob.x, p.y - ob.y);
 if (d < 95 && d < bestD) {
 bestD = d;
 best = { type: 'worldObj', ob, label: `[F / 点击] 开启 ${ob.name}`, x: ob.x, y: ob.y };
 }
 });
 }
 return best;
}

function getTownPortalCoords(left, max = 6) {
 const cx = 0, cy = -235, r = 98;
 const arr = [];
 for (let i = 0; i < left; i++) {
 const a = (-Math.PI / 2) + (Math.PI * 2 * i) / max;
 arr.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.78 });
 }
 return arr;
}

function interactNearestObject() {
 const near = findNearestInteractive();
 if (!near) return;
 if (near.type === 'portal') {
 consumePortalAndEnterDungeon();
 } else if (near.type === 'npc') {
 openStationedNpcService(near.npc);
 } else if (near.type === 'worldObj') {
 const ob = near.ob;
 ob.used = true;
 if (ob.kind === 'shrine') {
 STATE.player.hhBuffs.push({ name: '神龛神威', timer: 30.0 });
 STATE.player.hhBuffs.push({ name: '神龛极速', timer: 30.0 });
 recomputeStats();
 addLog('⛩️ 激活【流放神速暴击神龛】！获得 30 秒巨额伤害与行动加速！', '#fde047');
 } else if (ob.kind === 'strongbox') {
 spawnMonsterLoot({ x: ob.x, y: ob.y, isBoss: true, isRare: true });
 addLog('🧰 开启【异界暗金秘宝箱】，爆出丰厚通货、庆典徽记与高阶装备！', '#fb923c');
 }
 }
}

function executeNewBdSkill(prof, ox, oy, tx, ty, dmgScale = 1.0) {
 const def = prof.def;
 const s = STATE.derived;
 const awk = prof.awkObj || {};
 const areaScale = (1 + s.areaPct / 100) * prof.areaMult;
 STATE.player.swingTimer = 0.24;

 if (def.id === 'summonArmy') {
 const maxMinions = 6 + (s.extraMinion || 0) + (awk.extraMinions || 0) + (STATE.sanctum.unlockedAscNodes.has('ne_1') ? 3 : 0) + (s.keystones.has('ks_necromantic_aegis') ? 2 : 0);
 while (STATE.minions.length < maxMinions) {
 const idx = STATE.minions.length;
 const a = (Math.PI * 2 * idx) / Math.max(1, maxMinions);
 const isTitan = awk.golemLord && idx === 0;
 const isMage = !isTitan && (awk.mageMode || idx % 2 === 1);
 STATE.minions.push({
 uid: nextUid(), x: ox + Math.cos(a) * 65, y: oy + Math.sin(a) * 65,
 kind: isTitan ? 'titan' : (isMage ? 'mage' : 'warrior'),
 atkCd: Math.random() * 0.3, prof
 });
 }
 STATE.minions.forEach(m => { m.frenzyTimer = 6.0; m.prof = prof; });
 addRingVisual(ox, oy, 135, '#4ade80', 0.28);
 spawnFloatText(ox, oy - 36, `💀 亡灵军团集结 (${STATE.minions.length}只)!`, '#86efac', 13);
 return true;
 }

 if (def.id === 'ancestralTotem') {
 const maxTotems = 3 + (s.extraTotem || 0) + (awk.extraTotem || 0) + (STATE.sanctum.unlockedAscNodes.has('hi_1') ? 2 : 0) + (s.keystones.has('ks_ancestral_bond') ? 2 : 0);
 const countToPlace = awk.ballista ? 2 : 1;
 for (let c = 0; c < countToPlace; c++) {
 const offX = c === 0 ? 0 : (Math.random() - 0.5) * 58;
 const offY = c === 0 ? 0 : (Math.random() - 0.5) * 58;
 const px = clampArena(tx + offX), py = clampArena(ty + offY);
 STATE.totems.push({
 uid: nextUid(), x: px, y: py, life: 12.0, maxLife: 12.0,
 atkCd: 0.12, ballista: !!awk.ballista, beamLink: !!awk.beamLink, prof
 });
 while (STATE.totems.length > maxTotems) STATE.totems.shift();
 addRingVisual(px, py, 75, '#fb923c', 0.28);
 }
 return true;
 }

 if (def.id === 'righteousFire') {
 STATE.player.rfActive = !STATE.player.rfActive;
 STATE.player.rfProf = prof;
 const rad = def.radius * areaScale;
 addRingVisual(ox, oy, rad, '#f97316', 0.35);
 spawnFloatText(ox, oy - 38, STATE.player.rfActive ? '☀️ 神圣正义之火 · 开启!' : '☀️ 正义之火 · 熄灭', '#fdba74', 14);
 if (STATE.player.rfActive) {
 STATE.monsters.forEach(m => {
 if (Math.hypot(m.x - ox, m.y - oy) <= rad + m.radius) dealSkillDamageToMonster(m, prof, 1.15);
 });
 }
 return true;
 }

 if (def.id === 'flickerStrike') {
 let candidates = STATE.monsters.filter(m => m.hp > 0 && Math.hypot(m.x - tx, m.y - ty) < 430);
 if (candidates.length === 0) candidates = STATE.monsters.filter(m => m.hp > 0 && Math.hypot(m.x - ox, m.y - oy) < 460);
 if (candidates.length === 0) return true;
 const target = candidates[Math.floor(Math.random() * candidates.length)];
 const slashAng = Math.random() * Math.PI * 2;
 addBeamVisual(ox, oy, target.x, target.y, '#fde047');
 STATE.player.x = clampArena(target.x + Math.cos(slashAng) * 34);
 STATE.player.y = clampArena(target.y + Math.sin(slashAng) * 34);
 STATE.player.invulnTimer = Math.max(STATE.player.invulnTimer, 0.14);
 const rad = def.radius * areaScale;
 addRingVisual(target.x, target.y, rad, '#facc15', 0.22);
 STATE.monsters.forEach(m => {
 if (Math.hypot(m.x - target.x, m.y - target.y) <= rad + m.radius) {
 dealSkillDamageToMonster(m, prof, dmgScale * 1.15);
 }
 });
 return true;
 }

 if (def.id === 'stormBrand') {
 const maxBrands = 5 + (s.extraBrand || 0) + (awk.extraBrand || 0) + (STATE.sanctum.unlockedAscNodes.has('hi_4') ? 1 : 0);
 if (awk.recallBurst && STATE.brands.length >= maxBrands) {
 STATE.brands.forEach(b => {
 b.x = ox + (Math.random() - 0.5) * 65;
 b.y = oy + (Math.random() - 0.5) * 65;
 addRingVisual(b.x, b.y, 120, '#38bdf8', 0.25);
 });
 }
 STATE.brands.push({
 uid: nextUid(), x: clampArena(tx), y: clampArena(ty),
 hostId: null, life: 8.5, tickCd: 0.08, prof
 });
 while (STATE.brands.length > maxBrands) STATE.brands.shift();
 addRingVisual(tx, ty, 68, '#38bdf8', 0.24);
 return true;
 }

 return false;
}

function updatePersistentBdEntities(dt) {
 const p = STATE.player;
 const s = STATE.derived;
 if (p.isDead) return;
 if (p.swingTimer > 0) p.swingTimer = Math.max(0, p.swingTimer - dt);

 // 0. Walk-to-NPC Auto-Runner in Saluto Haven
 if (p.walkTargetNpc && STATE.zone.type === 'town') {
 const npc = p.walkTargetNpc;
 const dx = npc.x - p.x, dy = npc.y - p.y;
 const dist = Math.hypot(dx, dy);
 if (dist <= 96) {
 p.walkTargetNpc = null;
 openStationedNpcService(npc);
 } else {
 const spd = 275 * (1 + (s.moveSpd || 0) / 100);
 p.x += (dx / dist) * spd * dt;
 p.y += (dy / dist) * spd * dt;
 p.facing = dx >= 0 ? 1 : -1;
 }
 }

 // Clear minions/totems/brands if no hostile/dummy targets or handle idle follow
 const liveMons = STATE.monsters.filter(m => m.hp > 0);

 // 1. Righteous Fire Persistent Solar Burn Aura
 if (p.rfActive) {
 if (STATE.zone.type === 'town' && liveMons.every(m => Math.hypot(m.x - p.x, m.y - p.y) > 260)) {
 // Safe idle shimmer in town plaza without self-drain
 } else {
 p._rfTick = (p._rfTick || 0) - dt;
 if (p._rfTick <= 0) {
 p._rfTick = 0.25;
 const prof = p.rfProf || getHexSkillProfile('righteousFire');
 const awk = prof.awkObj || {};
 const rad = 168 * (1 + s.areaPct / 100) * prof.areaMult * (awk.radMult || 1);
 const poolBonus = 1 + ((p.maxHp + p.maxEs) / 2800) * (awk.hpScale || 1);
 liveMons.forEach(m => {
 if (Math.hypot(m.x - p.x, m.y - p.y) <= rad + m.radius) {
 dealSkillDamageToMonster(m, prof, 0.55 * poolBonus);
 }
 });
 }
 }
 }

 // 2. Minion Army AI (Follow Player + Aggressive Charge & Attack)
 for (let i = STATE.minions.length - 1; i >= 0; i--) {
 const mn = STATE.minions[i];
 if (mn.frenzyTimer > 0) mn.frenzyTimer -= dt;
 mn.atkCd -= dt;
 let target = null, bestD = 430;
 liveMons.forEach(m => {
 const d = Math.hypot(m.x - p.x, m.y - p.y);
 if (d < bestD) { bestD = d; target = m; }
 });
 if (target) {
 const dx = target.x - mn.x, dy = target.y - mn.y, d = Math.hypot(dx, dy) || 1;
 const desiredRange = mn.kind === 'mage' ? 175 : 38;
 if (d > desiredRange) {
 const mSpd = (mn.frenzyTimer > 0 ? 340 : 270);
 mn.x += (dx / d) * mSpd * dt;
 mn.y += (dy / d) * mSpd * dt;
 }
 if (mn.atkCd <= 0 && d <= desiredRange + 42) {
 mn.atkCd = mn.kind === 'titan' ? 0.62 : 0.44;
 const prof = mn.prof || getHexSkillProfile('summonArmy');
 if (mn.kind === 'mage') {
 spawnProjectile(mn.x, mn.y, dx / d, dy / d, prof, 460, 2, '#67e8f9', 0.78);
 } else {
 if (mn.kind === 'titan') addRingVisual(target.x, target.y, 95, '#4ade80', 0.22);
 dealSkillDamageToMonster(target, prof, mn.kind === 'titan' ? 1.55 : 0.85);
 }
 }
 } else {
 const ang = (Math.PI * 2 * i) / Math.max(1, STATE.minions.length) + performance.now() * 0.0008;
 const fx = p.x + Math.cos(ang) * 68, fy = p.y + Math.sin(ang) * 58;
 mn.x += (fx - mn.x) * Math.min(1, dt * 5);
 mn.y += (fy - mn.y) * Math.min(1, dt * 5);
 }
 }

 // 3. Ancestral Siege Totems AI
 for (let i = STATE.totems.length - 1; i >= 0; i--) {
 const tt = STATE.totems[i];
 tt.life -= dt;
 if (tt.life <= 0) { STATE.totems.splice(i, 1); continue; }
 tt.atkCd -= dt;
 if (tt.atkCd <= 0 && liveMons.length > 0) {
 let target = null, bestD = 360;
 liveMons.forEach(m => {
 const d = Math.hypot(m.x - tt.x, m.y - tt.y);
 if (d < bestD) { bestD = d; target = m; }
 });
 if (target) {
 tt.atkCd = 0.46 / (STATE.sanctum.unlockedAscNodes.has('hi_1') ? 1.2 : 1.0);
 const prof = tt.prof || getHexSkillProfile('ancestralTotem');
 if (tt.ballista) {
 const dx = target.x - tt.x, dy = target.y - tt.y, d = Math.hypot(dx, dy) || 1;
 spawnProjectile(tt.x, tt.y, dx / d, dy / d, prof, 540, 3, '#fb923c', 0.88);
 } else {
 addRingVisual(tt.x, tt.y, 148, '#fb923c', 0.24);
 liveMons.forEach(m => {
 if (Math.hypot(m.x - tt.x, m.y - tt.y) <= 152 + m.radius) dealSkillDamageToMonster(m, prof, 0.95);
 });
 }
 }
 }
 }

 // 4. Arcane Storm Brands AI (Auto-Attach & Chain Hop on Kill)
 for (let i = STATE.brands.length - 1; i >= 0; i--) {
 const br = STATE.brands[i];
 br.life -= dt;
 if (br.life <= 0) { STATE.brands.splice(i, 1); continue; }
 let host = liveMons.find(m => m.id === br.hostId);
 if (!host) {
 let bestD = 320;
 liveMons.forEach(m => {
 const attachedCnt = STATE.brands.filter(x => x.hostId === m.id).length;
 const cap = s.keystones.has('ks_runebinder') ? 3 : 2;
 const d = Math.hypot(m.x - br.x, m.y - br.y);
 if (attachedCnt < cap && d < bestD) { bestD = d; host = m; }
 });
 if (host) br.hostId = host.id;
 }
 if (host) {
 br.x = host.x; br.y = host.y - host.radius - 8;
 br.tickCd -= dt;
 if (br.tickCd <= 0) {
 br.tickCd = STATE.sanctum.unlockedAscNodes.has('hi_4') ? 0.26 : 0.34;
 const prof = br.prof || getHexSkillProfile('stormBrand');
 dealSkillDamageToMonster(host, prof, 0.82);
 const second = liveMons.find(m => m.id !== host.id && Math.hypot(m.x - host.x, m.y - host.y) < 210);
 if (second) {
 addBeamVisual(host.x, host.y, second.x, second.y, '#38bdf8');
 dealSkillDamageToMonster(second, prof, 0.62);
 }
 }
 }
 }
}

const _origCollectLoot500 = collectOrSalvageLoot;
collectOrSalvageLoot = function(loot, byPet = false) {
 if (loot && loot.kind === 'gear' && loot.item && loot.item.rarity === 'unique') {
 STATE.uniqueVault[loot.item.uId] = loot.item;
 SOUND_ENGINE.chime('unique');
 if (STATE.bag.length >= 32) {
 if (byPet) STATE.pet.statsPicked++;
 addLog(`🌟🏛 拾获传奇暗金【${loot.item.name}】！（行囊已满，已自动存入无限传奇圣物宝库 [U]）`, '#fb923c');
 spawnFloatText(loot.x, loot.y - 20, `🌟圣物入库 ${loot.item.name}`, '#fb923c', 13);
 return true;
 }
 } else if (loot && (loot.kind === 'essence' || loot.kind === 'sacred')) {
 SOUND_ENGINE.chime('sacred');
 }
 return _origCollectLoot500(loot, byPet);
};

function trySafeTriggerSkill(skillId, ox, oy, tx, ty, dmgScale = 0.85) {
 if (_TRIGGER_DEPTH >= 1 || !skillId || !ACTIVE_SKILLS[skillId] || STATE.player.isDead) return;
 _TRIGGER_DEPTH++;
 try {
 const tProf = getHexSkillProfile(skillId);
 executeSkillEffect(tProf, ox, oy, tx, ty, dmgScale);
 } catch (err) {
 console.warn('[Trigger Guard]', err);
 } finally {
 _TRIGGER_DEPTH--;
 }
}

const _origExecNewBd29 = executeNewBdSkill;
executeNewBdSkill = function(prof, ox, oy, tx, ty, dmgScale = 1.0) {
 const def = prof.def;
 const s = STATE.derived;
 const p = STATE.player;
 const awk = prof.awkObj || {};
 const areaScale = (1 + (s.areaPct || 0) / 100) * prof.areaMult;

 if (prof.useLifetap && _TRIGGER_DEPTH === 0 && STATE.zone.type !== 'town') {
 const hpCost = Math.min(18, Math.floor(p.hp * 0.02));
 if (p.hp > p.maxHp * 0.22 + hpCost) p.hp -= hpCost;
 }

 if (_TRIGGER_DEPTH === 0) {
 const nowSec = performance.now() * 0.001;
 if (prof.hasCwC && prof.cwcSpell && (nowSec - (p._lastCwcAt || 0)) >= prof.cwcCd) {
 p._lastCwcAt = nowSec;
 trySafeTriggerSkill(prof.cwcSpell, ox, oy, tx, ty, 0.88);
 }
 if (prof.hasManaforged && prof.manaforgedSkill && (nowSec - (p._lastMfAt || 0)) >= 0.36) {
 p._lastMfAt = nowSec;
 trySafeTriggerSkill(prof.manaforgedSkill, ox, oy, tx, ty, 0.85);
 }
 }

 if (prof.isSpellTotem && _TRIGGER_DEPTH === 0 && !def.tags.includes('图腾')) {
 const maxTotems = 3 + (s.extraTotem || 0) + (prof.extraTotemsFromSupp || 0) + (STATE.sanctum.unlockedAscNodes.has('hi_1') ? 2 : 0) + (s.keystones.has('ks_ancestral_bond') ? 2 : 0);
 const px = clampArena(tx), py = clampArena(ty);
 STATE.totems.push({
 uid: nextUid(), x: px, y: py, life: 12.0, maxLife: 12.0,
 atkCd: 0.15, spellTotemSkill: def.id, prof
 });
 while (STATE.totems.length > maxTotems) STATE.totems.shift();
 addRingVisual(px, py, 76, def.color || '#60a5fa', 0.26);
 spawnFloatText(px, py - 28, `🗿 ${def.name}图腾`, '#93c5fd', 12);
 return true;
 }

 if (['summonArmy', 'ancestralTotem', 'righteousFire', 'flickerStrike', 'stormBrand'].includes(def.id)) {
 return _origExecNewBd29(prof, ox, oy, tx, ty, dmgScale);
 }

 const aimAng = (tx === ox && ty === oy) ? 0 : Math.atan2(ty - oy, tx - ox);

 if (def.id === 'shieldThrow') {
 const eqOff = STATE.equipment.offhand;
 const shBonus = eqOff ? ((eqOff.baseStat.armor || 0) + (eqOff.baseStat.es || 0)) * 0.0025 : 0.25;
 spawnProjectile(ox, oy, Math.cos(aimAng), Math.sin(aimAng), prof, 610, 1 + prof.pierce, '#38bdf8', dmgScale * (1 + shBonus), 95);
 const shardCnt = awk.shards || 6;
 for (let i = 0; i < shardCnt; i++) {
 const a = aimAng + ((i - (shardCnt - 1) * 0.5) * 0.22);
 const pr = { x: ox, y: oy, ox, oy, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, prof, pierceLeft: 2, color: '#67e8f9', dmgScale: dmgScale * 0.55, explodeRadius: 0, life: 0.95, hitSet: new Set(), returned: !prof.returnProj };
 if (STATE.projectiles.length < 90) STATE.projectiles.push(pr);
 }
 return true;
 }

 if (def.id === 'tempestShield') {
 const rad = def.radius * areaScale;
 p._tempestBuffTimer = 8.0;
 addRingVisual(ox, oy, rad, '#67e8f9', 0.32);
 STATE.monsters.forEach(m => {
 if (m.hp > 0 && Math.hypot(m.x - ox, m.y - oy) <= rad + m.radius) {
 m.shockTimer = 4.0;
 dealSkillDamageToMonster(m, prof, dmgScale * 1.15);
 }
 });
 return true;
 }

 if (def.id === 'reapScythe') {
 p._bloodCharges = Math.min(5, (p._bloodCharges || 0) + 1);
 const bloodMult = 1 + p._bloodCharges * 0.12;
 const cx = clampArena(ox + Math.cos(aimAng) * 85), cy = clampArena(oy + Math.sin(aimAng) * 85);
 const rad = def.radius * areaScale;
 addRingVisual(cx, cy, rad, '#e11d48', 0.30);
 STATE.monsters.forEach(m => {
 if (m.hp > 0 && Math.hypot(m.x - cx, m.y - cy) <= rad + m.radius) {
 m.bleedStacks = Math.min(8, (m.bleedStacks || 0) + 2);
 m.bleedTimer = 4.5;
 dealSkillDamageToMonster(m, prof, dmgScale * bloodMult);
 }
 });
 return true;
 }

 if (def.id === 'manastorm') {
 const cx = clampArena(tx), cy = clampArena(ty);
 const rad = def.radius * areaScale;
 const mpBonus = 1 + Math.min(2.5, (p.maxMp || 200) / 650);
 addRingVisual(cx, cy, rad, '#3b82f6', 0.30);
 STATE.monsters.forEach(m => {
 if (m.hp > 0 && Math.hypot(m.x - cx, m.y - cy) <= rad + m.radius) {
 if (awk.pull && !m.isDummy && !m.isRaidBoss) {
 m.x += (cx - m.x) * 0.22; m.y += (cy - m.y) * 0.22;
 }
 m.shockTimer = 4.0;
 dealSkillDamageToMonster(m, prof, dmgScale * mpBonus);
 }
 });
 if (awk.vortex && STATE.groundEffects.length < 24) {
 STATE.groundEffects.push({ x: cx, y: cy, r: rad * 0.85, life: 2.5, tickCd: 0.28, prof, dmgScale: 0.48 * mpBonus, color: 'rgba(59,130,246,0.22)' });
 }
 return true;
 }

 if (def.id === 'darkPact') {
 const rad = def.radius * areaScale;
 const centers = STATE.minions.length > 0 ? STATE.minions.slice(0, 4).map(mn => ({ x: mn.x, y: mn.y })) : [{ x: ox, y: oy }];
 centers.forEach(c => {
 addRingVisual(c.x, c.y, rad * 0.85, '#a855f7', 0.28);
 STATE.monsters.forEach(m => {
 if (m.hp > 0 && Math.hypot(m.x - c.x, m.y - c.y) <= rad * 0.85 + m.radius) {
 dealSkillDamageToMonster(m, prof, dmgScale * (1 + (p.maxHp || 1000) / 4500));
 }
 });
 });
 return true;
 }

 if (def.id === 'spectralHelix') {
 const cnt = (def.projCount || 2) + prof.extraProj + (s.extraProj || 0);
 for (let i = 0; i < Math.min(8, cnt); i++) {
 const a = aimAng + (Math.PI * 2 * i) / Math.max(1, cnt);
 spawnProjectile(ox, oy, Math.cos(a), Math.sin(a), prof, 440, 8, '#cbd5e1', dmgScale * 0.92, 0);
 }
 addRingVisual(ox, oy, 115 * areaScale, '#e2e8f0', 0.24);
 STATE.monsters.forEach(m => {
 if (m.hp > 0 && Math.hypot(m.x - ox, m.y - oy) <= 130 * areaScale + m.radius) {
 dealSkillDamageToMonster(m, prof, dmgScale);
 }
 });
 return true;
 }

 if (def.id === 'lightningArrow' || def.id === 'iceSpear' || def.id === 'soulrend') {
 const cnt = Math.min(14, (def.projCount || 3) + prof.extraProj + (s.extraProj || 0));
 const spread = cnt > 1 ? Math.min(0.85, 0.10 * cnt) : 0;
 for (let i = 0; i < cnt; i++) {
 const off = cnt === 1 ? 0 : -spread * 0.5 + (spread * i) / (cnt - 1);
 const a = aimAng + off;
 spawnProjectile(ox, oy, Math.cos(a), Math.sin(a), prof, def.id === 'soulrend' ? 480 : 650, 2 + prof.pierce + (s.pierce || 0), def.color, dmgScale, def.id === 'lightningArrow' ? 88 : 0);
 }
 return true;
 }

 if (def.id === 'tornadoShot') {
 const cx = clampArena(tx), cy = clampArena(ty);
 addBeamVisual(ox, oy, cx, cy, '#34d399');
 addRingVisual(cx, cy, 92 * areaScale, '#34d399', 0.26);
 const subCnt = awk.extraProj ? 12 : 8;
 for (let i = 0; i < subCnt; i++) {
 const a = (Math.PI * 2 * i) / subCnt + Math.random() * 0.15;
 spawnProjectile(cx, cy, Math.cos(a), Math.sin(a), prof, 560, 2 + prof.pierce, '#6ee7b7', dmgScale * 0.68, 0);
 }
 return true;
 }

 if (def.id === 'meteorVolley') {
 const drops = awk.radMult ? 5 : (awk.stag ? 1 : 3);
 const rad = def.radius * areaScale * (drops === 1 ? 1.35 : 0.85);
 for (let i = 0; i < drops; i++) {
 const mx = clampArena(tx + (drops === 1 ? 0 : (i - (drops - 1) * 0.5) * 52));
 const my = clampArena(ty + (drops === 1 ? 0 : ((i % 2) - 0.5) * 44));
 addRingVisual(mx, my, rad, '#f97316', 0.38);
 STATE.monsters.forEach(m => {
 if (m.hp > 0 && Math.hypot(m.x - mx, m.y - my) <= rad + m.radius) {
 dealSkillDamageToMonster(m, prof, dmgScale * (drops === 1 ? 1.55 : 0.78));
 }
 });
 }
 if (awk.vortex && STATE.groundEffects.length < 24) {
 STATE.groundEffects.push({ x: clampArena(tx), y: clampArena(ty), r: rad, life: 3.0, tickCd: 0.32, prof, dmgScale: 0.52, color: 'rgba(249,115,22,0.24)' });
 }
 return true;
 }

 if (def.id === 'plagueBearer') {
 p._plagueActive = !p._plagueActive;
 p._plagueProf = prof;
 const rad = def.radius * areaScale;
 addRingVisual(ox, oy, rad, '#4ade80', 0.32);
 spawnFloatText(ox, oy - 34, p._plagueActive ? '☣️ 瘟疫毒环 · 开启!' : '☣️ 瘟疫毒环 · 收敛', '#86efac', 13);
 STATE.monsters.forEach(m => {
 if (m.hp > 0 && Math.hypot(m.x - ox, m.y - oy) <= rad + m.radius) dealSkillDamageToMonster(m, prof, dmgScale);
 });
 return true;
 }

 if (def.id === 'skeletonMages' || def.id === 'carrionGolem') {
 const maxMinions = 6 + (s.extraMinion || 0) + (prof.extraMinionsFromSupp || 0) + (awk.extraMinions || 0) + (STATE.sanctum.unlockedAscNodes.has('ne_1') ? 3 : 0);
 const kind = def.id === 'carrionGolem' ? 'titan' : 'mage';
 while (STATE.minions.length < maxMinions) {
 const idx = STATE.minions.length;
 const a = (Math.PI * 2 * idx) / Math.max(1, maxMinions);
 STATE.minions.push({ uid: nextUid(), x: clampArena(ox + Math.cos(a) * 68), y: clampArena(oy + Math.sin(a) * 68), kind, atkCd: 0.15, prof });
 }
 STATE.minions.forEach(mn => { mn.kind = kind; mn.frenzyTimer = 7.0; mn.prof = prof; });
 addRingVisual(ox, oy, 130, def.color, 0.28);
 spawnFloatText(ox, oy - 34, `${def.ico} ${def.name} (${STATE.minions.length}只)!`, def.color, 13);
 return true;
 }

 if (def.id === 'shockwaveTotem' || def.id === 'glacialTotem') {
 const maxTotems = 3 + (s.extraTotem || 0) + (prof.extraTotemsFromSupp || 0) + (awk.extraTotem || 0) + (STATE.sanctum.unlockedAscNodes.has('hi_1') ? 2 : 0) + (s.keystones.has('ks_ancestral_bond') ? 2 : 0);
 const placeCnt = (prof.extraTotemsFromSupp > 0 || awk.extraTotem) ? 2 : 1;
 for (let c = 0; c < placeCnt; c++) {
 const px = clampArena(tx + (c === 0 ? 0 : 48)), py = clampArena(ty + (c === 0 ? 0 : -24));
 STATE.totems.push({
 uid: nextUid(), x: px, y: py, life: 12.0, maxLife: 12.0,
 atkCd: 0.14, ballista: def.id === 'glacialTotem', beamLink: !!awk.beamLink, prof
 });
 while (STATE.totems.length > maxTotems) STATE.totems.shift();
 addRingVisual(px, py, 85, def.color, 0.28);
 }
 return true;
 }

 if (def.id === 'penanceBrand' || def.id === 'wintertideBrand') {
 const maxBrands = 5 + (s.extraBrand || 0) + (prof.extraBrandsFromSupp || 0) + (awk.extraBrand || 0);
 const placeCnt = awk.extraBrand ? 2 : 1;
 for (let c = 0; c < placeCnt; c++) {
 STATE.brands.push({
 uid: nextUid(), x: clampArena(tx + c * 28), y: clampArena(ty),
 hostId: null, life: 9.0, tickCd: 0.10, prof
 });
 while (STATE.brands.length > maxBrands) STATE.brands.shift();
 }
 addRingVisual(clampArena(tx), clampArena(ty), 78, def.color, 0.25);
 return true;
 }

 if (def.id === 'consecratedPath') {
 const dist = Math.min(235, Math.hypot(tx - ox, ty - oy));
 p.x = clampArena(ox + Math.cos(aimAng) * dist);
 p.y = clampArena(oy + Math.sin(aimAng) * dist);
 const rad = def.radius * areaScale;
 addRingVisual(p.x, p.y, rad, '#fb923c', 0.36);
 p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.04));
 STATE.monsters.forEach(m => {
 if (m.hp > 0 && Math.hypot(m.x - p.x, m.y - p.y) <= rad + m.radius) {
 dealSkillDamageToMonster(m, prof, dmgScale * 1.18);
 }
 });
 return true;
 }

 if (def.id === 'divineIre') {
 const beamLen = 560;
 const ex = ox + Math.cos(aimAng) * beamLen, ey = oy + Math.sin(aimAng) * beamLen;
 addBeamVisual(ox, oy, ex, ey, '#fef08a');
 addRingVisual(ox, oy, 110 * areaScale, '#fde047', 0.26);
 const ux = Math.cos(aimAng), uy = Math.sin(aimAng);
 STATE.monsters.forEach(m => {
 if (m.hp <= 0) return;
 const vx = m.x - ox, vy = m.y - oy;
 const proj = Math.max(0, Math.min(beamLen, vx * ux + vy * uy));
 const perp = Math.hypot(vx - ux * proj, vy - uy * proj);
 if (perp <= 58 * areaScale + m.radius) {
 m.shockTimer = 4.5;
 dealSkillDamageToMonster(m, prof, dmgScale * 1.28);
 }
 });
 return true;
 }

 if (def.id === 'voidSphere') {
 const cx = clampArena(tx), cy = clampArena(ty);
 const rad = def.radius * areaScale;
 addRingVisual(cx, cy, rad, '#9333ea', 0.38);
 if (STATE.groundEffects.length < 24) {
 STATE.groundEffects.push({ x: cx, y: cy, r: rad, life: 3.5, tickCd: 0.28, prof, dmgScale: dmgScale * 0.62, pull: true, color: 'rgba(147,51,234,0.26)' });
 }
 STATE.monsters.forEach(m => {
 if (m.hp > 0 && Math.hypot(m.x - cx, m.y - cy) <= rad + m.radius) {
 if (!m.isDummy && !m.isRaidBoss) { m.x += (cx - m.x) * 0.28; m.y += (cy - m.y) * 0.28; }
 dealSkillDamageToMonster(m, prof, dmgScale);
 }
 });
 return true;
 }

 if (def.id === 'wildStrike') {
 const rad = def.radius * areaScale;
 addRingVisual(ox, oy, rad, '#f472b6', 0.28);
 STATE.monsters.forEach(m => {
 if (m.hp > 0 && Math.hypot(m.x - ox, m.y - oy) <= rad + m.radius) {
 dealSkillDamageToMonster(m, prof, dmgScale * 1.12);
 }
 });
 for (let i = -1; i <= 1; i++) {
 const a = aimAng + i * 0.22;
 spawnProjectile(ox, oy, Math.cos(a), Math.sin(a), prof, 590, 3, '#38bdf8', dmgScale * 0.65, 0);
 }
 return true;
 }

 return false;
};

const _origDealDmg29 = dealSkillDamageToMonster;
dealSkillDamageToMonster = function(m, prof, dmgScale = 1.0) {
 if (!m || m.hp <= 0) return;
 const wasAlive = m.hp > 0;
 _origDealDmg29(m, prof, dmgScale);

 const s = STATE.derived || {};
 const mechs = s.activeMechs || new Set();
 const p = STATE.player;
 const nowSec = performance.now() * 0.001;

 if (!m.isDummy && mechs.has('cull_reaper') && m.hp > 0 && m.hp <= m.maxHp * 0.15) {
 m.hp = 0;
 handleMonsterKill(m);
 }

 if (mechs.has('blackhole_pull') && m.hp > 0 && !m.isDummy && !m.isRaidBoss) {
 m.x += (p.x - m.x) * 0.08;
 m.y += (p.y - m.y) * 0.08;
 }

 if (_TRIGGER_DEPTH === 0 && (nowSec - (p._lastUniqueProcAt || 0)) >= 0.22) {
 if (mechs.has('mjolner_arc') && prof.def.tags.includes('攻击')) {
 p._lastUniqueProcAt = nowSec;
 trySafeTriggerSkill('arc', m.x, m.y, m.x, m.y, 0.78);
 } else if (mechs.has('cospri_nova') && (nowSec - (p._lastCospriAt || 0)) >= 0.24 && Math.random() < 0.45) {
 p._lastCospriAt = nowSec;
 p._lastUniqueProcAt = nowSec;
 trySafeTriggerSkill('frostNova', m.x, m.y, m.x, m.y, 0.80);
 }
 }

 if (_TRIGGER_DEPTH === 0 && prof.hasCoK && prof.cokSpell && (nowSec - (p._lastCokAt || 0)) >= 0.42) {
 if ((wasAlive && m.hp <= 0) || (m.isBoss && Math.random() < 0.35)) {
 p._lastCokAt = nowSec;
 trySafeTriggerSkill(prof.cokSpell, m.x, m.y, m.x, m.y, 0.85);
 }
 }
};

const _origApplyDmgPlayer29 = applyDamageToPlayer;
applyDamageToPlayer = function(mobName, skillName, elem, rawDmg) {
 _origApplyDmgPlayer29(mobName, skillName, elem, rawDmg);
 const p = STATE.player;
 if (p.isDead) return;
 const nowSec = performance.now() * 0.001;
 if (_TRIGGER_DEPTH === 0 && (nowSec - (p._lastCwdtAt || 0)) >= 0.45) {
 for (let i = 0; i < 4; i++) {
 const sid = p.skillSlots[i];
 if (!sid) continue;
 const pf = getHexSkillProfile(sid);
 if (pf.hasCwDT) {
 p._lastCwdtAt = nowSec;
 trySafeTriggerSkill(pf.cwdtSpell || sid, p.x, p.y, INPUT.worldMouseX, INPUT.worldMouseY, 0.90);
 break;
 }
 }
 }
};

const _origDodge29 = triggerDodgeRoll;
triggerDodgeRoll = function() {
 const prevCd = STATE.player.dodgeCd;
 _origDodge29();
 if (prevCd <= 0 && !STATE.player.isDead) {
 STATE.player.walkTargetNpc = null;
 for (let i = 0; i < 4; i++) {
 const sid = STATE.player.skillSlots[i];
 if (!sid) continue;
 const pf = getHexSkillProfile(sid);
 if (pf.hasCastOnDodge) {
 trySafeTriggerSkill(pf.dodgeSpell || sid, STATE.player.x, STATE.player.y, INPUT.worldMouseX, INPUT.worldMouseY, 1.0);
 break;
 }
 }
 }
};

const _origUpdatePersist29 = updatePersistentBdEntities;
updatePersistentBdEntities = function(dt) {
 _origUpdatePersist29(dt);
 const p = STATE.player;
 if (p.isDead) return;

 if (p._plagueActive) {
 p._plagueTick = (p._plagueTick || 0) - dt;
 if (p._plagueTick <= 0) {
 p._plagueTick = 0.28;
 const pf = p._plagueProf || getHexSkillProfile('plagueBearer');
 const r = 165 * (1 + (STATE.derived.areaPct || 0) / 100);
 STATE.monsters.forEach(m => {
 if (m.hp > 0 && Math.hypot(m.x - p.x, m.y - p.y) <= r + m.radius) {
 dealSkillDamageToMonster(m, pf, 0.48);
 }
 });
 }
 }

 const liveMons = STATE.monsters.filter(m => m.hp > 0);
 if (liveMons.length > 0) {
 STATE.totems.forEach(tt => {
 if (!tt.spellTotemSkill) return;
 tt._stCd = (tt._stCd || 0.2) - dt;
 if (tt._stCd <= 0) {
 tt._stCd = 0.55;
 let best = liveMons[0], bestD = 9999;
 liveMons.forEach(m => {
 const d = Math.hypot(m.x - tt.x, m.y - tt.y);
 if (d < bestD) { bestD = d; best = m; }
 });
 if (best && bestD < 520) {
 trySafeTriggerSkill(tt.spellTotemSkill, tt.x, tt.y, best.x, best.y, 0.78);
 }
 }
 });
 }

 const hasNimisMech = STATE.derived.activeMechs && STATE.derived.activeMechs.has('nimis_return');
 STATE.projectiles.forEach(pr => {
 if (!pr.isEnemyProj && pr.life <= 0.14 && !pr.returned && (hasNimisMech || (pr.prof && pr.prof.returnProj))) {
 pr.returned = true;
 pr.life = 0.72;
 pr.hitSet.clear();
 const ang = Math.atan2(p.y - pr.y, p.x - pr.x);
 const spd = Math.hypot(pr.vx, pr.vy) || 520;
 pr.vx = Math.cos(ang) * spd;
 pr.vy = Math.sin(ang) * spd;
 }
 });
};
