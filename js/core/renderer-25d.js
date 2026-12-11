// WebAudio Chime Synth, Y-Sorted 2.5D Hero/Monsters/Bosses/NPCs/Pets, Skyward Loot Beams & Tactical Minimap Radar

var renderMinimapRadar, syncMonsterTargetPlate;

const VFX_STATE = {
 shakeMag: 0,
 shakeX: 0,
 shakeY: 0,
 ambientMotes: Array.from({ length: 42 }, () => ({
 x: (Math.random() - 0.5) * 1650,
 y: (Math.random() - 0.5) * 1650,
 r: 1.2 + Math.random() * 2.2,
 phase: Math.random() * Math.PI * 2,
 spd: 8 + Math.random() * 14
 }))
};

function addScreenShake(amount = 4) {
 VFX_STATE.shakeMag = Math.min(11, Math.max(VFX_STATE.shakeMag, amount));
}

function spawnBurstSparks(x, y, color = '#fde047', count = 6) {
 if (STATE.particles.length > 180) return;
 for (let i = 0; i < count; i++) {
 const a = Math.random() * Math.PI * 2;
 const spd = 95 + Math.random() * 185;
 const life = 0.18 + Math.random() * 0.22;
 STATE.particles.push({ kind: 'spark', x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, color, life, maxLife: life, r: 2 + Math.random() * 2 });
 }
}

const SOUND_ENGINE = {
 muted: false,
 ctx: null,
 _lastHitAt: 0,
 _lastCritAt: 0,
 ensure() {
 if (this.muted) return null;
 if (!this.ctx) {
 const AC = window.AudioContext || window.webkitAudioContext;
 if (AC) this.ctx = new AC();
 }
 if (this.ctx && this.ctx.state === 'suspended') {
 try { this.ctx.resume(); } catch (e) {}
 }
 return this.ctx;
 },
 chime(kind) {
 try {
 const ctx = this.ensure();
 if (!ctx) return;
 const now = ctx.currentTime;
 const nowMs = performance.now();
 if (kind === 'hit') {
 if (nowMs - this._lastHitAt < 65) return;
 this._lastHitAt = nowMs;
 const osc = ctx.createOscillator();
 const g = ctx.createGain();
 osc.type = 'triangle';
 osc.frequency.setValueAtTime(168, now);
 osc.frequency.exponentialRampToValueAtTime(64, now + 0.055);
 g.gain.setValueAtTime(0.032, now);
 g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
 osc.connect(g); g.connect(ctx.destination);
 osc.start(now); osc.stop(now + 0.065);
 return;
 }
 if (kind === 'crit') {
 if (nowMs - this._lastCritAt < 80) return;
 this._lastCritAt = nowMs;
 const osc1 = ctx.createOscillator(), g1 = ctx.createGain();
 osc1.type = 'triangle';
 osc1.frequency.setValueAtTime(240, now);
 osc1.frequency.exponentialRampToValueAtTime(75, now + 0.08);
 g1.gain.setValueAtTime(0.048, now);
 g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
 osc1.connect(g1); g1.connect(ctx.destination);
 osc1.start(now); osc1.stop(now + 0.095);
 const osc2 = ctx.createOscillator(), g2 = ctx.createGain();
 osc2.type = 'sine';
 osc2.frequency.setValueAtTime(1120, now);
 osc2.frequency.exponentialRampToValueAtTime(1640, now + 0.09);
 g2.gain.setValueAtTime(0.025, now);
 g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
 osc2.connect(g2); g2.connect(ctx.destination);
 osc2.start(now); osc2.stop(now + 0.12);
 return;
 }
 if (kind === 'stagger') {
 const osc = ctx.createOscillator(), g = ctx.createGain();
 osc.type = 'sawtooth';
 osc.frequency.setValueAtTime(190, now);
 osc.frequency.exponentialRampToValueAtTime(42, now + 0.34);
 g.gain.setValueAtTime(0.08, now);
 g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
 osc.connect(g); g.connect(ctx.destination);
 osc.start(now); osc.stop(now + 0.38);
 const bell = ctx.createOscillator(), gb = ctx.createGain();
 bell.type = 'sine';
 bell.frequency.setValueAtTime(987.77, now + 0.02);
 gb.gain.setValueAtTime(0.045, now + 0.02);
 gb.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
 bell.connect(gb); gb.connect(ctx.destination);
 bell.start(now + 0.02); bell.stop(now + 0.36);
 return;
 }
 if (kind === 'breach') {
 const osc = ctx.createOscillator(), g = ctx.createGain();
 osc.type = 'sine';
 osc.frequency.setValueAtTime(175, now);
 osc.frequency.exponentialRampToValueAtTime(540, now + 0.25);
 osc.frequency.exponentialRampToValueAtTime(260, now + 0.55);
 g.gain.setValueAtTime(0.001, now);
 g.gain.linearRampToValueAtTime(0.07, now + 0.1);
 g.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
 osc.connect(g); g.connect(ctx.destination);
 osc.start(now); osc.stop(now + 0.6);
 return;
 }
 if (kind === 'flask') {
 const osc = ctx.createOscillator(), g = ctx.createGain();
 osc.type = 'sine';
 osc.frequency.setValueAtTime(760, now);
 osc.frequency.exponentialRampToValueAtTime(1240, now + 0.12);
 g.gain.setValueAtTime(0.038, now);
 g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
 osc.connect(g); g.connect(ctx.destination);
 osc.start(now); osc.stop(now + 0.15);
 return;
 }
 // PoE-style resonant sub-boom for Unique/Sacred/Levelup
 if (kind === 'unique' || kind === 'sacred' || kind === 'levelup') {
 const sub = ctx.createOscillator(), sg = ctx.createGain();
 sub.type = 'sine';
 sub.frequency.setValueAtTime(kind === 'unique' ? 118 : 138, now);
 sub.frequency.exponentialRampToValueAtTime(52, now + 0.35);
 sg.gain.setValueAtTime(0.085, now);
 sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
 sub.connect(sg); sg.connect(ctx.destination);
 sub.start(now); sub.stop(now + 0.4);
 }
 const notes = kind === 'unique' ? [523.25, 659.25, 783.99, 1046.5]
 : kind === 'levelup' ? [392, 493.88, 587.33, 783.99, 987.77]
 : kind === 'sacred' ? [587.33, 880, 1174.66, 1318.5]
 : kind === 'enchant' ? [440, 554.37, 659.25]
 : [392, 523.25];
 notes.forEach((freq, i) => {
 const osc = ctx.createOscillator();
 const gain = ctx.createGain();
 osc.type = (kind === 'unique' || kind === 'levelup') ? 'triangle' : 'sine';
 osc.frequency.setValueAtTime(freq, now + i * 0.055);
 gain.gain.setValueAtTime(0.001, now + i * 0.055);
 gain.gain.exponentialRampToValueAtTime(0.062, now + i * 0.055 + 0.015);
 gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.32);
 osc.connect(gain);
 gain.connect(ctx.destination);
 osc.start(now + i * 0.055);
 osc.stop(now + i * 0.055 + 0.34);
 });
 } catch (e) {}
 }
};

function toggleSoundMute() {
 SOUND_ENGINE.muted = !SOUND_ENGINE.muted;
 const btn = document.getElementById('btnSoundToggle');
 if (btn) btn.innerHTML = SOUND_ENGINE.muted ? '🔇 静音' : '🔊 音效';
 if (typeof saveProgressToLocal === 'function') saveProgressToLocal(false);
}

