// ============================================================================
// SALUTO HAVEN v5 — 38-NODE ATLAS PASSIVE TREE, BREACH & DELIRIUM LIVE EVENTS,
// 4-BOSS DESCENT RAID UI & FLOATING GEAR COMPARISON TOOLTIP
// ============================================================================

// 1. Interactive 38-Node Atlas Passive Tree (5 Clusters = 8+8+8+7+7 = 38 Nodes)
const ATLAS_TREE_CLUSTERS = [
  {
    id: 'scarab', title: '🪲 圣甲虫与通货矿脉 (8 节点)', color: '#facc15',
    nodes: [
      { id: 'at_sc_1', name: '异界富矿 I', desc: '地图物品数量 +6%，通货掉率提升', stats: { quant: 6 } },
      { id: 'at_sc_2', name: '异界富矿 II', desc: '地图物品稀有度 +10%', stats: { rare: 10 } },
      { id: 'at_sc_3', name: '甲虫巢穴 I', desc: '稀有与首领掉落圣甲虫几率 +18%', stats: { scarabDrop: 18 } },
      { id: 'at_sc_4', name: '甲虫巢穴 II', desc: '稀有与首领掉落圣甲虫几率 +22%，数量 +5%', stats: { scarabDrop: 22, quant: 5 } },
      { id: 'at_sc_5', name: '星辰金脉', desc: '物品数量 +8%，物品稀有度 +12%', stats: { quant: 8, rare: 12 } },
      { id: 'at_sc_6', name: '通货共鸣', desc: '高阶通货与刻印石额外掉率 +15%，数量 +6%', stats: { quant: 6, rare: 10 } },
      { id: 'at_sc_7', name: '镀金圣甲大师', desc: '圣甲虫掉率 +30%，物品稀有度 +15%', stats: { scarabDrop: 30, rare: 15 } },
      { id: 'at_sc_8', name: '【基石】异界万象涌流', keystone: true, desc: '全地图物品数量 +14%，稀有度 +25%，圣甲虫掉率 +35%', stats: { quant: 14, rare: 25, scarabDrop: 35 } }
    ]
  },
  {
    id: 'breach', title: '🟣 紫晶裂隙领主之道 (8 节点)', color: '#c084fc',
    nodes: [
      { id: 'at_br_1', name: '裂隙回响 I', desc: '异界地图必定额外生成 +1 只紫晶裂隙之手', stats: { breachHands: 1 } },
      { id: 'at_br_2', name: '恶魔潮汐 I', desc: '紫晶裂隙怪物密度 +25%，数量 +5%', stats: { breachDensity: 25, quant: 5 } },
      { id: 'at_br_3', name: '裂隙扩张', desc: '紫晶裂隙持续时间 +3 秒，怪物密度 +20%', stats: { breachDur: 3, breachDensity: 20 } },
      { id: 'at_br_4', name: '紫晶催化', desc: '裂隙怪物物品稀有度 +18%，庆典徽记收益 +10%', stats: { rare: 18, eventCoinMult: 0.10 } },
      { id: 'at_br_5', name: '裂隙回响 II', desc: '异界地图再额外生成 +1 只紫晶裂隙之手', stats: { breachHands: 1 } },
      { id: 'at_br_6', name: '恶魔潮汐 II', desc: '紫晶裂隙怪物密度 +35%，物品数量 +7%', stats: { breachDensity: 35, quant: 7 } },
      { id: 'at_br_7', name: '裂隙领主赏金', desc: '击败裂隙领主必额外爆出通货与暗金，稀有度 +20%', stats: { rare: 20, scarabDrop: 15 } },
      { id: 'at_br_8', name: '【基石】永恒紫晶风暴', keystone: true, desc: '裂隙持续 +4 秒，怪物密度 +45%，净化奖励翻倍！', stats: { breachDur: 4, breachDensity: 45, quant: 10 } }
    ]
  },
  {
    id: 'delirium', title: '🌫️ 惊惧迷雾疯狂收割 (8 节点)', color: '#94a3b8',
    nodes: [
      { id: 'at_dl_1', name: '迷雾低语 I', desc: '任意异界地图自然触发惊惧迷雾几率 +25%', stats: { deliriumChance: 25 } },
      { id: 'at_dl_2', name: '迷雾加速 I', desc: '惊惧迷雾奖励层数累积速度 +20%', stats: { deliriumSpeed: 20 } },
      { id: 'at_dl_3', name: '迷雾回馈 I', desc: '地图物品数量 +6%，迷雾触发几率 +20%', stats: { quant: 6, deliriumChance: 20 } },
      { id: 'at_dl_4', name: '迷雾加速 II', desc: '惊惧迷雾奖励层数累积速度 +25%，稀有度 +12%', stats: { deliriumSpeed: 25, rare: 12 } },
      { id: 'at_dl_5', name: '疯狂涌动', desc: '惊惧迷雾触发几率 +30%，物品数量 +8%', stats: { deliriumChance: 30, quant: 8 } },
      { id: 'at_dl_6', name: '迷雾珍藏', desc: '迷雾升阶额外爆出护符与圣甲虫，稀有度 +18%', stats: { rare: 18, scarabDrop: 15 } },
      { id: 'at_dl_7', name: '深层幻影', desc: '迷雾触发几率 +25%（满配必出迷雾），速度 +20%', stats: { deliriumChance: 25, deliriumSpeed: 20 } },
      { id: 'at_dl_8', name: '【基石】镜中梦魇主宰', keystone: true, desc: '惊惧迷雾进度速度 +40%，物品数量 +15%，庆典币 +15%', stats: { deliriumSpeed: 40, quant: 15, eventCoinMult: 0.15 } }
    ]
  },
  {
    id: 'boxshrine', title: '🧰 秘宝箱与神龛支配 (7 节点)', color: '#fb923c',
    nodes: [
      { id: 'at_bx_1', name: '秘宝勘探 I', desc: '地图内额外刷出 +1 座异界暗金秘宝箱', stats: { extraBoxes: 1 } },
      { id: 'at_bx_2', name: '双重秘藏', desc: '开启秘宝箱有 +25% 几率触发二次双倍爆装', stats: { boxDoubleChance: 25 } },
      { id: 'at_bx_3', name: '秘宝勘探 II', desc: '地图内额外刷出 +2 座秘宝箱，稀有度 +14%', stats: { extraBoxes: 2, rare: 14 } },
      { id: 'at_bx_4', name: '【基石】秘宝奇袭狂潮', keystone: true, desc: '秘宝箱二次开箱几率 +40%，额外 +1 座秘宝箱', stats: { boxDoubleChance: 40, extraBoxes: 1 } },
      { id: 'at_sh_1', name: '神龛庇护 I', desc: '地图内额外刷出 +1 座流放强化神龛', stats: { extraShrines: 1 } },
      { id: 'at_sh_2', name: '神龛延绵', desc: '神龛增益持续时间延长 +50%', stats: { shrineDurMult: 0.50 } },
      { id: 'at_sh_3', name: '【基石】贪婪神龛君王', keystone: true, desc: '额外 +2 座神龛，神龛持续时间再延长 +60%，数量 +8%', stats: { extraShrines: 2, shrineDurMult: 0.60, quant: 8 } }
    ]
  },
  {
    id: 'boss', title: '🌋 终局首领与降临突袭 (7 节点)', color: '#f43f5e',
    nodes: [
      { id: 'at_bs_1', name: '首领悬赏 I', desc: '首领与突袭庆典讨伐徽记收益 +15%', stats: { eventCoinMult: 0.15 } },
      { id: 'at_bs_2', name: '破韧专精 I', desc: '对地图首领与降临突袭巨兽破韧效率 +12%', stats: { raidStaggerBonus: 12 } },
      { id: 'at_bs_3', name: '神圣馈赠', desc: '首领掉落稀有度 +25%，物品数量 +6%', stats: { rare: 25, quant: 6 } },
      { id: 'at_bs_4', name: '破韧专精 II', desc: '对首领与降临突袭巨兽破韧效率 +18%', stats: { raidStaggerBonus: 18 } },
      { id: 'at_bs_5', name: '首领悬赏 II', desc: '首领与突袭庆典讨伐徽记收益 +25%', stats: { eventCoinMult: 0.25 } },
      { id: 'at_bs_6', name: '泰坦试炼', desc: '地图首领必定额外爆出高阶护符与通货，数量 +10%', stats: { quant: 10, rare: 20 } },
      { id: 'at_bs_7', name: '【基石】四神讨伐霸主', keystone: true, desc: '破韧效率 +25%，庆典徽记总收益 +35%，物品稀有度 +30%', stats: { raidStaggerBonus: 25, eventCoinMult: 0.35, rare: 30 } }
    ]
  }
];

