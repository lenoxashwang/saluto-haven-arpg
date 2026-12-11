// Modal UI Controllers: Paperdoll Bag [I], 37-Hex Runes [R], 629-Zodiac [P], 18-Pets [V], Charms [O], Lacrima [G], Sanctum [J], Atlas [M], Stats [C], 500-Uniques [U], 14-Presets [B]

var renderBagPanel, renderPetPanel, renderCompendiumPanel;

const PASSIVE_VIEW = {
 zoom: 0.72,
 panX: 0,
 panY: 0,
 dragging: false,
 dragStartX: 0,
 dragStartY: 0,
 searchQuery: '',
 selectedNodeId: 'zc_0_mastery'
};

function renderPassivesPanel() {
 const p = STATE.player;
 const s = STATE.derived;
 const body = document.getElementById('passivesModalBody');

 body.innerHTML = `
 <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.04);padding:8px 12px;border-radius:8px;flex-shrink:0;">
 <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
 <span style="font-weight:800;color:var(--gold-bright);">✦ 可用天赋点: <b style="font-size:15px;color:#4ade80;">${p.passivePoints}</b> <span style="font-weight:400;color:var(--text-muted);">(已点亮 ${STATE.allocatedPassives.size}/${ZODIAC_GRAPH.totalCount})</span></span>
 <span style="border-left:1px solid rgba(255,255,255,0.16);padding-left:10px;font-weight:700;color:#fde047;">☯ 黄道属性点: <b>${p.attrPoints}</b></span>
 <button class="btn" onclick="allocBaseAttr('str', 5)">🔴 力量 ${s.str} (+5)</button>
 <button class="btn" onclick="allocBaseAttr('dex', 5)">🟢 敏捷 ${s.dex} (+5)</button>
 <button class="btn" onclick="allocBaseAttr('int', 5)">🔵 智力 ${s.int} (+5)</button>
 </div>
 <div style="display:flex;gap:6px;align-items:center;">
 <input id="passiveSearchInput" type="text" placeholder="🔍 搜索暴击/护盾/投射物/格挡/混沌/破韧..." value="${PASSIVE_VIEW.searchQuery}"
 oninput="PASSIVE_VIEW.searchQuery=this.value.trim();drawPassiveTreeCanvas();"
 style="background:#0c101c;color:#fff;border:1px solid var(--border-strong);border-radius:6px;padding:4px 9px;width:220px;font-size:12px;">
 <button class="btn" onclick="PASSIVE_VIEW.zoom=Math.min(2.4,PASSIVE_VIEW.zoom*1.2);drawPassiveTreeCanvas();">＋</button>
 <button class="btn" onclick="PASSIVE_VIEW.zoom=Math.max(0.45,PASSIVE_VIEW.zoom/1.2);drawPassiveTreeCanvas();">－</button>
 <button class="btn" onclick="PASSIVE_VIEW.zoom=0.72;PASSIVE_VIEW.panX=0;PASSIVE_VIEW.panY=0;drawPassiveTreeCanvas();">居中</button>
 <button class="btn btn-crimson" onclick="respecAllPassivesWithGold()">洗点(2500G)</button>
 </div>
 </div>
 <div style="display:flex;gap:5px;flex-wrap:wrap;padding:4px 2px;align-items:center;">
 <span style="font-size:11px;color:#fde047;font-weight:700;">🎯 BD流派星团导航：</span>
 ${['','死灵召唤','先祖图腾','正火燃烧','闪打狂怒','奥术烙印','触发CoC','格挡荆棘','弓箭投射','千力全知'].map(tg => `<button class="btn ${PASSIVE_VIEW.searchQuery===tg&&tg!==''?'btn-gold':''}" style="padding:2px 7px;font-size:11px;" onclick="PASSIVE_VIEW.searchQuery='${tg}';document.getElementById('passiveSearchInput').value='${tg}';drawPassiveTreeCanvas();">${tg||'全部(629)'}</button>`).join('')}
 </div>
 <div id="passiveCanvasWrap">
 <canvas id="passiveCanvas"></canvas>
 <div id="passiveTooltip"></div>
 </div>
 `;

 setupPassiveCanvasEvents();
 updatePassiveInspector();
 drawPassiveTreeCanvas();
}

function allocBaseAttr(stat, amt) {
 const p = STATE.player;
 const take = Math.min(amt, p.attrPoints);
 if (take <= 0) return;
 p.attrPoints -= take;
 if (stat === 'str') p.allocatedStr = (p.allocatedStr || 0) + take;
 if (stat === 'dex') p.allocatedDex = (p.allocatedDex || 0) + take;
 if (stat === 'int') p.allocatedInt = (p.allocatedInt || 0) + take;
 recomputeStats();
 renderPassivesPanel();
}

function canAllocateNode(nodeId) {
 if (STATE.allocatedPassives.has(nodeId)) return false;
 if (STATE.player.passivePoints <= 0) return false;
 const node = ZODIAC_GRAPH.nodes[nodeId];
 if (!node) return false;
 if (node.reqTotalAttr) {
 const tot = STATE.derived.str + STATE.derived.dex + STATE.derived.int;
 if (tot < node.reqTotalAttr) return false;
 }
 // Mastery Core requires at least 1 adjacent Notable in its Zodiac Cluster to be allocated!
 return node.adj.some(nb => STATE.allocatedPassives.has(nb));
}

function canUnallocateNode(nodeId) {
 if (nodeId === 'origin' || !STATE.allocatedPassives.has(nodeId)) return false;
 // BFS from 'origin' without nodeId to ensure remaining allocated nodes stay connected!
 const testSet = new Set(STATE.allocatedPassives);
 testSet.delete(nodeId);
 const visited = new Set(['origin']);
 const queue = ['origin'];
 while (queue.length > 0) {
 const cur = queue.shift();
 const nd = ZODIAC_GRAPH.nodes[cur];
 if (!nd) continue;
 nd.adj.forEach(nb => {
 if (testSet.has(nb) && !visited.has(nb)) {
 visited.add(nb);
 queue.push(nb);
 }
 });
 }
 return visited.size === testSet.size;
}

function clickPassiveNode(nodeId, masteryOptId = null) {
 const node = ZODIAC_GRAPH.nodes[nodeId];
 if (!node) return;
 PASSIVE_VIEW.selectedNodeId = nodeId;

 if (node.kind === 'mastery') {
 if (masteryOptId) {
 if (!STATE.allocatedPassives.has(nodeId)) {
 if (!canAllocateNode(nodeId)) {
 addLog('❌ 需先点亮该黄道星宫中的至少一颗大点(Notable)且拥有可用天赋点！', '#f87171');
 return;
 }
 STATE.player.passivePoints--;
 STATE.allocatedPassives.add(nodeId);
 }
 STATE.masteryChoices[nodeId] = masteryOptId;
 recomputeStats();
 addLog(`🌟 已激活流放专精核心：${node.name}！`, '#fde047');
 } else if (STATE.allocatedPassives.has(nodeId) && masteryOptId === 'UNALLOC') {
 STATE.allocatedPassives.delete(nodeId);
 delete STATE.masteryChoices[nodeId];
 STATE.player.passivePoints++;
 recomputeStats();
 }
 renderPassivesPanel();
 return;
 }

 if (STATE.allocatedPassives.has(nodeId)) {
 if (canUnallocateNode(nodeId)) {
 STATE.allocatedPassives.delete(nodeId);
 STATE.player.passivePoints++;
 recomputeStats();
 renderPassivesPanel();
 } else {
 addLog('⚠️ 无法直接卸下过路桥接节点（会导致外围已点亮星轨断连）！', '#fb923c');
 }
 } else if (canAllocateNode(nodeId)) {
 STATE.player.passivePoints--;
 STATE.allocatedPassives.add(nodeId);
 recomputeStats();
 if (node.kind === 'keystone') addLog(`🔥 点亮核心基石天赋：【${node.name}】！`, '#fb923c');
 renderPassivesPanel();
 }
 updatePassiveInspector();
 drawPassiveTreeCanvas();
}

function updatePassiveInspector() {
 const tip = document.getElementById('passiveTooltip');
 if (!tip) return;
 const node = ZODIAC_GRAPH.nodes[PASSIVE_VIEW.selectedNodeId] || ZODIAC_GRAPH.nodes.origin;
 const isAlloc = STATE.allocatedPassives.has(node.id);
 const canAlloc = canAllocateNode(node.id);

 let actionHtml = '';
 if (node.kind === 'mastery') {
 const curPick = STATE.masteryChoices[node.id];
 const unlockedByNotable = node.adj.some(nb => STATE.allocatedPassives.has(nb));
 actionHtml = `<div style="margin-top:8px;display:flex;flex-direction:column;gap:5px;">
 <div style="font-size:11px;color:#67e8f9;font-weight:700;">${unlockedByNotable ? '✨ 已解锁专精三选一（点击词缀直接生效）：' : '🔒 请先点亮本星宫内任意一颗大点解锁专精核'}</div>
 ${node.masteryOptions.map(opt => `
 <button class="btn ${curPick===opt.id?'btn-gold':''}" style="text-align:left;line-height:1.35;"
 ${(!unlockedByNotable || (!isAlloc && STATE.player.passivePoints<=0))?'disabled':''}
 onclick="clickPassiveNode('${node.id}','${opt.id}')">
 ${curPick===opt.id?'★ ':''}${opt.desc}
 </button>
 `).join('')}
 ${isAlloc ? `<button class="btn btn-crimson" onclick="clickPassiveNode('${node.id}','UNALLOC')">退还此专精点 (+1天赋)</button>` : ''}
 </div>`;
 } else if (node.id !== 'origin') {
 actionHtml = `<div style="margin-top:8px;">
 ${isAlloc
 ? `<button class="btn btn-crimson" style="width:100%;" onclick="clickPassiveNode('${node.id}')">卸下该节点 (+1天赋点)</button>`
 : (canAlloc
 ? `<button class="btn btn-gold" style="width:100%;" onclick="clickPassiveNode('${node.id}')">✦ 点亮该星轨节点 (-1天赋点)</button>`
 : `<button class="btn btn-arcane" style="width:100%;" onclick="autoAllocateBfsToNode('${node.id}')">🚀 自动寻路一键点亮至此节点</button>`)}
 </div>`;
 }

 tip.innerHTML = `
 <div style="font-weight:800;font-size:13.5px;color:${node.color || '#fde047'};margin-bottom:4px;">${node.name}</div>
 <div style="font-size:11px;color:#94a3b8;margin-bottom:6px;">类型：${node.kind==='keystone'?'【核心基石 Keystone】':node.kind==='mastery'?'【流放专精核 Mastery】':node.kind==='notable'?'【黄道星宫大点 Notable】':node.kind==='jewel'?'【星盘珠宝槽】':'基础星轨点'} · ${isAlloc?'<span style="color:#4ade80;">已点亮</span>':'未点亮'}</div>
 <div style="line-height:1.5;color:#e2e8f0;">${node.desc}</div>
 ${actionHtml}
 `;
}

