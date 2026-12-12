// Blacksmith Croco 3-Column Enchant/Quality/Authority/Salvage Workbench [K] & Stationed Town NPC Services

function openNpcModal(npcId) {
 closeAllPanels();
 const panel = document.getElementById('panelNpc');
 panel.classList.add('open');
 STATE._currentNpcId = npcId;
 renderNpcModalContent();
}

function temperItemQuality(uid, isEquipped) {
 let item = null;
 if (isEquipped) item = Object.values(STATE.equipment).find(i => i && i.uid === uid);
 else item = STATE.bag.find(i => i.uid === uid);
 if (!item || (item.quality || 0) >= 20 || item.corrupted) return;

 if (STATE.currencies.whetstone > 0) {
 STATE.currencies.whetstone--;
 } else if (STATE.gold >= 500) {
 STATE.gold -= 500;
 } else {
 addLog('❌ 打磨石与金币均不足！', '#f87171');
 return;
 }
 item.quality = Math.min(20, (item.quality || 0) + 4);
 recomputeStats();
 addLog(`⚒ 铁匠克罗科已将【${item.name}】打磨至 +${item.quality}% 品质！`, '#67e8f9');
 renderNpcModalContent();
}

function bulkSalvageBag(mode) {
 let count = 0, goldTotal = 0, altGain = 0, chaosGain = 0;
 for (let i = STATE.bag.length - 1; i >= 0; i--) {
 const it = STATE.bag[i];
 if (it.rarity === 'unique') continue;
 if (mode === 'magicAndNormal' && it.rarity === 'rare') continue;
 count++;
 goldTotal += Math.round((45 + it.ilvl * 1.4) * (it.rarity === 'rare' ? 2.5 : 1.1));
 if (it.rarity === 'rare') chaosGain += (Math.random() < 0.4 ? 1 : 0);
 else altGain += 1;
 STATE.bag.splice(i, 1);
 }
 if (count === 0) {
 addLog('ℹ️ 行囊中没有符合该筛选条件的可拆解装备。', '#cbd5e1');
 return;
 }
 STATE.gold += goldTotal;
 STATE.currencies.alteration += altGain;
 STATE.currencies.chaos += chaosGain;
 addLog(`♻ 铁匠批量熔炼了 ${count} 件装备，获得 +${goldTotal} 金币、+${altGain} 改造石${chaosGain>0?`、+${chaosGain} 混沌石`:''}！`, '#4ade80');
 renderNpcModalContent();
}

function buyMysteryGamble(boxType, cost) {
 if (STATE.gold < cost) {
 addLog('❌ 萨鲁托金币不足，无法参与神秘盲盒赌博！', '#f87171');
 return;
 }
 if (boxType !== 'charm' && STATE.bag.length >= 32) {
 addLog('❌ 行囊已满(32/32)，请先拆解腾出空间！', '#f87171');
 return;
 }
 STATE.gold -= cost;
 if (boxType === 'charm') {
 const isLeg = Math.random() < 0.20;
 const ch = generateCharm(7, null, isLeg);
 STATE.charmWheel.charmBag.push(ch);
 addLog(`🎲 赌博揭晓：获得护符【${ch.name}】（神威祝福 +${ch.blessing}%）！`, isLeg ? '#fb923c' : '#c084fc');
 renderNpcModalContent();
 return;
 }

 const roll = Math.random();
 const ilvl = Math.max(75, STATE.player.level + 50);
 let item = null;
 if (roll < 0.085) {
 // Jackpot Unique matching slot category!
 const pool = UNIQUE_ITEMS.filter(u =>
 boxType === 'weapon' ? u.slot === 'weapon' :
 boxType === 'jewelry' ? ['amulet','ring1','ring2','belt'].includes(u.slot) :
 ['helmet','body','gloves','boots','offhand'].includes(u.slot)
 );
 const pick = pool[Math.floor(Math.random() * pool.length)] || UNIQUE_ITEMS[0];
 item = generateUniqueItem(pick.uId, ilvl);
 addLog(`🌟🎉 【欧皇降临！】你在布朗的神秘盲盒中直接赌出了传奇暗金：【${item.name}】！`, '#fb923c');
 } else {
 const slotMap = {
 weapon: ['weapon'],
 armor: ['helmet','body','gloves','boots','offhand'],
 jewelry: ['amulet','ring1','ring2','belt']
 }[boxType];
 const sl = slotMap[Math.floor(Math.random() * slotMap.length)];
 item = generateGearItem(ilvl, roll < 0.52 ? 'rare' : 'magic', sl);
 addLog(`🎲 盲盒鉴定完成：获得 ${item.rarity==='rare'?'稀有黄装':'魔法蓝装'}【${item.name}】！`, item.rarity==='rare'?'#fde047':'#60a5fa');
 }
 STATE.bag.push(item);
 renderNpcModalContent();
}

function buyMerchantSupply(kind, cost) {
 if (STATE.gold < cost) { addLog('❌ 金币不足！', '#f87171'); return; }
 STATE.gold -= cost;
 if (kind === 'scroll') {
 STATE.resurrectionScrolls++;
 addLog(`🪶 购买成功！当前持有涅槃复活卷轴：${STATE.resurrectionScrolls} 张。`, '#fde047');
 } else if (kind === 'whetstone') {
 STATE.currencies.whetstone += 5;
 addLog(`⚒ 购买成功！铁匠打磨石 +5。`, '#67e8f9');
 }
 renderNpcModalContent();
}

function manualRefreshMerchant() {
 if (STATE.gold < 500) { addLog('❌ 金币不足 500！', '#f87171'); return; }
 STATE.gold -= 500;
 refreshMerchantStock();
 addLog('🔄 行商布朗已为你刷新最新一批高装等军械！', '#fde047');
 renderNpcModalContent();
}

function buyMerchantGear(idx) {
 const it = STATE.merchantStock[idx];
 if (!it) return;
 if (STATE.gold < it.priceGold) { addLog('❌ 金币不足！', '#f87171'); return; }
 if (STATE.bag.length >= 32) { addLog('❌ 背包已满！', '#f87171'); return; }
 STATE.gold -= it.priceGold;
 STATE.bag.push(it);
 STATE.merchantStock.splice(idx, 1);
 addLog(`🛒 已购入【${it.name}】并放入行囊！`, '#4ade80');
 renderNpcModalContent();
}

function redeemEventReward(rewardId, cost) {
 if (STATE.eventCoins < cost) return;
 STATE.eventCoins -= cost;
 if (rewardId === 'ev_sacred') {
 const keys = Object.keys(SACRED_RUNESTONES);
 const k = keys[Math.floor(Math.random() * keys.length)];
 STATE.sacredBag.push(k);
 addLog(`📦 庆典秘匣开启：获得神圣阵列符石【${SACRED_RUNESTONES[k].name}】！可前往符文盘 [R] 外圈镶嵌！`, '#fde047');
 } else if (rewardId === 'ev_unity') STATE.currencies.unityLink += 1;
 else if (rewardId === 'ev_skill_awk') STATE.currencies.skillEngrave += 1;
 else if (rewardId === 'ev_link_awk') STATE.currencies.linkEngrave += 1;
 else if (rewardId === 'ev_charm') STATE.currencies.charmEssence += 2;
 else if (rewardId === 'ev_scarab') { STATE.atlas.scarabStock.sc_titan += 2; STATE.atlas.scarabStock.sc_abyss += 2; }
 else if (rewardId === 'ev_scrolls') STATE.resurrectionScrolls += 3;
 else if (rewardId === 'ev_dragon') { PET_COMPANIONS.dragon.unlocked = true; STATE.pet.activeId = 'dragon'; recomputeStats(); addLog('🐉 契约缔结！限定萌宠【烬灭迷你炎龙】已出战跟随！', '#fb923c'); }
 else if (rewardId === 'ev_fairy') { PET_COMPANIONS.fairy.unlocked = true; STATE.pet.activeId = 'fairy'; recomputeStats(); addLog('🧚 契约缔结！顶配萌宠【虚空星灵仙子】已出战跟随！', '#c084fc'); }
 renderNpcModalContent();
}

function respecAllPassivesWithGold() {
 if (STATE.gold < 2500) { addLog('❌ 金币不足 2,500，无法重置星盘！', '#f87171'); return; }
 STATE.gold -= 2500;
 const refundedNodes = Math.max(0, STATE.allocatedPassives.size - 1);
 STATE.allocatedPassives = new Set(['origin']);
 STATE.masteryChoices = {};
 STATE.player.passivePoints += refundedNodes;

 const extraStr = STATE.player.allocatedStr || 0;
 const extraDex = STATE.player.allocatedDex || 0;
 const extraInt = STATE.player.allocatedInt || 0;
 STATE.player.attrPoints += extraStr + extraDex + extraInt;
 STATE.player.allocatedStr = 0; STATE.player.allocatedDex = 0; STATE.player.allocatedInt = 0;

 recomputeStats();
 addLog(`✨ 星盘重置完成！已退还 ${refundedNodes} 点天赋专精点与 ${extraStr+extraDex+extraInt} 点黄道属性点！`, '#67e8f9');
 if (document.getElementById('panelPassives').classList.contains('open')) renderPassivesPanel();
 else renderNpcModalContent();
}

function requestInteractWithTownNpc(npc) {
 if (!npc) return;
 if (STATE.zone.type !== 'town') {
 addLog('🏰 请先按 [T] 开启回城传送门返回萨鲁托主城，走到对应NPC身旁交谈！', '#fde047');
 return;
 }
 const dist = Math.hypot(STATE.player.x - npc.x, STATE.player.y - npc.y);
 if (dist > 108) {
 STATE.player.walkTargetNpc = npc;
 spawnFloatText(npc.x, npc.y - 46, `🚶 正在跑向 ${npc.name}...`, '#fde047', 13);
 return;
 }
 STATE.player.walkTargetNpc = null;
 openStationedNpcService(npc);
}

function openStationedNpcService(npc) {
 if (!npc) return;
 if (npc.id === 'blacksmith') {
 STATE._crocoNearAnvil = true;
 togglePanel('panelCraft');
 return;
 }
 if (npc.id === 'chaosStatue') { togglePanel('panelAtlas'); return; }
 if (npc.id === 'lacrimaStatue') { togglePanel('panelLacrima'); return; }
 if (npc.id === 'highPriest') { togglePanel('panelSanctum'); return; }
 if (npc.id === 'drillmaster') { togglePanel('panelPresets'); return; }
 openNpcModal(npc.id);
}

