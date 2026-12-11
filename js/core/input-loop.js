// HUD Frame Sync, Anti-Stuck WASD/IME & Hardware Mouse Mask Controls, Isolated Mobile Touch Wheel & Safe MainLoop

const HUD_CACHE = {};
function setHudText(id, val) {
 if (HUD_CACHE[id] === val) return;
 HUD_CACHE[id] = val;
 const el = document.getElementById(id);
 if (el) el.textContent = val;
}
function setHudHtml(id, val) {
 if (HUD_CACHE[id] === val) return;
 HUD_CACHE[id] = val;
 const el = document.getElementById(id);
 if (el) el.innerHTML = val;
}

function syncFrameHud() {
 const p = STATE.player;
 const s = STATE.derived;

 // Rolling 3-second real combat DPS
 const now = performance.now();
 while (STATE.telemetry.recentDpsWindow.length > 0 && now - STATE.telemetry.recentDpsWindow[0].t > 3000) {
 STATE.telemetry.recentDpsWindow.shift();
 }
 let sum3s = 0;
 for (let i = 0; i < STATE.telemetry.recentDpsWindow.length; i++) sum3s += STATE.telemetry.recentDpsWindow[i].dmg;
 const liveDps = Math.round(sum3s / 3);

 // Top Bar Economy & Zone
 const zBadge = STATE.zone.type === 'town'
 ? `🏰 ${STATE.zone.name} <span class="safe-pill">安全区</span>`
 : `⚔️ ${STATE.zone.name} <span class="combat-pill">Lv.${STATE.zone.level}</span>`;
 setHudHtml('hudZoneTitle', zBadge);
 setHudText('hudGold', STATE.gold.toLocaleString());
 setHudText('hudEventCoins', String(STATE.eventCoins));
 setHudText('hudReviveScrolls', String(STATE.resurrectionScrolls));

 const portalStr = STATE.savedDungeon && STATE.savedDungeon.portalsLeft > 0
 ? `${STATE.savedDungeon.portalsLeft}/${STATE.savedDungeon.portalsMax} 扇`
 : (STATE.zone.type === 'abyss' ? `深渊 ${STATE.zone.abyssKills}/${STATE.zone.abyssGoal}` : '无激活门');
 setHudText('hudPortals', portalStr);

 // Globes & XP
 const hpPct = Math.max(0, Math.min(100, (p.hp / Math.max(1, p.maxHp)) * 100)).toFixed(1) + '%';
 const esPct = p.maxEs > 0 ? Math.max(0, Math.min(100, (p.es / p.maxEs) * 100)).toFixed(1) + '%' : '0%';
 const mpPct = p.maxMp > 0 ? Math.max(0, Math.min(100, (p.mp / p.maxMp) * 100)).toFixed(1) + '%' : '0%';
 const xpPct = Math.max(0, Math.min(100, (p.xp / Math.max(1, p.xpNext)) * 100)).toFixed(1) + '%';

 if (HUD_CACHE.hpH !== hpPct) { HUD_CACHE.hpH = hpPct; document.getElementById('hudHpGlobe').style.height = hpPct; }
 if (HUD_CACHE.esH !== esPct) { HUD_CACHE.esH = esPct; document.getElementById('hudEsGlobe').style.height = esPct; }
 if (HUD_CACHE.mpH !== mpPct) { HUD_CACHE.mpH = mpPct; document.getElementById('hudMpGlobe').style.height = mpPct; }
 if (HUD_CACHE.xpW !== xpPct) { HUD_CACHE.xpW = xpPct; document.getElementById('hudXpFill').style.width = xpPct; }

 setHudText('hudHpText', `${Math.ceil(p.hp)}/${p.maxHp}`);
 setHudText('hudEsText', `ES ${Math.ceil(p.es)}/${p.maxEs}`);
 setHudText('hudMpText', s.keystones && s.keystones.has('ks_bm') ? '祭血术' : `${Math.ceil(p.mp)}/${p.maxMp}`);
 setHudText('hudDpsText', liveDps > 0 ? `实测 ${formatNum(liveDps)}` : `面板 ${formatNum(s.sheetDps || 0)}`);
 setHudText('hudLvText', `Lv.${p.level} 符文猎人${(p.passivePoints + p.attrPoints) > 0 ? ` (未分配:${p.passivePoints}天/${p.attrPoints}属)` : ''}`);
 setHudText('hudAttrSummary', `力 ${s.str} · 敏 ${s.dex} · 智 ${s.int}`);

 const petDef = PET_COMPANIONS[STATE.pet.activeId] || PET_COMPANIONS.owl;
 setHudText('hudPetStatus', STATE.pet.enabled ? `${petDef.name.split(' ')[0]} 拾取:${STATE.pet.statsPicked} 拆解:${STATE.pet.statsSalvaged}` : '🐾 宠物拾取已暂停');

 // Skill Bar Icons & Flask Charges
 for (let i = 0; i < 4; i++) {
 const sk = ACTIVE_SKILLS[p.skillSlots[i]];
 if (sk) {
 setHudText('skillIco' + i, sk.ico);
 setHudText('skillName' + i, p.skillCds[i] > 0.05 ? p.skillCds[i].toFixed(1) + 's' : sk.name);
 }
 const fl = STATE.flasks[i];
 const flPct = Math.round((fl.charges / fl.maxCharges) * 100) + '%';
 if (HUD_CACHE['fl' + i] !== flPct) {
 HUD_CACHE['fl' + i] = flPct;
 document.getElementById('flaskFill' + i).style.height = flPct;
 }
 }

 // Buff Strip
 const buffs = [];
 if (p.invulnTimer > 0) buffs.push(`🛡 神圣无敌 ${p.invulnTimer.toFixed(1)}s`);
 if (p.eoTimer > 0) buffs.push(`🔥 元素超载×1.4 ${p.eoTimer.toFixed(1)}s`);
 if (p.bvStacks > 0) buffs.push(`🗡 飞刃 ${p.bvStacks}层`);
 if (p.hhBuffs.length > 0) buffs.push(`💀 猎首/神龛增益 ×${p.hhBuffs.length}`);
 if (s.uniquesActive && s.uniquesActive.has('mageblood')) buffs.push(`🧪 法师之血永续`);
 setHudHtml('hudBuffStrip', buffs.map(b => `<span class="buff-tag">${b}</span>`).join(''));

 // Boss & Raid Stagger Header
 const boss = STATE.monsters.find(m => m.isBoss && !m.isDummy && m.hp > 0);
 const bossHud = document.getElementById('bossHud');
 if (boss && STATE.zone.type !== 'town') {
 bossHud.style.display = 'block';
 setHudText('bossHudName', boss.name);
 const bHpPct = Math.max(0, (boss.hp / boss.maxHp) * 100).toFixed(1) + '%';
 document.getElementById('bossHudHpFill').style.width = bHpPct;
 setHudText('bossHudHpTxt', `${formatNum(boss.hp)} / ${formatNum(boss.maxHp)} (${bHpPct})`);
 const stagPct = boss.staggerMax ? Math.min(100, ((boss.stagger || 0) / boss.staggerMax) * 100).toFixed(1) + '%' : '0%';
 document.getElementById('bossHudStaggerFill').style.width = stagPct;
 setHudText('bossHudPhase', boss.stunnedTimer > 0 ? `💫 破韧瘫痪易伤中 (${boss.stunnedTimer.toFixed(1)}s · 承受1.65×伤害)` : `紫色破韧进度 ${stagPct}`);
 setHudText('bossHudBanner', boss.wipeCastTimer > 0 ? `⚠️ 灭世大招吟唱 ${boss.wipeCastTimer.toFixed(1)}s！速打满破韧条或进入金色护罩！` : '');
 } else {
 bossHud.style.display = 'none';
 }

 // Interact Floating Pill
 const near = findNearestInteractive();
 const promptEl = document.getElementById('interactPrompt');
 if (near) {
 promptEl.style.display = 'block';
 setHudText('interactPrompt', near.label);
 } else {
 promptEl.style.display = 'none';
 }

 // Highlight Passives button when unspent points exist
 if (typeof renderMinimapRadar === 'function') renderMinimapRadar();
 if (typeof syncMonsterTargetPlate === 'function') syncMonsterTargetPlate();
 const btnPas = document.getElementById('btnNavPassives');
 if (btnPas) btnPas.classList.toggle('badge-alert', (p.passivePoints + p.attrPoints) > 0);
}