function setupPassiveCanvasEvents() {
 const cv = document.getElementById('passiveCanvas');
 if (!cv) return;
 const wrap = document.getElementById('passiveCanvasWrap');
 cv.width = wrap.clientWidth || 980;
 cv.height = wrap.clientHeight || 500;

 cv.onwheel = e => {
 e.preventDefault();
 const factor = e.deltaY < 0 ? 1.12 : 0.89;
 PASSIVE_VIEW.zoom = Math.max(0.45, Math.min(2.5, PASSIVE_VIEW.zoom * factor));
 drawPassiveTreeCanvas();
 };
 let moved = false;
 cv.onmousedown = e => {
 PASSIVE_VIEW.dragging = true;
 moved = false;
 PASSIVE_VIEW.dragStartX = e.clientX - PASSIVE_VIEW.panX;
 PASSIVE_VIEW.dragStartY = e.clientY - PASSIVE_VIEW.panY;
 };
 cv.onmousemove = e => {
 if (PASSIVE_VIEW.dragging) {
 const nx = e.clientX - PASSIVE_VIEW.dragStartX;
 const ny = e.clientY - PASSIVE_VIEW.dragStartY;
 if (Math.hypot(nx - PASSIVE_VIEW.panX, ny - PASSIVE_VIEW.panY) > 4) moved = true;
 PASSIVE_VIEW.panX = nx;
 PASSIVE_VIEW.panY = ny;
 drawPassiveTreeCanvas();
 }
 };
 cv.onmouseup = e => {
 PASSIVE_VIEW.dragging = false;
 if (moved) return;
 const rect = cv.getBoundingClientRect();
 const wx = (e.clientX - rect.left - cv.width * 0.5 - PASSIVE_VIEW.panX) / PASSIVE_VIEW.zoom;
 const wy = (e.clientY - rect.top - cv.height * 0.5 - PASSIVE_VIEW.panY) / PASSIVE_VIEW.zoom;
 let hit = null, bestD = 22;
 Object.values(ZODIAC_GRAPH.nodes).forEach(nd => {
 const d = Math.hypot(nd.x - wx, nd.y - wy);
 if (d < bestD) { bestD = d; hit = nd; }
 });
 if (hit) {
 if (hit.kind === 'mastery') {
 PASSIVE_VIEW.selectedNodeId = hit.id;
 updatePassiveInspector();
 drawPassiveTreeCanvas();
 } else if (PASSIVE_VIEW.selectedNodeId === hit.id || canAllocateNode(hit.id)) {
 clickPassiveNode(hit.id);
 } else {
 PASSIVE_VIEW.selectedNodeId = hit.id;
 updatePassiveInspector();
 drawPassiveTreeCanvas();
 }
 }
 };
}

function drawPassiveTreeCanvas() {
 const cv = document.getElementById('passiveCanvas');
 if (!cv) return;
 const ctx = cv.getContext('2d');
 const W = cv.width, H = cv.height;
 ctx.clearRect(0, 0, W, H);

 ctx.save();
 ctx.translate(W * 0.5 + PASSIVE_VIEW.panX, H * 0.5 + PASSIVE_VIEW.panY);
 ctx.scale(PASSIVE_VIEW.zoom, PASSIVE_VIEW.zoom);

 // Cosmic Concentric Zodiac Guide Rings
 [195, 355, 515, 635].forEach(r => {
 ctx.strokeStyle = 'rgba(230, 184, 92, 0.09)';
 ctx.lineWidth = 1.5;
 ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
 });

 // Constellation Labels
 ZODIAC_CONSTELLATIONS.forEach((zc, idx) => {
 const rad = (-165 + idx * 30) * Math.PI / 180;
 const lx = Math.cos(rad) * 282, ly = Math.sin(rad) * 282;
 ctx.font = 'bold 12px sans-serif';
 ctx.textAlign = 'center';
 ctx.fillStyle = zc.color;
 ctx.fillText(zc.sign, lx, ly);
 });

 // Edges
 ZODIAC_GRAPH.edges.forEach(([a, b]) => {
 const na = ZODIAC_GRAPH.nodes[a], nb = ZODIAC_GRAPH.nodes[b];
 const both = STATE.allocatedPassives.has(a) && STATE.allocatedPassives.has(b);
 const one = STATE.allocatedPassives.has(a) || STATE.allocatedPassives.has(b);
 ctx.strokeStyle = both ? '#facc15' : (one ? 'rgba(230,184,92,0.38)' : 'rgba(148,163,184,0.18)');
 ctx.lineWidth = both ? 3.2 : 1.4;
 ctx.beginPath(); ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y); ctx.stroke();
 });

 // Nodes
 const q = PASSIVE_VIEW.searchQuery.toLowerCase();
 Object.values(ZODIAC_GRAPH.nodes).forEach(nd => {
 const isAlloc = STATE.allocatedPassives.has(nd.id);
 const avail = canAllocateNode(nd.id);
 const r = nd.kind === 'keystone' ? 16 : nd.kind === 'mastery' ? 14 : nd.kind === 'notable' ? 11.5 : nd.kind === 'jewel' ? 11 : nd.kind === 'origin' ? 15 : 7.5;

 ctx.fillStyle = isAlloc
 ? (nd.color || '#facc15')
 : (avail ? '#334155' : '#111827');
 ctx.beginPath();
 if (nd.kind === 'keystone' || nd.kind === 'jewel') {
 ctx.moveTo(nd.x, nd.y - r); ctx.lineTo(nd.x + r, nd.y); ctx.lineTo(nd.x, nd.y + r); ctx.lineTo(nd.x - r, nd.y); ctx.closePath();
 } else {
 ctx.arc(nd.x, nd.y, r, 0, Math.PI * 2);
 }
 ctx.fill();

 ctx.strokeStyle = PASSIVE_VIEW.selectedNodeId === nd.id ? '#ffffff' : (isAlloc ? '#fef08a' : (avail ? '#e6b85c' : '#475569'));
 ctx.lineWidth = PASSIVE_VIEW.selectedNodeId === nd.id ? 3 : (isAlloc ? 2.4 : 1.3);
 ctx.stroke();

 if (nd.kind === 'mastery') {
 ctx.fillStyle = isAlloc ? '#0f172a' : '#fde047';
 ctx.font = 'bold 11px sans-serif';
 ctx.textAlign = 'center';
 ctx.textBaseline = 'middle';
 ctx.fillText('★', nd.x, nd.y + 0.5);
 }

 if (q && (nd.name.toLowerCase().includes(q) || nd.desc.toLowerCase().includes(q))) {
 ctx.strokeStyle = '#22d3ee';
 ctx.lineWidth = 3.5;
 ctx.beginPath(); ctx.arc(nd.x, nd.y, r + 6, 0, Math.PI * 2); ctx.stroke();
 }
 });

 ctx.restore();
}

const _origSetupPassiveCv29 = setupPassiveCanvasEvents;
setupPassiveCanvasEvents = function() {
 _origSetupPassiveCv29();
 const cv = document.getElementById('passiveCanvas');
 if (!cv || cv._touchBound29) return;
 cv._touchBound29 = true;
 let lastPinch = 0, touchMoved = false, tStartX = 0, tStartY = 0;

 cv.addEventListener('touchstart', e => {
 e.preventDefault();
 if (e.touches.length === 2) {
 lastPinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
 } else if (e.touches.length === 1) {
 touchMoved = false;
 tStartX = e.touches[0].clientX - PASSIVE_VIEW.panX;
 tStartY = e.touches[0].clientY - PASSIVE_VIEW.panY;
 }
 }, { passive: false });

 cv.addEventListener('touchmove', e => {
 e.preventDefault();
 if (e.touches.length === 2) {
 const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
 if (lastPinch > 10) {
 PASSIVE_VIEW.zoom = Math.max(0.42, Math.min(2.5, PASSIVE_VIEW.zoom * (d / lastPinch)));
 drawPassiveTreeCanvas();
 }
 lastPinch = d;
 touchMoved = true;
 } else if (e.touches.length === 1) {
 const nx = e.touches[0].clientX - tStartX;
 const ny = e.touches[0].clientY - tStartY;
 if (Math.hypot(nx - PASSIVE_VIEW.panX, ny - PASSIVE_VIEW.panY) > 6) touchMoved = true;
 PASSIVE_VIEW.panX = nx;
 PASSIVE_VIEW.panY = ny;
 drawPassiveTreeCanvas();
 }
 }, { passive: false });

 cv.addEventListener('touchend', e => {
 if (!touchMoved && e.changedTouches.length === 1) {
 const t = e.changedTouches[0];
 const rect = cv.getBoundingClientRect();
 const wx = (t.clientX - rect.left - cv.width * 0.5 - PASSIVE_VIEW.panX) / PASSIVE_VIEW.zoom;
 const wy = (t.clientY - rect.top - cv.height * 0.5 - PASSIVE_VIEW.panY) / PASSIVE_VIEW.zoom;
 let hit = null, bestD = 26;
 Object.values(ZODIAC_GRAPH.nodes).forEach(nd => {
 const d = Math.hypot(nd.x - wx, nd.y - wy);
 if (d < bestD) { bestD = d; hit = nd; }
 });
 if (hit) {
 if (PASSIVE_VIEW.selectedNodeId === hit.id && hit.kind !== 'mastery') clickPassiveNode(hit.id);
 else { PASSIVE_VIEW.selectedNodeId = hit.id; updatePassiveInspector(); drawPassiveTreeCanvas(); }
 }
 }
 });
};

PASSIVE_VIEW.bdFilter = '';
function autoAllocateBfsToNode(targetId) {
 const g = ZODIAC_GRAPH;
 if (!g.nodes[targetId] || STATE.allocatedPassives.has(targetId)) return;
 if (g.nodes[targetId].kind === 'mastery') {
 clickPassiveNode(targetId);
 return;
 }
 // BFS from all currently allocated non-mastery nodes to targetId
 const queue = [];
 const prev = {};
 const visited = new Set();
 STATE.allocatedPassives.forEach(aid => {
 const an = g.nodes[aid];
 if (an && an.kind !== 'mastery') {
 queue.push(aid);
 visited.add(aid);
 }
 });
 let found = false;
 while (queue.length > 0) {
 const cur = queue.shift();
 if (cur === targetId) { found = true; break; }
 (g.nodes[cur].neighbors || []).forEach(nb => {
 if (visited.has(nb)) return;
 if (g.nodes[nb] && g.nodes[nb].kind === 'mastery' && nb !== targetId) return;
 visited.add(nb);
 prev[nb] = cur;
 queue.push(nb);
 });
 }
 if (!found) return;
 const path = [];
 let step = targetId;
 while (step && !STATE.allocatedPassives.has(step)) {
 path.unshift(step);
 step = prev[step];
 }
 if (STATE.player.passivePoints < path.length) {
 addLog(`❌ 天赋点不足：自动寻路点亮【${g.nodes[targetId].name}】需要 ${path.length} 点（当前剩余 ${STATE.player.passivePoints} 点）！`, '#f87171');
 return;
 }
 path.forEach(nid => {
 STATE.allocatedPassives.add(nid);
 STATE.player.passivePoints--;
 });
 recomputeStats();
 addLog(`✦ 已自动寻路点亮 ${path.length} 枚星盘节点直达【${g.nodes[targetId].name}】！`, '#fde047');
 renderPassivesPanel();
}