// Standalone Single-NPC Modal (STRICTLY NO multi-NPC switcher tab bar!)
function renderStationedNpcModal() {
 const npcId = STATE._currentNpcId || 'merchant';
 if (npcId === 'blacksmith') {
 closeAllPanels();
 STATE._crocoNearAnvil = true;
 togglePanel('panelCraft');
 return;
 }
 const npc = SALUTO_TOWN_NPCS.find(n => n.id === npcId) || SALUTO_TOWN_NPCS[1];
 document.getElementById('npcModalTitle').innerHTML = `${npc.ico} ${npc.name} <span style="font-size:12px;color:var(--text-muted);">· ${npc.role}（萨鲁托实地驻点交互）</span>`;
 const body = document.getElementById('npcModalBody');

 const headerBanner = `
 <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;background:linear-gradient(90deg,rgba(35,28,16,0.9),rgba(16,20,30,0.9));border:1px solid rgba(214,171,86,0.42);border-radius:8px;padding:10px 14px;">
 <div style="color:#fef3c7;font-style:italic;max-width:68%;">${npc.greeting}</div>
 <div style="display:flex;gap:12px;font-weight:800;font-size:12.5px;">
 <span style="color:#fde047;">💰 ${STATE.gold.toLocaleString()} G</span>
 <span style="color:#f472b6;">🪙 庆典币 ${STATE.eventCoins}</span>
 <span style="color:#67e8f9;">🪶 复活卷轴 ${STATE.resurrectionScrolls}</span>
 </div>
 </div>
 `;

 if (npcId === 'merchant') {
 if (STATE.merchantStock.length === 0) refreshMerchantStock();
 const gambleBoxes = [
 { type: 'weapon', name: '⚔️ 未鉴定神秘兵刃盲盒', cost: 2200, desc: '随机开出高装等T8~T10兵刃，含几率直接爆出【塑星者】【虚空锻炉】【卡斯普里怨恨】！' },
 { type: 'armor', name: '🧥 未鉴定神秘圣甲盲盒', cost: 2000, desc: '随机开出高装等防具盾牌，含几率直接赌出【薛朗长袍】【极光神盾】【阿尔贝隆征途】！' },
 { type: 'jewelry', name: '💍 未鉴定神秘腰带饰品盒', cost: 2600, desc: '暗黑赌狗终极梦想！含真实几率直接爆出【猎首】【法师之血】【尼米斯】【全知星链】！' },
 { type: 'charm', name: '☯ 未鉴定黄道神威护符匣', cost: 2400, desc: '随机鉴定高阶十二神护符，18% 高几率直接开出【🌟传说神威护符】！' }
 ];
 body.innerHTML = headerBanner + `
 <div class="card" style="border-color:rgba(250,204,21,0.45);">
 <div class="card-title"><span>🎲 布朗的暗黑神秘赌博盲盒 (Mystery Gamble)</span><span style="font-size:12px;color:#fde047;">萨鲁托金币核心消耗池</span></div>
 <div class="grid-4">
 ${gambleBoxes.map(g => `
 <div class="card" style="background:rgba(30,22,10,0.75);border-color:rgba(250,204,21,0.35);">
 <div style="font-weight:800;color:#fde047;margin-bottom:5px;">${g.name}</div>
 <div style="font-size:11.5px;color:var(--text-muted);min-height:48px;margin-bottom:8px;">${g.desc}</div>
 <button class="btn btn-gold" style="width:100%;" onclick="buyMysteryGamble('${g.type}', ${g.cost})">🎲 豪赌一发 (${g.cost}G)</button>
 </div>
 `).join('')}
 </div>
 </div>
 <div class="card">
 <div class="card-title">
 <span>🛒 布朗的异界军械现货铺</span>
 <div style="display:flex;gap:8px;">
 <button class="btn btn-arcane" onclick="buyMerchantSupply('scroll', 1500)">🪶 购买涅槃复活卷轴 (1,500G)</button>
 <button class="btn btn-gold" onclick="manualRefreshMerchant()">🔄 刷新货架 (500G)</button>
 </div>
 </div>
 <div class="grid-3">
 ${STATE.merchantStock.map((it, idx) => `
 <div class="card rar-${it.rarity}">
 <div class="card-title"><span>${it.ico} ${it.name}</span><span style="font-size:11px;">iLvl.${it.ilvl}</span></div>
 <div style="font-size:11px;color:#cbd5e1;min-height:48px;margin-bottom:8px;">${(it.affixes||[]).slice(0,4).join('<br>') || '高阶白板底材'}</div>
 <button class="btn btn-gold" style="width:100%;" onclick="buyMerchantGear(${idx})">💰 购买 (${it.priceGold} 金币)</button>
 </div>
 `).join('')}
 </div>
 </div>
 `;
 } else if (npcId === 'eventTrader') {
 const eventCatalog = [
 { id: 'ev_sacred', name: '📦 限定神圣阵列符石秘匣', cost: 16, desc: '开启必得 1 颗突袭终局【神圣阵列符石】（玛格罗斯/维拉姆/塞勒涅/卡尔萨斯/十二神威/创世六合）！' },
 { id: 'ev_vesper', name: '🐍 维斯佩尔必出T10精华礼盒', cost: 10, desc: '获得【维斯佩尔升阶精华×2】+【艾莉莎固定精华×3】，在铁匠克罗科处必出顶阶T10词缀！' },
 { id: 'ev_legend', name: '🔥 传说上升与十二神权能秘匣', cost: 12, desc: '获得【传说上升精华×2】+【十二神权能刻印精华×2】，将6词缀黄装晋升为7词缀传说红装！' },
 { id: 'ev_unity', name: '🔗 合一之链 ×1', cost: 9, desc: '用于在拉克里玛魔像圣物槽 [G] 吞噬传奇暗金装备并跨部位继承特效' },
 { id: 'ev_skill_awk', name: '💠 主动符文刻印石 ×1', cost: 7, desc: '解锁任意主动技能符文的【源初 / 真理 / 超越】三系形态觉醒' },
 { id: 'ev_link_awk', name: '🔷 辅助符文刻印石 ×1', cost: 5, desc: '解锁任意辅助/触发符文的三系刻印觉醒' },
 { id: 'ev_scarab', name: '🪲 泰坦与深渊圣甲虫礼盒', cost: 7, desc: '获得犄角泰坦圣甲虫×2 + 镀金深渊圣甲虫×2，定向拉满异界收益' },
 { id: 'ev_dragon', name: '🐉 契约：烬灭迷你炎龙（外观）', cost: 35, unlocked: PET_COMPANIONS.dragon.unlocked, desc: '限定立体外观契约（18款灵宠100%共享统一顶配 520 码拾取、680 移速、+30%金币、+25%通货与 30% 自动分解！）' },
 { id: 'ev_fairy', name: '🧚 契约：虚空星灵仙子（外观）', cost: 50, unlocked: PET_COMPANIONS.fairy.unlocked, desc: '限定立体外观契约（18款灵宠100%共享统一顶配 520 码拾取、680 移速、+30%金币、+25%通货与 30% 自动分解！）' }
 ];
 body.innerHTML = headerBanner + `<div class="grid-3">${eventCatalog.map(e => `
 <div class="card" style="border-color:rgba(244,114,182,0.38);">
 <div class="card-title"><span style="color:#fbcfe8;">${e.name}</span><span style="color:#f472b6;">🪙 ${e.cost}</span></div>
 <div style="font-size:11.5px;color:var(--text-muted);min-height:48px;margin-bottom:8px;">${e.desc}</div>
 <button class="btn btn-arcane" style="width:100%;" ${(e.unlocked || STATE.eventCoins < e.cost)?'disabled':''} onclick="redeemExtendedEventReward('${e.id}', ${e.cost})">
 ${e.unlocked ? '✓ 已永久解锁契约' : `🪙 兑换 (${e.cost} 庆典徽记)`}
 </button>
 </div>`).join('')}</div>`;
 } else if (npcId === 'alchemist') {
 body.innerHTML = headerBanner + `
 <div class="grid-2">
 <div class="card">
 <div class="card-title"><span>🧪 四大圣瓶智能自动触发策略</span></div>
 ${STATE.flasks.map((fl, idx) => `
 <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid rgba(255,255,255,0.07);">
 <div>
 <div style="font-weight:800;color:#86efac;">[${idx+1}键] ${fl.name} (${Math.floor(fl.charges)}/${fl.maxCharges})</div>
 <div style="font-size:11px;color:var(--text-muted);">${fl.desc}</div>
 </div>
 <button class="btn btn-emerald" onclick="STATE.flasks[${idx}].charges=STATE.flasks[${idx}].maxCharges;renderStationedNpcModal();">灌满圣瓶 (免费)</button>
 </div>
 `).join('')}
 </div>
 <div class="card">
 <div class="card-title"><span>⚗️ 皇家炼金通货与附魔精华调配台</span></div>
 <div style="display:flex;flex-direction:column;gap:8px;">
 <button class="btn btn-gold" onclick="buyAlchemistPack('rareBirth', 1800)">🟡 调配【稀有诞生精华(混沌)×10】 (1,800 G)</button>
 <button class="btn btn-gold" onclick="buyAlchemistPack('prefixSuffix', 2400)">▲▼ 调配【前缀诞生×5 + 后缀诞生×5】 (2,400 G)</button>
 <button class="btn btn-arcane" onclick="buyAlchemistPack('alyssaVesper', 4800)">❄🐍 调配【艾莉莎固定精华×2 + 维斯佩尔必T10精华×1】 (4,800 G)</button>
 <button class="btn btn-crimson" onclick="buyAlchemistPack('authorityLegend', 6500)">👑🔥 调配【十二神权能精华×2 + 传说上升精华×1】 (6,500 G)</button>
 </div>
 </div>
 </div>
 `;
 } else {
 body.innerHTML = headerBanner + `
 <div class="grid-2">
 <div class="card">
 <div class="card-title">🔮 37格六角符文盘与三系刻印觉醒 (36大主动技能 · 108分支)</div>
 <p style="color:var(--text-muted);line-height:1.6;">在波琳的占星圣坛，你可以自由编排36种主动技能与33种辅助触发符文（含死灵大军、先祖图腾、正义之火、闪现打击、风暴烙印、大法师、CoC/CwC/CwDT等）并开启【源初·真理·超越】形态觉醒。</p>
 <div style="display:flex;gap:8px;flex-wrap:wrap;">
 <button class="btn btn-arcane" onclick="togglePanel('panelRunes')">⬢ 打开 37格六角符文觉醒盘 [R]</button>
 <button class="btn btn-gold" onclick="togglePanel('panelCharms')">☯ 打开 黄道护符与混沌之星 [O]</button>
 </div>
 </div>
 <div class="card">
 <div class="card-title">✦ 629节点多流派复合黄道星盘与金币洗点</div>
 <p style="color:var(--text-muted);line-height:1.6;">花费 <b>2,500 金币</b> 可一键退还全部已点亮的星盘节点、30座专精核与基础三围属性点，随时切换召唤/图腾/正火/闪打/CoC等不同BD！</p>
 <div style="display:flex;gap:8px;flex-wrap:wrap;">
 <button class="btn btn-crimson" onclick="respecAllPassivesWithGold()">💰 花费 2,500G 一键重置全部629星盘节点</button>
 <button class="btn btn-gold" onclick="togglePanel('panelPassives')">✦ 打开 629节点复合黄道星盘 [P]</button>
 </div>
 </div>
 </div>
 `;
 }
}