function formatNum(n) {
 if (n >= 1000000) return (n / 1000000).toFixed(2) + 'M';
 if (n >= 10000) return (n / 1000).toFixed(1) + 'K';
 return String(Math.round(n));
}

// Single-Responsibility Panel Controller
function closeAllPanels() {
 document.querySelectorAll('.modal-panel').forEach(el => el.classList.remove('open'));
 document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
}

function togglePanel(panelId) {
 const el = document.getElementById(panelId);
 if (!el) return;
 const wasOpen = el.classList.contains('open');
 closeAllPanels();
 if (!wasOpen) {
 el.classList.add('open');
 renderActivePanel(panelId);
 }
}

function renderActivePanel(panelId) {
 recomputeStats();
 if (panelId === 'panelBag') renderBagPanel();
 else if (panelId === 'panelRunes') renderRunesPanel();
 else if (panelId === 'panelPassives') renderPassivesPanel();
 else if (panelId === 'panelPet') renderPetPanel();
 else if (panelId === 'panelCharms') renderCharmsPanel();
 else if (panelId === 'panelLacrima') renderLacrimaPanel();
 else if (panelId === 'panelSanctum') renderSanctumPanel();
 else if (panelId === 'panelCraft') renderCraftPanel();
 else if (panelId === 'panelAtlas') renderAtlasPanel();
 else if (panelId === 'panelStats') renderStatsPanel();
 else if (panelId === 'panelCompendium') renderCompendiumPanel();
 else if (panelId === 'panelPresets') renderPresetsPanel();
}