function drawPet25D(ctx, petState, tNow) {
 const def = PET_COMPANIONS[petState.activeId] || PET_COMPANIONS.owl;
 const x = petState.x, y = petState.y;
 const bob = Math.sin(tNow * 6.5) * 3.5;
 const flap = Math.sin(tNow * 15) * 6;

 ctx.save();
 ctx.translate(x, y);
 // Ground shadow & unified cosmetic aura ring
 ctx.fillStyle = 'rgba(0,0,0,0.42)';
 ctx.beginPath(); ctx.ellipse(0, 12, 13, 5.5, 0, 0, Math.PI * 2); ctx.fill();
 ctx.strokeStyle = def.auraCol;
 ctx.globalAlpha = 0.52;
 ctx.lineWidth = 1.4;
 ctx.beginPath(); ctx.ellipse(0, 11, 15 + Math.sin(tNow * 4) * 2, 6.5, 0, 0, Math.PI * 2); ctx.stroke();
 ctx.globalAlpha = 1;

 ctx.translate(0, bob);
 if (def.shape === 'winged' || def.shape === 'spirit') {
 ctx.fillStyle = def.auraCol;
 ctx.beginPath();
 ctx.moveTo(-4, -2); ctx.quadraticCurveTo(-18, -12 + flap, -14, 4); ctx.closePath(); ctx.fill();
 ctx.beginPath();
 ctx.moveTo(4, -2); ctx.quadraticCurveTo(18, -12 + flap, 14, 4); ctx.closePath(); ctx.fill();
 } else if (def.shape === 'orb') {
 ctx.strokeStyle = def.auraCol;
 ctx.lineWidth = 1.5;
 ctx.save();
 ctx.rotate(tNow * 2.6);
 ctx.strokeRect(-10, -10, 20, 20);
 ctx.restore();
 }
 ctx.fillStyle = def.bodyCol;
 ctx.beginPath(); ctx.arc(0, -1, 9.5, 0, Math.PI * 2); ctx.fill();
 ctx.strokeStyle = '#fff8dc'; ctx.lineWidth = 1.2; ctx.stroke();
 ctx.font = '15px sans-serif';
 ctx.textAlign = 'center';
 ctx.textBaseline = 'middle';
 ctx.fillText(def.ico, 0, -1);
 ctx.restore();
}