function redeemExtendedEventReward(id, cost) {
 if (STATE.eventCoins < cost) return;
 if (id === 'ev_vesper') {
 STATE.eventCoins -= cost;
 STATE.essences.vesper = (STATE.essences.vesper || 0) + 2;
 STATE.essences.alyssa = (STATE.essences.alyssa || 0) + 3;
 addLog('🐍 兑换成功！获得【维斯佩尔升阶精华×2】与【艾莉莎固定精华×3】！', '#fde047');
 renderStationedNpcModal();
 return;
 }
 if (id === 'ev_legend') {
 STATE.eventCoins -= cost;
 STATE.essences.legendaryUp = (STATE.essences.legendaryUp || 0) + 2;
 STATE.essences.authority = (STATE.essences.authority || 0) + 2;
 addLog('🔥 兑换成功！获得【传说上升精华×2】与【十二神权能刻印精华×2】！', '#fb923c');
 renderStationedNpcModal();
 return;
 }
 redeemEventReward(id, cost);
 renderStationedNpcModal();
}

function buyAlchemistPack(kind, cost) {
 if (STATE.gold < cost) { addLog('❌ 萨鲁托金币不足！', '#f87171'); return; }
 STATE.gold -= cost;
 if (kind === 'rareBirth') STATE.currencies.chaos += 10;
 else if (kind === 'prefixSuffix') { STATE.essences.prefixBirth += 5; STATE.essences.suffixBirth += 5; }
 else if (kind === 'alyssaVesper') { STATE.essences.alyssa += 2; STATE.essences.vesper += 1; }
 else if (kind === 'authorityLegend') { STATE.essences.authority += 2; STATE.essences.legendaryUp += 1; }
 addLog('⚗️ 炼金调配完成！新精华已存入铁匠附魔材料库！', '#4ade80');
 renderStationedNpcModal();
}

function renderNpcModalContent() { return renderStationedNpcModal(); }

const CROCO_UI = {
 mode: 'enchant', // 'enchant' | 'quality' | 'authority' | 'salvage'
 filter: 'all', // 'all' | 'equipped' | 'bag'
 essGroup: 'core', // 'core' | 'endgame' | 'magic'
 selectedEssence: 'rareBirth',
 drawer: null, // null | 'auto' | 'odds' (closed by default for a clean workbench!)
 rightTab: 'auto', // 'auto' | 'odds'
 autoEssence: 'rareBirth',
 autoTargets: ['incDmg', 'critMulti', 'atkSpd', 'hp'],
 autoMinTier: 8,
 autoMinMatch: 1,
 autoMaxTries: 50,
 autoProtectT10: true,
 selectedAuthority: 'casthor',
 forgeBlankSlot: 'weapon',
 lastBanner: '',
 autoLogs: []
};

const CROCO_ESSENCE_CATALOG = [
 { id: 'magicUp', name: '魔法上升', sub: '白→蓝装', ico: '🔹', getCnt: () => STATE.currencies.transmute, dec: () => STATE.currencies.transmute--, buyG: 120, desc: '【魔法上升精华/蜕变】将普通白板装备升级为魔法蓝装（随机赋予 1~2 条词缀，前后缀最多各1条）。' },
 { id: 'magicBirth', name: '魔法诞生', sub: '重洗蓝装', ico: '🌀', getCnt: () => STATE.currencies.alteration, dec: () => STATE.currencies.alteration--, buyG: 120, desc: '【魔法诞生精华/改造】重新随机生成魔法蓝装的 1~2 条词缀（低成本洗高阶单T10词缀底子利器！）。' },
 { id: 'magicImbue', name: '魔法赋予', sub: '蓝装+1词', ico: '💧', getCnt: () => STATE.essences.magicImbue, dec: () => STATE.essences.magicImbue--, buyG: 160, desc: '【魔法赋予精华/增幅】为只有 1 条词缀的魔法蓝装补满第 2 条词缀。' },
 { id: 'rareUp', name: '稀有上升', sub: '蓝→黄装', ico: '👑', getCnt: () => STATE.currencies.regal, dec: () => STATE.currencies.regal--, buyG: 260, desc: '【稀有上升精华/富豪】保留魔法蓝装现有极品词缀，将其晋升为稀有黄装并额外赋予 1 条新词缀！' },
 { id: 'rareBirth', name: '稀有诞生', sub: '全洗黄装', ico: '🟡', getCnt: () => STATE.currencies.chaos + STATE.currencies.alchemy, dec: () => { if (STATE.currencies.chaos > 0) STATE.currencies.chaos--; else STATE.currencies.alchemy--; }, buyG: 220, desc: '【稀有诞生精华/混沌点金】白装直接升黄装，或重洗稀有黄装全部随机词缀（产出 4~6 条前后缀）。' },
 { id: 'rareImbue', name: '稀有赋予', sub: '黄装+1词', ico: '🌟', getCnt: () => STATE.currencies.exalted, dec: () => STATE.currencies.exalted--, buyG: 650, desc: '【稀有赋予精华/崇高】在不改动任何现有词缀的前提下，为未满 6 词缀的稀有黄装新增 1 条随机词缀！' },
 { id: 'valChange', name: '数值变化', sub: '洗满数值', ico: '✨', getCnt: () => STATE.currencies.divine, dec: () => STATE.currencies.divine--, buyG: 600, desc: '【数值变化精华/神圣】保持现有全部词缀种类与阶位不变，重新在当前阶位区间 [min~max] 内掷骰数值！' },
 { id: 'disintegrate', name: '消灭精华', sub: '剥离1词', ico: '🧹', getCnt: () => STATE.essences.disintegrate, dec: () => STATE.essences.disintegrate--, buyG: 380, desc: '【消灭精华】从魔法/稀有装备上随机移除 1 条未锁定的废词缀，腾出空位继续精铸！' },
 { id: 'reversion', name: '回归精华', sub: '洗白重做', ico: '🔄', getCnt: () => STATE.essences.reversion, dec: () => STATE.essences.reversion--, buyG: 150, desc: '【回归精华/重铸】清除全部前后缀将装备还原为普通白板（完整保留品质与十二神权能基底！）。' },
 { id: 'prefixBirth', name: '▲前缀诞生', sub: '保后缀洗前', ico: '🔺', getCnt: () => STATE.essences.prefixBirth, dec: () => STATE.essences.prefixBirth--, buyG: 480, desc: '【恶月核心 · 前缀诞生精华】100% 保留右侧全部 ▼后缀词缀不动，仅重洗左侧 ▲前缀词缀 (1~3条)！' },
 { id: 'suffixBirth', name: '▼后缀诞生', sub: '保前缀洗后', ico: '🔻', getCnt: () => STATE.essences.suffixBirth, dec: () => STATE.essences.suffixBirth--, buyG: 480, desc: '【恶月核心 · 后缀诞生精华】100% 保留左侧全部 ▲前缀词缀不动，仅重洗右侧 ▼后缀词缀 (1~3条)！' },
 { id: 'alyssa', name: '艾莉莎锁词', sub: '锁1条洗5条', ico: '❄', getCnt: () => STATE.essences.alyssa, dec: () => STATE.essences.alyssa--, buyG: 1600, desc: '【恶月神髓 · 艾莉莎精华】先在上方词缀栏点选 📌固定 1 条核心高阶词缀，使用后该词缀永久锁定，其余词缀直接洗满 6 条且 T8~T10 概率翻倍！' },
 { id: 'vesper', name: '维斯佩尔', sub: '保词必出T10', ico: '🐍', getCnt: () => STATE.essences.vesper, dec: () => STATE.essences.vesper--, buyG: 2800, desc: '【恶月终局至宝 · 维斯佩尔精华】保持稀有装备现有全部词缀种类不变，重洗所有词缀阶位，且 100% 必出至少 1 条当前装等最高顶阶 (T10★)！' },
 { id: 'legendaryUp', name: '传说上升', sub: '晋升7词红装', ico: '🔥', getCnt: () => STATE.essences.legendaryUp, dec: () => STATE.essences.legendaryUp--, buyG: 3600, desc: '【恶月毕业仪式 · 传说上升精华】将满意的稀有黄装正式封神晋升为【传说红装】，固化6条词缀并额外烙印第 7 条传说独立乘区词缀！' }
];

function getAllCraftableGearEntries() {
 const list = [];
 EQUIP_SLOTS.forEach(sl => {
 const it = STATE.equipment[sl.key];
 if (it) {
 ensureItemUndecemberSchema(it);
 list.push({ item: it, equippedSlot: sl.key, slotName: sl.name });
 }
 });
 STATE.bag.forEach(it => {
 if (it) {
 ensureItemUndecemberSchema(it);
 const sl = EQUIP_SLOTS.find(s => s.key === it.slot);
 list.push({ item: it, equippedSlot: null, slotName: sl ? sl.name : it.slot });
 }
 });
 return list;
}

function canApplyEssenceToItem(essId, it) {
 if (!it || it.rarity === 'unique') return false;
 if (it.corrupted) return false;
 if (it.rarity === 'legendary') return false;
 const pLen = (it.prefixes || []).length;
 const sLen = (it.suffixes || []).length;
 const tot = pLen + sLen;

 if (essId === 'magicUp') return it.rarity === 'normal';
 if (essId === 'magicBirth') return it.rarity === 'magic';
 if (essId === 'magicImbue') return it.rarity === 'magic' && tot < 2;
 if (essId === 'rareUp') return it.rarity === 'magic';
 if (essId === 'rareBirth') return it.rarity === 'normal' || it.rarity === 'rare';
 if (essId === 'rareImbue') return it.rarity === 'rare' && tot < 6;
 if (essId === 'valChange') return tot > 0;
 if (essId === 'disintegrate') return (it.rarity === 'magic' || it.rarity === 'rare') && tot > 1;
 if (essId === 'reversion') return it.rarity === 'magic' || it.rarity === 'rare';
 if (essId === 'prefixBirth') return it.rarity === 'rare';
 if (essId === 'suffixBirth') return it.rarity === 'rare';
 if (essId === 'alyssa') return it.rarity === 'rare' && [...it.prefixes, ...it.suffixes].some(o => o.locked);
 if (essId === 'vesper') return it.rarity === 'rare' && tot >= 3;
 if (essId === 'legendaryUp') return it.rarity === 'rare' && tot >= 4;
 return false;
}