function initStarterLoadout() {
 // Starter Gear
 const starterWep = generateGearItem(68, 'rare', 'weapon');
 starterWep.quality = 8;
 STATE.equipment.weapon = starterWep;
 STATE.equipment.body = generateGearItem(68, 'rare', 'body');
 STATE.equipment.boots = generateGearItem(68, 'rare', 'boots');
 STATE.bag.push(generateUniqueItem('cospri', 78));
 STATE.bag.push(generateUniqueItem('aegisAurora', 78));
 STATE.bag.push(generateGearItem(70, 'rare', 'ring1'));
 STATE.bag.push(generateGearItem(70, 'magic', 'helmet'));

 // Starter Hex Board: Center Whirlwind + CoC + Frost Nova + FasterAtk + LifeLeech
 const cIdx = HEX_CELLS.findIndex(c => c.q === 0 && c.r === 0);
 STATE.selectedHexIdx = cIdx;
 STATE.hexBoard[cIdx] = { kind: 'active', id: 'whirlwind', level: 20, awaken: 'source' };
 const nbs = HEX_CELLS.filter(c => areHexNeighbors(HEX_CELLS[cIdx], c));
 if (nbs[0]) STATE.hexBoard[nbs[0].idx] = { kind: 'support', id: 'coc', level: 20, awaken: null };
 if (nbs[1]) STATE.hexBoard[nbs[1].idx] = { kind: 'support', id: 'fasterAtk', level: 20, awaken: null };
 if (nbs[2]) STATE.hexBoard[nbs[2].idx] = { kind: 'support', id: 'lifeLeech', level: 20, awaken: null };
 if (nbs[0]) {
 const fnCell = HEX_CELLS.find(c => !STATE.hexBoard[c.idx] && areHexNeighbors(nbs[0], c));
 if (fnCell) STATE.hexBoard[fnCell.idx] = { kind: 'active', id: 'frostNova', level: 20, awaken: null };
 }

 // Starter Charms
 STATE.charmWheel.wedges[0] = generateCharm(6, 'casthor', false);
 STATE.charmWheel.wedges[1] = generateCharm(6, 'alyssa', true);
 STATE.charmWheel.charmBag.push(generateCharm(6, 'boreal', false));
 STATE.charmWheel.charmBag.push(generateCharm(6, 'vesper', false));
 STATE.charmWheel.charmBag.push(generateCharm(6, 'aquila', false));

 refreshMerchantStock();
 recomputeStats();
 enterSalutoTown(false);

 addLog('🏰 欢迎来到【萨鲁托主城圣港】！WASD 八向移动，左键/右键/Q/E 释放技能，走近铁匠/神秘商人/活动官按 [F] 或直接点击交谈！', '#fde047');
 addLog('⚒ 本次重磅升级：全新《恶月十三》原版三栏式【铁匠·克罗科 装备附魔台】上线！走近铁匠克罗科或按 [K] 即可体验：穿戴/背包一键登记、▲前缀/▼后缀独立洗练、艾莉莎固定锁词、维斯佩尔必出 T10★顶阶、自动连续附魔与传说红装第7词缀升华！', '#fde047');
}

let LAST_TS = performance.now();

var mainLoop = function() {};

var bindGlobalEvents = function() {};

clampArena = function(v) {
 if (!Number.isFinite(v)) return 0;
 return Math.max(-920, Math.min(920, v));
};