function equipFromBag(uid) {
 const idx = STATE.bag.findIndex(i => i.uid === uid);
 if (idx < 0) return;
 const it = STATE.bag[idx];
 const prev = STATE.equipment[it.slot];
 STATE.equipment[it.slot] = it;
 STATE.bag.splice(idx, 1);
 if (prev) STATE.bag.push(prev);
 recomputeStats();
 renderBagPanel();
}

function unequipSlot(slotKey) {
 const it = STATE.equipment[slotKey];
 if (!it || STATE.bag.length >= 32) return;
 delete STATE.equipment[slotKey];
 STATE.bag.push(it);
 recomputeStats();
 renderBagPanel();
}

function sellBagItem(uid) {
 const idx = STATE.bag.findIndex(i => i.uid === uid);
 if (idx < 0) return;
 const it = STATE.bag[idx];
 const g = Math.round((it.priceGold || 300) * 0.45);
 STATE.gold += g;
 STATE.bag.splice(idx, 1);
 addLog(`💰 出售【${it.name}】获得 +${g} 萨鲁托金币。`, '#fde047');
 renderBagPanel();
}

renderBagPanel = function() {
 const body = document.getElementById('bagModalBody');
 if (!body) return;
 const selItem = STATE.bag.find(i => i.uid === STATE.selectedBagUid)
 || Object.values(STATE.equipment).find(i => i && i.uid === STATE.selectedBagUid)
 || STATE.equipment.weapon || STATE.bag[0];

 const leftSlots = ['weapon', 'helmet', 'body', 'gloves', 'boots'];
 const rightSlots = ['offhand', 'amulet', 'ring1', 'ring2', 'belt'];
 const renderPdSlot = key => {
 const sl = EQUIP_SLOTS.find(s => s.key === key);
 const it = STATE.equipment[key];
 if (!it) return `<div class="pd-slot" title="${sl.name}（未穿戴）"><span style="font-size:18px;opacity:0.35;">${sl.ico}</span><span style="font-size:9.5px;color:#64748b;">${sl.name}</span></div>`;
 const qTot = (it.quality || 0) + (it.bonusQuality || 0);
 return `<div class="pd-slot rar-${it.rarity} ${selItem && selItem.uid === it.uid ? 'selected' : ''}"
 onmouseenter="showGearCompareTooltip('${it.uid}', event)" onmousemove="moveGearCompareTooltip(event)" onmouseleave="hideGearCompareTooltip()"
 onclick="STATE.selectedBagUid='${it.uid}';renderBagPanel();" ondblclick="unequipSlot('${key}')">
 ${qTot > 0 ? `<span class="item-qual-tag">+${qTot}%</span>` : ''}
 <span style="font-size:20px;">${it.ico}</span>
 <span style="font-size:9.5px;font-weight:700;max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${it.name}</span>
 </div>`;
 };

 const cells = [];
 for (let i = 0; i < 32; i++) {
 const it = STATE.bag[i];
 if (!it) cells.push(`<div class="item-cell" style="opacity:0.3;">空槽</div>`);
 else {
 const qTot = (it.quality || 0) + (it.bonusQuality || 0);
 cells.push(`<div class="item-cell rar-${it.rarity} ${selItem && selItem.uid === it.uid ? 'selected' : ''}"
 onmouseenter="showGearCompareTooltip('${it.uid}', event)" onmousemove="moveGearCompareTooltip(event)" onmouseleave="hideGearCompareTooltip()"
 onclick="STATE.selectedBagUid='${it.uid}';renderBagPanel();" ondblclick="equipFromBag('${it.uid}')">
 ${qTot > 0 ? `<span class="item-qual-tag">+${qTot}%</span>` : ''}
 <span class="item-ilvl-tag">L${it.ilvl}</span>
 <span style="font-size:18px;">${it.ico}</span>
 <span style="font-weight:600;font-size:10px;">${it.name.slice(0, 7)}</span>
 </div>`);
 }
 }

 let detailHtml = `<div class="card">点击穿戴栏或行囊装备检视详情（双击快速穿戴/卸下）</div>`;
 if (selItem) {
 const inBag = STATE.bag.some(b => b.uid === selItem.uid);
 const qTot = (selItem.quality || 0) + (selItem.bonusQuality || 0);
 detailHtml = `
 <div class="poe-item-card">
 <div class="poe-hdr rar-${selItem.rarity}">
 ${selItem.ico} ${selItem.name} ${selItem.corrupted ? '<span style="color:#ef4444;">[已腐化]</span>' : ''}
 <div style="font-size:10.5px;font-weight:600;opacity:0.88;">物品等级 iLvl.${selItem.ilvl} · 总品质 +${qTot}%</div>
 </div>
 <div style="padding:10px 12px;">
 <div style="font-size:11.5px;color:#cbd5e1;padding-bottom:6px;margin-bottom:6px;border-bottom:1px solid rgba(255,255,255,0.1);">
 基础属性：${Object.entries(selItem.baseStat || {}).map(([k, v]) => `${k}: <b>${v}</b>`).join(' · ') || '饰品基底'}
 </div>
 <div style="font-size:12px;color:#93c5fd;line-height:1.55;margin-bottom:8px;">
 ${(selItem.affixes || []).map(a => `<div>• ${a}</div>`).join('') || '<div>• 白板底材（可送入铁匠克罗科附魔台点化）</div>'}
 </div>
 ${selItem.uniqueEffect ? `<div style="background:rgba(234,88,12,0.16);border:1px solid rgba(249,115,22,0.55);padding:7px 9px;border-radius:6px;color:#fdba74;font-size:12px;margin-bottom:8px;">🌟 <b>传奇专属机制：</b>${selItem.uniqueEffect}</div>` : ''}
 <div style="display:flex;gap:7px;flex-wrap:wrap;">
 ${inBag
 ? `<button class="btn btn-gold" onclick="equipFromBag('${selItem.uid}')">⚔️ 立即穿戴</button>
 ${selItem.rarity === 'unique' ? `<button class="btn btn-arcane" onclick="storeBagUniqueToVault('${selItem.uid}')">🏛 存入传奇圣物库</button>` : ''}
 <button class="btn btn-emerald" onclick="sellBagItem('${selItem.uid}')">💰 出售 (+${Math.round((selItem.priceGold || 300) * 0.45)}G)</button>`
 : `<button class="btn" onclick="unequipSlot('${selItem.slot}')">卸下至行囊</button>`}
 <button class="btn btn-gold" onclick="STATE.selectedCraftUid='${selItem.uid}';togglePanel('panelCraft');">⚒ 送入克罗科附魔台精铸</button>
 </div>
 </div>
 </div>`;
 }

 const vaultCount = STATE.uniqueVault ? Object.keys(STATE.uniqueVault).length : 0;
 body.innerHTML = `
 <div class="grid-2">
 <div style="display:flex;flex-direction:column;gap:10px;">
 <div class="paperdoll-stage">
 <div class="pd-col">${leftSlots.map(renderPdSlot).join('')}</div>
 <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
 <canvas id="paperdollCanvas" width="180" height="250" style="width:180px;height:250px;"></canvas>
 <div style="font-size:11px;color:#fde047;font-weight:700;margin-top:4px;">Lv.${STATE.player.level} · 战力 DPS ${formatNum(STATE.derived.sheetDps || 0)}</div>
 </div>
 <div class="pd-col">${rightSlots.map(renderPdSlot).join('')}</div>
 </div>
 ${detailHtml}
 </div>
 <div class="card" style="display:flex;flex-direction:column;gap:8px;">
 <div class="card-title">
 <span>🎒 猎人 32 格行囊 (${STATE.bag.length}/32)</span>
 <div style="display:flex;gap:6px;flex-wrap:wrap;">
 <button class="btn btn-arcane" onclick="togglePanel('panelCompendium')">🏛 传奇圣物宝库 (已藏 ${vaultCount}/500)</button>
 <button class="btn btn-emerald" onclick="bulkSalvageBag('magicAndNormal');renderBagPanel();">♻ 一键拆白蓝</button>
 </div>
 </div>
 <div class="bag-grid">${cells.join('')}</div>
 </div>
 </div>
 `;

 const pdCv = document.getElementById('paperdollCanvas');
 if (pdCv) {
 const pctx = pdCv.getContext('2d');
 pctx.clearRect(0, 0, 180, 250);
 const rg = pctx.createRadialGradient(90, 145, 10, 90, 145, 85);
 rg.addColorStop(0, 'rgba(214,171,86,0.28)');
 rg.addColorStop(1, 'rgba(0,0,0,0)');
 pctx.fillStyle = rg;
 pctx.beginPath(); pctx.arc(90, 145, 85, 0, Math.PI * 2); pctx.fill();
 pctx.strokeStyle = 'rgba(214,171,86,0.45)';
 pctx.beginPath(); pctx.ellipse(90, 195, 58, 20, 0, 0, Math.PI * 2); pctx.stroke();
 pctx.save();
 pctx.translate(90, 152);
 pctx.scale(2.35, 2.35);
 drawHero25D(pctx, Object.assign({}, STATE.player, { x: 0, y: 0, rfActive: false }), performance.now() * 0.001);
 pctx.restore();
 }
};