function executeSingleUdEnchant(it, essId, silent = false) {
 const ess = CROCO_ESSENCE_CATALOG.find(x => x.id === essId);
 if (!ess || !it) return { ok: false, msg: '未选择有效装备或精华' };
 if (ess.getCnt() <= 0) return { ok: false, msg: `【${ess.name}】库存不足，可点击下方金币快捷补货！` };
 if (!canApplyEssenceToItem(essId, it)) {
 if (essId === 'alyssa') return { ok: false, msg: '使用【❄艾莉莎锁词精华】前，请先点击词缀右侧的 [📌固定] 锁定1条你想保留的词缀！' };
 if (it.rarity === 'unique') return { ok: false, msg: '传奇暗金装备拥有固定法则词缀，请在【品质改造】提升品质或用魔像吞噬！' };
 if (it.rarity === 'legendary') return { ok: false, msg: '该装备已晋升为【传说红装】，词缀已神圣固化！' };
 return { ok: false, msg: `当前装备品级（${it.rarity} · ${it.prefixes.length+it.suffixes.length}词缀）不满足【${ess.name}】使用条件！` };
 }

 ess.dec();
 const ilvl = it.ilvl || 85;
 const slotObj = EQUIP_SLOTS.find(s => s.key === it.slot) || EQUIP_SLOTS[0];

 if (essId === 'magicUp' || essId === 'magicBirth') {
 it.rarity = 'magic';
 it.prefixes = [];
 it.suffixes = [];
 const cnt = Math.random() < 0.65 ? 2 : 1;
 if (cnt === 2) {
 const p = rollSingleUdOption('prefix', it.slot, ilvl);
 const s = rollSingleUdOption('suffix', it.slot, ilvl);
 if (p) it.prefixes.push(p);
 if (s) it.suffixes.push(s);
 } else {
 const side = Math.random() < 0.5 ? 'prefix' : 'suffix';
 const o = rollSingleUdOption(side, it.slot, ilvl);
 if (o) (side === 'prefix' ? it.prefixes : it.suffixes).push(o);
 }
 it.name = '魔纹·' + slotObj.name;
 } else if (essId === 'magicImbue') {
 const side = it.prefixes.length === 0 ? 'prefix' : 'suffix';
 const used = new Set([...it.prefixes, ...it.suffixes].map(x => x.key));
 const o = rollSingleUdOption(side, it.slot, ilvl, used);
 if (o) (side === 'prefix' ? it.prefixes : it.suffixes).push(o);
 } else if (essId === 'rareUp') {
 it.rarity = 'rare';
 const used = new Set([...it.prefixes, ...it.suffixes].map(x => x.key));
 const canP = it.prefixes.length < 3, canS = it.suffixes.length < 3;
 const side = (canP && canS) ? (Math.random() < 0.5 ? 'prefix' : 'suffix') : (canP ? 'prefix' : 'suffix');
 const o = rollSingleUdOption(side, it.slot, ilvl, used);
 if (o) (side === 'prefix' ? it.prefixes : it.suffixes).push(o);
 it.name = '黄道星铸·' + slotObj.name;
 } else if (essId === 'rareBirth') {
 it.rarity = 'rare';
 it.prefixes = [];
 it.suffixes = [];
 const totalMods = 4 + (Math.random() < 0.42 ? 2 : (Math.random() < 0.65 ? 1 : 0)); // 4~6 mods
 const used = new Set();
 for (let i = 0; i < totalMods; i++) {
 const canP = it.prefixes.length < 3, canS = it.suffixes.length < 3;
 if (!canP && !canS) break;
 const side = (canP && canS) ? (Math.random() < 0.5 ? 'prefix' : 'suffix') : (canP ? 'prefix' : 'suffix');
 const o = rollSingleUdOption(side, it.slot, ilvl, used);
 if (o) { used.add(o.key); (side === 'prefix' ? it.prefixes : it.suffixes).push(o); }
 }
 it.name = '黄道星铸·' + slotObj.name;
 } else if (essId === 'rareImbue') {
 const used = new Set([...it.prefixes, ...it.suffixes].map(x => x.key));
 const canP = it.prefixes.length < 3, canS = it.suffixes.length < 3;
 const side = (canP && canS) ? (Math.random() < 0.5 ? 'prefix' : 'suffix') : (canP ? 'prefix' : 'suffix');
 const o = rollSingleUdOption(side, it.slot, ilvl, used, { boostHigh: true });
 if (o) (side === 'prefix' ? it.prefixes : it.suffixes).push(o);
 } else if (essId === 'valChange') {
 [...it.prefixes, ...it.suffixes].forEach(o => {
 if (o.locked) return;
 o.val = o.min + Math.floor(Math.random() * (o.max - o.min + 1));
 });
 } else if (essId === 'disintegrate') {
 const unlocked = [...it.prefixes.map((o, i) => ({ s: 'p', i, o })), ...it.suffixes.map((o, i) => ({ s: 's', i, o }))].filter(x => !x.o.locked);
 if (unlocked.length > 0) {
 const pick = unlocked[Math.floor(Math.random() * unlocked.length)];
 if (pick.s === 'p') it.prefixes.splice(pick.i, 1);
 else it.suffixes.splice(pick.i, 1);
 }
 } else if (essId === 'reversion') {
 it.rarity = 'normal';
 it.prefixes = [];
 it.suffixes = [];
 it.name = '纯净·' + slotObj.name;
 } else if (essId === 'prefixBirth') {
 const lockedP = it.prefixes.filter(x => x.locked);
 it.prefixes = [...lockedP];
 const targetP = Math.max(lockedP.length + 1, 2 + (Math.random() < 0.55 ? 1 : 0));
 const used = new Set([...it.prefixes, ...it.suffixes].map(x => x.key));
 while (it.prefixes.length < Math.min(3, targetP)) {
 const o = rollSingleUdOption('prefix', it.slot, ilvl, used);
 if (!o) break;
 used.add(o.key);
 it.prefixes.push(o);
 }
 } else if (essId === 'suffixBirth') {
 const lockedS = it.suffixes.filter(x => x.locked);
 it.suffixes = [...lockedS];
 const targetS = Math.max(lockedS.length + 1, 2 + (Math.random() < 0.55 ? 1 : 0));
 const used = new Set([...it.prefixes, ...it.suffixes].map(x => x.key));
 while (it.suffixes.length < Math.min(3, targetS)) {
 const o = rollSingleUdOption('suffix', it.slot, ilvl, used);
 if (!o) break;
 used.add(o.key);
 it.suffixes.push(o);
 }
 } else if (essId === 'alyssa') {
 const lockedOpt = [...it.prefixes, ...it.suffixes].find(x => x.locked);
 it.prefixes = lockedOpt && lockedOpt.side === 'prefix' ? [lockedOpt] : [];
 it.suffixes = lockedOpt && lockedOpt.side === 'suffix' ? [lockedOpt] : [];
 const used = new Set(lockedOpt ? [lockedOpt.key] : []);
 while (it.prefixes.length < 3) {
 const o = rollSingleUdOption('prefix', it.slot, ilvl, used, { boostHigh: true });
 if (!o) break;
 used.add(o.key); it.prefixes.push(o);
 }
 while (it.suffixes.length < 3) {
 const o = rollSingleUdOption('suffix', it.slot, ilvl, used, { boostHigh: true });
 if (!o) break;
 used.add(o.key); it.suffixes.push(o);
 }
 } else if (essId === 'vesper') {
 const allOpts = [...it.prefixes, ...it.suffixes];
 const luckyIdx = Math.floor(Math.random() * allOpts.length);
 allOpts.forEach((o, idx) => {
 if (o.locked && o.tier >= getMaxTierForIlvl(ilvl)) return;
 const pool = o.side === 'prefix' ? UD_PREFIX_POOL : UD_SUFFIX_POOL;
 const def = pool.find(x => x.key === o.key) || pool[0];
 const newTier = (idx === luckyIdx) ? getMaxTierForIlvl(ilvl) : rollTierByIlvl(ilvl, true, false);
 const [lo, hi] = getTierBracket(def, newTier);
 o.tier = newTier;
 o.min = lo; o.max = hi;
 o.val = lo + Math.floor(Math.random() * (hi - lo + 1));
 });
 } else if (essId === 'legendaryUp') {
 it.rarity = 'legendary';
 const pickLeg = UD_LEGENDARY_7TH_POOL[Math.floor(Math.random() * UD_LEGENDARY_7TH_POOL.length)];
 it.legendaryAffix = pickLeg;
 if (!it.name.startsWith('🔥传说·')) it.name = '🔥传说·' + it.name.replace(/^(黄道星铸·|魔纹·|纯净·|萨鲁托·)/, '');
 }

 syncItemStatsFromOptions(it);
 recomputeStats();
 const t10Cnt = [...it.prefixes, ...it.suffixes].filter(x => x.tier >= 10).length;
 const msg = `🔨 已使用【${ess.name}】附魔【${it.name}】` + (t10Cnt > 0 ? ` — 🌟 闪耀出 ${t10Cnt} 条 T10 ★顶阶词缀！` : '！');
 CROCO_UI.lastBanner = msg;
 if (!silent) addLog(msg, t10Cnt > 0 ? '#fde047' : '#67e8f9');
 return { ok: true, msg, t10Cnt };
}

function toggleLockAffixPin(optId) {
 const entries = getAllCraftableGearEntries();
 const entry = entries.find(e => e.item.uid === STATE.selectedCraftUid);
 if (!entry || entry.item.rarity !== 'rare') return;
 const it = entry.item;
 const all = [...it.prefixes, ...it.suffixes];
 const target = all.find(x => x.optId === optId);
 if (!target) return;
 const wasLocked = target.locked;
 all.forEach(x => { x.locked = false; }); // UNDECEMBER Alyssa locks 1 chosen option
 target.locked = !wasLocked;
 if (target.locked) {
 CROCO_UI.essGroup = 'endgame';
 CROCO_UI.selectedEssence = 'alyssa';
 CROCO_UI.lastBanner = `❄ 已锁定【T${target.tier} ${target.label}】，已自动切换至艾莉莎锁词精华`;
 }
 renderCraftPanel();
}