function sanitizePlayerAndInputState() {
 const p = STATE.player;
 if (!Number.isFinite(p.x)) p.x = 0;
 if (!Number.isFinite(p.y)) p.y = 65;
 p.x = clampArena(p.x);
 p.y = clampArena(p.y);
 if (!Number.isFinite(p.hp) || p.hp < 0) p.hp = p.isDead ? 0 : Math.max(1, p.maxHp || 500);
 if (!Number.isFinite(p.es) || p.es < 0) p.es = 0;
 if (!Number.isFinite(p.mp) || p.mp < 0) p.mp = 0;
 if (!Number.isFinite(INPUT.mouseX)) INPUT.mouseX = (window.innerWidth || 1280) * 0.5 + 60;
 if (!Number.isFinite(INPUT.mouseY)) INPUT.mouseY = (window.innerHeight || 720) * 0.5;
 const cv = document.getElementById('gameCanvas');
 const cw = (cv && cv.width) ? cv.width : (window.innerWidth || 1280);
 const ch = (cv && cv.height) ? cv.height : (window.innerHeight || 720);
 INPUT.worldMouseX = p.x + (INPUT.mouseX - cw * 0.5);
 INPUT.worldMouseY = p.y + (INPUT.mouseY - ch * 0.5);
}

// 3. Mobile State (STRICTLY OFF by default on Desktop Mouse Devices — zero interference!)
const MOBILE_STATE = {
 enabled: false,
 autoCombat: false,
 joyActive: false,
 joyTouchId: null,
 joyDx: 0,
 joyDy: 0,
 holdSlot: -1,
 holdTouchId: null,
 crocoPane: 'center'
};

function resetAllControlInputs() {
 INPUT.keys = {};
 INPUT.lmbDown = false;
 INPUT.rmbDown = false;
 if (STATE && STATE.player) {
 STATE.player.walkTargetNpc = null;
 }
 MOBILE_STATE.joyActive = false;
 MOBILE_STATE.joyTouchId = null;
 MOBILE_STATE.joyDx = 0;
 MOBILE_STATE.joyDy = 0;
 MOBILE_STATE.holdSlot = -1;
 MOBILE_STATE.holdTouchId = null;
 const stick = document.getElementById('mobileJoyStick');
 if (stick) stick.style.transform = 'translate(0px, 0px)';
}

function toggleMobileTouchMode(forceVal = null) {
 MOBILE_STATE.enabled = (forceVal !== null) ? !!forceVal : !MOBILE_STATE.enabled;
 if (!MOBILE_STATE.enabled) {
 MOBILE_STATE.autoCombat = false;
 resetAllControlInputs();
 }
 document.body.classList.toggle('mobile-touch-on', MOBILE_STATE.enabled);
 const btn = document.getElementById('btnMobileToggle');
 if (btn) btn.classList.toggle('active', MOBILE_STATE.enabled);
}

function toggleMobileAutoCombat() {
 MOBILE_STATE.autoCombat = !MOBILE_STATE.autoCombat;
 const btn = document.getElementById('mBtnAuto');
 if (btn) {
 btn.textContent = MOBILE_STATE.autoCombat ? '🤖 自动连战中' : '🤖 手动瞄准';
 btn.style.borderColor = MOBILE_STATE.autoCombat ? '#4ade80' : 'rgba(214,171,86,0.68)';
 }
}

function toggleTopNavDrawer() {
 const dr = document.getElementById('topNavDrawer');
 if (dr) dr.classList.toggle('drawer-open');
}

// Always reset held keys & mouse buttons when opening/closing any modal or on player death!
const _origClosePanels29 = closeAllPanels;
closeAllPanels = function() {
 resetAllControlInputs();
 const dr = document.getElementById('topNavDrawer');
 if (dr) dr.classList.remove('drawer-open');
 _origClosePanels29();
};

const _origTogglePanel29 = togglePanel;
togglePanel = function(panelId) {
 resetAllControlInputs();
 const dr = document.getElementById('topNavDrawer');
 if (dr) dr.classList.remove('drawer-open');
 _origTogglePanel29(panelId);
};

const _origOpenNpcModal29 = openNpcModal;
openNpcModal = function(npcId) {
 resetAllControlInputs();
 _origOpenNpcModal29(npcId);
};

const _origTriggerDeath29 = triggerPlayerDeath;
triggerPlayerDeath = function(killerName, skillLabel, elem, rawDmg, finalDmg) {
 resetAllControlInputs();
 _origTriggerDeath29(killerName, skillLabel, elem, rawDmg, finalDmg);
};