const ATLAS_NODES_MAP = {};
ATLAS_TREE_CLUSTERS.forEach(cl => cl.nodes.forEach(n => { ATLAS_NODES_MAP[n.id] = n; }));

let ATLAS_UI_TAB = 'map'; // 'map' | 'tree'

function getAtlasTreeBonuses() {
  const b = {
    quant: 0, rare: 0, scarabDrop: 0,
    breachHands: 1, breachDensity: 0, breachDur: 0,
    deliriumChance: 0, deliriumSpeed: 0,
    extraBoxes: 0, boxDoubleChance: 0,
    extraShrines: 0, shrineDurMult: 1.0,
    eventCoinMult: 1.0, raidStaggerBonus: 0
  };
  const alloc = (STATE.atlas && Array.isArray(STATE.atlas.treeAllocated)) ? STATE.atlas.treeAllocated : [];
  alloc.forEach(id => {
    const nd = ATLAS_NODES_MAP[id];
    if (!nd || !nd.stats) return;
    const st = nd.stats;
    if (st.quant) b.quant += st.quant;
    if (st.rare) b.rare += st.rare;
    if (st.scarabDrop) b.scarabDrop += st.scarabDrop;
    if (st.breachHands) b.breachHands += st.breachHands;
    if (st.breachDensity) b.breachDensity += st.breachDensity;
    if (st.breachDur) b.breachDur += st.breachDur;
    if (st.deliriumChance) b.deliriumChance += st.deliriumChance;
    if (st.deliriumSpeed) b.deliriumSpeed += st.deliriumSpeed;
    if (st.extraBoxes) b.extraBoxes += st.extraBoxes;
    if (st.boxDoubleChance) b.boxDoubleChance += st.boxDoubleChance;
    if (st.extraShrines) b.extraShrines += st.extraShrines;
    if (st.shrineDurMult) b.shrineDurMult += st.shrineDurMult;
    if (st.eventCoinMult) b.eventCoinMult += st.eventCoinMult;
    if (st.raidStaggerBonus) b.raidStaggerBonus += st.raidStaggerBonus;
  });
  return b;
}