function quickBuyCrocoEssence(essId) {
 const ess = CROCO_ESSENCE_CATALOG.find(x => x.id === essId);
 if (!ess) return;
 const totalCost = ess.buyG * 5;
 if (STATE.gold < totalCost) {
 CROCO_UI.lastBanner = `❌ 金币不足（购买 ${ess.name}×5 需要 ${totalCost} G）！`;
 renderCraftPanel();
 return;
 }
 STATE.gold -= totalCost;
 if (essId === 'magicUp') STATE.currencies.transmute += 5;
 else if (essId === 'magicBirth') STATE.currencies.alteration += 5;
 else if (essId === 'magicImbue') STATE.essences.magicImbue += 5;
 else if (essId === 'rareUp') STATE.currencies.regal += 5;
 else if (essId === 'rareBirth') STATE.currencies.chaos += 5;
 else if (essId === 'rareImbue') STATE.currencies.exalted += 5;
 else if (essId === 'valChange') STATE.currencies.divine += 5;
 else if (essId === 'disintegrate') STATE.essences.disintegrate += 5;
 else if (essId === 'reversion') STATE.essences.reversion += 5;
 else if (essId === 'prefixBirth') STATE.essences.prefixBirth += 5;
 else if (essId === 'suffixBirth') STATE.essences.suffixBirth += 5;
 else if (essId === 'alyssa') STATE.essences.alyssa += 5;
 else if (essId === 'vesper') STATE.essences.vesper += 5;
 else if (essId === 'legendaryUp') STATE.essences.legendaryUp += 5;
 CROCO_UI.lastBanner = `💰 已花费 ${totalCost} 金币补充【${ess.name} ×5】！`;
 renderCraftPanel();
}

function forgeNewIlvl88Base() {
 if (STATE.bag.length >= 32) {
 CROCO_UI.lastBanner = '❌ 行囊已满 (32/32)，请先切至【♻ 分解熔炉】拆解多余装备！';
 renderCraftPanel();
 return;
 }
 if (STATE.gold < 600) {
 CROCO_UI.lastBanner = '❌ 锻造 Lv.88 满阶星钢底材需要 600 金币！';
 renderCraftPanel();
 return;
 }
 STATE.gold -= 600;
 const it = generateGearItem(88, 'rare', CROCO_UI.forgeBlankSlot || 'weapon');
 it.quality = 12;
 STATE.bag.unshift(it);
 STATE.selectedCraftUid = it.uid;
 CROCO_UI.lastBanner = `⚒ 克罗科为你新锻造了【${it.name} (iLvl.88 · 解锁 T10 ★顶阶词缀池)】，已自动放上附魔祭坛！`;
 renderCraftPanel();
}

function runAutoRepeatEnchant() {
 const entries = getAllCraftableGearEntries();
 const entry = entries.find(e => e.item.uid === STATE.selectedCraftUid);
 if (!entry) return;
 const it = entry.item;
 const essId = CROCO_UI.autoEssence;
 if (CROCO_UI.autoTargets.length === 0) {
 CROCO_UI.lastBanner = '⚠️ 请在右侧至少勾选 1 个期望命中的目标词缀！';
 renderCraftPanel();
 return;
 }

 let tries = 0;
 let matched = false;
 let stopReason = '';
 const maxN = CROCO_UI.autoMaxTries || 50;

 while (tries < maxN) {
 // Auto-upgrade normal -> rare if using rareBirth
 const res = executeSingleUdEnchant(it, essId, true);
 if (!res.ok) { stopReason = res.msg; break; }
 tries++;

 const allOpts = [...(it.prefixes || []), ...(it.suffixes || [])];
 const hitOpts = allOpts.filter(o => CROCO_UI.autoTargets.includes(o.key) && o.tier >= CROCO_UI.autoMinTier);
 if (hitOpts.length >= CROCO_UI.autoMinMatch) {
 matched = true;
 stopReason = `🎯 第 ${tries} 次成功命中目标：${hitOpts.map(h => `[T${h.tier}${h.tier>=10?'★':''} ${h.label}]`).join(' + ')}！`;
 break;
 }
 if (CROCO_UI.autoProtectT10 && allOpts.some(o => !o.locked && o.tier >= 10 && CROCO_UI.autoTargets.includes(o.key))) {
 matched = true;
 stopReason = `🌟 第 ${tries} 次触发 T10★ 顶阶保护自动停手！`;
 break;
 }
 }

 if (!matched && !stopReason) {
 stopReason = `已完成 ${tries} 次连续附魔，暂未同时满足 T${CROCO_UI.autoMinTier}+ 条件（可继续点击连洗）。`;
 }
 CROCO_UI.lastBanner = stopReason;
 CROCO_UI.autoLogs.unshift(`<span style="color:${matched?'#fde047':'#94a3b8'};">[连洗${tries}次] ${stopReason}</span>`);
 if (CROCO_UI.autoLogs.length > 14) CROCO_UI.autoLogs.pop();
 addLog(`⚡ 自动附魔报告：${stopReason}`, matched ? '#fde047' : '#cbd5e1');
 renderCraftPanel();
}

function applyCrocoQualityAction(action) {
 const entry = getAllCraftableGearEntries().find(e => e.item.uid === STATE.selectedCraftUid);
 if (!entry) return;
 const it = entry.item;
 if (it.corrupted) { CROCO_UI.lastBanner = '❌ 已腐化装备无法调整品质！'; renderCraftPanel(); return; }

 if (action === 'whetstone') {
 if (STATE.currencies.whetstone <= 0 && STATE.gold < 400) { CROCO_UI.lastBanner = '❌ 打磨石与金币不足！'; renderCraftPanel(); return; }
 if (STATE.currencies.whetstone > 0) STATE.currencies.whetstone--; else STATE.gold -= 400;
 it.quality = Math.min(20, (it.quality || 0) + 4);
 CROCO_UI.lastBanner = `⚒ 铁匠精工打磨：【${it.name}】基础品质提升至 +${it.quality}%！`;
 } else if (action === 'qualBirth') {
 if (STATE.essences.qualBirth <= 0) { CROCO_UI.lastBanner = '❌ 品质诞生精华不足！'; renderCraftPanel(); return; }
 STATE.essences.qualBirth--;
 it.quality = 10 + Math.floor(Math.random() * 11); // 10~20%
 CROCO_UI.lastBanner = `✨ 品质诞生重赋：【${it.name}】基础品质重铸为 +${it.quality}%！`;
 } else if (action === 'qualMod') {
 if (STATE.essences.qualMod <= 0) { CROCO_UI.lastBanner = '❌ 改造品质精华不足！'; renderCraftPanel(); return; }
 STATE.essences.qualMod--;
 it.bonusQuality = 3 + Math.floor(Math.random() * 8); // +3% ~ +10%
 CROCO_UI.lastBanner = `🌟 恶月改造品质突破：【${it.name}】附加改造品质 +${it.bonusQuality}%（总品质 +${(it.quality||0)+it.bonusQuality}%）！`;
 }
 recomputeStats();
 renderCraftPanel();
}

function applyCrocoAuthorityOrVaal(kind) {
 const entry = getAllCraftableGearEntries().find(e => e.item.uid === STATE.selectedCraftUid);
 if (!entry) return;
 const it = entry.item;
 if (it.rarity === 'unique' && kind !== 'vaal') { CROCO_UI.lastBanner = '❌ 传奇暗金不可刻印十二神权能（可使用瓦尔宝珠腐化）！'; renderCraftPanel(); return; }
 if (it.corrupted) { CROCO_UI.lastBanner = '❌ 已腐化装备无法再次铭刻！'; renderCraftPanel(); return; }

 if (kind === 'authority') {
 if (STATE.essences.authority <= 0) { CROCO_UI.lastBanner = '❌ 十二神权能刻印精华不足！'; renderCraftPanel(); return; }
 STATE.essences.authority--;
 it.authority = CROCO_UI.selectedAuthority;
 syncItemStatsFromOptions(it);
 const au = UD_AUTHORITIES.find(x => x.id === it.authority);
 CROCO_UI.lastBanner = `${au.ico} 神威降临！已为【${it.name}】烙印【${au.name}】专属基底词缀！`;
 } else if (kind === 'legendary') {
 executeSingleUdEnchant(it, 'legendaryUp', false);
 } else if (kind === 'vaal') {
 if (STATE.currencies.vaal <= 0) { CROCO_UI.lastBanner = '❌ 瓦尔宝珠不足！'; renderCraftPanel(); return; }
 STATE.currencies.vaal--;
 it.corrupted = true;
 it.vaalText = '🩸【瓦尔腐化基底】全部技能伤害 +25%，击杀回复 2% 生命';
 if (it.rarity === 'unique') {
 it.affixes.push(it.vaalText);
 it.modStats = it.modStats || {};
 it.modStats.incDmg = (it.modStats.incDmg || 0) + 25;
 } else {
 syncItemStatsFromOptions(it);
 }
 CROCO_UI.lastBanner = `🩸 瓦尔血祭完成！【${it.name}】获得腐化基底（+25% 全技能伤害）！`;
 }
 recomputeStats();
 renderCraftPanel();
}

function crocoDisassembleMode(mode) {
 let count = 0, goldGain = 0, essGain = 0;
 for (let i = STATE.bag.length - 1; i >= 0; i--) {
 const it = STATE.bag[i];
 if (!it) continue;
 ensureItemUndecemberSchema(it);
 const hasT10 = [...(it.prefixes||[]), ...(it.suffixes||[])].some(o => o.tier >= 10);
 const should =
 (mode === 'single' && it.uid === STATE.selectedCraftUid) ||
 (mode === 'low' && (it.rarity === 'normal' || it.rarity === 'magic')) ||
 (mode === 'nonT10Rare' && (it.rarity === 'normal' || it.rarity === 'magic' || (it.rarity === 'rare' && !hasT10)));
 if (!should) continue;
 STATE.bag.splice(i, 1);
 count++;
 goldGain += (it.rarity === 'rare' ? 680 : 260);
 if (it.rarity === 'rare') {
 STATE.currencies.chaos += 1;
 if (Math.random() < 0.45) { STATE.essences.prefixBirth++; essGain++; }
 else { STATE.essences.suffixBirth++; essGain++; }
 } else {
 STATE.currencies.alteration += 1;
 }
 }
 STATE.gold += goldGain;
 CROCO_UI.lastBanner = count > 0
 ? `♻ 熔炉分解完成：共拆解 ${count} 件装备，获得 ${goldGain} 金币、诞生精华×${count} 与前后缀精华×${essGain}！`
 : '♻ 没有符合当前筛选条件的可拆解背包装备（T10极品与已穿戴装备已自动保护）。';
 recomputeStats();
 renderCraftPanel();
}

function quickEquipRegisteredFromForge(uid) {
 const idx = STATE.bag.findIndex(x => x && x.uid === uid);
 if (idx < 0) return;
 equipFromBag(uid);
 STATE.selectedCraftUid = uid;
 CROCO_UI.lastBanner = '⚔️ 已将当前附魔台上的装备直接穿戴至角色身上！';
 renderCraftPanel();
}