renderPetPanel = function() {
 const pet = STATE.pet;
 const body = document.getElementById('petModalBody');
 if (!body) return;
 body.innerHTML = `
 <div class="card" style="border-color:rgba(214,171,86,0.48);background:linear-gradient(90deg,rgba(36,28,14,0.88),rgba(14,18,28,0.94));">
 <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
 <div>
 <span style="font-weight:900;color:#ffe299;font-size:14px;">🐾 十八圣契随行灵宠衣橱（18款立体外观 · 100%统一顶配拾取/分解属性）</span>
 <div style="font-size:11.5px;color:#cbd5e1;margin-top:2px;">统一规格：拾取半径 <b>520码</b> · 巡航速度 <b>680</b> · 金币掉落 <b>+30%</b> · 通货掉率 <b>+25%</b> · 自动分解额外返通货率 <b>30%</b>（纯外观自由切换，零数值差异！）</div>
 </div>
 <span style="color:#86efac;font-weight:800;font-size:12.5px;">当前出战：${(PET_COMPANIONS[pet.activeId]||PET_COMPANIONS.owl).name}</span>
 </div>
 </div>
 <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(172px,1fr));gap:8px;max-height:255px;overflow-y:auto;padding:2px;">
 ${COSMETIC_PETS_18.map(pc => {
 const active = pet.activeId === pc.id;
 return `
 <div class="card" style="padding:8px 10px;border-color:${active ? '#ffe299' : 'rgba(255,255,255,0.11)'};background:${active ? 'rgba(66,48,18,0.65)' : 'rgba(16,20,30,0.88)'};cursor:pointer;"
 onclick="STATE.pet.activeId='${pc.id}';recomputeStats();renderPetPanel();">
 <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
 <span style="font-weight:800;color:${pc.auraCol};font-size:12.5px;">${pc.name}</span>
 ${active ? '<span style="font-size:10px;background:#15803d;color:#dcfce7;padding:1px 5px;border-radius:4px;font-weight:800;">出战中</span>' : ''}
 </div>
 <div style="font-size:10.5px;color:#94a3b8;line-height:1.35;">${pc.theme}</div>
 </div>`;
 }).join('')}
 </div>
 <div class="grid-2">
 <div class="card">
 <div class="card-title">
 <span>🎯 智能战利品拾取过滤规则</span>
 <button class="btn ${pet.enabled?'btn-emerald':'btn-crimson'}" onclick="STATE.pet.enabled=!STATE.pet.enabled;renderPetPanel();">
 ${pet.enabled ? '✓ 自动拾取已开启' : '✕ 自动拾取已暂停'}
 </button>
 </div>
 <div style="display:flex;flex-direction:column;gap:6px;font-size:12px;">
 <label><input type="checkbox" ${pet.pickGoldAndCoins?'checked':''} onchange="STATE.pet.pickGoldAndCoins=this.checked"> 💰 自动拾取【萨鲁托金币】与【庆典徽记】</label>
 <label><input type="checkbox" ${pet.pickCurrencyAndScarab?'checked':''} onchange="STATE.pet.pickCurrencyAndScarab=this.checked"> 🔮 自动拾取【流放通货/附魔精华/异界圣甲虫】</label>
 <label><input type="checkbox" ${pet.pickRuneAndEssence?'checked':''} onchange="STATE.pet.pickRuneAndEssence=this.checked"> 💠 自动拾取【符文刻印石 / 合一之链 / 神圣符石】</label>
 <label><input type="checkbox" ${pet.pickCharmAndJewel?'checked':''} onchange="STATE.pet.pickCharmAndJewel=this.checked"> ☯ 自动拾取【黄道护符】与【星盘珠宝】</label>
 <label><input type="checkbox" ${pet.pickUnique?'checked':''} onchange="STATE.pet.pickUnique=this.checked"> 🌟 自动拾取【传奇暗金装备】（满包自动转入无限传奇圣物库！）</label>
 <label><input type="checkbox" ${pet.pickRare?'checked':''} onchange="STATE.pet.pickRare=this.checked"> 🟡 自动拾取【稀有黄装】（最低装等 iLvl ≥ <b id="lblRareIlvl">${pet.minRareIlvl}</b>）</label>
 <input type="range" min="1" max="90" value="${pet.minRareIlvl}" oninput="STATE.pet.minRareIlvl=+this.value;document.getElementById('lblRareIlvl').textContent=this.value;">
 <label><input type="checkbox" ${pet.pickMagic?'checked':''} onchange="STATE.pet.pickMagic=this.checked"> 🔵 拾取魔法蓝装入包</label>
 <label><input type="checkbox" ${pet.pickNormal?'checked':''} onchange="STATE.pet.pickNormal=this.checked"> ⚪ 拾取普通白装入包</label>
 </div>
 </div>
 <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
 <div>
 <div class="card-title"><span>♻ 恶月十三 · 半空自动熔炼分解与小地图星标</span></div>
 <p style="font-size:11.5px;color:#94a3b8;line-height:1.55;margin:0 0 8px;">被过滤拒收的白/蓝/低阶黄装，18款萌宠均会在掠过时直接熔炼为金币并以统一 <b>30%</b> 几率额外产出改造/附魔精华；地面高价值传奇/神圣符石/顶阶红黄装将在右上角小地图实时显示 <b>★/⬢/✦/◆</b> 几何星标与边缘方向追踪！</p>
 <button class="btn ${pet.autoSalvageFiltered?'btn-gold':''}" style="width:100%;margin-bottom:10px;" onclick="STATE.pet.autoSalvageFiltered=!STATE.pet.autoSalvageFiltered;renderPetPanel();">
 ${pet.autoSalvageFiltered ? '♻ 自动边捡边分解：开启中' : '⚪ 自动边捡边分解：已关闭'}
 </button>
 <div style="display:flex;gap:6px;flex-wrap:wrap;">
 <button class="btn ${pet.groundLabelMode==='strict'?'btn-gold':''}" onclick="STATE.pet.groundLabelMode='strict';renderPetPanel();">极简高价值标签</button>
 <button class="btn ${pet.groundLabelMode==='smart'?'btn-gold':''}" onclick="STATE.pet.groundLabelMode='smart';renderPetPanel();">标准智能标签</button>
 <button class="btn ${pet.groundLabelMode==='all'?'btn-gold':''}" onclick="STATE.pet.groundLabelMode='all';renderPetPanel();">显示全部掉落</button>
 </div>
 </div>
 <div class="card" style="background:rgba(16,185,129,0.09);border-color:rgba(74,222,128,0.35);margin-top:8px;">
 🐾 累计拾取：<b>${pet.statsPicked}</b> · ♻ 自动分解：<b>${pet.statsSalvaged}</b> · 💰 分解创收：<b style="color:#fde047;">${pet.statsGoldEarned.toLocaleString()} G</b>
 </div>
 </div>
 </div>
 `;
};

function renderRunesPanel() {
 const body = document.getElementById('runesModalBody');
 const selIdx = STATE.selectedHexIdx || 0;
 const cellMeta = HEX_CELLS[selIdx];
 const curRune = STATE.hexBoard[selIdx];

 let inspectHtml = '';
 if (curRune) {
 if (curRune.kind === 'active') {
 const prof = getHexSkillProfile(curRune.id);
 const def = prof.def;
 inspectHtml = `
 <div class="card" style="border-color:var(--gold);">
 <div class="card-title"><span>${def.ico} ${def.name} (Lv.${prof.level})</span><span style="color:#4ade80;">总伤乘区 ×${prof.moreMult.toFixed(2)}</span></div>
 <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:6px;">标签：${def.tags.join(' / ')} · 相邻已连接：${prof.linkedNames.join(' + ') || '暂无相邻辅助'}</div>
 <div style="display:flex;gap:5px;margin-bottom:8px;flex-wrap:wrap;">
 <span style="font-size:11.5px;align-self:center;color:var(--gold-bright);">绑定键位：</span>
 ${['左键','右键','Q','E'].map((k,sIdx)=>`<button class="btn ${STATE.player.skillSlots[sIdx]===curRune.id?'btn-gold':''}" onclick="STATE.player.skillSlots[${sIdx}]='${curRune.id}';recomputeStats();renderRunesPanel();">${k}</button>`).join('')}
 <button class="btn" onclick="upgradeHexRune(${selIdx})">⬆ 升级符文 (300G)</button>
 <button class="btn btn-crimson" onclick="removeHexRune(${selIdx})">卸下</button>
 </div>
 <div style="font-weight:700;color:#c084fc;margin-bottom:5px;">💠 恶月十三 · 符文三系刻印觉醒 (持有主动刻印石: ${STATE.currencies.skillEngrave})：</div>
 <div style="display:flex;flex-direction:column;gap:5px;">
 ${['source','verity','transcend'].map(ak => {
 const aObj = def.awakenings[ak];
 const active = curRune.awaken === ak;
 return `<button class="btn ${active?'btn-arcane':''}" style="text-align:left;" onclick="awakenHexRune(${selIdx},'${ak}')">
 ${active?'★ 已觉醒 ':'💠 '}<b>${aObj.name}</b>：${aObj.desc}
 </button>`;
 }).join('')}
 </div>
 </div>`;
 } else if (curRune.kind === 'support') {
 const sup = SUPPORT_RUNES[curRune.id];
 inspectHtml = `
 <div class="card" style="border-color:#60a5fa;">
 <div class="card-title"><span>${sup.ico} ${sup.name}</span><button class="btn btn-crimson" onclick="removeHexRune(${selIdx})">卸下</button></div>
 <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;">${sup.desc}</div>
 <div style="font-weight:700;color:#67e8f9;margin-bottom:5px;">🔷 辅助符文三系刻印觉醒 (持有辅助刻印石: ${STATE.currencies.linkEngrave})：</div>
 ${['source','verity','transcend'].map(ak => `
 <button class="btn ${curRune.awaken===ak?'btn-arcane':''}" style="width:100%;text-align:left;margin-bottom:4px;" onclick="awakenHexRune(${selIdx},'${ak}')">
 ${curRune.awaken===ak?'★ ':''}<b>[${ak==='source'?'源初':ak==='verity'?'真理':'超越'}]</b> ${sup.awk[ak]}
 </button>
 `).join('')}
 </div>`;
 } else if (curRune.kind === 'sacred') {
 const sac = SACRED_RUNESTONES[curRune.id];
 inspectHtml = `
 <div class="card" style="border-color:#fde047;">
 <div class="card-title"><span>${sac.ico} ${sac.name}</span><button class="btn btn-crimson" onclick="removeHexRune(${selIdx})">卸下</button></div>
 <div style="font-size:12px;color:#fef08a;">${sac.desc}</div>
 </div>`;
 }
 } else {
 inspectHtml = `<div class="card">已选中六角盘 #${selIdx} 号槽位 ${cellMeta.isOuter?'<span style="color:#fde047;">(外环神圣符石兼容槽)</span>':''} —— 请点击下方符文镶嵌至此格！</div>`;
 }

 body.innerHTML = `
 <div class="hex-layout">
 <div id="hexCanvasWrap"><canvas id="hexCanvas"></canvas></div>
 <div style="display:flex;flex-direction:column;gap:10px;overflow-y:auto;">
 ${inspectHtml}
 <div class="card">
 <div class="card-title"><span>🔥 镶嵌主动技能符文至当前选中格 (#${selIdx})</span></div>
 <div style="display:flex;gap:5px;flex-wrap:wrap;">
 ${Object.values(ACTIVE_SKILLS).map(sk => `<button class="btn" onclick="placeHexRune(${selIdx},'active','${sk.id}')">${sk.ico} ${sk.name}</button>`).join('')}
 </div>
 </div>
 <div class="card">
 <div class="card-title"><span>🔷 镶嵌辅助 / CoC触发符文 (连接相邻主动符文)</span></div>
 <div style="display:flex;gap:5px;flex-wrap:wrap;">
 ${Object.values(SUPPORT_RUNES).map(sp => `<button class="btn" onclick="placeHexRune(${selIdx},'support','${sp.id}')">${sp.ico} ${sp.name}</button>`).join('')}
 </div>
 </div>
 <div class="card">
 <div class="card-title"><span>☄️ 镶嵌降临突袭·神圣阵列符石 (限最外环18格)</span></div>
 <div style="display:flex;gap:5px;flex-wrap:wrap;">
 ${STATE.sacredBag.length === 0 ? '<span style="color:var(--text-muted);font-size:12px;">击败降临突袭首领 [M] 或在活动商人卡门处可获取神圣阵列符石</span>' :
 STATE.sacredBag.map((sid, bIdx) => `<button class="btn btn-gold" onclick="placeSacredStone(${selIdx},${bIdx})">${SACRED_RUNESTONES[sid].ico} ${SACRED_RUNESTONES[sid].name}</button>`).join('')}
 </div>
 </div>
 </div>
 </div>
 `;
 drawHexBoardCanvas();
}