function toggleAtlasNode(nodeId) {
  if (!STATE.atlas.treeAllocated) STATE.atlas.treeAllocated = [];
  const budget = Math.min(38, STATE.atlas.atlasPointsAllocated || 14);
  const idx = STATE.atlas.treeAllocated.indexOf(nodeId);
  if (idx >= 0) {
    STATE.atlas.treeAllocated.splice(idx, 1);
  } else {
    if (STATE.atlas.treeAllocated.length >= budget) {
      addLog(`⚠️ 异界星图点数不足（已用 ${STATE.atlas.treeAllocated.length}/${budget}）！击败异界守关首领可继续获得点数（上限 38 点）。`, '#fb923c');
      return;
    }
    STATE.atlas.treeAllocated.push(nodeId);
  }
  renderAtlasPanel();
}

function autoAllocateAtlasTree() {
  const budget = Math.min(38, STATE.atlas.atlasPointsAllocated || 14);
  const priority = [
    'at_br_1', 'at_br_2', 'at_dl_1', 'at_dl_2', 'at_sc_1', 'at_sc_2', 'at_bx_1', 'at_bx_2',
    'at_sh_1', 'at_sh_2', 'at_bs_1', 'at_bs_2', 'at_sc_3', 'at_br_3',
    'at_sc_8', 'at_br_8', 'at_dl_8', 'at_bx_4', 'at_sh_3', 'at_bs_7'
  ];
  const allIds = Object.keys(ATLAS_NODES_MAP);
  const ordered = [...priority, ...allIds.filter(id => !priority.includes(id))];
  STATE.atlas.treeAllocated = ordered.slice(0, budget);
  addLog(`🌌 已按终局打宝最优策略自动点亮 ${STATE.atlas.treeAllocated.length}/${budget} 个异界星图节点！`, '#67e8f9');
  renderAtlasPanel();
}

function resetAtlasTree() {
  STATE.atlas.treeAllocated = [];
  addLog('🔄 已无损重置全部异界星图天赋节点！', '#fde047');
  renderAtlasPanel();
}