// ============================================================================
// RENDER CLEAN DARK-GOTHIC CROCO GEAR WORKBENCH (#panelCraft) — v5.2 REDESIGN
// ============================================================================
const CROCO_ESSENCE_GROUPS = {
 core: ['rareBirth', 'rareImbue', 'prefixBirth', 'suffixBirth', 'valChange', 'disintegrate'],
 endgame: ['alyssa', 'vesper', 'legendaryUp', 'reversion'],
 magic: ['magicUp', 'magicBirth', 'magicImbue', 'rareUp']
};

function selectCrocoEssGroup(grp) {
 CROCO_UI.essGroup = grp;
 const ids = CROCO_ESSENCE_GROUPS[grp] || CROCO_ESSENCE_GROUPS.core;
 if (!ids.includes(CROCO_UI.selectedEssence)) CROCO_UI.selectedEssence = ids[0];
 renderCraftPanel();
}

function toggleCrocoDrawer(tab) {
 if (CROCO_UI.drawer === tab) CROCO_UI.drawer = null;
 else {
 CROCO_UI.drawer = tab;
 CROCO_UI.rightTab = tab;
 }
 renderCraftPanel();
}

function renderCraftPanel() {
 const panelEl = document.getElementById('panelCraft');
 const showDrawer = CROCO_UI.mode === 'enchant' && (CROCO_UI.drawer === 'auto' || CROCO_UI.drawer === 'odds');
 if (panelEl) panelEl.classList.toggle('drawer-open', showDrawer);

 const hdrTitle = document.querySelector('#panelCraft .modal-title');
 if (hdrTitle) {
 hdrTitle.innerHTML = `
 <span style="display:inline-flex;align-items:center;gap:7px;">⚒ 克罗科锻造台</span>
 <div class="ud-hdr-tabs">
 <div class="ud-mode-tab ${CROCO_UI.mode==='enchant'?'active':''}" onclick="CROCO_UI.mode='enchant';renderCraftPanel();">🔮 附魔</div>
 <div class="ud-mode-tab ${CROCO_UI.mode==='quality'?'active':''}" onclick="CROCO_UI.mode='quality';renderCraftPanel();">⚒ 品质</div>
 <div class="ud-mode-tab ${CROCO_UI.mode==='authority'?'active':''}" onclick="CROCO_UI.mode='authority';renderCraftPanel();">🏛 权能传说</div>
 <div class="ud-mode-tab ${CROCO_UI.mode==='salvage'?'active':''}" onclick="CROCO_UI.mode='salvage';renderCraftPanel();">♻ 分解</div>
 </div>
 <span class="ud-hdr-gold">💰 ${STATE.gold.toLocaleString()} G</span>
 `;
 }

 const allEntries = getAllCraftableGearEntries();
 const filteredEntries = allEntries.filter(en => {
 if (CROCO_UI.filter === 'equipped') return !!en.equippedSlot;
 if (CROCO_UI.filter === 'bag') return !en.equippedSlot;
 return true;
 });

 let activeEntry = allEntries.find(e => e.item.uid === STATE.selectedCraftUid) || filteredEntries[0] || allEntries[0];
 if (activeEntry) STATE.selectedCraftUid = activeEntry.item.uid;
 const target = activeEntry ? activeEntry.item : null;
 if (target) ensureItemUndecemberSchema(target);

 const totalQual = target ? ((target.quality || 0) + (target.bonusQuality || 0)) : 0;
 const qualMult = 1 + totalQual / 100;
 const maxUnlockTier = target ? getMaxTierForIlvl(target.ilvl || 75) : 10;

 // Clean, Flat Affix Row (No 10-pip clutter!)
 const renderOptionSlot = (opt, idx, side) => {
 const sideLabel = side === 'prefix' ? '前缀' : '后缀';
 if (!opt) {
 return `<div class="ud-opt-slot empty">＋ 空置${sideLabel}槽</div>`;
 }
 const pool = side === 'prefix' ? UD_PREFIX_POOL : UD_SUFFIX_POOL;
 const def = pool.find(x => x.key === opt.key) || pool[0];
 const isT10 = opt.tier >= 10;
 const isHigh = opt.tier >= 8 && opt.tier < 10;
 const tCls = isT10 ? 'ud-tier-t10' : (isHigh ? 'ud-tier-t89' : (opt.tier >= 5 ? 'ud-tier-mid' : 'ud-tier-low'));
 return `
 <div class="ud-opt-slot ${isT10 ? 'tier-t10' : (isHigh ? 'tier-high' : '')} ${opt.locked ? 'locked' : ''}" title="阶位区间 [${opt.min}~${opt.max}]">
 <div class="ud-opt-left">
 <span class="ud-tier-badge ${tCls}">T${opt.tier}${isT10 ? '★' : ''}</span>
 <span style="font-size:12.5px;font-weight:700;color:${isT10 ? '#ffe4d6' : '#f1f5f9'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${def.fmt(opt.val)}</span>
 </div>
 <div class="ud-opt-right">
 <span style="font-size:10.5px;color:#64748b;">[${opt.min}~${opt.max}]</span>
 ${target && target.rarity === 'rare' && !target.corrupted ? `
 <button class="ud-lock-btn ${opt.locked ? 'active' : ''}" onclick="toggleLockAffixPin('${opt.optId}')" title="${opt.locked ? '取消锁定' : '锁定此词缀（供艾莉莎锁1洗5）'}">
 ${opt.locked ? '🔒' : '🔓'}
 </button>
 ` : ''}
 </div>
 </div>
 `;
 };

 // Compact Base Stat Summary
 let baseStatHtml = '';
 if (target && target.baseStat) {
 const bs = target.baseStat;
 const parts = [];
 if (bs.atkMin) parts.push(`攻击 <b>${Math.round(bs.atkMin*qualMult)}~${Math.round(bs.atkMax*qualMult)}</b>`);
 if (bs.spellMin) parts.push(`法术 <b>${Math.round(bs.spellMin*qualMult)}~${Math.round(bs.spellMax*qualMult)}</b>`);
 if (bs.crit) parts.push(`暴击 <b>${bs.crit}%</b>`);
 if (bs.armor) parts.push(`护甲 <b>${Math.round(bs.armor*qualMult)}</b>`);
 if (bs.evasion) parts.push(`闪避 <b>${Math.round(bs.evasion*qualMult)}</b>`);
 if (bs.es) parts.push(`护盾 <b>${Math.round(bs.es*qualMult)}</b>`);
 if (bs.hp) parts.push(`生命 <b>+${bs.hp}</b>`);
 if (bs.resAll) parts.push(`全抗 <b>+${bs.resAll}%</b>`);
 baseStatHtml = parts.join(' &nbsp;·&nbsp; ');
 }

 // Categorized Essence Dock
 const grpIds = CROCO_ESSENCE_GROUPS[CROCO_UI.essGroup] || CROCO_ESSENCE_GROUPS.core;
 const groupEssences = grpIds.map(id => CROCO_ESSENCE_CATALOG.find(x => x.id === id)).filter(Boolean);
 const selEssObj = CROCO_ESSENCE_CATALOG.find(x => x.id === CROCO_UI.selectedEssence) || groupEssences[0] || CROCO_ESSENCE_CATALOG[4];

 // Center Mode-Specific Body
 let centerModeHtml = '';
 if (!target) {
 centerModeHtml = `<div class="card" style="text-align:center;padding:48px;color:#94a3b8;">暂无装备，请在左下角铸造一件 Lv.88 底材开始打造</div>`;
 } else if (target.rarity === 'unique' && CROCO_UI.mode === 'enchant') {
 centerModeHtml = `
 <div class="card rar-unique" style="padding:18px;display:flex;flex-direction:column;gap:12px;">
 <div style="font-weight:800;color:#fb923c;font-size:13.5px;">🌟 传奇暗金 · 固定法则词缀</div>
 <div style="font-size:12.5px;color:#93c5fd;line-height:1.75;">${(target.affixes||[]).map(a => `<div>• ${a}</div>`).join('')}</div>
 <div style="font-size:12.5px;color:#fdba74;padding:10px 12px;background:rgba(249,115,22,0.12);border-radius:8px;">法则特效：${target.uniqueEffect || ''}</div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
 <button class="btn btn-gold" onclick="CROCO_UI.mode='quality';renderCraftPanel();">⚒ 品质改造 (+30%)</button>
 <button class="btn btn-crimson" onclick="CROCO_UI.mode='authority';renderCraftPanel();">🩸 权能与瓦尔腐化</button>
 <button class="btn btn-arcane" onclick="togglePanel('panelLacrima')">🗿 拉克里玛魔像吞噬</button>
 </div>
 </div>
 `;
 } else if (CROCO_UI.mode === 'enchant') {
 const canUseSel = canApplyEssenceToItem(selEssObj.id, target) && selEssObj.getCnt() > 0;
 centerModeHtml = `
 <div class="ud-affix-board">
 <div class="ud-affix-col">
 <div class="ud-affix-col-hdr">
 <span><span style="color:#f59e0b;">▲</span> 前缀 (攻击 / 血盾)</span>
 <span style="font-size:11px;color:#64748b;">${(target.prefixes||[]).length} / 3</span>
 </div>
 ${[0,1,2].map(i => renderOptionSlot((target.prefixes||[])[i], i, 'prefix')).join('')}
 </div>
 <div class="ud-affix-col">
 <div class="ud-affix-col-hdr">
 <span><span style="color:#38bdf8;">▼</span> 后缀 (双暴 / 抗性 / 速度)</span>
 <span style="font-size:11px;color:#64748b;">${(target.suffixes||[]).length} / 3</span>
 </div>
 ${[0,1,2].map(i => renderOptionSlot((target.suffixes||[])[i], i, 'suffix')).join('')}
 </div>
 </div>

 <div class="ud-essence-dock">
 <div class="ud-ess-header">
 <div class="ud-ess-tabs">
 <span class="ud-ess-tab ${CROCO_UI.essGroup==='core'?'active':''}" onclick="selectCrocoEssGroup('core')">🟡 核心洗练</span>
 <span class="ud-ess-tab ${CROCO_UI.essGroup==='endgame'?'active':''}" onclick="selectCrocoEssGroup('endgame')">🌟 顶阶锁定</span>
 <span class="ud-ess-tab ${CROCO_UI.essGroup==='magic'?'active':''}" onclick="selectCrocoEssGroup('magic')">🔹 蓝装起步</span>
 </div>
 <button class="btn" style="padding:3px 10px;font-size:11px;" onclick="quickBuyCrocoEssence('${selEssObj.id}')">💰 补货【${selEssObj.name}】×5 (${selEssObj.buyG*5}G)</button>
 </div>

 <div class="ud-ess-grid">
 ${groupEssences.map(e => {
 const cnt = e.getCnt();
 const usable = canApplyEssenceToItem(e.id, target) && cnt > 0;
 const isSel = CROCO_UI.selectedEssence === e.id;
 return `
 <div class="ud-ess-cell ${isSel ? 'selected' : ''} ${!usable ? 'disabled' : ''}" onclick="CROCO_UI.selectedEssence='${e.id}';renderCraftPanel();">
 <span class="ud-ess-cnt">${cnt}</span>
 <div style="font-size:20px;line-height:1.15;">${e.ico}</div>
 <div style="font-size:11.5px;font-weight:700;color:#f1f5f9;margin-top:3px;">${e.name}</div>
 <div style="font-size:10px;color:#94a3b8;margin-top:1px;">${e.sub}</div>
 </div>
 `;
 }).join('')}
 </div>

 <div class="ud-ess-desc">
 <span>${selEssObj.ico} ${selEssObj.desc}</span>
 </div>

 <div class="ud-action-bar">
 <button class="ud-enchant-btn" ${canUseSel ? '' : 'disabled'} onclick="executeSingleUdEnchant(getAllCraftableGearEntries().find(e=>e.item.uid===STATE.selectedCraftUid).item, '${selEssObj.id}');renderCraftPanel();">
 🔨 执行附魔 · 消耗 1 枚【${selEssObj.name}】
 </button>
 <button class="btn ${CROCO_UI.drawer==='auto'?'btn-arcane':''}" style="padding:9px 13px;" onclick="toggleCrocoDrawer('auto')">⚡ 自动连洗</button>
 <button class="btn ${CROCO_UI.drawer==='odds'?'btn-gold':''}" style="padding:9px 13px;" onclick="toggleCrocoDrawer('odds')">📊 阶位概率</button>
 </div>
 </div>
 `;
 } else if (CROCO_UI.mode === 'quality') {
 centerModeHtml = `
 <div class="grid-3" style="gap:12px;">
 <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
 <div>
 <div style="font-weight:800;color:#fde047;margin-bottom:6px;">⚒ 铁匠稳步打磨</div>
 <div style="font-size:12px;color:#94a3b8;line-height:1.55;">每次 +4% 基础品质，上限 +20%。<br>库存打磨石：<b>${STATE.currencies.whetstone}</b></div>
 </div>
 <button class="btn btn-gold" style="width:100%;padding:8px;" ${(target.quality>=20||target.corrupted)?'disabled':''} onclick="applyCrocoQualityAction('whetstone')">打磨 +4% (1石 / 400G)</button>
 </div>
 <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
 <div>
 <div style="font-weight:800;color:#38bdf8;margin-bottom:6px;">💎 品质诞生精华</div>
 <div style="font-size:12px;color:#94a3b8;line-height:1.55;">直接重铸基础品质至 +10%~+20%。<br>库存精华：<b>${STATE.essences.qualBirth}</b></div>
 </div>
 <button class="btn btn-emerald" style="width:100%;padding:8px;" ${target.corrupted?'disabled':''} onclick="applyCrocoQualityAction('qualBirth')">重铸高位品质</button>
 </div>
 <div class="card" style="border-color:rgba(245,158,11,0.5);display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
 <div>
 <div style="font-weight:800;color:#fbbf24;margin-bottom:6px;">🌟 改造品质精华</div>
 <div style="font-size:12px;color:#94a3b8;line-height:1.55;">额外叠加 +3%~+10% 改造品质，最高突破 +30%！<br>库存精华：<b>${STATE.essences.qualMod}</b></div>
 </div>
 <button class="btn btn-arcane" style="width:100%;padding:8px;" ${target.corrupted?'disabled':''} onclick="applyCrocoQualityAction('qualMod')">突破 +30% 品质</button>
 </div>
 </div>
 `;
 } else if (CROCO_UI.mode === 'authority') {
 centerModeHtml = `
 <div class="card" style="border-color:rgba(245,158,11,0.38);">
 <div class="card-title"><span>🏛 十二神权能基底刻印</span><span style="font-size:12px;color:#fde047;">库存 ${STATE.essences.authority}</span></div>
 <div class="grid-3" style="gap:8px;margin-bottom:12px;">
 ${UD_AUTHORITIES.map(au => `
 <div class="card" style="cursor:pointer;padding:9px;border-color:${CROCO_UI.selectedAuthority===au.id ? au.color : 'rgba(255,255,255,0.08)'};background:${CROCO_UI.selectedAuthority===au.id ? 'rgba(255,255,255,0.06)' : 'rgba(12,15,24,0.7)'};" onclick="CROCO_UI.selectedAuthority='${au.id}';renderCraftPanel();">
 <div style="font-weight:800;color:${au.color};font-size:12.5px;">${au.ico} ${au.name}</div>
 <div style="font-size:11px;color:#94a3b8;margin-top:3px;">${au.implicit.replace(/【.*?】/, '')}</div>
 </div>
 `).join('')}
 </div>
 <button class="btn btn-gold" style="width:100%;padding:9px;" onclick="applyCrocoAuthorityOrVaal('authority')">🏛 刻印所选权能基底（消耗 1 枚权能精华）</button>
 </div>
 <div class="grid-2" style="gap:12px;">
 <div class="card rar-legendary" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
 <div>
 <div class="card-title"><span style="color:#ff6b4a;">🔥 晋升传说红装 (第7词缀)</span><span style="font-size:12px;">库存 ${STATE.essences.legendaryUp}</span></div>
 <p style="font-size:12px;color:#94a3b8;margin:0;line-height:1.55;">固化 ≥4 词缀黄装并赋予强力第 7 条传说终局独立乘区词缀。</p>
 </div>
 <button class="btn btn-crimson" style="width:100%;padding:8px;" ${(target.rarity!=='rare'||(target.prefixes.length+target.suffixes.length)<4)?'disabled':''} onclick="applyCrocoAuthorityOrVaal('legendary')">🔥 晋升传说红装</button>
 </div>
 <div class="card" style="border-color:rgba(220,38,38,0.5);display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
 <div>
 <div class="card-title"><span style="color:#f87171;">🩸 瓦尔血祭腐化</span><span style="font-size:12px;">库存 ${STATE.currencies.vaal}</span></div>
 <p style="font-size:12px;color:#94a3b8;margin:0;line-height:1.55;">附加【+25% 全伤害与击杀回血】腐化基底，腐化后词缀不可再改。</p>
 </div>
 <button class="btn btn-crimson" style="width:100%;padding:8px;" ${target.corrupted?'disabled':''} onclick="applyCrocoAuthorityOrVaal('vaal')">🩸 注入瓦尔宝珠</button>
 </div>
 </div>
 `;
 } else {
 centerModeHtml = `
 <div class="card" style="border-color:rgba(74,222,128,0.35);padding:16px;display:flex;flex-direction:column;gap:12px;">
 <div class="card-title"><span>♻ 星钢分解熔炉</span><span style="color:#86efac;font-size:12px;">背包 ${STATE.bag.length}/32</span></div>
 <div style="font-size:12px;color:#94a3b8;">已穿戴装备、传奇暗金与含 <b style="color:#ff7b54;">T10★</b> 词缀的珍品在批量分解中自动受保护。</div>
 <div style="display:flex;flex-direction:column;gap:9px;">
 <button class="btn btn-emerald" style="padding:10px;" onclick="crocoDisassembleMode('low')">♻ 一键分解背包全部【普通白装 & 魔法蓝装】</button>
 <button class="btn btn-gold" style="padding:10px;" onclick="crocoDisassembleMode('nonT10Rare')">🔥 一键分解背包【不含 T10 词缀的普通黄装】</button>
 ${activeEntry && !activeEntry.equippedSlot && target.rarity !== 'unique' ? `
 <button class="btn btn-crimson" style="padding:10px;" onclick="crocoDisassembleMode('single')">🔨 分解当前选中的【${target.name}】</button>
 ` : ''}
 </div>
 </div>
 `;
 }

 // On-Demand Right Drawer (Only rendered when CROCO_UI.drawer is open)
 let rightDrawerHtml = '';
 if (showDrawer) {
 const allTargetableAffixes = [
 ...UD_PREFIX_POOL.map(x => ({ key: x.key, label: `▲ ${x.label}` })),
 ...UD_SUFFIX_POOL.map(x => ({ key: x.key, label: `▼ ${x.label}` }))
 ];
 const rightBodyHtml = CROCO_UI.drawer === 'auto' ? `
 <div style="font-size:11.5px;color:#fde047;font-weight:700;">1. 连洗精华</div>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
 ${[
 ['rareBirth', '🟡 稀有诞生'],
 ['prefixBirth', '🔺 前缀诞生'],
 ['suffixBirth', '🔻 后缀诞生'],
 ['alyssa', '❄ 艾莉莎锁洗'],
 ['magicBirth', '🌀 魔法诞生']
 ].map(([id, lb]) => `
 <button class="btn ${CROCO_UI.autoEssence===id?'btn-gold':''}" style="font-size:11px;padding:5px 6px;" onclick="CROCO_UI.autoEssence='${id}';renderCraftPanel();">${lb}</button>
 `).join('')}
 </div>

 <div style="display:flex;justify-content:space-between;align-items:center;">
 <span style="font-size:11.5px;color:#fde047;font-weight:700;">2. 期望词缀（满足即停）</span>
 <span style="font-size:10.5px;color:#94a3b8;">已选 ${CROCO_UI.autoTargets.length}</span>
 </div>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;max-height:190px;overflow-y:auto;">
 ${allTargetableAffixes.map(a => {
 const on = CROCO_UI.autoTargets.includes(a.key);
 return `<div class="ud-target-chip ${on?'active':''}" onclick="toggleAutoTargetKey('${a.key}')"><span>${a.label}</span><span>${on?'✓':''}</span></div>`;
 }).join('')}
 </div>

 <div style="font-size:11.5px;color:#fde047;font-weight:700;">3. 阶位门槛（上限 T${maxUnlockTier}）</div>
 <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">
 ${[7,8,9,10].map(t => `
 <button class="btn ${CROCO_UI.autoMinTier===t?'btn-gold':''}" style="padding:4px;font-size:11px;" onclick="CROCO_UI.autoMinTier=${t};renderCraftPanel();">≥T${t}</button>
 `).join('')}
 </div>

 <div style="display:flex;gap:6px;align-items:center;justify-content:space-between;font-size:11px;color:#94a3b8;">
 <span>命中条数</span>
 <div style="display:flex;gap:4px;">
 <button class="btn ${CROCO_UI.autoMinMatch===1?'btn-gold':''}" style="padding:3px 9px;font-size:11px;" onclick="CROCO_UI.autoMinMatch=1;renderCraftPanel();">≥1条</button>
 <button class="btn ${CROCO_UI.autoMinMatch===2?'btn-gold':''}" style="padding:3px 9px;font-size:11px;" onclick="CROCO_UI.autoMinMatch=2;renderCraftPanel();">≥2条</button>
 </div>
 </div>

 <button class="ud-enchant-btn" style="width:100%;min-width:0;padding:9px;" onclick="runAutoRepeatEnchant()">
 ⚡ 开始自动连洗 (最多 ${CROCO_UI.autoMaxTries} 次)
 </button>
 <div class="ud-log-box">${CROCO_UI.autoLogs.join('<br>') || '<span style="color:#64748b;">设定目标后点击开始，命中即自动停手。</span>'}</div>
 ` : `
 <div style="font-size:12px;font-weight:700;color:#ffe299;">iLvl.${target ? target.ilvl : 85} 词缀阶位概率</div>
 <div style="display:flex;flex-direction:column;gap:5px;">
 ${UD_TIER_WEIGHTS.slice().reverse().map(tw => {
 const locked = tw.tier > maxUnlockTier;
 return `
 <div style="display:flex;align-items:center;gap:6px;font-size:11px;opacity:${locked?0.3:1};">
 <span style="width:38px;font-weight:800;color:${tw.tier===10?'#ff7b54':(tw.tier>=8?'#fde047':'#cbd5e1')};">T${tw.tier}${tw.tier===10?'★':''}</span>
 <div style="flex:1;height:6px;background:#111827;border-radius:4px;overflow:hidden;">
 <div style="width:${Math.min(100, tw.weight*5)}%;height:100%;background:${tw.tier===10?'#ff5436':(tw.tier>=8?'#eab308':'#38bdf8')};"></div>
 </div>
 <span style="width:40px;text-align:right;">${locked ? '锁装等' : tw.weight + '%'}</span>
 </div>
 `;
 }).join('')}
 </div>
 <div style="font-size:12px;font-weight:700;color:#ffe299;margin-top:6px;">当前部位 T10 满值速查</div>
 <div style="font-size:11px;color:#94a3b8;line-height:1.65;">
 ${target ? [...getPoolForSlot('prefix', target.slot).map(p => `<div><span style="color:#f59e0b;">▲</span> ${p.label}：<b style="color:#e2e8f0;">${p.baseMax}</b></div>`), ...getPoolForSlot('suffix', target.slot).map(s => `<div><span style="color:#38bdf8;">▼</span> ${s.label}：<b style="color:#e2e8f0;">${s.baseMax}</b></div>`)].join('') : ''}
 </div>
 `;

 rightDrawerHtml = `
 <div class="ud-col-right">
 <div class="ud-rtab-row">
 <div class="ud-rtab ${CROCO_UI.drawer==='auto'?'active':''}" onclick="CROCO_UI.drawer='auto';CROCO_UI.rightTab='auto';renderCraftPanel();">⚡ 自动连洗</div>
 <div class="ud-rtab ${CROCO_UI.drawer==='odds'?'active':''}" onclick="CROCO_UI.drawer='odds';CROCO_UI.rightTab='odds';renderCraftPanel();">📊 阶位概率</div>
 <div class="ud-rclose" onclick="CROCO_UI.drawer=null;renderCraftPanel();" title="收起侧栏">✕</div>
 </div>
 <div class="ud-rbody">${rightBodyHtml}</div>
 </div>
 `;
 }

 document.getElementById('craftModalBody').innerHTML = `
 <div class="ud-forge-shell ${showDrawer ? 'has-drawer' : ''}">
 <!-- LEFT RAIL: CLEAN GEAR LIST -->
 <div class="ud-col-left">
 <div class="ud-filter-bar">
 ${[
 ['all', `全部 ${allEntries.length}`],
 ['equipped', '已穿戴'],
 ['bag', `背包 ${STATE.bag.length}`]
 ].map(([fid, flb]) => `<span class="ud-fchip ${CROCO_UI.filter===fid?'active':''}" onclick="CROCO_UI.filter='${fid}';renderCraftPanel();">${flb}</span>`).join('')}
 </div>

 <div class="ud-gear-drawer">
 ${filteredEntries.map(en => {
 const it = en.item;
 const hasStar = !!it.authority || [...(it.prefixes||[]), ...(it.suffixes||[])].some(o => o.tier >= 10);
 return `
 <div class="ud-item-tile rar-${it.rarity} ${target && target.uid===it.uid ? 'selected' : ''}" onmouseenter="showGearCompareTooltip('${it.uid}', event)" onmousemove="moveGearCompareTooltip(event)" onmouseleave="hideGearCompareTooltip()" onclick="STATE.selectedCraftUid='${it.uid}';renderCraftPanel();" title="${it.name} (iLvl.${it.ilvl})">
 ${en.equippedSlot ? '<span class="ud-tile-eq-dot" title="已穿戴"></span>' : ''}
 ${hasStar ? '<span class="ud-tile-star">★</span>' : ''}
 <span style="font-size:22px;">${it.ico}</span>
 <span style="font-size:10px;color:#cbd5e1;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;">${en.slotName}</span>
 <span class="ud-tile-ilvl">L${it.ilvl}</span>
 </div>
 `;
 }).join('')}
 </div>

 <div class="ud-forge-blank-bar">
 <select onchange="CROCO_UI.forgeBlankSlot=this.value" style="background:#111622;color:#e2e8f0;border:1px solid rgba(255,255,255,0.14);border-radius:6px;padding:5px;font-size:11px;flex:1;min-width:0;">
 ${EQUIP_SLOTS.map(s => `<option value="${s.key}" ${CROCO_UI.forgeBlankSlot===s.key?'selected':''}>${s.ico} Lv.88 ${s.name}</option>`).join('')}
 </select>
 <button class="btn btn-gold" style="font-size:11px;padding:5px 9px;white-space:nowrap;" onclick="forgeNewIlvl88Base()">+ 铸底材</button>
 </div>
 </div>

 <!-- MAIN ANVIL WORKSPACE -->
 <div class="ud-col-center">
 ${target ? `
 <div class="ud-pedestal-card rar-${target.rarity}">
 <div class="ud-pedestal-ring"><span>${target.ico}</span></div>
 <div style="flex:1;min-width:0;">
 <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
 <div style="font-size:15.5px;font-weight:800;color:${target.rarity==='legendary'?'#ff7b54':(target.rarity==='unique'?'#fb923c':(target.rarity==='rare'?'#fde047':(target.rarity==='magic'?'#60a5fa':'#f1f5f9')))};">
 ${target.name} ${target.corrupted ? '<span style="color:#ef4444;font-size:11px;">[已腐化]</span>' : ''}
 </div>
 <div style="display:flex;gap:6px;align-items:center;">
 <span style="font-size:11px;padding:2px 8px;border-radius:99px;background:rgba(255,255,255,0.06);color:#e2e8f0;">iLvl.${target.ilvl} · 最高 T${maxUnlockTier}</span>
 <span style="font-size:11px;padding:2px 8px;border-radius:99px;background:rgba(56,189,248,0.12);color:#67e8f9;">品质 +${totalQual}%</span>
 ${activeEntry && !activeEntry.equippedSlot
 ? `<button class="btn btn-emerald" style="padding:3px 9px;font-size:11px;" onclick="quickEquipRegisteredFromForge('${target.uid}')">⚔️ 穿戴</button>`
 : '<span style="font-size:11px;color:#4ade80;font-weight:700;">● 穿戴中</span>'}
 </div>
 </div>
 ${baseStatHtml ? `<div style="font-size:11.5px;color:#94a3b8;margin-top:4px;">${baseStatHtml}</div>` : ''}
 <div class="ud-qual-track">
 <div class="ud-qual-base" style="width:${Math.min(66.6, ((target.quality||0)/30)*100)}%;"></div>
 <div class="ud-qual-bonus" style="width:${Math.min(33.4, (Math.max(0,target.bonusQuality||0)/30)*100)}%;"></div>
 </div>
 </div>
 </div>

 ${(target.authority || target.legendaryAffix || target.corrupted) ? `
 <div class="ud-special-strip">
 ${target.authority ? (() => { const au = UD_AUTHORITIES.find(x=>x.id===target.authority); return `<div class="ud-spec-pill" style="border-color:${au.color};color:#fef3c7;">${au.ico} ${au.implicit}</div>`; })() : ''}
 ${target.legendaryAffix ? `<div class="ud-spec-pill" style="border-color:#ff5436;color:#ffedd5;">${target.legendaryAffix.text}</div>` : ''}
 ${target.corrupted && target.vaalText ? `<div class="ud-spec-pill" style="border-color:#dc2626;color:#fecaca;">${target.vaalText}</div>` : ''}
 </div>
 ` : ''}
 ` : ''}

 ${CROCO_UI.lastBanner ? `<div class="ud-status-whisper">${CROCO_UI.lastBanner}</div>` : ''}

 ${centerModeHtml}
 </div>

 ${rightDrawerHtml}
 </div>
 `;
}