function placeHexRune(cellIdx, kind, id) {
 if (kind === 'active') {
 // Ensure uniqueness of same Active Skill on board
 Object.keys(STATE.hexBoard).forEach(k => {
 if (STATE.hexBoard[k] && STATE.hexBoard[k].kind === 'active' && STATE.hexBoard[k].id === id) delete STATE.hexBoard[k];
 });
 }
 STATE.hexBoard[cellIdx] = { kind, id, level: 20, awaken: null };
 recomputeStats();
 renderRunesPanel();
}

function placeSacredStone(cellIdx, bagIdx) {
 const cell = HEX_CELLS[cellIdx];
 if (!cell.isOuter) {
 addLog('⚠️ 神圣阵列符石蕴含狂暴神威，仅可镶嵌在六角盘最外环(第3环)槽位！', '#fb923c');
 return;
 }
 const sid = STATE.sacredBag[bagIdx];
 if (!sid) return;
 if (STATE.hexBoard[cellIdx] && STATE.hexBoard[cellIdx].kind === 'sacred') {
 STATE.sacredBag.push(STATE.hexBoard[cellIdx].id);
 }
 STATE.sacredBag.splice(bagIdx, 1);
 STATE.hexBoard[cellIdx] = { kind: 'sacred', id: sid, level: 1 };
 recomputeStats();
 renderRunesPanel();
}

function removeHexRune(cellIdx) {
 const cur = STATE.hexBoard[cellIdx];
 if (!cur) return;
 if (cur.kind === 'sacred') STATE.sacredBag.push(cur.id);
 delete STATE.hexBoard[cellIdx];
 recomputeStats();
 renderRunesPanel();
}

function upgradeHexRune(cellIdx) {
 const cur = STATE.hexBoard[cellIdx];
 if (!cur || STATE.gold < 300) return;
 STATE.gold -= 300;
 cur.level = Math.min(30, (cur.level || 20) + 1);
 recomputeStats();
 renderRunesPanel();
}

function awakenHexRune(cellIdx, branch) {
 const cur = STATE.hexBoard[cellIdx];
 if (!cur) return;
 if (cur.awaken === branch) return;
 const needKey = cur.kind === 'active' ? 'skillEngrave' : 'linkEngrave';
 if (!cur.awaken) {
 if (STATE.currencies[needKey] <= 0) {
 addLog('❌ 符文刻印石不足！可在庆典活动商人卡门或异界首领处获取。', '#f87171');
 return;
 }
 STATE.currencies[needKey]--;
 }
 cur.awaken = branch;
 recomputeStats();
 addLog(`💠 符文刻印觉醒成功：已切换至【${branch==='source'?'源初':branch==='verity'?'真理':'超越'}】形态！`, '#c084fc');
 renderRunesPanel();
}

function drawHexBoardCanvas() {
 const cv = document.getElementById('hexCanvas');
 if (!cv) return;
 const wrap = document.getElementById('hexCanvasWrap');
 cv.width = wrap.clientWidth || 540;
 cv.height = wrap.clientHeight || 460;
 const ctx = cv.getContext('2d');
 const cx = cv.width * 0.5, cy = cv.height * 0.5;
 const size = Math.min(cv.width, cv.height) / 13.8;

 const toXY = c => ({
 x: cx + size * Math.sqrt(3) * (c.q + c.r * 0.5),
 y: cy + size * 1.5 * c.r
 });

 ctx.clearRect(0, 0, cv.width, cv.height);

 // Draw glowing connection beams between adjacent Active & Support/Sacred cells!
 HEX_CELLS.forEach(a => {
 const da = STATE.hexBoard[a.idx];
 if (!da || da.kind !== 'active') return;
 const pa = toXY(a);
 HEX_CELLS.forEach(b => {
 if (!areHexNeighbors(a, b)) return;
 const db = STATE.hexBoard[b.idx];
 if (!db || db.kind === 'active') return;
 const pb = toXY(b);
 ctx.strokeStyle = db.kind === 'sacred' ? '#fde047' : '#38bdf8';
 ctx.lineWidth = 4;
 ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
 });
 });

 // Draw 37 Hexagons
 const coords = HEX_CELLS.map(c => Object.assign({ cell: c }, toXY(c)));
 coords.forEach(({ cell, x, y }) => {
 const d = STATE.hexBoard[cell.idx];
 ctx.beginPath();
 for (let i = 0; i < 6; i++) {
 const ang = (Math.PI / 180) * (60 * i - 30);
 const hx = x + (size - 2.5) * Math.cos(ang);
 const hy = y + (size - 2.5) * Math.sin(ang);
 if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
 }
 ctx.closePath();

 ctx.fillStyle = d
 ? (d.kind === 'active' ? 'rgba(180, 83, 9, 0.55)' : d.kind === 'sacred' ? 'rgba(161, 98, 7, 0.65)' : 'rgba(30, 64, 175, 0.55)')
 : (cell.isOuter ? 'rgba(30, 27, 46, 0.72)' : 'rgba(15, 23, 42, 0.82)');
 ctx.fill();
 ctx.strokeStyle = STATE.selectedHexIdx === cell.idx ? '#ffffff' : (d && d.awaken ? '#c084fc' : (cell.isOuter ? 'rgba(250,204,21,0.35)' : 'rgba(230,184,92,0.28)'));
 ctx.lineWidth = STATE.selectedHexIdx === cell.idx ? 3 : 1.6;
 ctx.stroke();

 if (d) {
 const obj = d.kind === 'active' ? ACTIVE_SKILLS[d.id] : d.kind === 'support' ? SUPPORT_RUNES[d.id] : SACRED_RUNESTONES[d.id];
 if (obj) {
 ctx.font = '18px sans-serif';
 ctx.textAlign = 'center';
 ctx.textBaseline = 'middle';
 ctx.fillText(obj.ico, x, y - 3);
 ctx.font = 'bold 9.5px sans-serif';
 ctx.fillStyle = d.awaken ? '#f0abfc' : '#e2e8f0';
 ctx.fillText((d.awaken ? '★' : '') + obj.name.slice(0, 4), x, y + 13);
 }
 }
 });

 cv.onclick = e => {
 const rect = cv.getBoundingClientRect();
 const mx = e.clientX - rect.left, my = e.clientY - rect.top;
 let best = null, bestD = size;
 coords.forEach(item => {
 const dist = Math.hypot(item.x - mx, item.y - my);
 if (dist < bestD) { bestD = dist; best = item.cell; }
 });
 if (best) {
 STATE.selectedHexIdx = best.idx;
 renderRunesPanel();
 }
 };
}

// ============================================================================
// 6-WEDGE ZODIAC CHARM WHEEL & CENTRAL CHAOS STAR [O]
// ============================================================================
function renderCharmsPanel() {
 const cw = STATE.charmWheel;
 const s = STATE.derived;
 const body = document.getElementById('charmsModalBody');

 body.innerHTML = `
 <div class="grid-2">
 <div class="card">
 <div class="card-title"><span>☯ 六神护符扇区球盘 (同神契共鸣 ×1.25)</span><span style="color:#c084fc;">传说精华: ${STATE.currencies.charmEssence}</span></div>
 <div class="grid-2" style="margin-bottom:10px;">
 ${DEITIES.map((d, idx) => {
 const ch = cw.wedges[idx];
 const lv = cw.slotLevels[idx] || 0;
 return `
 <div class="card" style="border-color:${d.color};">
 <div style="display:flex;justify-content:space-between;font-weight:700;color:${d.color};margin-bottom:4px;">
 <span>${d.name} (槽Lv.${lv})</span>
 <button class="btn" style="padding:1px 6px;font-size:10.5px;" onclick="upgradeCharmSlot(${idx})">升阶(800G)</button>
 </div>
 ${ch ? `
 <div style="font-size:12px;color:#fff;margin-bottom:4px;">${ch.name} (+${ch.blessing}%祝福 / +${ch.incDmg}%伤)</div>
 <div style="display:flex;gap:5px;">
 ${!ch.isLegendary ? `<button class="btn btn-arcane" style="font-size:11px;padding:2px 6px;" onclick="upgradeCharmLegendary(${idx})">升传说(1精华)</button>` : ''}
 <button class="btn btn-crimson" style="font-size:11px;padding:2px 6px;" onclick="unsocketCharm(${idx})">卸下</button>
 </div>
 ` : `<div style="font-size:11.5px;color:var(--text-muted);">空扇区（点击右侧护符镶嵌）</div>`}
 </div>`;
 }).join('')}
 </div>
 <div class="card" style="border-color:var(--gold-bright);">
 <div class="card-title"><span>🌟 中央混沌之星 (Chaos Star · 三合一神威融合)</span></div>
 ${cw.chaosStar
 ? `<div style="color:#fde047;font-weight:700;margin-bottom:6px;">★ 已镶嵌：${cw.chaosStar.name}（全六神祝福各 +${cw.chaosStar.allBlessing}%，总伤害独立 ×${(1+cw.chaosStar.morePct/100).toFixed(2)}）</div>`
 : `<div style="color:var(--text-muted);margin-bottom:6px;">尚未融合中央混沌之星</div>`}
 <button class="btn btn-gold" ${cw.charmBag.length>=3?'':'disabled'} onclick="fuseChaosStar()">🌀 消耗背包前 3 枚护符融合/重铸中央【混沌之星】</button>
 </div>
 </div>

 <div style="display:flex;flex-direction:column;gap:10px;">
 <div class="card">
 <div class="card-title"><span>🏛 六大神威祝福阶梯激活进度 (40% / 80% / 140%)</span></div>
 ${DEITIES.map(d => {
 const v = (s.deityTotals && s.deityTotals[d.id]) || 0;
 return `<div style="margin-bottom:6px;font-size:11.5px;">
 <div style="display:flex;justify-content:space-between;"><b style="color:${d.color};">${d.name}</b><span>当前神威：<b>${v}%</b></span></div>
 <div style="color:${v>=40?'#4ade80':'#64748b'};">• [40%] ${d.bonus40} · <span style="color:${v>=80?'#67e8f9':'#64748b'};">[80%] ${d.bonus80}</span> · <span style="color:${v>=140?'#fde047':'#64748b'};">[140%] ${d.bonus140}</span></div>
 </div>`;
 }).join('')}
 </div>
 <div class="card">
 <div class="card-title"><span>🎒 护符收纳袋 (${cw.charmBag.length}/24 · 点击自动嵌入对应神明扇区)</span></div>
 <div class="grid-2">
 ${cw.charmBag.map((ch, bIdx) => `
 <div class="card" style="border-color:${ch.color};cursor:pointer;" onclick="socketCharmFromBag(${bIdx})">
 <div style="font-weight:700;color:${ch.color};font-size:12px;">${ch.name}</div>
 <div style="font-size:11px;color:#cbd5e1;">神威祝福 +${ch.blessing}% · 伤害 +${ch.incDmg}%</div>
 </div>
 `).join('') || '<div style="color:var(--text-muted);">击杀精英首领或在行商布朗处赌博获取护符</div>'}
 </div>
 </div>
 </div>
 </div>
 `;
}