function drawNpc25D(ctx, npc, t) {
 ctx.save();
 ctx.translate(npc.x, npc.y);

 // Ambient Ground Rug / Stone Pedestal
 ctx.fillStyle = 'rgba(0,0,0,0.52)';
 ctx.beginPath(); ctx.ellipse(0, 22, 42, 17, 0, 0, Math.PI * 2); ctx.fill();
 ctx.strokeStyle = npc.color;
 ctx.globalAlpha = 0.45;
 ctx.lineWidth = 1.5;
 ctx.beginPath(); ctx.ellipse(0, 20, 36, 14, 0, 0, Math.PI * 2); ctx.stroke();
 ctx.globalAlpha = 1;

 // Custom Architectural Props per NPC!
 if (npc.id === 'blacksmith') {
 // Blazing UNDECEMBER Forge Furnace + Iron Anvil!
 ctx.fillStyle = '#292524';
 ctx.fillRect(-52, -26, 30, 38);
 const flicker = 0.75 + Math.sin(t * 9) * 0.25;
 ctx.fillStyle = `rgba(249, 115, 22, ${flicker})`;
 ctx.beginPath(); ctx.arc(-37, -4, 10, Math.PI, 0); ctx.fill();
 // Anvil in front-right
 ctx.fillStyle = '#475569';
 ctx.beginPath();
 ctx.moveTo(22, 8); ctx.lineTo(48, 8); ctx.lineTo(42, 16); ctx.lineTo(45, 24); ctx.lineTo(25, 24); ctx.lineTo(28, 16);
 ctx.closePath(); ctx.fill();
 ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1; ctx.stroke();
 } else if (npc.id === 'merchant') {
 // Mystery Treasure Chest & Lantern Post
 ctx.fillStyle = '#78350f';
 ctx.fillRect(24, 4, 24, 18);
 ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.5; ctx.strokeRect(24, 4, 24, 18);
 } else if (npc.id === 'alchemist') {
 // Bubbling Emerald Cauldron
 ctx.fillStyle = '#1e293b';
 ctx.beginPath(); ctx.arc(30, 12, 13, 0, Math.PI * 2); ctx.fill();
 ctx.fillStyle = '#34d399';
 ctx.beginPath(); ctx.ellipse(30, 7, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
 } else if (npc.id === 'chaosStatue' || npc.id === 'lacrimaStatue') {
 // Ornate Obsidian & Gold Obelisk Statue
 ctx.fillStyle = '#1e293b';
 ctx.beginPath();
 ctx.moveTo(-18, 20); ctx.lineTo(-12, -28); ctx.lineTo(0, -40); ctx.lineTo(12, -28); ctx.lineTo(18, 20);
 ctx.closePath(); ctx.fill();
 ctx.strokeStyle = npc.color; ctx.lineWidth = 2; ctx.stroke();
 ctx.fillStyle = npc.color;
 ctx.beginPath(); ctx.arc(0, -14 + Math.sin(t * 3) * 3, 8, 0, Math.PI * 2); ctx.fill();
 }

 // Humanoid 2.5D Figure (for non-statue NPCs)
 if (npc.id !== 'chaosStatue' && npc.id !== 'lacrimaStatue') {
 const bob = Math.sin(t * 2.6 + npc.x) * 1.6;
 // Cloak / Robe
 ctx.fillStyle = npc.color;
 ctx.beginPath();
 ctx.moveTo(-13, -6 + bob); ctx.lineTo(13, -6 + bob); ctx.lineTo(16, 18); ctx.lineTo(-16, 18);
 ctx.closePath(); ctx.fill();
 ctx.strokeStyle = '#1e1b18'; ctx.lineWidth = 1.5; ctx.stroke();
 // Shoulders & Armor Trim
 ctx.fillStyle = '#e2b857';
 ctx.fillRect(-14, -7 + bob, 28, 4);
 // Head
 ctx.fillStyle = '#fed7aa';
 ctx.beginPath(); ctx.arc(0, -15 + bob, 8.5, 0, Math.PI * 2); ctx.fill();
 // Hat / Hood / Hammer
 if (npc.id === 'blacksmith') {
 ctx.fillStyle = '#7c2d12';
 ctx.fillRect(-9, -23 + bob, 18, 5);
 // Glowing Smithing Hammer in hand
 ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5;
 ctx.beginPath(); ctx.moveTo(13, 2 + bob); ctx.lineTo(22, -12 + bob + Math.sin(t * 5) * 4); ctx.stroke();
 } else {
 ctx.fillStyle = '#1e1b4b';
 ctx.beginPath(); ctx.arc(0, -18 + bob, 9, Math.PI, 0); ctx.fill();
 }
 }

 // Crisp Overhead Nameplate
 ctx.font = 'bold 12px "PingFang SC", sans-serif';
 const nameTxt = `${npc.ico} ${npc.name}`;
 const tw = ctx.measureText(nameTxt).width + 14;
 ctx.fillStyle = 'rgba(9, 12, 20, 0.86)';
 ctx.strokeStyle = 'rgba(214, 171, 86, 0.65)';
 ctx.lineWidth = 1;
 ctx.beginPath(); ctx.roundRect(-tw * 0.5, -56, tw, 18, 4); ctx.fill(); ctx.stroke();
 ctx.fillStyle = '#ffe299';
 ctx.textAlign = 'center';
 ctx.textBaseline = 'middle';
 ctx.fillText(nameTxt, 0, -47);

 ctx.font = '10px "PingFang SC", sans-serif';
 ctx.fillStyle = '#cbd5e1';
 ctx.fillText(npc.role, 0, -31);
 ctx.restore();
}

function drawHero25D(ctx, p, t) {
 ctx.save();
 ctx.translate(p.x, p.y);

 // Righteous Fire Solar Halo if active!
 if (p.rfActive) {
 const s = STATE.derived;
 const rfR = 168 * (1 + (s.areaPct || 0) / 100);
 const rg = ctx.createRadialGradient(0, 0, rfR * 0.35, 0, 0, rfR);
 rg.addColorStop(0, 'rgba(251, 146, 60, 0.06)');
 rg.addColorStop(0.78, 'rgba(249, 115, 22, 0.24)');
 rg.addColorStop(1, 'rgba(234, 88, 12, 0.52)');
 ctx.fillStyle = rg;
 ctx.beginPath(); ctx.arc(0, 0, rfR, 0, Math.PI * 2); ctx.fill();
 ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
 ctx.lineWidth = 2;
 ctx.beginPath(); ctx.arc(0, 0, rfR, 0, Math.PI * 2); ctx.stroke();
 }

 // Ground Shadow & Golden Hunter Aura
 ctx.fillStyle = 'rgba(0,0,0,0.55)';
 ctx.beginPath(); ctx.ellipse(0, 18, 20, 8.5, 0, 0, Math.PI * 2); ctx.fill();

 const moving = Math.abs(INPUT.keys.KeyA ? -1 : INPUT.keys.KeyD ? 1 : 0) + Math.abs(INPUT.keys.KeyW ? -1 : INPUT.keys.KeyS ? 1 : 0) > 0 || !!p.walkTargetNpc;
 const stride = moving ? Math.sin(t * 14) * 5 : 0;
 const bob = moving ? Math.abs(Math.cos(t * 14)) * 2 : Math.sin(t * 3) * 1.2;
 const dir = (INPUT.worldMouseX >= p.x) ? 1 : -1;

 ctx.save();
 ctx.scale(dir, 1);

 // Flowing Crimson-Gold Cloak
 ctx.fillStyle = '#7f1d1d';
 ctx.beginPath();
 ctx.moveTo(-6, -12 - bob);
 ctx.quadraticCurveTo(-22 - Math.abs(stride), 4, -18 - stride * 0.6, 15);
 ctx.lineTo(-2, 12);
 ctx.closePath();
 ctx.fill();

 // Striding Armored Greaves
 ctx.fillStyle = '#64748b';
 ctx.fillRect(-7 + stride * 0.5, 7, 5, 11);
 ctx.fillRect(2 - stride * 0.5, 7, 5, 11);

 // Gothic Plate Cuirass
 const hasUniqueBody = STATE.equipment.body && STATE.equipment.body.rarity === 'unique';
 ctx.fillStyle = hasUniqueBody ? '#b45309' : '#334155';
 ctx.beginPath();
 ctx.moveTo(-11, -11 - bob); ctx.lineTo(11, -11 - bob); ctx.lineTo(9, 8 - bob); ctx.lineTo(-9, 8 - bob);
 ctx.closePath(); ctx.fill();
 ctx.strokeStyle = '#eab308'; ctx.lineWidth = 1.4; ctx.stroke();

 // Pauldrons
 ctx.fillStyle = '#d97706';
 ctx.beginPath(); ctx.arc(-11, -9 - bob, 5.5, 0, Math.PI * 2); ctx.fill();
 ctx.beginPath(); ctx.arc(11, -9 - bob, 5.5, 0, Math.PI * 2); ctx.fill();

 // Offhand Shield (if equipped)
 if (STATE.equipment.offhand) {
 ctx.fillStyle = '#1e3a8a';
 ctx.strokeStyle = '#67e8f9';
 ctx.lineWidth = 1.8;
 ctx.beginPath();
 ctx.moveTo(-14, -10 - bob); ctx.lineTo(-4, -10 - bob); ctx.lineTo(-5, 6 - bob); ctx.lineTo(-9, 11 - bob); ctx.lineTo(-14, 6 - bob);
 ctx.closePath(); ctx.fill(); ctx.stroke();
 }

 // Visored Knight Helm & Glowing Eyes
 ctx.fillStyle = '#475569';
 ctx.beginPath(); ctx.arc(0, -20 - bob, 8.5, 0, Math.PI * 2); ctx.fill();
 ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.3; ctx.stroke();
 ctx.fillStyle = '#38bdf8';
 ctx.fillRect(1, -22 - bob, 5, 2.5);

 // Main-Hand Runeblade / Greatsword with Swing Arc
 const swingAng = p.swingTimer > 0 ? Math.sin(p.swingTimer * 26) * 1.2 : -0.35;
 ctx.save();
 ctx.translate(10, -4 - bob);
 ctx.rotate(swingAng);
 const wep = STATE.equipment.weapon;
 const bladeCol = wep && wep.rarity === 'legendary' ? '#ff5436' : (wep && wep.rarity === 'unique' ? '#fb923c' : '#e2e8f0');
 ctx.fillStyle = '#eab308';
 ctx.fillRect(-4, -2, 8, 4);
 ctx.fillStyle = bladeCol;
 ctx.beginPath();
 ctx.moveTo(2, -3); ctx.lineTo(26, -1.5); ctx.lineTo(30, 0); ctx.lineTo(26, 1.5); ctx.lineTo(2, 3);
 ctx.closePath(); ctx.fill();
 ctx.restore();

 ctx.restore();

 // Overhead ES Halo if ES > 0
 if (p.es > 0) {
 ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
 ctx.lineWidth = 1.6;
 ctx.beginPath(); ctx.ellipse(0, -4, 22, 27, 0, 0, Math.PI * 2); ctx.stroke();
 }
 ctx.restore();
}

function drawMonster25D(ctx, m, t) {
 ctx.save();
 ctx.translate(m.x, m.y);
 const r = m.radius || 18;

 // Ground Shadow
 ctx.fillStyle = 'rgba(0,0,0,0.52)';
 ctx.beginPath(); ctx.ellipse(0, r * 0.72, r * 0.95, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();

 if (m.isDummy) {
 // Wooden & Iron Target Dummy
 ctx.fillStyle = '#78350f';
 ctx.fillRect(-4, -r, 8, r * 1.7);
 ctx.fillRect(-16, -r * 0.55, 32, 6);
 ctx.fillStyle = m.hitFlash > 0 ? '#fef9c3' : '#d97706';
 ctx.beginPath(); ctx.arc(0, -r * 0.25, 12, 0, Math.PI * 2); ctx.fill();
 ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.5; ctx.stroke();
 ctx.fillStyle = '#fef08a'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
 ctx.fillText('DPS木桩', 0, -r - 8);
 ctx.restore();
 return;
 }

 const arch = m.archetype || (['skeleton','cultist','hound','serpent','golem'][(m.id ? String(m.id).charCodeAt(String(m.id).length-1) : 0) % 5]);
 const bob = Math.sin(t * 5 + m.x * 0.05) * 2.2;
 const flashing = m.hitFlash > 0;

 if (m.isRaidBoss || m.isBoss) {
 // Pulsing Colossal Boss Aura Ring
 const col = m.color || '#ef4444';
 const pulseR = r * 1.35 + Math.sin(t * 4.5) * 5;
 ctx.strokeStyle = col;
 ctx.globalAlpha = 0.55;
 ctx.lineWidth = 2.6;
 ctx.beginPath(); ctx.ellipse(0, r * 0.55, pulseR, pulseR * 0.44, 0, 0, Math.PI * 2); ctx.stroke();
 ctx.globalAlpha = 1;

 // Wings / Mantle tinted by Boss Identity
 const wingCol = m.raidId === 'celene' ? 'rgba(14, 116, 144, 0.82)'
 : m.raidId === 'vilam' ? 'rgba(88, 28, 135, 0.84)'
 : m.raidId === 'karthus' ? 'rgba(159, 18, 57, 0.86)'
 : 'rgba(127, 29, 29, 0.82)';
 ctx.fillStyle = flashing ? 'rgba(255, 250, 220, 0.9)' : wingCol;
 ctx.beginPath();
 ctx.moveTo(0, -10 + bob); ctx.lineTo(-r * 1.5, -r * 0.98 + bob); ctx.lineTo(-r * 1.1, r * 0.32);
 ctx.moveTo(0, -10 + bob); ctx.lineTo(r * 1.5, -r * 0.98 + bob); ctx.lineTo(r * 1.1, r * 0.32);
 ctx.fill();
 // Armored Torso
 ctx.fillStyle = flashing ? '#fffbeb' : col;
 ctx.beginPath(); ctx.arc(0, -4 + bob, r * 0.78, 0, Math.PI * 2); ctx.fill();
 ctx.strokeStyle = m.stunnedTimer > 0 ? '#67e8f9' : '#fde047'; ctx.lineWidth = 2.5; ctx.stroke();
 // Twin Curved Horns / Crown
 ctx.strokeStyle = m.raidId === 'celene' ? '#bae6fd' : '#fef08a'; ctx.lineWidth = 3.2;
 ctx.beginPath();
 ctx.moveTo(-10, -r * 0.65 + bob); ctx.quadraticCurveTo(-22, -r * 1.25, -14, -r * 1.42);
 ctx.moveTo(10, -r * 0.65 + bob); ctx.quadraticCurveTo(22, -r * 1.25, 14, -r * 1.42);
 ctx.stroke();
 // Glowing Eyes
 ctx.fillStyle = '#fff';
 ctx.fillRect(-8, -10 + bob, 5, 3);
 ctx.fillRect(3, -10 + bob, 5, 3);
 } else {
 // Rare / Breach Elemental Aura Ring
 if (m.isRare || m.isBreachMob) {
 const elemAura = m.isBreachMob ? 'rgba(216, 180, 254, 0.78)'
 : m.elem === '火焰' ? 'rgba(249, 115, 22, 0.75)'
 : m.elem === '冰霜' ? 'rgba(56, 189, 248, 0.75)'
 : m.elem === '闪电' ? 'rgba(167, 139, 250, 0.75)'
 : m.elem === '混沌' ? 'rgba(74, 222, 128, 0.75)'
 : 'rgba(250, 204, 21, 0.72)';
 ctx.strokeStyle = elemAura;
 ctx.lineWidth = m.isRare ? 2.2 : 1.5;
 ctx.beginPath(); ctx.ellipse(0, r * 0.55, r * 1.15 + Math.sin(t * 6) * 1.5, r * 0.52, 0, 0, Math.PI * 2); ctx.stroke();
 }
 const baseCol = m.isRare ? '#eab308' : (m.color || '#94a3b8');
 if (arch === 'hound') {
 ctx.fillStyle = flashing ? '#fef3c7' : '#7f1d1d';
 ctx.beginPath(); ctx.ellipse(0, 2 + bob * 0.5, r * 0.95, r * 0.58, 0, 0, Math.PI * 2); ctx.fill();
 ctx.fillStyle = flashing ? '#fff' : '#f87171';
 ctx.beginPath(); ctx.arc(r * 0.65, -4 + bob, r * 0.42, 0, Math.PI * 2); ctx.fill();
 } else if (arch === 'cultist') {
 ctx.fillStyle = flashing ? '#fef3c7' : '#4c1d95';
 ctx.beginPath(); ctx.moveTo(-r*0.7, r*0.65); ctx.lineTo(0, -r*0.95 + bob); ctx.lineTo(r*0.7, r*0.65); ctx.closePath(); ctx.fill();
 ctx.fillStyle = flashing ? '#fff' : '#c084fc';
 ctx.beginPath(); ctx.arc(0, -r*0.45 + bob, r*0.35, 0, Math.PI * 2); ctx.fill();
 } else if (arch === 'golem') {
 ctx.fillStyle = flashing ? '#fef9c3' : '#334155';
 ctx.fillRect(-r * 0.72, -r * 0.72 + bob * 0.4, r * 1.44, r * 1.35);
 ctx.strokeStyle = baseCol; ctx.lineWidth = 1.8;
 ctx.strokeRect(-r * 0.72, -r * 0.72 + bob * 0.4, r * 1.44, r * 1.35);
 } else {
 // Armored Skeleton / Abyssal Serpent
 ctx.fillStyle = flashing ? '#fef9c3' : '#1e293b';
 ctx.beginPath(); ctx.arc(0, 0 + bob, r * 0.68, 0, Math.PI * 2); ctx.fill();
 ctx.strokeStyle = baseCol; ctx.lineWidth = 1.6; ctx.stroke();
 ctx.fillStyle = flashing ? '#fff' : '#e2e8f0';
 ctx.beginPath(); ctx.arc(0, -r * 0.55 + bob, r * 0.42, 0, Math.PI * 2); ctx.fill();
 }
 }

 // Stun / Chill Status Indicator
 if (m.stunnedTimer > 0) {
 ctx.strokeStyle = '#67e8f9';
 ctx.lineWidth = 2;
 ctx.beginPath(); ctx.arc(0, -r - 22, 8, t * 5, t * 5 + Math.PI * 1.3); ctx.stroke();
 }

 // Crisp Overhead Monster Health Bar
 const hpPct = Math.max(0, Math.min(1, m.hp / m.maxHp));
 const bw = Math.max(30, r * 2.1);
 ctx.fillStyle = 'rgba(0,0,0,0.78)';
 ctx.fillRect(-bw * 0.5, -r - 14, bw, 5);
 ctx.fillStyle = m.isBoss ? '#f97316' : (m.isRare ? '#facc15' : (m.isBreachMob ? '#d946ef' : '#ef4444'));
 ctx.fillRect(-bw * 0.5, -r - 14, bw * hpPct, 5);
 ctx.restore();
}

function drawMinionsAndTotems25D(ctx, t) {
 // Minions
 STATE.minions.forEach(mn => {
 ctx.save();
 ctx.translate(mn.x, mn.y);
 const scale = mn.kind === 'titan' ? 1.45 : 0.92;
 ctx.scale(scale, scale);
 ctx.fillStyle = 'rgba(34, 197, 94, 0.24)';
 ctx.beginPath(); ctx.ellipse(0, 12, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
 ctx.fillStyle = mn.kind === 'mage' ? '#0284c7' : '#15803d';
 ctx.fillRect(-7, -8, 14, 18);
 ctx.fillStyle = '#dcfce7';
 ctx.beginPath(); ctx.arc(0, -13, 6.5, 0, Math.PI * 2); ctx.fill();
 ctx.restore();
 });

 // Totems ( + optional beam links!)
 STATE.totems.forEach(tt => {
 if (tt.beamLink) {
 ctx.strokeStyle = 'rgba(251, 146, 60, 0.65)';
 ctx.lineWidth = 3;
 ctx.beginPath(); ctx.moveTo(STATE.player.x, STATE.player.y); ctx.lineTo(tt.x, tt.y); ctx.stroke();
 }
 ctx.save();
 ctx.translate(tt.x, tt.y);
 ctx.fillStyle = 'rgba(251, 146, 60, 0.26)';
 ctx.beginPath(); ctx.ellipse(0, 14, 18, 8, 0, 0, Math.PI * 2); ctx.fill();
 ctx.fillStyle = '#7c2d12';
 ctx.fillRect(-9, -22, 18, 34);
 ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 1.8; ctx.strokeRect(-9, -22, 18, 34);
 ctx.fillStyle = '#fde047';
 ctx.beginPath(); ctx.arc(0, -25, 6, 0, Math.PI * 2); ctx.fill();
 ctx.restore();
 });

 // Storm Brands
 STATE.brands.forEach(br => {
 ctx.save();
 ctx.translate(br.x, br.y);
 ctx.rotate(t * 4);
 ctx.strokeStyle = '#38bdf8';
 ctx.lineWidth = 2;
 ctx.strokeRect(-8, -8, 16, 16);
 ctx.restore();
 });
}

// 2.5D Canvas Renderer
function renderGame() {
 const canvas = document.getElementById('gameCanvas');
 if (!canvas) return;
 const ctx = canvas.getContext('2d');
 const W = canvas.width, H = canvas.height;
 const p = STATE.player;
 const tNow = performance.now() * 0.001;

 // Decay smooth micro screen-shake
 if (VFX_STATE.shakeMag > 0.15) {
 VFX_STATE.shakeX = (Math.random() - 0.5) * 2 * VFX_STATE.shakeMag;
 VFX_STATE.shakeY = (Math.random() - 0.5) * 2 * VFX_STATE.shakeMag;
 VFX_STATE.shakeMag *= 0.86;
 } else {
 VFX_STATE.shakeMag = 0; VFX_STATE.shakeX = 0; VFX_STATE.shakeY = 0;
 }

 const camX = Number.isFinite(p.x) ? p.x : 0;
 const camY = Number.isFinite(p.y) ? p.y : 0;
 const sx = Number.isFinite(VFX_STATE.shakeX) ? VFX_STATE.shakeX : 0;
 const sy = Number.isFinite(VFX_STATE.shakeY) ? VFX_STATE.shakeY : 0;
 INPUT.worldMouseX = camX + (INPUT.mouseX - W * 0.5);
 INPUT.worldMouseY = camY + (INPUT.mouseY - H * 0.5);

 // Always reset canvas transform & graphic state at frame start so camera can NEVER drift!
 ctx.setTransform(1, 0, 0, 1, 0, 0);
 ctx.globalAlpha = 1;
 ctx.setLineDash([]);

 // Biome / Raid Arena Palette
 const biomePal = STATE.zone.type === 'town'
 ? { bg: '#14110c', grid: 'rgba(230, 184, 92, 0.09)', border: 'rgba(230, 184, 92, 0.35)', mote: 'rgba(253, 224, 71, 0.38)' }
 : STATE.zone.type === 'raid'
 ? (STATE.zone.raidId === 'celene'
 ? { bg: '#07131e', grid: 'rgba(56, 189, 248, 0.11)', border: 'rgba(56, 189, 248, 0.5)', mote: 'rgba(186, 230, 253, 0.45)' }
 : STATE.zone.raidId === 'karthus'
 ? { bg: '#190810', grid: 'rgba(244, 63, 94, 0.11)', border: 'rgba(244, 63, 94, 0.52)', mote: 'rgba(251, 113, 133, 0.45)' }
 : STATE.zone.raidId === 'magroth'
 ? { bg: '#180c08', grid: 'rgba(249, 115, 22, 0.11)', border: 'rgba(249, 115, 22, 0.5)', mote: 'rgba(251, 146, 60, 0.48)' }
 : { bg: '#120818', grid: 'rgba(192, 132, 252, 0.11)', border: 'rgba(192, 132, 252, 0.5)', mote: 'rgba(216, 180, 254, 0.45)' })
 : STATE.zone.biome === 'magma'
 ? { bg: '#160c0a', grid: 'rgba(249, 115, 22, 0.09)', border: 'rgba(239, 68, 68, 0.45)', mote: 'rgba(251, 146, 60, 0.42)' }
 : STATE.zone.biome === 'frost'
 ? { bg: '#08131d', grid: 'rgba(103, 232, 249, 0.09)', border: 'rgba(56, 189, 248, 0.45)', mote: 'rgba(186, 230, 253, 0.45)' }
 : STATE.zone.biome === 'blight'
 ? { bg: '#0a140f', grid: 'rgba(74, 222, 128, 0.09)', border: 'rgba(74, 222, 128, 0.42)', mote: 'rgba(134, 239, 172, 0.40)' }
 : { bg: '#090d16', grid: 'rgba(148, 163, 184, 0.09)', border: 'rgba(168, 85, 247, 0.42)', mote: 'rgba(196, 181, 253, 0.40)' };

 ctx.clearRect(0, 0, W, H);
 ctx.fillStyle = biomePal.bg;
 ctx.fillRect(0, 0, W, H);

 ctx.save();
 try {
 ctx.translate(W * 0.5 - camX + sx, H * 0.5 - camY + sy);

 // 1. Floor Tiles & Saluto Town Plaza Architecture
 if (STATE.zone.type === 'town') {
 // Golden Sanctuary Cobblestone Plaza
 ctx.fillStyle = '#1e1912';
 ctx.fillRect(-950, -950, 1900, 1900);
 ctx.strokeStyle = biomePal.grid;
 ctx.lineWidth = 1;
 for (let gx = -900; gx <= 900; gx += 75) {
 ctx.beginPath(); ctx.moveTo(gx, -900); ctx.lineTo(gx, 900); ctx.stroke();
 ctx.beginPath(); ctx.moveTo(-900, gx); ctx.lineTo(900, gx); ctx.stroke();
 }
 // Central Sacred Zodiac 12-Spoke Mosaic Plaza Circle
 const grad = ctx.createRadialGradient(0, 0, 20, 0, 0, 355);
 grad.addColorStop(0, 'rgba(230, 184, 92, 0.24)');
 grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.08)');
 grad.addColorStop(1, 'rgba(0,0,0,0)');
 ctx.fillStyle = grad;
 ctx.beginPath(); ctx.arc(0, 0, 355, 0, Math.PI * 2); ctx.fill();
 ctx.strokeStyle = 'rgba(230, 184, 92, 0.38)';
 ctx.lineWidth = 2;
 ctx.beginPath(); ctx.arc(0, 0, 175, 0, Math.PI * 2); ctx.stroke();
 ctx.strokeStyle = 'rgba(230, 184, 92, 0.16)';
 ctx.lineWidth = 1.2;
 ctx.beginPath(); ctx.arc(0, 0, 235, 0, Math.PI * 2); ctx.stroke();
 for (let k = 0; k < 12; k++) {
 const a = (Math.PI * 2 * k) / 12 + tNow * 0.03;
 ctx.beginPath();
 ctx.moveTo(Math.cos(a) * 48, Math.sin(a) * 48);
 ctx.lineTo(Math.cos(a) * 175, Math.sin(a) * 175);
 ctx.stroke();
 }

 // 4 Sanctuary Corner Braziers with Warm Flickering Firelight
 [[-215, -125], [215, -125], [-215, 145], [215, 145]].forEach(([bx, by], idx) => {
 const flick = 0.85 + Math.sin(tNow * 8 + idx * 1.9) * 0.15;
 const fg = ctx.createRadialGradient(bx, by - 6, 4, bx, by, 72 * flick);
 fg.addColorStop(0, 'rgba(251, 146, 60, 0.35)');
 fg.addColorStop(0.5, 'rgba(234, 88, 12, 0.12)');
 fg.addColorStop(1, 'rgba(0,0,0,0)');
 ctx.fillStyle = fg;
 ctx.beginPath(); ctx.arc(bx, by, 72 * flick, 0, Math.PI * 2); ctx.fill();
 ctx.fillStyle = '#3b2c1a';
 ctx.beginPath(); ctx.ellipse(bx, by + 6, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
 ctx.fillStyle = '#fb923c';
 ctx.beginPath(); ctx.arc(bx, by - 2, 6 * flick, 0, Math.PI * 2); ctx.fill();
 ctx.fillStyle = '#fef08a';
 ctx.beginPath(); ctx.arc(bx, by - 4, 3 * flick, 0, Math.PI * 2); ctx.fill();
 });

 // South Courtyard Training Dummy Arena Zone
 ctx.strokeStyle = 'rgba(163, 230, 53, 0.32)';
 ctx.strokeRect(-230, 210, 270, 125);
 ctx.fillStyle = 'rgba(163, 230, 53, 0.72)';
 ctx.font = 'bold 12px sans-serif';
 ctx.textAlign = 'center';
 ctx.fillText('🎯 萨鲁托木桩试炼庭院 (可自由施放技能测DPS)', -95, 228);

 // Draw 6 Physical Map Portals orbiting Chaos Statue!
 if (STATE.savedDungeon && STATE.savedDungeon.portalsLeft > 0) {
 const pts = getTownPortalCoords(STATE.savedDungeon.portalsLeft, STATE.savedDungeon.portalsMax);
 const t = performance.now() * 0.004;
 pts.forEach((pt, idx) => {
 ctx.save();
 ctx.translate(pt.x, pt.y);
 ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
 ctx.beginPath(); ctx.ellipse(0, 0, 20, 28, Math.sin(t + idx)*0.12, 0, Math.PI * 2); ctx.fill();
 ctx.strokeStyle = '#67e8f9';
 ctx.lineWidth = 2.5;
 ctx.beginPath(); ctx.ellipse(0, 0, 15, 24, 0, 0, Math.PI * 2); ctx.stroke();
 ctx.fillStyle = '#e0f2fe';
 ctx.font = 'bold 10px sans-serif';
 ctx.fillText(`传送门 #${idx+1}`, 0, -32);
 ctx.restore();
 });
 }

 // Draw 9 Physically Stationed 2.5D Saluto Town NPCs & Architectural Stalls
 if (p.walkTargetNpc) {
 ctx.save();
 ctx.setLineDash([6, 5]);
 ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
 ctx.lineWidth = 2;
 ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.walkTargetNpc.x, p.walkTargetNpc.y); ctx.stroke();
 ctx.restore();
 }
 SALUTO_TOWN_NPCS.slice().sort((a, b) => a.y - b.y).forEach(npc => drawNpc25D(ctx, npc, tNow));
 } else {
 // Dungeon / Abyss / Raid Grid & Biome Arena Border
 ctx.strokeStyle = biomePal.grid;
 ctx.lineWidth = 1;
 for (let gx = -960; gx <= 960; gx += 80) {
 ctx.beginPath(); ctx.moveTo(gx, -960); ctx.lineTo(gx, 960); ctx.stroke();
 ctx.beginPath(); ctx.moveTo(-960, gx); ctx.lineTo(960, gx); ctx.stroke();
 }
 ctx.strokeStyle = biomePal.border;
 ctx.lineWidth = 3;
 ctx.strokeRect(-930, -930, 1860, 1860);

 // All Active Expanding Purple Breach Rings (Supports Multiple Simultaneous Breaches!)
 const activeBreaches = Array.isArray(STATE.zone.breaches) ? STATE.zone.breaches : (STATE.zone.breach ? [STATE.zone.breach] : []);
 activeBreaches.forEach(br => {
 if (!br) return;
 const r = Math.max(12, Number.isFinite(br.radius) ? br.radius : 65);
 const bx = Number.isFinite(br.x) ? br.x : 0;
 const by = Number.isFinite(br.y) ? br.y : 0;
 const bg = ctx.createRadialGradient(bx, by, r * 0.2, bx, by, r);
 bg.addColorStop(0, 'rgba(88, 28, 135, 0.10)');
 bg.addColorStop(0.75, 'rgba(168, 85, 247, 0.22)');
 bg.addColorStop(1, 'rgba(232, 121, 249, 0.45)');
 ctx.fillStyle = bg;
 ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
 ctx.save();
 ctx.translate(bx, by);
 ctx.rotate(tNow * 0.6);
 ctx.setLineDash([14, 8]);
 ctx.strokeStyle = '#e879f9';
 ctx.lineWidth = 3;
 ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
 ctx.restore();
 });

 // Draw Shrines, Strongboxes & Purple Breach Hands
 STATE.interactables.forEach(ob => {
 if (ob.used) return;
 if (ob.kind === 'breachHand') {
 const pr = 26 + Math.sin(tNow * 6) * 4;
 ctx.fillStyle = 'rgba(168, 85, 247, 0.28)';
 ctx.beginPath(); ctx.arc(ob.x, ob.y, pr, 0, Math.PI * 2); ctx.fill();
 ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 2;
 ctx.beginPath(); ctx.arc(ob.x, ob.y, pr + 4, tNow * 2, tNow * 2 + Math.PI * 1.4); ctx.stroke();
 ctx.font = '24px sans-serif'; ctx.textAlign = 'center';
 ctx.fillText('🟣', ob.x, ob.y + 7);
 ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = '#f0abfc';
 ctx.fillText(ob.name, ob.x, ob.y - 30);
 } else {
 ctx.fillStyle = ob.kind === 'shrine' ? 'rgba(250,204,21,0.24)' : 'rgba(249,115,22,0.24)';
 ctx.beginPath(); ctx.arc(ob.x, ob.y, 24, 0, Math.PI * 2); ctx.fill();
 ctx.font = '22px sans-serif';
 ctx.textAlign = 'center';
 ctx.fillText(ob.kind === 'shrine' ? '⛩️' : '🧰', ob.x, ob.y + 6);
 ctx.font = 'bold 11px sans-serif';
 ctx.fillStyle = '#fde047';
 ctx.fillText(ob.name, ob.x, ob.y - 26);
 }
 });
 }

 // Ambient Atmospheric Dust / Ember / Starlight Motes
 ctx.fillStyle = biomePal.mote;
 VFX_STATE.ambientMotes.forEach(mt => {
 const mx = mt.x + Math.sin(tNow * 0.7 + mt.phase) * 28;
 const my = mt.y - ((tNow * mt.spd) % 160);
 if (Math.abs(mx - camX) < W * 0.65 && Math.abs(my - camY) < H * 0.65) {
 ctx.beginPath(); ctx.arc(mx, my, mt.r, 0, Math.PI * 2); ctx.fill();
 }
 });

 // 2. Ground Effects, Raid Boss Wipe Telegraph Ring & Safe Dome
 STATE.groundEffects.forEach(g => {
 const gr = Math.max(1, Number.isFinite(g.r) ? g.r : 20);
 ctx.fillStyle = g.color;
 ctx.beginPath(); ctx.arc(g.x, g.y, gr, 0, Math.PI * 2); ctx.fill();
 });
 STATE.monsters.forEach(m => {
 if (m.isRaidBoss && m.wipeCastTimer > 0) {
 const prog = Math.max(0.02, Math.min(1, 1 - m.wipeCastTimer / 5.2));
 const maxR = 460;
 ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
 ctx.beginPath(); ctx.arc(m.x, m.y, maxR * prog, 0, Math.PI * 2); ctx.fill();
 ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
 ctx.lineWidth = 2.5;
 ctx.beginPath(); ctx.arc(m.x, m.y, maxR, 0, Math.PI * 2); ctx.stroke();
 ctx.beginPath(); ctx.arc(m.x, m.y, maxR * prog, 0, Math.PI * 2); ctx.stroke();
 }
 if (m.safeDome) {
 const sdr = Math.max(10, Number.isFinite(m.safeDome.r) ? m.safeDome.r : 80);
 ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
 ctx.strokeStyle = '#fde047';
 ctx.lineWidth = 3;
 ctx.beginPath(); ctx.arc(m.safeDome.x, m.safeDome.y, sdr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
 ctx.save();
 ctx.translate(m.safeDome.x, m.safeDome.y);
 ctx.rotate(-tNow * 2.2);
 ctx.setLineDash([12, 8]);
 ctx.strokeStyle = '#fef9c3';
 ctx.lineWidth = 2;
 ctx.beginPath(); ctx.arc(0, 0, sdr + 7, 0, Math.PI * 2); ctx.stroke();
 ctx.restore();
 ctx.fillStyle = '#fef08a';
 ctx.font = 'bold 12px sans-serif';
 ctx.textAlign = 'center';
 ctx.fillText('🛡 灭团技庇护圣罩 (速进!)', m.safeDome.x, m.safeDome.y - sdr - 12);
 }
 });

 // 3. Ground Loot Labels & Tall Skyward Loot Beams
 const mode = STATE.pet.groundLabelMode;
 STATE.groundLoot.forEach(l => {
 const radarTier = typeof classifyLootRadarTier === 'function' ? classifyLootRadarTier(l) : null;
 const isHigh = !!radarTier || l.kind !== 'gear' || (l.item && (l.item.rarity === 'unique' || l.item.rarity === 'rare'));
 if (mode === 'strict' && !isHigh) return;
 if (radarTier && radarTier.beam) {
 const beamH = radarTier.tier === 'unique' ? 92 : radarTier.tier === 'sacred' ? 84 : 64;
 const lg = ctx.createLinearGradient(l.x, l.y, l.x, l.y - beamH);
 lg.addColorStop(0, radarTier.beam);
 lg.addColorStop(1, 'rgba(0,0,0,0)');
 ctx.strokeStyle = lg;
 ctx.lineWidth = radarTier.tier === 'unique' ? 5 : 3.5;
 ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(l.x, l.y - beamH); ctx.stroke();
 }
 ctx.fillStyle = l.color || '#fff';
 ctx.beginPath(); ctx.arc(l.x, l.y, 6, 0, Math.PI * 2); ctx.fill();
 if (mode === 'all' || isHigh) {
 ctx.font = 'bold 11px sans-serif';
 ctx.textAlign = 'center';
 ctx.fillStyle = 'rgba(8, 11, 18, 0.86)';
 const tw = ctx.measureText(l.name).width + 10;
 ctx.fillRect(l.x - tw * 0.5, l.y - 24, tw, 16);
 ctx.fillStyle = l.color || '#fff';
 ctx.fillText(l.name, l.x, l.y - 12);
 }
 });

 // 4 & 5. Y-Sorted Articulated 2.5D Monsters, Bosses, Minions, Totems, 2.5D Pet & Hero
 drawMinionsAndTotems25D(ctx, tNow);
 STATE.monsters.slice().sort((a, b) => a.y - b.y).forEach(m => drawMonster25D(ctx, m, tNow));

 if (p.bvStacks > 0) {
 const tBv = tNow * 8;
 const r = 72;
 ctx.fillStyle = '#e2e8f0';
 for (let b = 0; b < p.bvStacks; b++) {
 const a = tBv + (Math.PI * 2 * b) / p.bvStacks;
 ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 4.5, 0, Math.PI * 2); ctx.fill();
 }
 }

 // Draw Articulated 2.5D Companion Pet!
 drawPet25D(ctx, STATE.pet, tNow);
 drawHero25D(ctx, p, tNow);

 // 6. Projectiles, Beams, Rings, Crit Sparks & Floating Damage Numbers
 STATE.projectiles.forEach(pr => {
 ctx.fillStyle = pr.color || '#fff';
 ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.isEnemyProj ? 6.5 : 5.5, 0, Math.PI * 2); ctx.fill();
 });
 STATE.particles.forEach(pt => {
 const alpha = Math.max(0, Math.min(1, pt.life / Math.max(0.001, pt.maxLife)));
 ctx.globalAlpha = alpha;
 if (pt.kind === 'ring') {
 const r = Math.max(1, (pt.maxR || 40) * (1 - alpha * 0.65));
 ctx.strokeStyle = pt.color;
 ctx.lineWidth = 3;
 ctx.beginPath(); ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2); ctx.stroke();
 } else if (pt.kind === 'beam') {
 ctx.strokeStyle = pt.color;
 ctx.lineWidth = 3;
 ctx.beginPath(); ctx.moveTo(pt.x1, pt.y1); ctx.lineTo(pt.x2, pt.y2); ctx.stroke();
 } else if (pt.kind === 'spark') {
 ctx.fillStyle = pt.color;
 ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(1, pt.r || 2.5), 0, Math.PI * 2); ctx.fill();
 }
 ctx.globalAlpha = 1;
 });
 STATE.floatTexts.forEach(ft => {
 ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / Math.max(0.001, ft.maxLife)));
 ctx.font = `bold ${ft.size}px sans-serif`;
 ctx.textAlign = 'center';
 ctx.fillStyle = ft.color;
 ctx.fillText(ft.txt, ft.x, ft.y);
 ctx.globalAlpha = 1;
 });
 } finally {
 ctx.restore();
 }

 // 7. Screen-Space Atmospheric Vignette for Delirium Mist
 if (STATE.zone.type === 'map' && STATE.zone.delirium && STATE.zone.delirium.active) {
 const intensity = Math.min(0.42, 0.16 + STATE.zone.delirium.tier * 0.032);
 const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.34, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
 vg.addColorStop(0, 'rgba(0,0,0,0)');
 vg.addColorStop(1, `rgba(148, 163, 184, ${intensity.toFixed(2)})`);
 ctx.fillStyle = vg;
 ctx.fillRect(0, 0, W, H);
 }
}