function toggleAutoTargetKey(k) {
 const idx = CROCO_UI.autoTargets.indexOf(k);
 if (idx >= 0) CROCO_UI.autoTargets.splice(idx, 1);
 else CROCO_UI.autoTargets.push(k);
 renderCraftPanel();
}

const _origRenderCraft29 = renderCraftPanel;
renderCraftPanel = function() {
 _origRenderCraft29();
 const shell = document.querySelector('#craftModalBody .ud-forge-shell');
 if (!shell) return;
 shell.setAttribute('data-mpane', MOBILE_STATE.crocoPane || 'center');
 if (!document.getElementById('udMobilePaneBar')) {
 const bar = document.createElement('div');
 bar.id = 'udMobilePaneBar';
 bar.className = 'ud-mobile-pane-bar';
 bar.innerHTML = `
 <button class="btn ${MOBILE_STATE.crocoPane==='left'?'btn-gold':''}" style="flex:1;" onclick="MOBILE_STATE.crocoPane='left';renderCraftPanel();">🎒 装备列表</button>
 <button class="btn ${MOBILE_STATE.crocoPane==='center'?'btn-gold':''}" style="flex:1;" onclick="MOBILE_STATE.crocoPane='center';renderCraftPanel();">⚒ 锻造铁砧</button>
 <button class="btn ${MOBILE_STATE.crocoPane==='right'?'btn-gold':''}" style="flex:1;" onclick="CROCO_UI.drawer=CROCO_UI.drawer||'auto';MOBILE_STATE.crocoPane='right';renderCraftPanel();">⚡ 自动连洗</button>
 `;
 shell.parentNode.insertBefore(bar, shell);
 }
};