// 2. Upgraded Atlas Panel [M] with 38-Node Tree Tab & 4 Descent Raid Bosses
renderAtlasPanel = function() {
  const at = STATE.atlas;
  const body = document.getElementById('atlasModalBody');
  if (!body) return;
  if (!Array.isArray(at.treeAllocated)) at.treeAllocated = [];
  const budget = Math.min(38, at.atlasPointsAllocated || 14);
  const used = at.treeAllocated.length;
  const bonus = getAtlasTreeBonuses();
  const rc = at.raidClears || {};

  const tabBar = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.1);">
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn ${ATLAS_UI_TAB==='map'?'btn-gold':''}" onclick="ATLAS_UI_TAB='map';renderAtlasPanel();">🗺 异界制图仪 · 深渊 · 四大降临突袭</button>
        <button class="btn ${ATLAS_UI_TAB==='tree'?'btn-arcane':''}" onclick="ATLAS_UI_TAB='tree';renderAtlasPanel();">🌌 38 节点异界星图天赋树 (${used}/${budget} 已点 · 上限38)</button>
      </div>
      <div style="font-size:11.5px;color:#67e8f9;">
        当前星图总增益：数量 <b>+${bonus.quant}%</b> · 稀有度 <b>+${bonus.rare}%</b> · 裂隙手 <b>${bonus.breachHands}</b> · 迷雾率 <b>${Math.min(100, bonus.deliriumChance)}%</b> · 破韧 <b>+${bonus.raidStaggerBonus}%</b>
      </div>
    </div>
  `;

  if (ATLAS_UI_TAB === 'tree') {
    body.innerHTML = tabBar + `
      <div class="card" style="border-color:rgba(192,132,252,0.45);margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div style="font-size:12px;color:#e2e8f0;">
          🌌 <b>异界星图点数：</b>已分配 <b style="color:#fde047;">${used}</b> / 已解锁 <b style="color:#67e8f9;">${budget}</b> / 上限 <b>38</b>（每次击败异界守关首领 +1 点，免费随时洗点）
        </div>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-gold" onclick="autoAllocateAtlasTree()">⚡ 一键推荐加点</button>
          <button class="btn btn-crimson" onclick="resetAtlasTree()">🔄 免费洗点</button>
        </div>
      </div>
      <div class="grid-2" style="gap:10px;">
        ${ATLAS_TREE_CLUSTERS.map(cl => `
          <div class="card" style="border-color:${cl.color}66;">
            <div class="card-title"><span style="color:${cl.color};">${cl.title}</span><span style="font-size:11px;color:#94a3b8;">${cl.nodes.filter(n => at.treeAllocated.includes(n.id)).length}/${cl.nodes.length}</span></div>
            <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;">
              ${cl.nodes.map(nd => {
                const on = at.treeAllocated.includes(nd.id);
                return `
                  <div onclick="toggleAtlasNode('${nd.id}')" style="cursor:pointer;padding:6px 8px;border-radius:6px;border:1px solid ${on ? cl.color : 'rgba(255,255,255,0.12)'};background:${on ? cl.color + '24' : 'rgba(12,16,26,0.72)'};transition:0.15s;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                      <span style="font-size:11.5px;font-weight:${nd.keystone?900:700};color:${on ? '#fff' : (nd.keystone ? cl.color : '#cbd5e1')};">${nd.name}</span>
                      <span style="font-size:10px;color:${on ? '#4ade80' : '#64748b'};">${on ? '✓' : '○'}</span>
                    </div>
                    <div style="font-size:10.5px;color:#94a3b8;margin-top:2px;line-height:1.35;">${nd.desc}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
    return;
  }

  const BIOME_PREVIEW = ['🌋 熔岩星墟', '🌌 虚空星渊', '❄️ 凛冬圣殿', '🌿 腐化古林'];
  const previewBiome = BIOME_PREVIEW[(at.selectedTier - 1) % 4];

  body.innerHTML = tabBar + `
    <div class="grid-2">
      <div class="card" style="border-color:var(--cyan);">
        <div class="card-title"><span>🌀 萨鲁托异界制图仪 · 6扇实体传送门矩阵</span><span style="color:#67e8f9;">地貌：${previewBiome}</span></div>
        <div style="margin-bottom:8px;">
          异界地图阶级：<b>T<span id="lblMapTier">${at.selectedTier}</span> (怪物 Lv.${67 + at.selectedTier})</b>
          <input type="range" min="1" max="16" value="${at.selectedTier}" oninput="STATE.atlas.selectedTier=+this.value;renderAtlasPanel();" style="width:190px;vertical-align:middle;margin-left:8px;">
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
        <div style="font-size:11px;color:#c084fc;margin-bottom:8px;">
          🟣 本图必刷 <b>${bonus.breachHands}</b> 只紫晶裂隙之手 · 🌫️ 惊惧迷雾触发率 <b>${at.selectedCraft==='kc_delirium' ? 100 : Math.min(100, bonus.deliriumChance)}%</b>（已净化裂隙 ${at.breachClears||0} 次）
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
          <div class="card-title"><span>🌋 恶月十三 · 四大降临突袭巨型首领讨伐战 (Descent Raid)</span><span style="font-size:11px;color:#fde047;">破韧加成 +${bonus.raidStaggerBonus}%</span></div>
          <p style="font-size:11.5px;color:var(--text-muted);margin:4px 0 8px;">四位独立机制突袭首领！包含紫色破韧眩晕条、灭团技吟唱打断与金色庇护圣罩，必掉专属【神圣阵列符石】与高额庆典币！</p>
          <div class="grid-2">
            ${Object.values(RAID_BOSSES).map(rb => `
              <div class="card" style="border-color:${rb.color};padding:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
                  <span style="font-weight:800;color:${rb.color};font-size:12px;">${rb.ico} ${rb.name}</span>
                  <span style="font-size:10px;color:#94a3b8;">击杀 ${rc[rb.id]||0}</span>
                </div>
                <div style="font-size:10.5px;color:#cbd5e1;margin-bottom:6px;">限定掉落：${SACRED_RUNESTONES[rb.dropStone].ico} ${SACRED_RUNESTONES[rb.dropStone].name}</div>
                <div style="display:flex;gap:6px;">
                  <button class="btn btn-gold" style="flex:1;" onclick="startDescentRaid('${rb.id}', false)">普通 Lv.${rb.lvNormal}</button>
                  <button class="btn btn-crimson" style="flex:1;" onclick="startDescentRaid('${rb.id}', true)">困难 Lv.${rb.lvHard}</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
};