// Upgrade applyEndgamePreset to wire new Support/Trigger Runes & keep controls 100% clean at Dummies!
const _origApplyPreset29 = applyEndgamePreset;
applyEndgamePreset = function(presetId) {
 resetAllControlInputs();
 _origApplyPreset29(presetId);
 const bp = BUILD_PRESETS.find(x => x.id === presetId);
 if (bp && bp.supports && bp.supports.length > 0) {
 const centerIdx = HEX_CELLS.findIndex(c => c.q === 0 && c.r === 0);
 const nbs = HEX_CELLS.filter(c => areHexNeighbors(HEX_CELLS[centerIdx], c));
 nbs.forEach((nb, i) => {
 const sid = bp.supports[i % bp.supports.length];
 if (SUPPORT_RUNES[sid]) STATE.hexBoard[nb.idx] = { kind: 'support', id: sid, level: 20, awaken: 'verity' };
 });
 if (['cwc', 'manaforged', 'coc'].includes(bp.supports[0]) && bp.skills[1] && nbs[0]) {
 const secCell = HEX_CELLS.find(c => !STATE.hexBoard[c.idx] && areHexNeighbors(nbs[0], c));
 if (secCell) STATE.hexBoard[secCell.idx] = { kind: 'active', id: bp.skills[1], level: 25, awaken: 'verity' };
 }
 recomputeStats();
 STATE.player.hp = STATE.player.maxHp;
 STATE.player.es = STATE.player.maxEs;
 STATE.player.mp = STATE.player.maxMp;
 }
 resetAllControlInputs();
};

// 4. Safe castSlotSkill wrapper: keeps p.facing strictly +1/-1 & avoids NaN aim angles!
const _origCastSlotSkill29 = castSlotSkill;
castSlotSkill = function(slotIdx, isFreeTrigger = false, overrideSkillId = null, targetX = null, targetY = null) {
 sanitizePlayerAndInputState();
 const p = STATE.player;
 if (p.isDead) return;
 if (!isFreeTrigger) p.walkTargetNpc = null;

 let tx = targetX !== null ? targetX : INPUT.worldMouseX;
 let ty = targetY !== null ? targetY : INPUT.worldMouseY;

 // In Mobile Touch Mode (ONLY when MOBILE_STATE.enabled is true), aim at nearest monster/dummy if joystick/auto-aim
 if (MOBILE_STATE.enabled && targetX === null) {
 let bestM = null, bestD = 460;
 STATE.monsters.forEach(m => {
 if (m.hp <= 0) return;
 const d = Math.hypot(m.x - p.x, m.y - p.y);
 if (d < bestD) { bestD = d; bestM = m; }
 });
 if (bestM) {
 tx = bestM.x; ty = bestM.y;
 } else if (Math.hypot(MOBILE_STATE.joyDx, MOBILE_STATE.joyDy) > 0.15) {
 tx = p.x + MOBILE_STATE.joyDx * 180;
 ty = p.y + MOBILE_STATE.joyDy * 180;
 }
 }

 if (!Number.isFinite(tx) || (tx === p.x && ty === p.y)) tx = p.x + (p.facing >= 0 ? 80 : -80);
 if (!Number.isFinite(ty)) ty = p.y;

 _origCastSlotSkill29(slotIdx, isFreeTrigger, overrideSkillId, tx, ty);
 // Restore clean +1 / -1 horizontal facing convention after _origCastSlotSkill29
 p.aimAngle = Math.atan2(ty - p.y, tx - p.x);
 p.facing = (tx >= p.x) ? 1 : -1;
 sanitizePlayerAndInputState();
};

const _origUpdateGame29 = updateGame;
updateGame = function(dt) {
 sanitizePlayerAndInputState();
 const p = STATE.player;
 const anyModalOpen = document.querySelector('.modal-panel.open') !== null;

 if (MOBILE_STATE.enabled && !anyModalOpen && !p.isDead) {
 if (MOBILE_STATE.joyActive && (Math.abs(MOBILE_STATE.joyDx) > 0.08 || Math.abs(MOBILE_STATE.joyDy) > 0.08)) {
 p.walkTargetNpc = null;
 const spd = 215 * (1 + (STATE.derived.moveSpd || 0) / 100);
 p.x = clampArena(p.x + MOBILE_STATE.joyDx * spd * dt);
 p.y = clampArena(p.y + MOBILE_STATE.joyDy * spd * dt);
 p.facing = MOBILE_STATE.joyDx >= 0 ? 1 : -1;
 }
 if (MOBILE_STATE.holdSlot >= 0) {
 castSlotSkill(MOBILE_STATE.holdSlot);
 } else if (MOBILE_STATE.autoCombat && STATE.zone.type !== 'town') {
 const hasMob = STATE.monsters.some(m => m.hp > 0 && Math.hypot(m.x - p.x, m.y - p.y) < 420);
 if (hasMob) castSlotSkill(0);
 }
 }

 _origUpdateGame29(dt);
 sanitizePlayerAndInputState();
};