function socketCharmFromBag(bIdx) {
 const ch = STATE.charmWheel.charmBag[bIdx];
 if (!ch) return;
 let targetIdx = DEITIES.findIndex(d => d.id === ch.deityId);
 if (STATE.charmWheel.wedges[targetIdx]) {
 const emptyIdx = STATE.charmWheel.wedges.findIndex(w => !w);
 if (emptyIdx >= 0) targetIdx = emptyIdx;
 }
 const prev = STATE.charmWheel.wedges[targetIdx];
 STATE.charmWheel.wedges[targetIdx] = ch;
 STATE.charmWheel.charmBag.splice(bIdx, 1);
 if (prev) STATE.charmWheel.charmBag.push(prev);
 recomputeStats();
 renderCharmsPanel();
}

function unsocketCharm(wIdx) {
 const ch = STATE.charmWheel.wedges[wIdx];
 if (!ch) return;
 STATE.charmWheel.wedges[wIdx] = null;
 STATE.charmWheel.charmBag.push(ch);
 recomputeStats();
 renderCharmsPanel();
}

function upgradeCharmSlot(wIdx) {
 if ((STATE.charmWheel.slotLevels[wIdx] || 0) >= 5 || STATE.gold < 800) return;
 STATE.gold -= 800;
 STATE.charmWheel.slotLevels[wIdx]++;
 recomputeStats();
 renderCharmsPanel();
}

function upgradeCharmLegendary(wIdx) {
 const ch = STATE.charmWheel.wedges[wIdx];
 if (!ch || ch.isLegendary || STATE.currencies.charmEssence <= 0) return;
 STATE.currencies.charmEssence--;
 ch.isLegendary = true;
 ch.name = '🌟传说·' + ch.name.replace('稀有·', '');
 ch.blessing = Math.round(ch.blessing * 1.35);
 recomputeStats();
 addLog(`☯ 护符升华成功：【${ch.name}】已晋升传说神威品质！`, '#fb923c');
 renderCharmsPanel();
}

function fuseChaosStar() {
 if (STATE.charmWheel.charmBag.length < 3) return;
 STATE.charmWheel.charmBag.splice(0, 3);
 STATE.charmWheel.chaosStar = {
 name: '创世六神·璀璨混沌之星 T8',
 allBlessing: 22 + Math.floor(Math.random() * 14),
 morePct: 16 + Math.floor(Math.random() * 10)
 };
 recomputeStats();
 addLog(`🌟 三合一融合成功！诞生中央【${STATE.charmWheel.chaosStar.name}】！`, '#fde047');
 renderCharmsPanel();
}

// ============================================================================
// LACRIMA GOLEM 3-SLOT UNIQUE-DEVOURING ALTAR [G]
// ============================================================================
function renderLacrimaPanel() {
 const uniquesInBag = STATE.bag.filter(i => i.rarity === 'unique');
 const body = document.getElementById('lacrimaModalBody');
 body.innerHTML = `
 <div class="card" style="border-color:#c084fc;">
 <div class="card-title"><span>🗿 恶月十三 · 拉克里玛魔像圣物槽（吞噬暗金继承 100% 传奇特效 + 75%~125% 基础面板）</span><span>🔗 合一之链: ${STATE.currencies.unityLink} · ✨ 神圣石: ${STATE.currencies.divine}</span></div>
 <div class="grid-3">
 ${STATE.lacrima.map((sl, idx) => `
 <div class="card" style="border-color:rgba(192,132,252,0.5);">
 <div class="card-title"><span style="color:#e9d5ff;">${sl.label}</span><span style="color:#67e8f9;">吸收率 ${Math.round(sl.rate*100)}%</span></div>
 ${sl.item ? `
 <div style="font-weight:800;color:#fb923c;margin-bottom:4px;">${sl.item.ico} ${sl.item.name}</div>
 <div style="font-size:11.5px;color:#fdba74;margin-bottom:8px;">已继承：${sl.item.uniqueEffect}</div>
 <div style="display:flex;gap:6px;">
 <button class="btn btn-arcane" onclick="rerollLacrimaRate(${idx})">✨ 神圣洗吸收率(1神圣石)</button>
 <button class="btn btn-crimson" onclick="STATE.lacrima[${idx}].item=null;recomputeStats();renderLacrimaPanel();">释放槽位</button>
 </div>
 ` : `<div style="color:var(--text-muted);font-size:12px;">空置圣物槽 —— 在下方选择行囊中的传奇暗金装备进行吞噬融合</div>`}
 </div>
 `).join('')}
 </div>
 </div>
 <div class="card">
 <div class="card-title"><span>🌟 行囊中可吞噬的传奇暗金装备 (消耗 1 条 🔗 合一之链)</span></div>
 <div class="grid-3">
 ${uniquesInBag.map(u => `
 <div class="card rar-unique">
 <div class="card-title"><span>${u.ico} ${u.name}</span></div>
 <div style="font-size:11.5px;color:#fdba74;margin-bottom:8px;">${u.uniqueEffect}</div>
 <div style="display:flex;gap:5px;flex-wrap:wrap;">
 ${u.slot==='weapon' ? `<button class="btn btn-gold" onclick="devourUniqueIntoLacrima('${u.uid}',0)">吞噬入第一兵刃槽</button>` : `<button class="btn btn-gold" onclick="devourUniqueIntoLacrima('${u.uid}',1)">吞噬入第二圣甲槽</button>`}
 <button class="btn btn-arcane" onclick="devourUniqueIntoLacrima('${u.uid}',2)">吞噬入第三万象槽</button>
 </div>
 </div>
 `).join('') || '<div style="color:var(--text-muted);">当前行囊中没有未穿戴的传奇暗金（可在神秘商人布朗盲盒赌博、异界或毕业试穿中获取）</div>'}
 </div>
 </div>
 `;
}

function devourUniqueIntoLacrima(uid, slotIdx) {
 if (STATE.currencies.unityLink <= 0) {
 addLog('❌ 合一之链不足！可在主城庆典商人卡门处兑换。', '#f87171');
 return;
 }
 const bIdx = STATE.bag.findIndex(i => i.uid === uid);
 if (bIdx < 0) return;
 const it = STATE.bag[bIdx];
 STATE.currencies.unityLink--;
 STATE.bag.splice(bIdx, 1);
 STATE.lacrima[slotIdx].item = it;
 STATE.lacrima[slotIdx].rate = +(0.85 + Math.random() * 0.40).toFixed(2);
 recomputeStats();
 addLog(`🗿 拉克里玛魔像已吞噬【${it.name}】（吸收率 ${Math.round(STATE.lacrima[slotIdx].rate*100)}%），永久继承其传奇特效！`, '#c084fc');
 renderLacrimaPanel();
}

function rerollLacrimaRate(slotIdx) {
 if (STATE.currencies.divine <= 0 || !STATE.lacrima[slotIdx].item) return;
 STATE.currencies.divine--;
 STATE.lacrima[slotIdx].rate = +(0.90 + Math.random() * 0.35).toFixed(2);
 recomputeStats();
 renderLacrimaPanel();
}

// ============================================================================
// ASCENDANCY & TWELVE GODS SANCTUM [J]
// ============================================================================
function renderSanctumPanel() {
 const sn = STATE.sanctum;
 const curCls = ASCENDANCY_CLASSES[sn.ascClass];
 const body = document.getElementById('sanctumModalBody');

 body.innerHTML = `
 <div class="card">
 <div class="card-title"><span>🏛 流放之路风格 · 职业升华进阶试炼圣坛</span><span style="color:#4ade80;">可用升华点：${sn.ascPointsLeft}</span></div>
 <div style="display:flex;gap:8px;margin-bottom:10px;">
 ${Object.values(ASCENDANCY_CLASSES).map(c => `
 <button class="btn ${sn.ascClass===c.id?'btn-gold':''}" onclick="switchAscendancy('${c.id}')">${c.ico} ${c.name}</button>
 `).join('')}
 </div>
 <div style="color:var(--text-muted);margin-bottom:10px;">${curCls.desc}</div>
 <div class="grid-4">
 ${curCls.nodes.map(nd => {
 const on = sn.unlockedAscNodes.has(nd.id);
 return `<div class="card" style="border-color:${on?'var(--gold-bright)':'rgba(255,255,255,0.12)'};">
 <div style="font-weight:800;color:#fde047;margin-bottom:5px;">${nd.name}</div>
 <div style="font-size:11.5px;color:#cbd5e1;min-height:54px;margin-bottom:8px;">${nd.desc}</div>
 <button class="btn ${on?'btn-emerald':'btn-gold'}" style="width:100%;" onclick="toggleAscNode('${nd.id}')">${on?'✓ 已升华激活':'点亮升华大点'}</button>
 </div>`;
 }).join('')}
 </div>
 </div>

 <div class="card">
 <div class="card-title"><span>✨ 恶月十三 · 十二神主神契约共鸣</span></div>
 <div class="grid-3">
 ${DEITIES.map(d => `
 <div class="card" style="border-color:${sn.activeGodPact===d.id?d.color:'rgba(255,255,255,0.1)'};">
 <div style="font-weight:800;color:${d.color};margin-bottom:4px;">${d.name}</div>
 <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px;">契约神恩：${d.bonus40} · ${d.bonus80}</div>
 <button class="btn ${sn.activeGodPact===d.id?'btn-gold':''}" style="width:100%;" onclick="STATE.sanctum.activeGodPact='${d.id}';recomputeStats();renderSanctumPanel();">
 ${sn.activeGodPact===d.id ? '★ 当前缔约主神' : '缔结神明契约'}
 </button>
 </div>
 `).join('')}
 </div>
 </div>
 `;
}

function switchAscendancy(clsId) {
 const prevCount = STATE.sanctum.unlockedAscNodes.size;
 STATE.sanctum.unlockedAscNodes.clear();
 STATE.sanctum.ascClass = clsId;
 STATE.sanctum.ascPointsLeft += prevCount;
 recomputeStats();
 renderSanctumPanel();
}

function toggleAscNode(nid) {
 const s = STATE.sanctum;
 if (s.unlockedAscNodes.has(nid)) {
 s.unlockedAscNodes.delete(nid);
 s.ascPointsLeft++;
 } else if (s.ascPointsLeft > 0) {
 s.unlockedAscNodes.add(nid);
 s.ascPointsLeft--;
 }
 recomputeStats();
 renderSanctumPanel();
}