// 3. Map Activation Hook: Biomes, Atlas Tree Bonuses, Breach Hands & Delirium Live Stages
const _v4ActivateMap = activateAtlasMapInTown;
activateAtlasMapInTown = function(autoEnterFirstPortal = false) {
  const tier = STATE.atlas.selectedTier;
  const craft = KIRAC_CRAFTS.find(c => c.id === STATE.atlas.selectedCraft) || KIRAC_CRAFTS[0];
  if (STATE.currencies.chaos < craft.costChaos) {
    addLog(`❌ 混沌石不足（需要 ${craft.costChaos} 颗混沌石）！`, '#f87171');
    return;
  }
  const bonus = getAtlasTreeBonuses();
  _v4ActivateMap(false);
  const sd = STATE.savedDungeon;
  if (!sd || !sd.zoneSnap) return;

  // Apply Biome Theme
  const BIOMES = [
    { id: 'magma', name: '熔岩星墟' },
    { id: 'void', name: '虚空星渊' },
    { id: 'frost', name: '凛冬圣殿' },
    { id: 'blight', name: '腐化古林' }
  ];
  const bio = BIOMES[(tier - 1) % BIOMES.length];
  sd.zoneSnap.biome = bio.id;
  sd.zoneSnap.name = `异界裂隙 T${tier} · ${bio.name}`;
  sd.zoneSnap.quant += bonus.quant;
  sd.zoneSnap.rare += bonus.rare;
  sd.zoneSnap.atlasBonus = bonus;

  // Extra Atlas Strongboxes & Shrines
  for (let i = 0; i < bonus.extraBoxes; i++) {
    const a = Math.random() * Math.PI * 2, r = 240 + Math.random() * 520;
    sd.interactables.push({ uid: nextUid(), kind: 'strongbox', name: '🧰 异界暗金秘宝箱', x: Math.cos(a)*r, y: Math.sin(a)*r, used: false });
  }
  for (let i = 0; i < bonus.extraShrines; i++) {
    const a = Math.random() * Math.PI * 2, r = 200 + Math.random() * 500;
    sd.interactables.push({ uid: nextUid(), kind: 'shrine', name: '⛩️ 流放神速暴击神龛', x: Math.cos(a)*r, y: Math.sin(a)*r, used: false });
  }

  // Spawn Interactive Purple Breach Hands!
  for (let i = 0; i < bonus.breachHands; i++) {
    const a = (Math.PI * 2 * i) / Math.max(1, bonus.breachHands) + Math.random() * 0.8;
    const r = 210 + Math.random() * 340;
    sd.interactables.push({
      uid: nextUid(), kind: 'breachHand', name: '🟣 紫晶裂隙之手 (开启恶魔潮汐)',
      x: Math.cos(a) * r, y: Math.sin(a) * r, used: false
    });
  }

  // Initialize Delirium Live Stage if Kirac Delirium or Atlas Delirium triggers
  const hasDelirium = (craft.id === 'kc_delirium') || (Math.random() * 100 < bonus.deliriumChance);
  sd.zoneSnap.delirium = hasDelirium ? {
    active: true, tier: 1, maxTier: 8, progress: 0, goal: 10, totalRewards: 0
  } : null;
  sd.zoneSnap.breaches = [];

  if (hasDelirium) {
    addLog(`🌫️ 【惊惧迷雾降临！】本张异界地图已笼罩在惊惧迷雾之中，击杀怪物推高迷雾阶位（最高 Lv.8）赢取海量秘宝！`, '#cbd5e1');
  }
  if (autoEnterFirstPortal) consumePortalAndEnterDungeon();
};

// 4. Hook Interaction for Breach Hands (Multi-Breach Supported!), Double Strongboxes & Extended Shrines
const _v4Interact = interactNearestObject;
interactNearestObject = function() {
  const near = findNearestInteractive();
  if (!near) return;
  if (near.type === 'worldObj' && near.ob) {
    const ob = near.ob;
    const bonus = (STATE.zone.atlasBonus) || getAtlasTreeBonuses();
    if (ob.kind === 'breachHand') {
      ob.used = true;
      const dur = 14.0 + (bonus.breachDur || 0);
      if (!Array.isArray(STATE.zone.breaches)) STATE.zone.breaches = [];
      STATE.zone.breaches.push({
        uid: nextUid(),
        x: ob.x, y: ob.y,
        radius: 65, maxRadius: 430,
        age: 0,
        timer: dur, maxTimer: dur,
        closingStartR: null,
        spawnCd: 0.35, bossSpawned: false, kills: 0
      });
      if (typeof SOUND_ENGINE !== 'undefined') SOUND_ENGINE.chime('breach');
      if (typeof addScreenShake === 'function') addScreenShake(6.5);
      addRingVisual(ob.x, ob.y, 260, '#c084fc', 0.55);
      const cnt = STATE.zone.breaches.length;
      addLog(`🟣 【紫晶裂隙撕裂！】当前已同时开启 ${cnt} 座裂隙（持续 ${dur.toFixed(0)} 秒），击杀裂隙恶魔将延长持续时间且裂隙持续扩张！`, '#d8b4fe');
      return;
    }
    if (ob.kind === 'shrine') {
      ob.used = true;
      const dur = Math.round(30 * (bonus.shrineDurMult || 1));
      STATE.player.hhBuffs.push({ name: '神龛神威', timer: dur });
      STATE.player.hhBuffs.push({ name: '神龛极速', timer: dur });
      recomputeStats();
      if (typeof SOUND_ENGINE !== 'undefined') SOUND_ENGINE.chime('enchant');
      addRingVisual(ob.x, ob.y, 140, '#fde047', 0.38);
      addLog(`⛩️ 激活【流放神速暴击神龛】！获得 ${dur} 秒巨额伤害与行动加速！`, '#fde047');
      return;
    }
    if (ob.kind === 'strongbox') {
      ob.used = true;
      spawnMonsterLoot({ x: ob.x, y: ob.y, isBoss: true, isRare: true });
      if (typeof SOUND_ENGINE !== 'undefined') SOUND_ENGINE.chime('unique');
      if (Math.random() * 100 < (bonus.boxDoubleChance || 0)) {
        spawnMonsterLoot({ x: ob.x + 24, y: ob.y - 18, isBoss: true, isRare: true });
        spawnFloatText(ob.x, ob.y - 34, '🧰 奇袭双重爆装！', '#fde047', 15);
        addLog('🧰 【星图双重秘藏触发！】开启异界秘宝箱获得双倍通货、庆典徽记与暗金爆装！', '#fde047');
      } else {
        addLog('🧰 开启【异界暗金秘宝箱】，爆出丰厚通货、庆典徽记与高阶装备！', '#fb923c');
      }
      return;
    }
  }
  _v4Interact();
};