const _origSyncHud29 = syncFrameHud;
syncFrameHud = function() {
 _origSyncHud29();
 if (MOBILE_STATE.enabled) {
 for (let i = 0; i < 4; i++) {
 const sk = ACTIVE_SKILLS[STATE.player.skillSlots[i]];
 if (sk) {
 setHudText('mSkillIco' + i, sk.ico);
 if (i === 0) setHudText('mSkillLbl0', STATE.player.skillCds[0] > 0.06 ? STATE.player.skillCds[0].toFixed(1) + 's' : sk.name.slice(0, 4));
 }
 }
 const near = findNearestInteractive();
 const mInt = document.getElementById('mBtnInteract');
 if (mInt) mInt.style.display = near ? 'flex' : 'none';
 }
};

function normalizeMoveCode(e) {
 const c = e.code || '';
 if (c === 'KeyW' || c === 'KeyA' || c === 'KeyS' || c === 'KeyD') return c;
 if (c === 'ArrowUp') return 'KeyW';
 if (c === 'ArrowLeft') return 'KeyA';
 if (c === 'ArrowDown') return 'KeyS';
 if (c === 'ArrowRight') return 'KeyD';
 const k = (e.key || '').toLowerCase();
 if (k === 'w') return 'KeyW';
 if (k === 'a') return 'KeyA';
 if (k === 's') return 'KeyS';
 if (k === 'd') return 'KeyD';
 return c;
}