function classifyLootRadarTier(l) {
 if (!l) return null;
 if (l.kind === 'gear' && l.item) {
 if (l.item.rarity === 'unique') return { tier: 'unique', shape: 'star5', color: '#ff8c24', beam: 'rgba(255,132,36,0.85)', r: 6.5 };
 if (l.item.rarity === 'legendary') return { tier: 'legendary', shape: 'star4', color: '#ff5436', beam: 'rgba(255,84,54,0.82)', r: 6.0 };
 const hasHighT = [...(l.item.prefixes||[]), ...(l.item.suffixes||[])].some(x => x.tier >= 9);
 if (l.item.rarity === 'rare' && (hasHighT || l.item.ilvl >= 80)) return { tier: 'highRare', shape: 'star4', color: '#fde047', beam: 'rgba(253,224,71,0.55)', r: 5.0 };
 return null;
 }
 if (l.kind === 'essence' || l.kind === 'sacred') {
 return { tier: 'sacred', shape: 'hex', color: '#d946ef', beam: 'rgba(217,70,239,0.82)', r: 5.8 };
 }
 if (l.kind === 'charm' && l.charm && l.charm.isLegendary) {
 return { tier: 'legCharm', shape: 'diamond', color: '#fb923c', beam: 'rgba(251,146,60,0.75)', r: 5.5 };
 }
 if (l.kind === 'currency' && ['exalted', 'divine', 'vaal'].includes(l.cId)) {
 return { tier: 'highCurr', shape: 'diamond', color: '#facc15', beam: 'rgba(250,204,21,0.72)', r: 5.2 };
 }
 if (l.kind === 'eventCoin') {
 return { tier: 'coin', shape: 'dot', color: '#f472b6', beam: null, r: 3.6 };
 }
 return null;
}