// 5. Multi-Breach Live Spawner, Delirium Kill Progression & Live League HUD Bar
function onLeagueMonsterKill(m) {
  if (STATE.zone.type !== 'map') return;
  const bonus = STATE.zone.atlasBonus || getAtlasTreeBonuses();

  // Atlas Bonus Scarab Drops from Rare/Boss
  if ((m.isRare || m.isBoss) && Math.random() * 100 < (12 + (bonus.scarabDrop || 0) * 0.45)) {
    const sc = SCARABS_DB[Math.floor(Math.random() * SCARABS_DB.length)];
    STATE.atlas.scarabStock[sc.id] = (STATE.atlas.scarabStock[sc.id] || 0) + 1;
    spawnFloatText(m.x, m.y - 26, `+1 ${sc.ico}${sc.name}`, '#facc15', 12);
  }

  // Multi-Breach Progression (Extends timer WITHOUT ever shrinking radius!)
  const breaches = Array.isArray(STATE.zone.breaches) ? STATE.zone.breaches : [];
  if (breaches.length > 0 && m.isBreachMob) {
    let targetBr = breaches.find(b => b.uid === m.breachUid);
    if (!targetBr) {
      targetBr = breaches.reduce((best, b) =>
        Math.hypot(b.x - m.x, b.y - m.y) < Math.hypot(best.x - m.x, best.y - m.y) ? b : best, breaches[0]);
    }
    if (targetBr) {
      targetBr.kills++;
      targetBr.timer = Math.min(targetBr.maxTimer + 12, targetBr.timer + 0.45);
    }
    if (m.isBreachBoss) {
      STATE.eventCoins += 6;
      dropGroundItem(m.x, m.y, { kind: 'gear', item: generateUniqueItem(null, STATE.zone.level) });
      addLog(`🟣 【击败紫晶裂隙领主！】爆出传奇暗金与 +6 庆典讨伐徽记！`, '#d8b4fe');
    }
  }

  // Delirium Live Tier Progression
  const dl = STATE.zone.delirium;
  if (dl && dl.active && dl.tier < dl.maxTier) {
    const speedMult = 1 + (bonus.deliriumSpeed || 0) / 100;
    const pts = (m.isBoss ? 8 : m.isRare ? 3 : 1) * speedMult;
    dl.progress += pts;
    while (dl.progress >= dl.goal && dl.tier < dl.maxTier) {
      dl.progress -= dl.goal;
      dl.tier++;
      dl.goal = Math.round(dl.goal * 1.25 + 3);
      dl.totalRewards++;
      if (dl.tier > (STATE.atlas.deliriumBestTier || 0)) STATE.atlas.deliriumBestTier = dl.tier;
      // Shower Delirium Milestone Reward!
      spawnMonsterLoot({ x: STATE.player.x + 30, y: STATE.player.y - 25, isBoss: dl.tier >= 5, isRare: true });
      if (typeof SOUND_ENGINE !== 'undefined') SOUND_ENGINE.chime('sacred');
      spawnFloatText(STATE.player.x, STATE.player.y - 46, `🌫️ 惊惧迷雾阶位 Lv.${dl.tier}！`, '#e2e8f0', 15);
      addLog(`🌫️ 【惊惧迷雾晋升 Lv.${dl.tier}！】迷雾秘宝已在脚下爆出！`, '#e2e8f0');
    }
  }
}