bindGlobalEvents = function() {
 const cv = document.getElementById('gameCanvas');
 const resize = () => {
 if (!cv) return;
 cv.width = window.innerWidth || 1280;
 cv.height = window.innerHeight || 720;
 };
 window.addEventListener('resize', resize);
 resize();
 sanitizePlayerAndInputState();

 // Auto-enable Mobile Touch HUD ONLY on genuine coarse-pointer mobile screens (phones/tablets)
 if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches && window.innerWidth <= 960) {
 toggleMobileTouchMode(true);
 } else {
 toggleMobileTouchMode(false);
 }

 // Always clear stuck inputs on blur / visibility / contextmenu / dragstart!
 window.addEventListener('blur', resetAllControlInputs);
 window.addEventListener('contextmenu', e => { e.preventDefault(); INPUT.lmbDown = false; INPUT.rmbDown = false; });
 window.addEventListener('dragstart', e => { e.preventDefault(); resetAllControlInputs(); });
 document.addEventListener('visibilitychange', () => { if (document.hidden) resetAllControlInputs(); });

 // Hardware mouse button bitmask sync on EVERY mousemove / pointermove:
 // If physical Left/Right button is NOT pressed ((e.buttons & 1) === 0), IMMEDIATELY release lmbDown / rmbDown!
 const syncMouseMove = e => {
 INPUT.mouseX = e.clientX;
 INPUT.mouseY = e.clientY;
 if (typeof e.buttons === 'number') {
 if ((e.buttons & 1) === 0) INPUT.lmbDown = false;
 if ((e.buttons & 2) === 0) INPUT.rmbDown = false;
 }
 };
 window.addEventListener('mousemove', syncMouseMove, { passive: true });
 window.addEventListener('pointermove', syncMouseMove, { passive: true });

 if (cv) {
 cv.addEventListener('mousedown', e => {
 // Prevent native canvas drag/selection & button focus stealing!
 e.preventDefault();
 if (document.activeElement && document.activeElement !== document.body && document.activeElement.tagName !== 'INPUT') {
 try { document.activeElement.blur(); } catch (err) {}
 }
 if (document.querySelector('.modal-panel.open') || STATE.player.isDead) {
 INPUT.lmbDown = false;
 INPUT.rmbDown = false;
 return;
 }

 // Synchronously update cursor & world coordinates BEFORE any hit test or skill cast!
 INPUT.mouseX = e.clientX;
 INPUT.mouseY = e.clientY;
 const wx = STATE.player.x + (e.clientX - cv.width * 0.5);
 const wy = STATE.player.y + (e.clientY - cv.height * 0.5);
 INPUT.worldMouseX = wx;
 INPUT.worldMouseY = wy;

 if (e.button === 0) {
 // Priority 1: If clicking inside the Training Dummy Courtyard or near ANY Monster/Dummy, ALWAYS cast combat skill & NEVER walk to NPC!
 const nearMonsterOrDummy = STATE.monsters.some(m => m.hp > 0 && Math.hypot(m.x - wx, m.y - wy) < 85);
 const inDummyYard = STATE.zone.type === 'town' && wx >= -235 && wx <= 45 && wy >= 205 && wy <= 350;

 if (!nearMonsterOrDummy && !inDummyYard && STATE.zone.type === 'town') {
 if (STATE.savedDungeon && STATE.savedDungeon.portalsLeft > 0) {
 const pts = getTownPortalCoords(STATE.savedDungeon.portalsLeft, STATE.savedDungeon.portalsMax);
 if (pts.some(pt => Math.hypot(pt.x - wx, pt.y - wy) < 32)) {
 INPUT.lmbDown = false;
 consumePortalAndEnterDungeon();
 return;
 }
 }
 const clickedNpc = SALUTO_TOWN_NPCS.find(n => Math.hypot(n.x - wx, n.y - wy) < 34);
 if (clickedNpc) {
 INPUT.lmbDown = false;
 requestInteractWithTownNpc(clickedNpc);
 return;
 }
 }

 // Priority 2: Manual click pickup on nearby ground loot (when not clicking a monster/dummy)
 if (!nearMonsterOrDummy) {
 const clickedLootIdx = STATE.groundLoot.findIndex(l => Math.hypot(l.x - wx, l.y - wy) < 26 && Math.hypot(l.x - STATE.player.x, l.y - STATE.player.y) < 165);
 if (clickedLootIdx >= 0) {
 if (collectOrSalvageLoot(STATE.groundLoot[clickedLootIdx], false)) {
 STATE.groundLoot.splice(clickedLootIdx, 1);
 }
 return;
 }
 }

 // Priority 3: Combat Skill Casting on Slot 0 (Left-Click)!
 STATE.player.walkTargetNpc = null;
 INPUT.lmbDown = true;
 castSlotSkill(0, false, null, wx, wy);
 } else if (e.button === 2) {
 STATE.player.walkTargetNpc = null;
 INPUT.rmbDown = true;
 castSlotSkill(1, false, null, wx, wy);
 }
 });
 }

 const releaseMouse = e => {
 if (!e || typeof e.button !== 'number') {
 INPUT.lmbDown = false;
 INPUT.rmbDown = false;
 return;
 }
 if (e.button === 0) INPUT.lmbDown = false;
 if (e.button === 2) INPUT.rmbDown = false;
 };
 window.addEventListener('mouseup', releaseMouse);
 window.addEventListener('pointerup', releaseMouse);
 window.addEventListener('pointercancel', () => { INPUT.lmbDown = false; INPUT.rmbDown = false; });

 // Keyboard bindings (Chinese IME tolerant: maps both physical e.code and character e.key!)
 window.addEventListener('keydown', e => {
 const tag = e.target && e.target.tagName;
 if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

 const code = normalizeMoveCode(e);
 if (code === 'KeyW' || code === 'KeyA' || code === 'KeyS' || code === 'KeyD') {
 INPUT.keys[code] = true;
 STATE.player.walkTargetNpc = null;
 return;
 }

 if (e.code === 'Tab') { e.preventDefault(); toggleMinimapCollapse(); return; }
 if (e.code === 'Escape') { closeAllPanels(); return; }
 if (e.isComposing || e.keyCode === 229) return;

 INPUT.keys[e.code] = true;
 if (e.code === 'KeyI') togglePanel('panelBag');
 else if (e.code === 'KeyR') togglePanel('panelRunes');
 else if (e.code === 'KeyP') togglePanel('panelPassives');
 else if (e.code === 'KeyV') togglePanel('panelPet');
 else if (e.code === 'KeyL') {
 const order = ['smart', 'strict', 'all'];
 STATE.pet.groundLabelMode = order[(order.indexOf(STATE.pet.groundLabelMode) + 1) % 3];
 addLog(`👁 地面掉落标签模式已切换为：${STATE.pet.groundLabelMode}`, '#67e8f9');
 }
 else if (e.code === 'KeyO') togglePanel('panelCharms');
 else if (e.code === 'KeyG') togglePanel('panelLacrima');
 else if (e.code === 'KeyJ') togglePanel('panelSanctum');
 else if (e.code === 'KeyK') togglePanel('panelCraft');
 else if (e.code === 'KeyM') togglePanel('panelAtlas');
 else if (e.code === 'KeyC') togglePanel('panelStats');
 else if (e.code === 'KeyU') togglePanel('panelCompendium');
 else if (e.code === 'KeyB') togglePanel('panelPresets');
 else if (e.code === 'KeyT') castTownPortal();
 else if (e.code === 'KeyF') interactNearestObject();
 else if (e.code === 'Space') { e.preventDefault(); triggerDodgeRoll(); }
 else if (e.code === 'KeyQ') castSlotSkill(2);
 else if (e.code === 'KeyE') castSlotSkill(3);
 else if (e.code === 'Digit1') useFlask(0);
 else if (e.code === 'Digit2') useFlask(1);
 else if (e.code === 'Digit3') useFlask(2);
 else if (e.code === 'Digit4') useFlask(3);
 });

 window.addEventListener('keyup', e => {
 const code = normalizeMoveCode(e);
 if (code) INPUT.keys[code] = false;
 if (e.code) INPUT.keys[e.code] = false;
 });

 // Bind Multi-Touch Virtual Joystick & Skill Wheel (Active ONLY when user touches Mobile HUD)
 const joyZone = document.getElementById('mobileJoyZone');
 const joyStick = document.getElementById('mobileJoyStick');
 if (joyZone && joyStick) {
 const maxR = 46;
 const updateJoy = touch => {
 const rect = joyZone.getBoundingClientRect();
 const cx = rect.left + rect.width * 0.5;
 const cy = rect.top + rect.height * 0.5;
 let dx = touch.clientX - cx, dy = touch.clientY - cy;
 const dist = Math.hypot(dx, dy);
 if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
 joyStick.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
 MOBILE_STATE.joyDx = dx / maxR;
 MOBILE_STATE.joyDy = dy / maxR;
 };
 joyZone.addEventListener('touchstart', e => {
 e.preventDefault();
 const t = e.changedTouches[0];
 MOBILE_STATE.joyActive = true;
 MOBILE_STATE.joyTouchId = t.identifier;
 STATE.player.walkTargetNpc = null;
 updateJoy(t);
 }, { passive: false });
 joyZone.addEventListener('touchmove', e => {
 e.preventDefault();
 for (let i = 0; i < e.changedTouches.length; i++) {
 if (e.changedTouches[i].identifier === MOBILE_STATE.joyTouchId) updateJoy(e.changedTouches[i]);
 }
 }, { passive: false });
 const endJoy = e => {
 for (let i = 0; i < e.changedTouches.length; i++) {
 if (e.changedTouches[i].identifier === MOBILE_STATE.joyTouchId) {
 MOBILE_STATE.joyActive = false;
 MOBILE_STATE.joyTouchId = null;
 MOBILE_STATE.joyDx = 0;
 MOBILE_STATE.joyDy = 0;
 joyStick.style.transform = 'translate(0px, 0px)';
 }
 }
 };
 joyZone.addEventListener('touchend', endJoy);
 joyZone.addEventListener('touchcancel', endJoy);
 }

 document.querySelectorAll('#mobileActionZone .m-btn[data-slot]').forEach(btn => {
 const slot = +btn.getAttribute('data-slot');
 btn.addEventListener('touchstart', e => {
 e.preventDefault();
 MOBILE_STATE.holdSlot = slot;
 MOBILE_STATE.holdTouchId = e.changedTouches[0].identifier;
 btn.classList.add('holding');
 castSlotSkill(slot);
 }, { passive: false });
 const releaseBtn = e => {
 for (let i = 0; i < e.changedTouches.length; i++) {
 if (e.changedTouches[i].identifier === MOBILE_STATE.holdTouchId) {
 MOBILE_STATE.holdSlot = -1;
 MOBILE_STATE.holdTouchId = null;
 btn.classList.remove('holding');
 }
 }
 };
 btn.addEventListener('touchend', releaseBtn);
 btn.addEventListener('touchcancel', releaseBtn);
 });
};

// 9. Unkillable 60fps Main Loop: Schedules next frame FIRST and isolates any runtime exception!
mainLoop = function(ts) {
 requestAnimationFrame(mainLoop);
 const dt = Math.min(0.05, Math.max(0.001, (ts - LAST_TS) / 1000));
 LAST_TS = ts;
 try {
 updateGame(dt);
 renderGame();
 syncFrameHud();
 } catch (err) {
 _TRIGGER_DEPTH = 0;
 console.error('[ARPG Frame Error Isolated]', err);
 }
};