function drawMinimapGeometricIcon(ctx, x, y, r, shape, color, pulse) {
 ctx.save();
 ctx.translate(x, y);
 if (pulse) {
 ctx.strokeStyle = color;
 ctx.globalAlpha = 0.45;
 ctx.lineWidth = 1.2;
 ctx.beginPath(); ctx.arc(0, 0, r + pulse, 0, Math.PI * 2); ctx.stroke();
 ctx.globalAlpha = 1;
 }
 ctx.fillStyle = color;
 ctx.strokeStyle = '#090b10';
 ctx.lineWidth = 1;
 ctx.beginPath();
 if (shape === 'star5') {
 for (let i = 0; i < 10; i++) {
 const rad = i % 2 === 0 ? r : r * 0.44;
 const a = -Math.PI / 2 + (i * Math.PI) / 5;
 if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
 else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
 }
 ctx.closePath();
 } else if (shape === 'hex') {
 for (let i = 0; i < 6; i++) {
 const a = (i * Math.PI) / 3;
 if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
 else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
 }
 ctx.closePath();
 } else if (shape === 'star4' || shape === 'diamond') {
 const inner = shape === 'star4' ? r * 0.38 : r * 0.68;
 for (let i = 0; i < 8; i++) {
 const rad = i % 2 === 0 ? r : inner;
 const a = -Math.PI / 2 + (i * Math.PI) / 4;
 if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
 else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
 }
 ctx.closePath();
 } else {
 ctx.arc(0, 0, r, 0, Math.PI * 2);
 }
 ctx.fill();
 ctx.stroke();
 ctx.restore();
}