function updateLeagueEncounters(dt) {
  const hud = document.getElementById('leagueEventHud');
  if (STATE.zone.type !== 'map') {
    if (hud) hud.style.display = 'none';
    return;
  }

  if (!Array.isArray(STATE.zone.breaches)) STATE.zone.breaches = [];
  const bonus = STATE.zone.atlasBonus || getAtlasTreeBonuses();

  for (let i = STATE.zone.breaches.length - 1; i >= 0; i--) {
    const br = STATE.zone.breaches[i];
    br.age = (br.age || 0) + dt;
    br.timer -= dt;

    // Monotonic expansion based on br.age; ONLY collapses in final 2.2s when timer runs out
    if (br.timer > 2.2) {
      br.closingStartR = null;
      const expandedR = Math.min(br.maxRadius, 65 + br.age * 52);
      br.radius = Math.max(br.radius || 65, expandedR);
    } else {
      if (br.closingStartR === null || br.closingStartR === undefined) {
        br.closingStartR = Math.max(65, br.radius || br.maxRadius);
      }
      br.radius = Math.max(12, br.closingStartR * Math.max(0, br.timer / 2.2));
    }

    br.spawnCd -= dt;
    if (br.spawnCd <= 0 && br.timer > 1.8 && STATE.monsters.length < 85) {
      br.spawnCd = Math.max(0.55, 1.25 / (1 + (bonus.breachDensity || 0) / 100));
      const lv = STATE.zone.level || 72;
      const pack = generateDungeonMonsters(lv, 3, (STATE.zone.monsterMore || 1) * 1.15, false);
      pack.pop(); // drop map boss from mini pack
      pack.forEach(mob => {
        const a = Math.random() * Math.PI * 2;
        const r = Math.max(40, br.radius * (0.45 + Math.random() * 0.45));
        mob.x = clampArena(br.x + Math.cos(a) * r);
        mob.y = clampArena(br.y + Math.sin(a) * r);
        mob.name = '🟣裂隙·' + mob.name.replace(/^★稀有·|^魔法·/, '');
        mob.color = mob.isRare ? '#f0abfc' : '#a855f7';
        mob.isBreachMob = true;
        mob.breachUid = br.uid;
        STATE.monsters.push(mob);
      });
    }
    if (!br.bossSpawned && br.age >= 5.5) {
      br.bossSpawned = true;
      const lv = STATE.zone.level || 72;
      const scaleHp = Math.pow(1.09, Math.max(0, lv - 65));
      STATE.monsters.push({
        id: nextUid(), name: '☠ 紫晶裂隙领主 · 托尔之影', affixLabel: '【裂隙统帅·高阶暗金掉落】',
        elem: '混沌', x: clampArena(br.x + 80), y: clampArena(br.y - 60), radius: 28,
        hp: Math.round(42000 * scaleHp), maxHp: Math.round(42000 * scaleHp),
        dmg: Math.round(92 * Math.pow(1.03, Math.max(0, lv - 65))), spd: 112,
        isBoss: false, isRare: true, isBreachMob: true, isBreachBoss: true, breachUid: br.uid,
        stagger: 0, staggerMax: 420, stunnedTimer: 0, atkCd: 1.0,
        chillTimer: 0, shockTimer: 0, curseTimer: 0, bleedStacks: 0, bleedTimer: 0,
        color: '#e879f9'
      });
      addRingVisual(br.x, br.y, 240, '#e879f9', 0.48);
      addLog('🟣 【紫晶裂隙领主现身！】击败托尔之影可必得传奇暗金与额外庆典徽记！', '#f0abfc');
    }
    if (br.timer <= 0) {
      STATE.atlas.breachClears = (STATE.atlas.breachClears || 0) + 1;
      const rewardCoins = 3 + Math.min(8, Math.floor(br.kills / 5));
      STATE.eventCoins += rewardCoins;
      spawnMonsterLoot({ x: br.x, y: br.y, isBoss: br.kills >= 12, isRare: true });
      if (typeof SOUND_ENGINE !== 'undefined') SOUND_ENGINE.chime('unique');
      addLog(`🟣 【紫晶裂隙净化完成！】共斩杀 ${br.kills} 只裂隙恶魔，额外奖励 +${rewardCoins} 庆典徽记与通货爆装！`, '#d8b4fe');
      STATE.zone.breaches.splice(i, 1);
    }
  }

  // Update League Live HUD Pill
  const dl = STATE.zone.delirium;
  if (hud) {
    const parts = [];
    if (STATE.zone.breaches.length === 1) {
      const b = STATE.zone.breaches[0];
      parts.push(`<span class="league-pill breach">🟣 紫晶裂隙开启中 · 剩余 <b>${b.timer.toFixed(1)}s</b> · 斩杀 ${b.kills}</span>`);
    } else if (STATE.zone.breaches.length > 1) {
      const maxT = Math.max(...STATE.zone.breaches.map(b => b.timer));
      const totK = STATE.zone.breaches.reduce((s, b) => s + b.kills, 0);
      parts.push(`<span class="league-pill breach">🟣 紫晶裂隙 ×${STATE.zone.breaches.length} 同时开启 · 最长剩余 <b>${maxT.toFixed(1)}s</b> · 总斩杀 ${totK}</span>`);
    }
    if (dl && dl.active) {
      const pct = dl.tier >= dl.maxTier ? 100 : Math.min(100, Math.round((dl.progress / Math.max(1, dl.goal)) * 100));
      parts.push(`<span class="league-pill delirium">🌫️ 惊惧迷雾 · 奖励阶位 <b>Lv.${dl.tier}/${dl.maxTier}</b> (${pct}%)</span>`);
    }
    if (parts.length > 0) {
      hud.style.display = 'flex';
      hud.innerHTML = parts.join('');
    } else {
      hud.style.display = 'none';
    }
  }
}

const _v4UpdatePersistForLeague = updatePersistentBdEntities;
updatePersistentBdEntities = function(dt) {
  updateLeagueEncounters(dt);
  _v4UpdatePersistForLeague(dt);
};

// 6. Floating Gear Comparison Tooltip (Diablo / PoE Style)
function findItemByUidAnywhere(uid) {
  if (!uid) return null;
  const bagIt = STATE.bag.find(i => i && i.uid === uid);
  if (bagIt) return { item: bagIt, isEquipped: false };
  for (const k of Object.keys(STATE.equipment)) {
    const eq = STATE.equipment[k];
    if (eq && eq.uid === uid) return { item: eq, isEquipped: true, eqSlot: k };
  }
  return null;
}

function summarizeItemPowerMetrics(it) {
  if (!it) return null;
  const qMult = 1 + (((it.quality || 0) + (it.bonusQuality || 0)) / 100);
  const bs = it.baseStat || {};
  const ms = it.modStats || {};
  const atkAvg = Math.round((((bs.atkMin || 0) + (bs.atkMax || 0)) * 0.5 * qMult) + (((ms.atkMin || 0) + (ms.atkMax || 0)) * 0.5));
  const spellAvg = Math.round((((bs.spellMin || 0) + (bs.spellMax || 0)) * 0.5 * qMult) + (((ms.spellMin || 0) + (ms.spellMax || 0)) * 0.5));
  const hp = Math.round((bs.hp || 0) + (ms.hp || 0));
  const es = Math.round((bs.es || 0) * qMult + (ms.es || 0));
  const armor = Math.round((bs.armor || 0) * qMult + (ms.armor || 0));
  const evasion = Math.round((bs.evasion || 0) * qMult + (ms.evasion || 0));
  const resAll = Math.round((bs.resAll || 0) + (ms.resAll || 0));
  const incDmg = Math.round(ms.incDmg || 0);
  const spd = Math.round((ms.atkSpd || 0) + (ms.castSpd || 0));
  return { atkAvg, spellAvg, hp, es, armor, evasion, resAll, incDmg, spd };
}