function renderAtlasPanel() {
 const at = STATE.atlas;
 const body = document.getElementById('atlasModalBody');

 body.innerHTML = `
 <div class="grid-2">
 <div class="card" style="border-color:var(--cyan);">
 <div class="card-title"><span>🌀 萨鲁托异界制图仪 · 6扇实体传送门矩阵</span><span style="color:#67e8f9;">异界星图加成：${at.atlasPointsAllocated}/${at.atlasPointsMax} 点</span></div>
 <div style="margin-bottom:8px;">
 异界地图阶级：<b>T<span id="lblMapTier">${at.selectedTier}</span> (怪物 Lv.${67 + at.selectedTier})</b>
 <input type="range" min="1" max="16" value="${at.selectedTier}" oninput="STATE.atlas.selectedTier=+this.value;document.getElementById('lblMapTier').textContent=this.value;" style="width:200px;vertical-align:middle;margin-left:8px;">
 </div>
 <div style="font-weight:700;color:var(--gold-bright);margin-bottom:5px;">🪲 四槽圣甲虫镶嵌矩阵 (点击装入/卸下)：</div>
 <div class="grid-3" style="margin-bottom:10px;">
 ${SCARABS_DB.map(sc => {
 const slotted = at.scarabSlots.includes(sc.id);
 return `<button class="btn ${slotted?'btn-gold':''}" style="text-align:left;font-size:11px;" onclick="toggleScarabSlot('${sc.id}')">
 ${sc.ico} ${sc.name} (余${at.scarabStock[sc.id]||0})
 </button>`;
 }).join('')}
 </div>
 <div style="font-weight:700;color:var(--gold-bright);margin-bottom:5px;">⚙ 奇拉克地图仪工艺词缀 (混沌石库存: ${STATE.currencies.chaos})：</div>
 <div class="grid-2" style="margin-bottom:10px;">
 ${KIRAC_CRAFTS.map(kc => `
 <button class="btn ${at.selectedCraft===kc.id?'btn-gold':''}" style="text-align:left;font-size:11px;" onclick="STATE.atlas.selectedCraft='${kc.id}';renderAtlasPanel();">
 <b>${kc.name}</b><br><span style="color:var(--text-muted);">${kc.desc}</span>
 </button>
 `).join('')}
 </div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;">
 <button class="btn btn-gold" style="padding:8px 14px;" onclick="activateAtlasMapInTown(false)">🌀 在萨鲁托主城雕像展开 6 扇传送门</button>
 <button class="btn btn-emerald" style="padding:8px 14px;" onclick="activateAtlasMapInTown(true)">⚔️ 开启 6 门并立即进图 (-1门)</button>
 </div>
 </div>

 <div style="display:flex;flex-direction:column;gap:12px;">
 <div class="card" style="border-color:#c084fc;">
 <div class="card-title"><span>🕳️ 无尽深渊裂隙冲层模式 (Endless Abyssal Rift)</span><span>最高战绩：第 ${STATE.zone.abyssHighest} 层</span></div>
 <p style="font-size:12px;color:var(--text-muted);margin:4px 0 10px;">无限递增怪物强度与掉落稀有度，实时统计各主动与触发技能伤害占比 [C]，每突破一层固定奖励庆典讨伐徽记！</p>
 <button class="btn btn-arcane" style="width:100%;padding:8px;" onclick="startEndlessAbyss()">🕳️ 开启无尽深渊冲层 (从最高层第 ${STATE.zone.abyssHighest} 层突进)</button>
 </div>

 <div class="card" style="border-color:#f97316;">
 <div class="card-title"><span>🌋 恶月十三 · 降临突袭巨型首领讨伐战 (Descent Raid)</span></div>
 <p style="font-size:11.5px;color:var(--text-muted);margin:4px 0 8px;">包含紫色破韧眩晕条、灭团技吟唱打断与金色庇护护罩机制，原地复活限 3 次，必掉限定【神圣阵列符石】与高额庆典币！</p>
 <div class="grid-2">
 ${Object.values(RAID_BOSSES).map(rb => `
 <div class="card" style="border-color:${rb.color};">
 <div style="font-weight:800;color:${rb.color};margin-bottom:4px;">${rb.ico} ${rb.name}</div>
 <div style="font-size:11px;color:#cbd5e1;margin-bottom:8px;">限定掉落：${SACRED_RUNESTONES[rb.dropStone].name}</div>
 <div style="display:flex;gap:6px;">
 <button class="btn btn-gold" onclick="startDescentRaid('${rb.id}', false)">普通 Lv.80</button>
 <button class="btn btn-crimson" onclick="startDescentRaid('${rb.id}', true)">困难 Lv.95</button>
 </div>
 </div>
 `).join('')}
 </div>
 </div>
 </div>
 </div>
 `;
}

function toggleScarabSlot(scId) {
 const slots = STATE.atlas.scarabSlots;
 const idx = slots.indexOf(scId);
 if (idx >= 0) {
 slots[idx] = null;
 } else {
 const empty = slots.indexOf(null);
 if (empty >= 0 && (STATE.atlas.scarabStock[scId] || 0) > 0) slots[empty] = scId;
 }
 renderAtlasPanel();
}

// ============================================================================
// CHARACTER STATS & DAMAGE TELEMETRY [C]
// ============================================================================
function renderStatsPanel() {
 const p = STATE.player;
 const s = STATE.derived;
 const dmgEntries = Object.entries(STATE.telemetry.skillDmg).sort((a, b) => b[1] - a[1]);
 const totalDealt = dmgEntries.reduce((acc, x) => acc + x[1], 0) || 1;
 const takenEntries = Object.entries(STATE.telemetry.dmgTakenBySource).sort((a, b) => b[1] - a[1]);

 document.getElementById('statsModalBody').innerHTML = `
 <div class="grid-2">
 <div class="card">
 <div class="card-title"><span>⚔️ 进攻、防御与黄道核心属性总览</span></div>
 <div style="line-height:1.75;font-size:12.5px;">
 <div>• <b>角色等级：</b>Lv.${p.level} · 预估主力面板 DPS：<b style="color:#fde047;">${s.sheetDps.toLocaleString()}</b></div>
 <div>• <b>黄道三围：</b>力量 <b>${s.str}</b> / 敏捷 <b>${s.dex}</b> / 智力 <b>${s.int}</b></div>
 <div>• <b>生存池：</b>生命 <b>${p.maxHp}</b> · 能量护盾 <b>${p.maxEs}</b> · 魔力 <b>${p.maxMp}</b></div>
 <div>• <b>减伤与格挡：</b>护甲 <b>${s.armor}</b> · 闪避 <b>${s.evasion}</b> · 双格挡率 <b>${s.block}%</b></div>
 <div>• <b>四系抗性：</b>火抗 <b>${s.resFire}%</b> / 冰抗 <b>${s.resCold}%</b> / 电抗 <b>${s.resLight}%</b> (上限${s.maxRes}%) · 混沌抗 <b>${s.chaosRes}%</b></div>
 <div>• <b>双暴与穿透：</b>暴击率 <b>${s.critChance}%</b> · 暴击伤害 <b>${s.critMulti}%</b> · 全抗穿透 <b>${s.pen}%</b> · 破韧加成 <b>+${s.stagger}%</b></div>
 <div>• <b>打宝效率：</b>金币获取 <b>+${s.goldFind}%</b> · 物品数量 <b>+${s.mfQuant}%</b> · 物品稀有度 <b>+${s.mfRare}%</b></div>
 <div>• <b>已激活基石：</b>${[...s.keystones].map(k=>ZODIAC_GRAPH.nodes[k]?.name||k).join('、') || '无'}</div>
 </div>
 </div>
 <div class="card">
 <div class="card-title">
 <span>📊 实时各技能伤害占比与承伤遥测</span>
 <button class="btn" onclick="STATE.telemetry.skillDmg={};STATE.telemetry.dmgTakenBySource={};renderStatsPanel();">清零统计</button>
 </div>
 <div style="margin-bottom:12px;">
 ${dmgEntries.map(([name, val]) => {
 const pct = ((val / totalDealt) * 100).toFixed(1);
 return `<div style="margin-bottom:6px;">
 <div style="display:flex;justify-content:space-between;font-size:12px;"><span>${name}</span><b>${formatNum(val)} (${pct}%)</b></div>
 <div style="height:7px;background:#1e293b;border-radius:4px;overflow:hidden;"><div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#f59e0b,#38bdf8);"></div></div>
 </div>`;
 }).join('') || '<div style="color:var(--text-muted);">施放技能攻击萨鲁托主城南翼木桩或异界怪物即可实时生成占比曲线</div>'}
 </div>
 <div class="card-title"><span>🛡 承受伤害来源记录 (辅助排查暴毙原因)</span></div>
 <div style="font-size:12px;color:#fca5a5;line-height:1.6;">
 ${takenEntries.slice(0, 6).map(([src, val]) => `• ${src}：累计造成 <b>${formatNum(val)}</b> 实受伤害`).join('<br>') || '• 暂无承伤记录'}
 </div>
 </div>
 </div>
 `;
}

function renderPresetsPanel() {
 const body = document.getElementById('presetsModalBody');
 body.innerHTML = `
 <div class="card" style="border-color:var(--gold-bright);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
 <div>🎯 <b>萨鲁托木桩实验室与毕业流派试穿圣柜：</b>点击任意预设即可一键装配毕业暗金、三系觉醒符文、魔像吞噬与基石天赋，直接在主城南翼木桩或异界实测手感！</div>
 ${STATE.personalSaveBackup ? `<button class="btn btn-emerald" onclick="restorePersonalSave()">🔄 还原试穿前的个人原存档</button>` : ''}
 </div>
 <div class="grid-2">
 ${BUILD_PRESETS.map(bp => `
 <div class="card" style="border-color:rgba(230,184,92,0.45);">
 <div class="card-title"><span>${bp.name}</span><span class="buff-tag">${bp.badge}</span></div>
 <div style="font-size:12px;color:var(--text-muted);line-height:1.55;margin-bottom:10px;">${bp.desc}</div>
 <button class="btn btn-gold" style="width:100%;" onclick="applyEndgamePreset('${bp.id}')">⚡ 一键试穿该毕业流派并前往木桩实测</button>
 </div>
 `).join('')}
 </div>
 `;
}

function allocateShortestPathTo(allocSet, targetId) {
 if (allocSet.has(targetId) || !ZODIAC_GRAPH.nodes[targetId]) return;
 const prev = {};
 const visited = new Set(allocSet);
 const q = [...allocSet];
 while (q.length > 0) {
 const cur = q.shift();
 if (cur === targetId) break;
 const nd = ZODIAC_GRAPH.nodes[cur];
 if (!nd) continue;
 for (let i = 0; i < nd.adj.length; i++) {
 const nb = nd.adj[i];
 if (ZODIAC_GRAPH.nodes[nb].kind === 'mastery' && nb !== targetId) continue;
 if (!visited.has(nb)) {
 visited.add(nb);
 prev[nb] = cur;
 q.push(nb);
 }
 }
 }
 let step = targetId;
 while (step && !allocSet.has(step)) {
 allocSet.add(step);
 step = prev[step];
 }
}