// Override Tactical Radar Minimap to include Rare Drop Icons + Off-Screen Clamped Edge Tracking!
renderMinimapRadar = function() {
 if (STATE.minimapCollapsed) return;
 const cv = document.getElementById('minimapCanvas');
 if (!cv) return;
 const ctx = cv.getContext('2d');
 const W = cv.width, H = cv.height;
 const p = STATE.player;
 const scale = 0.082; // Covers ~1000 world units across radar

 setHudText('minimapZoneTitle', STATE.zone.type === 'town' ? '🏰 萨鲁托圣港' : `⚔️ ${STATE.zone.name.slice(0, 9)}`);
 ctx.clearRect(0, 0, W, H);
 ctx.fillStyle = STATE.zone.type === 'town' ? '#100e0a' : '#060911';
 ctx.fillRect(0, 0, W, H);

 const cx = W * 0.5, cy = H * 0.5;
 // Subtle radar rings
 ctx.strokeStyle = 'rgba(214,171,86,0.12)';
 ctx.lineWidth = 1;
 ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.stroke();
 ctx.beginPath(); ctx.arc(cx, cy, 64, 0, Math.PI * 2); ctx.stroke();

 // Arena boundary box
 ctx.strokeStyle = 'rgba(148,163,184,0.22)';
 ctx.strokeRect(cx + (-920 - p.x) * scale, cy + (-920 - p.y) * scale, 1840 * scale, 1840 * scale);

 if (STATE.zone.type === 'town') {
 // Training Dummy Courtyard box
 ctx.strokeStyle = 'rgba(163,230,53,0.45)';
 ctx.strokeRect(cx + (-225 - p.x) * scale, cy + (215 - p.y) * scale, 260 * scale, 125 * scale);
 SALUTO_TOWN_NPCS.forEach(n => {
 const nx = cx + (n.x - p.x) * scale, ny = cy + (n.y - p.y) * scale;
 ctx.fillStyle = n.color || '#fde047';
 ctx.beginPath(); ctx.arc(nx, ny, 3.2, 0, Math.PI * 2); ctx.fill();
 });
 if (STATE.savedDungeon && STATE.savedDungeon.portalsLeft > 0) {
 getTownPortalCoords(STATE.savedDungeon.portalsLeft, STATE.savedDungeon.portalsMax).forEach(pt => {
 ctx.fillStyle = '#38bdf8';
 ctx.beginPath(); ctx.arc(cx + (pt.x - p.x) * scale, cy + (pt.y - p.y) * scale, 2.5, 0, Math.PI * 2); ctx.fill();
 });
 }
 } else {
 STATE.interactables.forEach(ob => {
 if (ob.used) return;
 ctx.fillStyle = ob.kind === 'shrine' ? '#fde047' : '#fb923c';
 ctx.fillRect(cx + (ob.x - p.x) * scale - 2.5, cy + (ob.y - p.y) * scale - 2.5, 5, 5);
 });
 }

 // Monsters & Bosses
 STATE.monsters.forEach(m => {
 if (m.hp <= 0) return;
 const mx = cx + (m.x - p.x) * scale, my = cy + (m.y - p.y) * scale;
 if (mx < 2 || mx > W - 2 || my < 2 || my > H - 2) return;
 ctx.fillStyle = m.isDummy ? '#a3e635' : (m.isBoss ? '#ef4444' : (m.isRare ? '#facc15' : '#f87171'));
 ctx.beginPath(); ctx.arc(mx, my, m.isBoss ? 4.5 : (m.isRare ? 3.2 : 2.0), 0, Math.PI * 2); ctx.fill();
 });

 // Ground Rare Loot Geometric Icons + Edge-Clamped Off-Screen Tracking!
 const pulse = (Math.sin(performance.now() * 0.007) + 1) * 1.8;
 STATE.groundLoot.forEach(l => {
 const info = classifyLootRadarTier(l);
 if (!info) return;
 let lx = cx + (l.x - p.x) * scale;
 let ly = cy + (l.y - p.y) * scale;
 const pad = 8;
 const clamped = lx < pad || lx > W - pad || ly < pad || ly > H - pad;
 if (clamped) {
 const ang = Math.atan2(ly - cy, lx - cx);
 const maxRx = (W * 0.5 - pad) / Math.max(0.001, Math.abs(Math.cos(ang)));
 const maxRy = (H * 0.5 - pad) / Math.max(0.001, Math.abs(Math.sin(ang)));
 const rr = Math.min(maxRx, maxRy);
 lx = cx + Math.cos(ang) * rr;
 ly = cy + Math.sin(ang) * rr;
 }
 drawMinimapGeometricIcon(ctx, lx, ly, clamped ? info.r * 0.85 : info.r, info.shape, info.color, info.tier === 'unique' || info.tier === 'sacred' ? pulse : 0);
 });

 // Companion Pet dot
 ctx.fillStyle = '#4ade80';
 ctx.beginPath(); ctx.arc(cx + (STATE.pet.x - p.x) * scale, cy + (STATE.pet.y - p.y) * scale, 2.5, 0, Math.PI * 2); ctx.fill();

 // Player Arrow at Center
 ctx.fillStyle = '#ffffff';
 ctx.strokeStyle = '#0ea5e9';
 ctx.lineWidth = 1.5;
 ctx.beginPath(); ctx.arc(cx, cy, 4.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
};

// Monster & Training Dummy Target Plate (Top-Center)
syncMonsterTargetPlate = function() {
 const plate = document.getElementById('monsterTargetPlate');
 if (!plate) return;
 const p = STATE.player;
 let best = null, bestD = 150;
 STATE.monsters.forEach(m => {
 if (m.hp <= 0) return;
 const d = Math.hypot(m.x - INPUT.worldMouseX, m.y - INPUT.worldMouseY);
 if (d < bestD) { bestD = d; best = m; }
 });
 if (!best) {
 // Fallback to nearest recently hit monster/dummy within 260 units
 STATE.monsters.forEach(m => {
 if (m.hp <= 0) return;
 const d = Math.hypot(m.x - p.x, m.y - p.y);
 if (d < 250 && (m.isBoss || m.isRare || m.isDummy) && d < bestD + 120) { best = m; }
 });
 }
 if (!best || (best.isBoss && !best.isDummy && STATE.zone.type !== 'town')) {
 plate.style.display = 'none';
 return;
 }
 plate.style.display = 'block';
 setHudText('mtpName', best.name);
 const stagTxt = best.staggerMax ? ` · 破韧 ${Math.round(((best.stagger||0)/best.staggerMax)*100)}%` : '';
 setHudText('mtpTag', best.isDummy ? `木桩桩体${stagTxt}` : `Lv.${STATE.zone.level} ${best.isRare ? '稀有精英' : '普通'}${stagTxt}`);
 const pct = Math.max(0, Math.min(100, (best.hp / Math.max(1, best.maxHp)) * 100)).toFixed(1) + '%';
 const fill = document.getElementById('mtpHpFill');
 if (fill) fill.style.width = pct;
 setHudText('mtpHpTxt', `${formatNum(best.hp)} / ${formatNum(best.maxHp)} (${pct})`);
 setHudText('mtpMods', best.isDummy ? '无限回血测伤靶 · 免疫击退位移 · 实时统计各技能DPS' : (best.affixLabel || `${best.elem || '物理'}系异界魔物`));
};

const _origRenderGame29 = renderGame;
renderGame = function() {
 _origRenderGame29();
 const canvas = document.getElementById('gameCanvas');
 if (!canvas) return;
 const ctx = canvas.getContext('2d');
 const p = STATE.player;
 const tNow = performance.now() * 0.001;

 ctx.save();
 ctx.translate(canvas.width * 0.5 - p.x, canvas.height * 0.5 - p.y);

 // Skyward PoE Loot Beams for Sacred Stones, Legendary Gear, High Rares & Exalted/Divine!
 STATE.groundLoot.forEach(l => {
 const info = classifyLootRadarTier(l);
 if (!info || !info.beam) return;
 const grad = ctx.createLinearGradient(l.x, l.y, l.x, l.y - 95);
 grad.addColorStop(0, info.beam);
 grad.addColorStop(1, 'rgba(0,0,0,0)');
 ctx.fillStyle = grad;
 ctx.fillRect(l.x - 4, l.y - 95, 8, 95);
 ctx.strokeStyle = info.color;
 ctx.lineWidth = 1.6;
 ctx.beginPath(); ctx.ellipse(l.x, l.y + 2, 13 + Math.sin(tNow * 6) * 2, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
 });

 // Render Articulated 2.5D Pet Aura & Wings
 drawPet25D(ctx, STATE.pet, tNow);
 ctx.restore();
};