function renderSingleTooltipCard(it, badgeLabel, diffHtml = '') {
  const qTot = (it.quality || 0) + (it.bonusQuality || 0);
  const rarCol = it.rarity === 'unique' ? '#fb923c' : it.rarity === 'legendary' ? '#ff5436' : it.rarity === 'rare' ? '#fde047' : it.rarity === 'magic' ? '#60a5fa' : '#cbd5e1';
  const slotObj = EQUIP_SLOTS.find(s => s.key === it.slot);
  return `
    <div class="gct-card" style="border-color:${rarCol};">
      <div class="gct-head" style="border-bottom-color:${rarCol}66;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <span style="font-weight:900;color:${rarCol};font-size:12.5px;">${it.ico} ${it.name}</span>
          <span class="gct-badge">${badgeLabel}</span>
        </div>
        <div style="font-size:10.5px;color:#94a3b8;margin-top:2px;">${slotObj ? slotObj.name : it.slot} · iLvl.${it.ilvl || 75}${qTot > 0 ? ` · 品质 +${qTot}%` : ''}${it.corrupted ? ' · <span style="color:#ef4444;">已腐化</span>' : ''}</div>
      </div>
      <div class="gct-body">
        ${(it.affixes || []).slice(0, 7).map(a => `<div>• ${a}</div>`).join('') || '<div style="color:#94a3b8;">• 白板底材</div>'}
        ${it.uniqueEffect ? `<div style="margin-top:5px;padding:4px 6px;border-radius:4px;background:rgba(249,115,22,0.16);color:#fdba74;font-size:10.5px;">🌟 ${it.uniqueEffect}</div>` : ''}
        ${diffHtml}
      </div>
    </div>
  `;
}

function showGearCompareTooltip(uid, ev) {
  const tip = document.getElementById('gearCompareTooltip');
  if (!tip) return;
  const found = findItemByUidAnywhere(uid);
  if (!found || !found.item) { tip.style.display = 'none'; return; }
  const it = found.item;
  const eqSlotKey = (it.slot === 'ring1' || it.slot === 'ring2') ? (STATE.equipment.ring1 ? 'ring1' : 'ring2') : it.slot;
  const equipped = !found.isEquipped ? STATE.equipment[eqSlotKey] : null;

  let diffHtml = '';
  if (equipped && equipped.uid !== it.uid) {
    const mNew = summarizeItemPowerMetrics(it);
    const mOld = summarizeItemPowerMetrics(equipped);
    const rows = [
      ['攻击点伤', mNew.atkAvg - mOld.atkAvg],
      ['法术点伤', mNew.spellAvg - mOld.spellAvg],
      ['全伤%', mNew.incDmg - mOld.incDmg],
      ['最大生命', mNew.hp - mOld.hp],
      ['能量护盾', mNew.es - mOld.es],
      ['护甲', mNew.armor - mOld.armor],
      ['闪避', mNew.evasion - mOld.evasion],
      ['全抗%', mNew.resAll - mOld.resAll],
      ['攻施速%', mNew.spd - mOld.spd]
    ].filter(r => r[1] !== 0);
    if (rows.length > 0) {
      diffHtml = `<div class="gct-diff">${rows.map(([lbl, d]) =>
        `<span style="color:${d > 0 ? '#4ade80' : '#f87171'};">${lbl} ${d > 0 ? '▲+' + d : '▼' + d}</span>`
      ).join('')}</div>`;
    }
  }

  let html = renderSingleTooltipCard(it, found.isEquipped ? '已穿戴' : '待对比', diffHtml);
  if (equipped && equipped.uid !== it.uid) {
    html += renderSingleTooltipCard(equipped, '当前装备');
  }
  tip.innerHTML = html;
  tip.style.display = 'flex';
  moveGearCompareTooltip(ev);
}

function moveGearCompareTooltip(ev) {
  const tip = document.getElementById('gearCompareTooltip');
  if (!tip || tip.style.display === 'none' || !ev) return;
  const pad = 16;
  const tw = tip.offsetWidth || 440;
  const th = tip.offsetHeight || 220;
  let x = ev.clientX + pad;
  let y = ev.clientY + pad;
  if (x + tw > window.innerWidth - 10) x = Math.max(10, ev.clientX - tw - pad);
  if (y + th > window.innerHeight - 10) y = Math.max(10, window.innerHeight - th - 10);
  tip.style.left = x + 'px';
  tip.style.top = y + 'px';
}

function hideGearCompareTooltip() {
  const tip = document.getElementById('gearCompareTooltip');
  if (tip) tip.style.display = 'none';
}

// Ensure tooltips hide when closing panels
const _v4CloseAllPanels = closeAllPanels;
closeAllPanels = function() {
  hideGearCompareTooltip();
  _v4CloseAllPanels();
};