function applyEndgamePreset(presetId) {
 const bp = BUILD_PRESETS.find(x => x.id === presetId);
 if (!bp) return;
 if (!STATE.personalSaveBackup) {
 STATE.personalSaveBackup = {
 level: STATE.player.level, baseStr: STATE.player.baseStr, baseDex: STATE.player.baseDex, baseInt: STATE.player.baseInt,
 allocatedStr: STATE.player.allocatedStr, allocatedDex: STATE.player.allocatedDex, allocatedInt: STATE.player.allocatedInt,
 passivePoints: STATE.player.passivePoints, attrPoints: STATE.player.attrPoints,
 equipment: Object.assign({}, STATE.equipment),
 hexBoard: JSON.parse(JSON.stringify(STATE.hexBoard)),
 allocatedPassives: new Set(STATE.allocatedPassives),
 masteryChoices: Object.assign({}, STATE.masteryChoices),
 lacrimaItem: STATE.lacrima[2].item
 };
 }

 STATE.player.level = 90;
 STATE.player.baseStr = 80 + (bp.bonusStr || 0);
 STATE.player.baseDex = 80 + (bp.bonusDex || 0);
 STATE.player.baseInt = 80 + (bp.bonusInt || 0);
 STATE.player.allocatedStr = 0; STATE.player.allocatedDex = 0; STATE.player.allocatedInt = 0;
 STATE.player.passivePoints = 15;
 STATE.player.attrPoints = 20;
 STATE.player.skillSlots = [...bp.skills];

 STATE.equipment = {};
 bp.uniques.forEach(uid => {
 const it = generateUniqueItem(uid, 86);
 it.quality = 20;
 STATE.equipment[it.slot] = it;
 });
 STATE.lacrima[2].item = generateUniqueItem(bp.devour, 86);
 STATE.lacrima[2].rate = 1.20;

 const centerIdx = HEX_CELLS.findIndex(c => c.q === 0 && c.r === 0);
 STATE.hexBoard = {};
 STATE.hexBoard[centerIdx] = { kind: 'active', id: bp.skills[0], level: 25, awaken: 'verity' };
 const nbs = HEX_CELLS.filter(c => areHexNeighbors(HEX_CELLS[centerIdx], c));
 const supIds = presetId === 'coc_frost' ? ['coc','critDmg','fasterAtk','incArea','addedCold','coh'] : ['fasterAtk','critDmg','brutality','incArea','gmp','coh'];
 nbs.forEach((nb, i) => {
 STATE.hexBoard[nb.idx] = { kind: 'support', id: supIds[i % supIds.length], level: 20, awaken: 'verity' };
 });
 if (presetId === 'coc_frost' && nbs[0]) {
 const cocCell = nbs[0];
 const outerSpellCell = HEX_CELLS.find(c => !STATE.hexBoard[c.idx] && areHexNeighbors(cocCell, c));
 if (outerSpellCell) STATE.hexBoard[outerSpellCell.idx] = { kind: 'active', id: 'frostNova', level: 25, awaken: 'verity' };
 }

 STATE.sanctum.ascClass = bp.asc;
 STATE.sanctum.unlockedAscNodes = new Set(bp.ascNodes);
 const presetSet = new Set(['origin']);
 STATE.minions = []; STATE.totems = []; STATE.brands = []; STATE.player.rfActive = false;
 bp.keystones.forEach(kid => allocateShortestPathTo(presetSet, kid));
 (bp.bdcTargets || []).forEach(tid => allocateShortestPathTo(presetSet, tid));
 allocateShortestPathTo(presetSet, 'zc_0_w2');
 allocateShortestPathTo(presetSet, 'zc_4_w2');
 STATE.allocatedPassives = presetSet;
 STATE.masteryChoices = { zc_0_mastery: 'm_phys_2', zc_4_mastery: 'm_crit_1' };
 STATE.allocatedPassives.add('zc_0_mastery');
 STATE.allocatedPassives.add('zc_4_mastery');

 recomputeStats();
 STATE.player.hp = STATE.player.maxHp;
 STATE.player.es = STATE.player.maxEs;
 STATE.player.mp = STATE.player.maxMp;
 closeAllPanels();
 if (STATE.zone.type !== 'town') enterSalutoTown(true);
 STATE.player.x = -95;
 STATE.player.y = 195;
 addLog(`🧪 已一键穿戴毕业流派【${bp.name}】（星盘完整路径已点亮）！按住鼠标左键攻击木桩立即实测！`, '#fde047');
}

function restorePersonalSave() {
 const bk = STATE.personalSaveBackup;
 if (!bk) return;
 STATE.player.level = bk.level;
 STATE.player.baseStr = bk.baseStr;
 STATE.player.baseDex = bk.baseDex;
 STATE.player.baseInt = bk.baseInt;
 STATE.player.allocatedStr = bk.allocatedStr || 0;
 STATE.player.allocatedDex = bk.allocatedDex || 0;
 STATE.player.allocatedInt = bk.allocatedInt || 0;
 STATE.player.passivePoints = bk.passivePoints;
 STATE.player.attrPoints = bk.attrPoints;
 STATE.equipment = bk.equipment;
 STATE.hexBoard = bk.hexBoard;
 STATE.allocatedPassives = bk.allocatedPassives;
 STATE.masteryChoices = bk.masteryChoices || {};
 STATE.lacrima[2].item = bk.lacrimaItem;
 STATE.personalSaveBackup = null;
 recomputeStats();
 STATE.player.hp = STATE.player.maxHp;
 STATE.player.es = STATE.player.maxEs;
 closeAllPanels();
 addLog('🔄 已完整还原试穿前的个人角色存档！', '#4ade80');
}

const COMPENDIUM_UI = { slot: 'all', q: '', mech: 'all', page: 0 };
renderCompendiumPanel = function() {
 const body = document.getElementById('compendiumModalBody');
 if (!body) return;
 const q = COMPENDIUM_UI.q.trim().toLowerCase();
 const filtered = UNIQUE_ITEMS.filter(u => {
 if (COMPENDIUM_UI.slot !== 'all' && u.slot !== COMPENDIUM_UI.slot) return false;
 if (COMPENDIUM_UI.mech !== 'all' && u.uMech !== COMPENDIUM_UI.mech) return false;
 if (q && !(u.name.toLowerCase().includes(q) || u.uniqueEffect.toLowerCase().includes(q) || (u.mechTag || '').toLowerCase().includes(q))) return false;
 return true;
 });

 const pageSize = 24;
 const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
 if (COMPENDIUM_UI.page >= totalPages) COMPENDIUM_UI.page = 0;
 const slice = filtered.slice(COMPENDIUM_UI.page * pageSize, (COMPENDIUM_UI.page + 1) * pageSize);

 body.innerHTML = `
 <div class="card" style="padding:9px 12px;border-color:rgba(249,115,22,0.5);">
 <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:7px;">
 <div>
 <b style="color:#ffb074;font-size:14px;">📖 萨鲁托五百传奇暗金圣典与无限圣物宝库（共 ${UNIQUE_ITEMS.length} 件不重复传奇 · 10部位×50件 · 36种实战BD特效）</b>
 <span style="font-size:11.5px;color:#86efac;margin-left:8px;">当前筛选匹配：${filtered.length} 件</span>
 </div>
 <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
 <input type="text" placeholder="🔍 搜索名称/特效（如：猎首、护盾、图腾、冰霜、千力）..." value="${COMPENDIUM_UI.q}"
 oninput="COMPENDIUM_UI.q=this.value;COMPENDIUM_UI.page=0;renderCompendiumPanel();"
 style="background:#090d16;color:#fff;border:1px solid rgba(214,171,86,0.5);border-radius:6px;padding:4px 9px;width:250px;font-size:12px;">
 <select onchange="COMPENDIUM_UI.mech=this.value;COMPENDIUM_UI.page=0;renderCompendiumPanel();"
 style="background:#0f1422;color:#fde047;border:1px solid rgba(214,171,86,0.45);border-radius:6px;padding:4px 7px;font-size:12px;">
 <option value="all">全部36种BD特效流派</option>
 ${UNIQUE_36_MECHS.map(m => `<option value="${m.id}" ${COMPENDIUM_UI.mech===m.id?'selected':''}>【${m.tag}】</option>`).join('')}
 </select>
 </div>
 </div>
 <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
 <div style="display:flex;gap:4px;flex-wrap:wrap;">
 <button class="btn ${COMPENDIUM_UI.slot==='all'?'btn-gold':''}" style="padding:3px 8px;font-size:11px;" onclick="COMPENDIUM_UI.slot='all';COMPENDIUM_UI.page=0;renderCompendiumPanel();">全部(500)</button>
 ${EQUIP_SLOTS.map(s => `<button class="btn ${COMPENDIUM_UI.slot===s.key?'btn-gold':''}" style="padding:3px 8px;font-size:11px;" onclick="COMPENDIUM_UI.slot='${s.key}';COMPENDIUM_UI.page=0;renderCompendiumPanel();">${s.ico} ${s.name}(50)</button>`).join('')}
 </div>
 <div style="display:flex;gap:6px;align-items:center;">
 <button class="btn" style="padding:2px 8px;" ${COMPENDIUM_UI.page<=0?'disabled':''} onclick="COMPENDIUM_UI.page--;renderCompendiumPanel();">◀ 上页</button>
 <span style="font-size:11.5px;color:#fde047;font-weight:700;">第 ${COMPENDIUM_UI.page + 1} / ${totalPages} 页</span>
 <button class="btn" style="padding:2px 8px;" ${COMPENDIUM_UI.page>=totalPages-1?'disabled':''} onclick="COMPENDIUM_UI.page++;renderCompendiumPanel();">下页 ▶</button>
 </div>
 </div>
 </div>
 <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(265px,1fr));gap:9px;overflow-y:auto;padding-right:4px;">
 ${slice.map(u => {
 const owned = !!STATE.uniqueVault[u.uId] || Object.values(STATE.equipment).some(e => e && e.uId === u.uId);
 const slName = (EQUIP_SLOTS.find(s => s.key === u.slot) || {}).name || u.slot;
 return `
 <div class="poe-item-card">
 <div class="poe-hdr rar-unique" style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;">
 <span>${u.ico} ${u.name}</span>
 <span style="font-size:10px;color:#fed7aa;">${slName} ${owned ? '· ★已收录' : ''}</span>
 </div>
 <div style="padding:8px 10px;font-size:11.5px;">
 <div style="color:#93c5fd;margin-bottom:5px;">${u.affixes.join(' · ')}</div>
 <div style="color:#fdba74;background:rgba(234,88,12,0.13);border:1px solid rgba(249,115,22,0.38);border-radius:5px;padding:5px 7px;margin-bottom:7px;line-height:1.45;">
 ${u.uniqueEffect}
 </div>
 <div style="display:flex;gap:5px;">
 <button class="btn btn-gold" style="flex:1;padding:3px 6px;font-size:11px;" onclick="withdrawUniqueFromVault('${u.uId}', true)">⚔️ 调取穿戴</button>
 <button class="btn" style="padding:3px 6px;font-size:11px;" onclick="withdrawUniqueFromVault('${u.uId}', false)">🎒 放入背包</button>
 <button class="btn btn-arcane" style="padding:3px 6px;font-size:11px;" onclick="devourVaultUniqueDirect('${u.uId}')">🗿 魔像吞噬</button>
 </div>
 </div>
 </div>`;
 }).join('')}
 </div>
 `;
};

function devourVaultUniqueDirect(uId) {
 const copy = generateUniqueItem(uId, 85);
 const slotIdx = copy.slot === 'weapon' ? 0 : (!STATE.lacrima[1].item ? 1 : 2);
 STATE.lacrima[slotIdx].item = copy;
 STATE.lacrima[slotIdx].rate = 1.15;
 recomputeStats();
 SOUND_ENGINE.chime('sacred');
 addLog(`🗿 拉克里玛魔像已直接吞噬【${copy.name}】（115%共鸣率），跨部位继承其传奇特效！`, '#c084fc');
 togglePanel('panelLacrima');
}

function toggleMinimapCollapse() {
 STATE.minimapCollapsed = !STATE.minimapCollapsed;
 const cv = document.getElementById('minimapCanvas');
 if (cv) cv.style.display = STATE.minimapCollapsed ? 'none' : 'block';
}
