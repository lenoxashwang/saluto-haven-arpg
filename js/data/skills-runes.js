// 36 Active Skills (108 Awakening Morphs), 33 Link/Trigger Runes, Sacred Runestones & 37-Cell Axial Hex Grid

const ACTIVE_SKILLS = {
 whirlwind: {
 id: 'whirlwind', name: '旋风斩', ico: '🌪', tags: ['攻击','近战','范围','物理','持续引导'],
 baseDmg: [26, 42], cd: 0.16, mana: 5, radius: 118, staggerMult: 1.15, color: '#f59e0b',
 desc: '高速旋转挥砍周围敌人，移动中可无缝施放，绝佳的暴击时施放(CoC)触发载体。',
 awakenings: {
 source: { name: '源初·真空飓风', desc: '旋风斩范围扩大 +38%，自动牵引周围210码敌人向中心聚拢，总伤害 ×1.22', radMult: 1.38, pull: true, more: 1.22 },
 verity: { name: '真理·极寒剑刃风暴', desc: '100%物理转冰霜伤害，基础暴击率 +3.5%，攻速 ×1.25（极配CoC冰霜新星）', conv: 'cold', baseCrit: 3.5, spdMult: 1.25, more: 1.18 },
 transcend: { name: '超越·猩红撕裂旋风', desc: '每3次旋转向外发射6道穿透血刃投射物，附加100%流血几率，总伤害 ×1.32', blades: 6, bleed: true, more: 1.32 }
 }
 },
 frostNova: {
 id: 'frostNova', name: '冰霜新星', ico: '❄', tags: ['法术','范围','冰霜'],
 baseDmg: [54, 86], cd: 0.48, mana: 14, radius: 155, staggerMult: 1.35, color: '#38bdf8',
 desc: '以自身或触发目标为中心爆发凛冬冰环，造成冰霜范围伤害并施加冰缓与冻结积累。',
 awakenings: {
 source: { name: '源初·双重余震冰环', desc: '冰霜新星0.22秒后自动在原地二次爆发（造成65%伤害），冰缓效果翻倍', echoNova: 0.65, more: 1.16 },
 verity: { name: '真理·无界绝对零度', desc: '取消施法停顿，暴击伤害 +55%，穿透 15% 冰霜抗性', critMulti: 55, pen: 15, more: 1.26 },
 transcend: { name: '超越·星辰冰暴矩阵', desc: '新星在鼠标位置定向绽放并留下3秒极寒漩涡持续造成每秒80%冰伤', atCursor: true, vortex: true, more: 1.30 }
 }
 },
 leapSlam: {
 id: 'leapSlam', name: '混沌跃击', ico: '🔨', tags: ['攻击','近战','范围','位移','物理','混沌'],
 baseDmg: [78, 124], cd: 0.72, mana: 16, radius: 142, staggerMult: 1.85, color: '#a855f7',
 desc: '腾空跃向目标地点重砸地面，造成巨额范围震波与高额首领破韧值。',
 awakenings: {
 source: { name: '源初·余震裂地三连', desc: '落地引发3圈递进混沌余震波，首领破韧效率 +45%，总伤害 ×1.25', aftershock: true, stag: 1.45, more: 1.25 },
 verity: { name: '真理·千力深渊重锤', desc: '每50点力量额外提供 +6% 跃击总伤害，范围 +28%', strScale: true, radMult: 1.28, more: 1.20 },
 transcend: { name: '超越·虚空瞬狱连跳', desc: '冷却缩短 40%，落地召唤4颗追踪混沌怨灵弹轰击精英', cdMult: 0.60, spirits: 4, more: 1.28 }
 }
 },
 arc: {
 id: 'arc', name: '连环闪电弧', ico: '⚡', tags: ['法术','闪电','连锁'],
 baseDmg: [22, 148], cd: 0.36, mana: 13, chains: 6, staggerMult: 1.10, color: '#60a5fa',
 desc: '释放高压电弧在多名敌人间自动弹射连锁，每剩余1次连锁提供 15% 更多伤害。',
 awakenings: {
 source: { name: '源初·万钧雷网', desc: '连锁次数 +4，电弧可分叉同时弹射2名副目标，清图效率质变', extraChain: 4, fork: true, more: 1.20 },
 verity: { name: '真理·神罚单点聚焦', desc: '对单一首领目标时所有剩余连锁折算为额外 +45% 总伤害与 +20% 感电效果', bossFocus: 1.45, more: 1.24 },
 transcend: { name: '超越·球状雷暴电弧', desc: '施放时额外发射一颗缓慢推进的雷暴球，沿途持续对周围释放小电弧', orb: true, more: 1.28 }
 }
 },
 multishot: {
 id: 'multishot', name: '多重穿云箭', ico: '🏹', tags: ['攻击','投射物','物理','冰霜'],
 baseDmg: [42, 72], cd: 0.28, mana: 10, projCount: 7, staggerMult: 1.05, color: '#34d399',
 desc: '呈扇形齐射7支高速羽箭覆盖前方大片区域，高敏捷与投射物词缀收益极高。',
 awakenings: {
 source: { name: '源初·漫天箭幕', desc: '额外发射 +5 支箭矢且自带 +2 穿透，扇形覆盖全场', extraProj: 5, pierce: 2, more: 1.18 },
 verity: { name: '真理·猎鹰狙杀散射', desc: '同一轮多支箭矢可散射重叠命中大型首领（霰弹效应45%），暴击率 +2.5%', shotgun: true, baseCrit: 2.5, more: 1.28 },
 transcend: { name: '超越·幻影弓手齐射', desc: '每次射击唤出背后恶月幻影射手同步追射一轮冰雷穿云箭', mirage: true, more: 1.34 }
 }
 },
 fireball: {
 id: 'fireball', name: '炎狱火球', ico: '🔥', tags: ['法术','投射物','范围','火焰'],
 baseDmg: [64, 102], cd: 0.34, mana: 12, projCount: 1, radius: 88, staggerMult: 1.25, color: '#fb7185',
 desc: '发射炽烈火球，命中敌人时发生大范围烈焰爆破并施加高额点燃灼烧。',
 awakenings: {
 source: { name: '源初·三连阳炎弹', desc: '基础额外发射 +2 颗火球，爆炸半径扩大 +32%', extraProj: 2, radMult: 1.32, more: 1.20 },
 verity: { name: '真理·黑炎熔核', desc: '50%火焰转混沌伤害，点燃可叠加3层且无视敌人火抗上限', convChaos: 0.5, more: 1.32 },
 transcend: { name: '超越·陨星天降火雨', desc: '火球爆破后在原地召唤一颗天外陨石二次轰击（造成90%范围火伤）', meteor: true, more: 1.30 }
 }
 },
 toxicRain: {
 id: 'toxicRain', name: '剧毒孢子箭雨', ico: '🧪', tags: ['攻击','投射物','范围','混沌','持续'],
 baseDmg: [38, 62], cd: 0.35, mana: 11, radius: 125, staggerMult: 1.15, color: '#4ade80',
 desc: '向空中抛射毒箭，落下生成剧毒藤蔓孢子减速敌人并造成可无限叠加的混沌腐蚀伤害，1秒后孢子爆裂。',
 awakenings: {
 source: { name: '源初·腐化荆棘丛林', desc: '孢子覆盖半径 +35%，减速高达 45%，持续时间延长至 3.2 秒', radMult: 1.35, more: 1.24 },
 verity: { name: '真理·瞬爆瘟疫孢荚', desc: '孢子落地立即引爆并传染周围敌人，混沌击中与毒伤总增幅 ×1.35', instantPod: true, more: 1.35 },
 transcend: { name: '超越·凋零毒卫图腾', desc: '每第3次施放在目标点竖立一座凋零毒塔，自动喷射毒刺协同攻击', totem: true, more: 1.28 }
 }
 },
 bladeVortex: {
 id: 'bladeVortex', name: '飞刃风暴', ico: '🗡', tags: ['法术','范围','物理','持续'],
 baseDmg: [30, 50], cd: 0.42, mana: 14, radius: 128, staggerMult: 1.20, color: '#cbd5e1',
 desc: '凝聚最多10层环绕周身的无形利刃，每秒高频切割周围所有敌人，每层提高切割频率与暴击率。',
 awakenings: {
 source: { name: '源初·二十重千刃领域', desc: '单次施放直接获得3层刀阵，上限提升至15层，环绕半径 +30%', radMult: 1.30, more: 1.26 },
 verity: { name: '真理·三元棱光飞刃', desc: '物理伤害随机获得 45% 额外火焰/冰霜/闪电伤害，暴击伤害 +40%', triGain: 0.45, more: 1.28 },
 transcend: { name: '超越·御剑飞仙齐射', desc: '满层时自动向最近精英/首领射出追踪御剑造成爆发穿刺伤害', autoLaunch: true, more: 1.34 }
 }
 },
 earthshatter: {
 id: 'earthshatter', name: '先祖裂地战锤', ico: '🌋', tags: ['攻击','近战','范围','火焰','物理'],
 baseDmg: [92, 146], cd: 0.65, mana: 18, radius: 150, staggerMult: 2.10, color: '#f97316',
 desc: '重锤大地掀起5道熔岩裂隙与岩柱，专精打断降临突袭巨型首领破韧条的破阵神技！',
 awakenings: {
 source: { name: '源初·八荒震地岩柱', desc: '裂隙增至8道，翻滚或跃击经过时自动引爆全部岩柱造成二次巨额伤害', spikes: 8, more: 1.28 },
 verity: { name: '真理·熔火破城重击', desc: '100%物理转火焰，对首领破韧削减倍率额外 ×1.60，穿透18%火抗', conv: 'fire', stag: 1.60, more: 1.26 },
 transcend: { name: '超越·先祖战魂合击', desc: '每次挥锤召唤两名不朽先祖战魂在两侧同步重击地面', ancestors: 2, more: 1.38 }
 }
 }
};

const SUPPORT_RUNES = {
 coc: { id: 'coc', name: '暴击时施放 (CoC)', ico: '⚡', type: 'trigger', more: 1.08, manaMult: 1.20, desc: '连接的主动攻击暴击时，自动无消耗触发相邻连接的法术符文（内置冷却0.15s）。',
 awk: { source: '免除魔力消耗倍率(×1.00)，触发法术范围+20%', verity: 'CoC内置触发冷却缩减至0.10s，触发法术总伤×1.18', transcend: '连接的攻击与法术符文等级+1，暴击率+2%' } },
 coh: { id: 'coh', name: '击中附加印记 (CoH)', ico: '👁', type: 'trigger', more: 1.14, manaMult: 1.10, desc: '击中敌人自动施加【绝望/元素要害/刺客印记】，令敌人承受伤害提高18%且易暴击。',
 awk: { source: '印记对首领效果不衰减且免蓝耗惩罚', verity: '印记额外削减敌人15%全抗性', transcend: '击杀受印记敌人回复2%生命与能量护盾，等级+1' } },
 gmp: { id: 'gmp', name: '高阶多重投射', ico: '🔱', type: 'support', extraProj: 4, more: 0.86, manaMult: 1.30, desc: '投射物数量 +4，投射物总伤害 ×0.86。',
 awk: { source: '魔力倍率降至×1.00，投射物速度+30%', verity: '移除总伤惩罚反变为总伤×1.10，额外投射物+5', transcend: '连接主动符文等级+1，额外+1穿透' } },
 conc: { id: 'conc', name: '集中效应', ico: '🎯', type: 'support', areaMult: 0.78, more: 1.36, manaMult: 1.25, desc: '范围技能总伤害 ×1.36，范围半径 ×0.78。',
 awk: { source: '魔力倍率×1.00，范围缩减惩罚减半', verity: '范围总伤害提升至 ×1.48', transcend: '主动符文等级+1，对首领破韧效率+25%' } },
 incArea: { id: 'incArea', name: '增大范围', ico: '🌐', type: 'support', areaMult: 1.38, more: 1.12, manaMult: 1.20, desc: '技能范围半径扩大 +38%，总伤害 ×1.12。',
 awk: { source: '魔力倍率×1.00，范围扩大提升至+52%', verity: '范围总伤害提升至 ×1.24', transcend: '主动符文等级+1，移动速度+6%' } },
 eleFocus: { id: 'eleFocus', name: '元素集中', ico: '💠', type: 'support', more: 1.34, eleOnly: true, manaMult: 1.20, desc: '元素总伤害 ×1.34。',
 awk: { source: '魔力倍率×1.00，全元素抗性穿透+6%', verity: '元素总伤害提升至 ×1.46', transcend: '主动符文等级+1，保留异常状态施加能力' } },
 pierce: { id: 'pierce', name: '穿透辅助', ico: '🏹', type: 'support', pierce: 3, more: 1.20, manaMult: 1.15, desc: '投射物穿透 +3 名敌人，总伤害 ×1.20。',
 awk: { source: '魔力倍率×1.00，穿透+5', verity: '总伤害提升至 ×1.30', transcend: '主动符文等级+1，首领破韧+18%' } },
 fasterAtk: { id: 'fasterAtk', name: '极速攻施', ico: '⏩', type: 'support', spdMult: 1.28, more: 1.10, manaMult: 1.15, desc: '攻击与施法速度 ×1.28，总伤害 ×1.10。',
 awk: { source: '魔力倍率×1.00，攻施速度提升至×1.36', verity: '总伤害提升至 ×1.20', transcend: '主动符文等级+1，冷却恢复+12%' } },
 spellEcho: { id: 'spellEcho', name: '施法回响', ico: '🔁', type: 'support', echo: true, spdMult: 1.22, more: 1.22, manaMult: 1.30, desc: '法术技能额外回响重复释放一次，施法速度与总伤显著提升。',
 awk: { source: '魔力倍率×1.00', verity: '回响二次释放造成额外30%更多伤害', transcend: '主动符文等级+1，施法移速无损' } },
 lifeLeech: { id: 'lifeLeech', name: '生命护盾偷取', ico: '🩸', type: 'support', leech: 0.035, more: 1.14, manaMult: 1.10, desc: '击中伤害的 3.5% 偷取为生命（配合灵能护盾可偷取能量护盾），总伤害 ×1.14。',
 awk: { source: '魔力倍率×1.00，偷取率升至5%', verity: '满血或满盾时总伤害 ×1.28', transcend: '主动符文等级+1，击杀瞬回3%生命/护盾' } },
 critDmg: { id: 'critDmg', name: '暴击伤害增幅', ico: '💥', type: 'support', critChance: 2.0, critMulti: 58, more: 1.12, manaMult: 1.20, desc: '基础暴击率 +2.0%，暴击伤害加成 +58%。',
 awk: { source: '魔力倍率×1.00，基础暴击率+3.2%', verity: '暴击伤害加成提升至 +85%', transcend: '主动符文等级+1，暴击穿透8%全抗' } },
 addedCold: { id: 'addedCold', name: '附加冰霜点伤', ico: '🧊', type: 'support', flatEle: [24, 40], eleType: 'cold', more: 1.16, manaMult: 1.15, desc: '为连接技能附加 24~40 冰霜基础点伤，总伤害 ×1.16。',
 awk: { source: '魔力倍率×1.00，冰缓效果+30%', verity: '附加点伤翻倍(48~80)', transcend: '主动符文等级+1，穿透10%冰抗' } },
 addedChaos: { id: 'addedChaos', name: '附加混沌点伤', ico: '🟣', type: 'support', flatEle: [28, 46], eleType: 'chaos', more: 1.18, manaMult: 1.20, desc: '为连接技能附加 28~46 混沌基础点伤，总伤害 ×1.18。',
 awk: { source: '魔力倍率×1.00，+15%混沌抗性穿透', verity: '附加混沌点伤翻倍(56~92)', transcend: '主动符文等级+1，附带枯萎易伤' } },
 brutality: { id: 'brutality', name: '残暴破阵', ico: '🪓', type: 'support', more: 1.38, staggerBonus: 0.35, manaMult: 1.20, desc: '总伤害 ×1.38，对巨型首领破韧值额外 +35%。',
 awk: { source: '魔力倍率×1.00，破韧值+55%', verity: '总伤害提升至 ×1.50', transcend: '主动符文等级+1，处决10%生命以下非突袭敌人' } }
};

const SACRED_RUNESTONES = {
 magrothStone: { id: 'magrothStone', name: '玛格罗斯·陨星神圣阵列石', ico: '☄️', color: '#f97316', more: 1.28, desc: '【降临突袭限定】相邻主动符文总伤害 ×1.28（无蓝耗惩罚），暴击时天降熔岩陨石且破韧 +25%。' },
 vilamStone: { id: 'vilamStone', name: '维拉姆·虚空织命阵列石', ico: '🌌', color: '#c084fc', more: 1.26, desc: '【降临突袭限定】相邻主动符文总伤害 ×1.26，冷却恢复速度 +22%，额外获得 15% 伤害为混沌伤害。' },
 celeneStone: { id: 'celeneStone', name: '塞勒涅·星穹凛冬阵列石', ico: '❄️', color: '#38bdf8', more: 1.29, desc: '【降临突袭限定】相邻主动符文总伤害 ×1.29，暴击率 +5%，全抗性穿透 +12%，暴击触发寒星冰爆冰缓敌人。' },
 karthusStone: { id: 'karthusStone', name: '卡尔萨斯·蚀日魔龙阵列石', ico: '🐲', color: '#f43f5e', more: 1.31, desc: '【降临突袭限定】相邻主动符文总伤害 ×1.31，生命/护盾偷取 +1.5%，破韧 +20%，并附带 12% 终结斩杀线！' },
 serpensStone: { id: 'serpensStone', name: '混沌主宰·十二神威符石', ico: '🐉', color: '#38bdf8', more: 1.32, desc: '【深渊/庆典限定】相邻主动符文等级 +2，总伤害 ×1.32，全抗性穿透 +10%。' },
 genesisStone: { id: 'genesisStone', name: '创世六合·极意阵列石', ico: '👑', color: '#fde047', more: 1.35, desc: '【终局至宝】相邻主动符文总伤害 ×1.35，攻施速度 +16%，生命与护盾击中回复 +18。' }
};

// Build 37-Cell Axial Hex Grid (radius = 3 => 1 + 6 + 12 + 18 = 37 cells)
const HEX_CELLS = [];
(function initHexGrid() {
 const R = 3;
 let idx = 0;
 for (let q = -R; q <= R; q++) {
 const r1 = Math.max(-R, -q - R);
 const r2 = Math.min(R, -q + R);
 for (let r = r1; r <= r2; r++) {
 const dist = (Math.abs(q) + Math.abs(q + r) + Math.abs(r)) / 2;
 HEX_CELLS.push({ idx: idx++, q, r, dist, isOuter: dist === 3 });
 }
 }
})();

function areHexNeighbors(a, b) {
 const dq = a.q - b.q, dr = a.r - b.r;
 return (dq === 1 && dr === 0) || (dq === -1 && dr === 0) ||
 (dq === 0 && dr === 1) || (dq === 0 && dr === -1) ||
 (dq === 1 && dr === -1) || (dq === -1 && dr === 1);
}

Object.assign(ACTIVE_SKILLS, {
 summonArmy: {
 id: 'summonArmy', name: '唤灵死灵大军', ico: '💀', tags: ['法术','召唤','死灵','物理','冰霜'],
 baseDmg: [46, 76], cd: 0.55, mana: 15, radius: 220, staggerMult: 1.30, color: '#4ade80',
 desc: '统御萨鲁托亡者军团！召唤持久驻场的2.5D重装骷髅武士与霜火死灵法师（默认上限6只），自动索敌围剿并吸引火力；再次施放为全体召唤物注入狂暴嗜血号令！',
 awakenings: {
 source: { name: '源初·十重亡者军团', desc: '召唤物最大数量上限额外 +4（可达10+大军），召唤物攻速与移速 +32%', extraMinions: 4, more: 1.24 },
 verity: { name: '真理·幽冥奥术魔导师', desc: '全部骷髅进化为远程齐射幽冥魔导师，发射穿透寒冰魂火弹，总伤害 ×1.34', mageMode: true, more: 1.34 },
 transcend: { name: '超越·骸骨泰坦统帅', desc: '额外统御1尊巨型骸骨泰坦，每次重击引发死灵震波并嘲讽首领，破韧 ×1.55', golemLord: true, more: 1.36 }
 }
 },
 ancestralTotem: {
 id: 'ancestralTotem', name: '先祖攻城图腾', ico: '🗿', tags: ['图腾','攻击','范围','火焰','投射物'],
 baseDmg: [58, 96], cd: 0.48, mana: 14, radius: 165, staggerMult: 1.55, color: '#fb923c',
 desc: '在目标位置竖立持久作战的2.5D先祖重锤/弩炮图腾（默认上限3座，点亮【先祖魂约】+圣宗可达6座！），自动高频轰击范围内敌人！',
 awakenings: {
 source: { name: '源初·多重箭塔连弩阵', desc: '单次施放同时竖立2座图腾，图腾最大上限 +1，切换为远程穿透烈焰弩炮形态', ballista: true, extraTotem: 1, more: 1.24 },
 verity: { name: '真理·震地熔岩巨柱', desc: '图腾重锤范围扩大 +35%，对首领破韧倍率 ×1.50，总伤害 ×1.32', radMult: 1.35, stag: 1.50, more: 1.32 },
 transcend: { name: '超越·先祖雷霆链网', desc: '各座图腾与玩家之间自动连结高压灼热光束切割沿途一切敌人，总伤 ×1.35', beamLink: true, more: 1.35 }
 }
 },
 righteousFire: {
 id: 'righteousFire', name: '神圣正义之火', ico: '☀️', tags: ['法术','范围','火焰','持续','光环'],
 baseDmg: [42, 68], cd: 0.35, mana: 8, radius: 168, staggerMult: 1.20, color: '#f97316',
 desc: '【流放之路经典走路模拟器】开启/爆发环绕周身的不灭日冕火环！将自身最大生命与能量护盾的 35% 转化为每秒高频范围灼烧伤害，开启期间全部法术额外总伤 ×1.28！',
 awakenings: {
 source: { name: '源初·无界耀斑日冕', desc: '正义之火燃烧光环半径扩大 +42%，每秒附带神圣生命再生 +3.5%', radMult: 1.42, more: 1.25 },
 verity: { name: '真理·血盾熔炉超载', desc: '自身最大生命与护盾附加燃烧倍率提高 +45%，穿透 20% 火焰抗性', hpScale: 1.45, pen: 20, more: 1.34 },
 transcend: { name: '超越·神罚阳炎新星', desc: '行走灼烧每1.2秒自动向外迸发一圈阳炎爆破环，移动速度 +18%', pulseNova: true, more: 1.32 }
 }
 },
 flickerStrike: {
 id: 'flickerStrike', name: '狂怒闪现打击', ico: '⚔️', tags: ['攻击','近战','位移','物理','闪电'],
 baseDmg: [76, 128], cd: 0.20, mana: 9, radius: 115, staggerMult: 1.40, color: '#fde047',
 desc: '【流放极致爽感瞬移斩】瞬间化作残影闪现至索敌怪物身后连续次元斩击！暴击或击杀自动续杯狂怒球重置冷却，松手前全屏乱舞瞬杀！',
 awakenings: {
 source: { name: '源初·八方残影连斩', desc: '单次闪现额外拉出3道幻影剑气同时斩击周围3名敌人，范围 +30%', splash: 3, radMult: 1.30, more: 1.26 },
 verity: { name: '真理·雷神电光一闪', desc: '100%物理转闪电伤害，基础暴击率 +2.8%，暴击伤害 +55%', critMulti: 55, baseCrit: 2.8, more: 1.34 },
 transcend: { name: '超越·无尽狂怒瞬狱杀', desc: '闪现期间获得30%伤害减免，每第4斩召唤天谴次元剑阵，总伤 ×1.38', dr: 0.30, more: 1.38 }
 }
 },
 stormBrand: {
 id: 'stormBrand', name: '奥术风暴烙印', ico: '🔯', tags: ['法术','闪电','连锁','范围','烙印'],
 baseDmg: [36, 66], cd: 0.32, mana: 11, radius: 150, staggerMult: 1.25, color: '#38bdf8',
 desc: '投射最多5枚自动吸附在敌人头顶的奥术雷霆烙印，每0.35秒自动电击宿主并弹射周围怪物；宿主死亡后烙印自动跳跃吸附下一名目标！',
 awakenings: {
 source: { name: '源初·七曜星辰烙印', desc: '最大激活烙印数 +2（共7枚），烙印索敌跳跃半径扩大 +50%', extraBrand: 2, more: 1.26 },
 verity: { name: '真理·超载高压聚变', desc: '同一首领可同时吸附3枚风暴烙印叠加轰击，暴击穿透 18% 电抗', multiAttach: 3, pen: 18, more: 1.35 },
 transcend: { name: '超越·召回万雷天牢', desc: '施放时自动召回全场烙印引发一次全屏连锁雷暴爆破，总伤 ×1.32', recallBurst: true, more: 1.32 }
 }
 }
});

const NEW_22_ACTIVE_SKILLS = {
 shieldThrow: {
 id: 'shieldThrow', name: '灵盾投掷', ico: '🛡', tags: ['攻击','投射物','物理','护盾流'],
 baseDmg: [58, 92], cd: 0.28, mana: 9, projCount: 1, staggerMult: 1.25, color: '#38bdf8',
 desc: '掷出灌注副手盾牌护甲与护盾值的飞盾，命中首名目标后向周围爆裂出6枚追踪盾片！极配【灵盾重装】与【圣盾壁垒辅助】。',
 awakenings: {
 source: { name: '源初·碎盾万钧弹片', desc: '命中爆裂盾片增至10枚且连锁+2，副手防御点伤转化率额外+35%', shards: 10, more: 1.25 },
 verity: { name: '真理·极寒棱镜圣盾', desc: '100%转冰霜伤害，暴击率随盾牌护盾值额外提升+4.5%，总伤×1.28', baseCrit: 4.5, more: 1.28 },
 transcend: { name: '超越·不灭回旋神盾', desc: '飞盾在敌人间弹射5次后自动飞回玩家并回复3%最大护盾', extraChain: 5, more: 1.32 }
 }
 },
 tempestShield: {
 id: 'tempestShield', name: '暴风荆棘圣盾', ico: '⚡', tags: ['法术','闪电','范围','护盾流','荆棘'],
 baseDmg: [62, 108], cd: 0.45, mana: 12, radius: 175, staggerMult: 1.35, color: '#67e8f9',
 desc: '展开雷霆荆棘圣盾领域冲击周围敌人，并在8秒内提高+15%双格挡率，每次格挡自动反击闪电链！极配【极光神盾】与【荆棘反震】。',
 awakenings: {
 source: { name: '源初·百雷反震矩阵', desc: '领域半径+35%，基于总护甲额外附加高额荆棘闪电点伤', radMult: 1.35, more: 1.26 },
 verity: { name: '真理·神恩满格壁垒', desc: '激活期间额外提供+10%双格挡与秒回护盾，总伤×1.24', more: 1.24 },
 transcend: { name: '超越·审判雷暴新星', desc: '施放时额外向四周释放8道穿透雷霆脉冲，破韧效率+45%', stag: 1.45, more: 1.32 }
 }
 },
 reapScythe: {
 id: 'reapScythe', name: '猩红血镰斩', ico: '🩸', tags: ['法术','范围','物理','持续','献祭流'],
 baseDmg: [84, 132], cd: 0.40, mana: 10, radius: 162, staggerMult: 1.40, color: '#e11d48',
 desc: '挥舞巨型鲜血魔镰横扫前方扇形，叠加最多5层【血之代价】（每层独立提高12%血镰总伤害）并造成持续物理流血腐蚀！极配【猩红献祭】与【嗜血祭礼】。',
 awakenings: {
 source: { name: '源初·双月交错血镰', desc: '同时召唤两把交错血镰切割目标中心，范围+30%，总伤×1.28', radMult: 1.30, more: 1.28 },
 verity: { name: '真理·沸血暴君之镰', desc: '根据最大生命值附加巨额物理点伤，暴击伤害+60%', critMulti: 60, more: 1.30 },
 transcend: { name: '超越·死神收割领域', desc: '直接处决18%血线以下非突袭敌人并瞬回8%生命', more: 1.34 }
 }
 },
 manastorm: {
 id: 'manastorm', name: '奥术魔力风暴', ico: '🌀', tags: ['法术','范围','闪电','持续引导','大法师'],
 baseDmg: [56, 98], cd: 0.24, mana: 16, radius: 158, staggerMult: 1.25, color: '#3b82f6',
 desc: '倾泻浩瀚魔力召唤奥术雷云风暴，自动附加最大魔力14%的闪电基础伤害！极配【大魔导师】传奇与【大法师魔力辅助】【引导时施放 CwC】。',
 awakenings: {
 source: { name: '源初·无垠奥术星云', desc: '风暴覆盖半径+42%，持续在地面留下3秒奥术电离场', radMult: 1.42, vortex: true, more: 1.26 },
 verity: { name: '真理·万蓝倾泻超载', desc: '最大魔力点伤转化系数翻倍，穿透16%闪电抗性', pen: 16, more: 1.34 },
 transcend: { name: '超越·天体脉冲坍缩', desc: '引导时自动吸附周围小怪并触发奥术连锁电弧', pull: true, more: 1.30 }
 }
 },
 darkPact: {
 id: 'darkPact', name: '禁忌混沌献祭', ico: '🟣', tags: ['法术','范围','混沌','献祭流'],
 baseDmg: [76, 122], cd: 0.34, mana: 11, radius: 150, staggerMult: 1.30, color: '#a855f7',
 desc: '引爆自身或麾下亡灵仆从周围的禁忌暗能环，基于自身最大生命或仆从数量造成巨额连环混沌爆破！',
 awakenings: {
 source: { name: '源初·亡骨连环暗爆', desc: '同时在最多4只召唤物身旁连锁引爆暗能环，范围+28%', radMult: 1.28, more: 1.32 },
 verity: { name: '真理·血肉深渊共鸣', desc: '最大生命的8%直接附加为基础混沌点伤，穿透15%混沌抗性', pen: 15, more: 1.30 },
 transcend: { name: '超越·虚空噬魂新星', desc: '命中立即偷取护盾与生命并施加枯萎易伤，总伤×1.28', more: 1.28 }
 }
 },
 spectralHelix: {
 id: 'spectralHelix', name: '灵体螺旋飞刃', ico: '🪃', tags: ['攻击','投射物','物理','元素'],
 baseDmg: [52, 88], cd: 0.30, mana: 9, projCount: 2, staggerMult: 1.20, color: '#cbd5e1',
 desc: '投掷沿阿基米德螺旋向外盘旋扩散的幻影巨兵，可对同一大型首领多次切割命中！极配【归返飞弹】与【三相棱光】。',
 awakenings: {
 source: { name: '源初·三星双旋战刃', desc: '每次额外投掷+2把螺旋灵刃，飞行持续时间延长', extraProj: 2, more: 1.25 },
 verity: { name: '真理·三元虹光飞轮', desc: '获得额外50%随机火/冰/电伤害，暴击率+3.0%', baseCrit: 3.0, more: 1.28 },
 transcend: { name: '超越·逆转引力归刃', desc: '飞刃外扩到极点后反向收缩二次绞杀全场，总伤×1.34', more: 1.34 }
 }
 },
 lightningArrow: {
 id: 'lightningArrow', name: '雷霆万钧箭', ico: '🏹', tags: ['攻击','投射物','闪电','连锁'],
 baseDmg: [48, 96], cd: 0.26, mana: 10, projCount: 3, staggerMult: 1.15, color: '#60a5fa',
 desc: '射出缠绕高压雷光的神箭，每支箭命中敌人时额外轰击周围4名敌人并施加高额感电！极配【千敏幻影】与【魔力锻造箭矢】。',
 awakenings: {
 source: { name: '源初·九霄落雷箭阵', desc: '额外发射+3支雷箭，命中落雷额外弹射+3个目标', extraProj: 3, extraChain: 3, more: 1.24 },
 verity: { name: '真理·超导贯日神矢', desc: '每100点敏捷额外附加闪电点伤，穿透15%电抗', pen: 15, more: 1.30 },
 transcend: { name: '超越·天罚风暴箭雨', desc: '射击同时在目标上空降下持续雷暴箭阵，总伤×1.32', more: 1.32 }
 }
 },
 tornadoShot: {
 id: 'tornadoShot', name: '飓风散射神箭', ico: '🌪', tags: ['攻击','投射物','物理','冰霜'],
 baseDmg: [46, 80], cd: 0.27, mana: 11, projCount: 3, staggerMult: 1.15, color: '#34d399',
 desc: '流放之路传奇弓系神技：主箭飞抵鼠标目标点后化作小型飓风，向360度全方向二次爆射8支追踪子箭实现全屏清场与首领霰弹重叠！',
 awakenings: {
 source: { name: '源初·万箭归宗风暴', desc: '主箭+2，二次爆射子箭增至12支且自带穿透+2', extraProj: 2, pierce: 2, more: 1.26 },
 verity: { name: '真理·霜风狙杀散射', desc: '100%转冰霜伤害，子箭精准聚焦首领，暴击伤害+50%', critMulti: 50, more: 1.30 },
 transcend: { name: '超越·双生飓风箭眼', desc: '爆射点留下2秒牵引旋风持续绞杀敌人，总伤×1.32', more: 1.32 }
 }
 },
 iceSpear: {
 id: 'iceSpear', name: '极寒穿透冰矛', ico: '🧊', tags: ['法术','投射物','冰霜'],
 baseDmg: [60, 98], cd: 0.29, mana: 12, projCount: 4, staggerMult: 1.20, color: '#7dd3fc',
 desc: '连发高速极寒冰晶长矛，二阶段飞行暴击率暴增+6%且高额暴击伤害加成，绝佳的CoC/CwC/法术图腾载体！',
 awakenings: {
 source: { name: '源初·连珠暴雨冰枪', desc: '额外齐射+4枚冰矛且全部自带无限穿透', extraProj: 4, pierce: 5, more: 1.24 },
 verity: { name: '真理·碎星极冻神矛', desc: '基础暴击率+4.5%，暴击伤害+75%，穿透15%冰抗', baseCrit: 4.5, critMulti: 75, pen: 15, more: 1.28 },
 transcend: { name: '超越·折返寒冰棱阵', desc: '冰矛飞至尽头自动分裂折返二次贯穿首领', more: 1.34 }
 }
 },
 meteorVolley: {
 id: 'meteorVolley', name: '天火流星齐射', ico: '☄️', tags: ['法术','范围','火焰'],
 baseDmg: [96, 158], cd: 0.56, mana: 16, radius: 148, staggerMult: 1.95, color: '#f97316',
 desc: '恶月十三招牌大法术：撕裂天穹向目标区域连续坠落3颗巨型熔核陨石，造成毁天灭地的范围火伤与超高破韧削减！',
 awakenings: {
 source: { name: '源初·七曜星陨天罚', desc: '坠落陨石增至5颗，覆盖半径扩大+32%', radMult: 1.32, more: 1.28 },
 verity: { name: '真理·灭世黑曜巨星', desc: '融合成单颗超巨型黑炎陨石，破韧效率×1.65，总伤×1.38', stag: 1.65, more: 1.38 },
 transcend: { name: '超越·焦土熔岩火海', desc: '陨石砸落点留下3.5秒熔岩火海持续灼烧敌人', vortex: true, more: 1.30 }
 }
 },
 soulrend: {
 id: 'soulrend', name: '噬魂凋零魔弹', ico: '👻', tags: ['法术','投射物','范围','混沌','持续'],
 baseDmg: [58, 94], cd: 0.32, mana: 12, projCount: 3, staggerMult: 1.15, color: '#c084fc',
 desc: '发射自动拐弯追踪敌人的幽冥噬魂猫灵魔弹，穿过敌人时偷取能量护盾并施加高额混沌腐蚀持续伤害！',
 awakenings: {
 source: { name: '源初·九命冥灵齐奔', desc: '额外发射+4枚追踪噬魂弹，自动穿透全屏目标', extraProj: 4, pierce: 6, more: 1.25 },
 verity: { name: '真理·绝望枯萎侵蚀', desc: '穿透18%混沌抗性，持续腐蚀与直击总伤×1.34', pen: 18, more: 1.34 },
 transcend: { name: '超越·紫炎噬魂新星', desc: '魔弹命中精英或首领时额外绽放噬魂新星回复护盾', more: 1.30 }
 }
 },
 plagueBearer: {
 id: 'plagueBearer', name: '瘟疫使徒毒环', ico: '☣️', tags: ['法术','范围','混沌','持续'],
 baseDmg: [48, 82], cd: 0.45, mana: 10, radius: 165, staggerMult: 1.15, color: '#4ade80',
 desc: '开启环绕周身的恶月瘟疫毒雾光环，移动中自动腐蚀毒杀周围所有怪物，击败中毒敌人会引发连锁瘟疫传染！',
 awakenings: {
 source: { name: '源初·万里腐化瘴气', desc: '毒雾环绕半径扩大+40%，移动速度+12%', radMult: 1.40, more: 1.26 },
 verity: { name: '真理·剧毒神经崩解', desc: '毒环伤害频率翻倍，混沌穿透+16%，总伤×1.34', pen: 16, more: 1.34 },
 transcend: { name: '超越·尸毒连锁爆破', desc: '毒雾内死亡敌人100%触发22%最大生命范围毒爆', more: 1.30 }
 }
 },
 skeletonMages: {
 id: 'skeletonMages', name: '死灵魔导齐射团', ico: '🧙', tags: ['法术','召唤','元素','投射物'],
 baseDmg: [46, 78], cd: 0.65, mana: 18, staggerMult: 1.20, color: '#818cf8',
 desc: '召唤一排精通火焰、冰霜与雷霆齐射的2.5D死灵大魔导师方阵，在远处密集轰炸全场敌人！极配【亡灵统帅】与【亡灵狂噬辅助】。',
 awakenings: {
 source: { name: '源初·十方元素魔导团', desc: '死灵魔导上限+4，每次施法齐射3枚穿透三元魔弹', extraMinions: 4, more: 1.28 },
 verity: { name: '真理·冥火奥术统御', desc: '魔导师继承玩家智力属性增伤，元素穿透+15%', pen: 15, more: 1.32 },
 transcend: { name: '超越·不灭巫妖圣歌', desc: '召唤同时令全体亡灵进入8秒极速嗜血狂暴，总伤×1.34', more: 1.34 }
 }
 },
 carrionGolem: {
 id: 'carrionGolem', name: '腐肉碎骨巨像', ico: '👹', tags: ['法术','召唤','物理','近战'],
 baseDmg: [88, 142], cd: 0.70, mana: 20, radius: 145, staggerMult: 1.75, color: '#f43f5e',
 desc: '召唤并号令狂暴的2.5D腐肉重装巨像冲锋跳劈目标，施放连环骨刺震地波并为全军提供物理点伤光环！',
 awakenings: {
 source: { name: '源初·双生深渊巨像', desc: '可同时统御+2尊腐肉巨像协同跳劈，破韧+40%', extraMinions: 2, stag: 1.40, more: 1.30 },
 verity: { name: '真理·万骸连刺风暴', desc: '巨像横扫范围+35%，每次攻击发射扇形碎骨飞刺', radMult: 1.35, more: 1.32 },
 transcend: { name: '超越·血肉献祭狂化', desc: '巨像体型与总伤害×1.40，为你分担15%击中伤害', more: 1.40 }
 }
 },
 shockwaveTotem: {
 id: 'shockwaveTotem', name: '星界震波图腾', ico: '🗿', tags: ['法术','图腾','范围','物理'],
 baseDmg: [62, 102], cd: 0.48, mana: 15, radius: 155, staggerMult: 1.55, color: '#fbbf24',
 desc: '竖立高频释放360度星界引力震波的圣堂图腾，无需瞄准自动震碎周围怪群并高效削减首领破韧条！极配【先祖炮台】与【多重图腾阵列】。',
 awakenings: {
 source: { name: '源初·双联引力圣柱', desc: '单次直接竖立2座震波图腾且最大上限+1，范围+28%', extraTotem: 1, radMult: 1.28, more: 1.26 },
 verity: { name: '真理·寒星碎冰震波', desc: '100%物理转冰霜伤害，暴击率+3.5%，总伤×1.30', baseCrit: 3.5, more: 1.30 },
 transcend: { name: '超越·天体共鸣脉冲', desc: '多座震波图腾之间形成黄金能量连线持续切割首领', beamLink: true, more: 1.35 }
 }
 },
 glacialTotem: {
 id: 'glacialTotem', name: '冰川刺阵圣柱', ico: '🏔', tags: ['法术','图腾','范围','冰霜'],
 baseDmg: [58, 96], cd: 0.48, mana: 15, radius: 150, staggerMult: 1.45, color: '#38bdf8',
 desc: '竖立凛冬圣柱图腾，持续向最近精英或首领方向掀起三段递进爆裂的冰川尖刺巨浪！',
 awakenings: {
 source: { name: '源初·五重极寒冰潮', desc: '冰川波段延长且宽度+35%，额外图腾上限+1', extraTotem: 1, radMult: 1.35, more: 1.26 },
 verity: { name: '真理·绝对零度冰锋', desc: '末端冰刺重叠命中首领造成双倍暴击爆发，穿透16%冰抗', pen: 16, more: 1.34 },
 transcend: { name: '超越·霜魂守护图腾', desc: '图腾存在期间为你回复护盾并冻结逼近的敌人', more: 1.28 }
 }
 },
 penanceBrand: {
 id: 'penanceBrand', name: '圣裁聚能烙印', ico: '☀️', tags: ['法术','烙印','闪电','物理','范围'],
 baseDmg: [66, 112], cd: 0.36, mana: 13, radius: 145, staggerMult: 1.50, color: '#fde047',
 desc: '在敌人头顶烙下圣堂聚能神印，高频充能并在满能时引发毁灭性的圣光雷霆脉冲大爆炸！极配【超载烙印】。',
 awakenings: {
 source: { name: '源初·连锁传道圣印', desc: '烙印上限+2，爆炸后自动跳跃传染至周围其他敌人', extraBrand: 2, more: 1.26 },
 verity: { name: '真理·神罚耗散核爆', desc: '对单一首领充能速度翻倍，满层脉冲总伤×1.38', more: 1.38 },
 transcend: { name: '超越·炽天审判引力', desc: '烙印脉冲自动牵引敌人并造成高额首领破韧', stag: 1.40, more: 1.32 }
 }
 },
 wintertideBrand: {
 id: 'wintertideBrand', name: '凛冬极寒烙印', ico: '❄️', tags: ['法术','烙印','冰霜','持续'],
 baseDmg: [52, 86], cd: 0.34, mana: 12, radius: 140, staggerMult: 1.30, color: '#67e8f9',
 desc: '吸附目标叠加最高20层极寒霜蚀，持续抽干敌人生命并在脱离时向四周释放凛冬霜爆环！',
 awakenings: {
 source: { name: '源初·三重霜华烙印', desc: '单次施放同时生成2枚凛冬烙印且上限+2', extraBrand: 2, more: 1.28 },
 verity: { name: '真理·永冻冰封神印', desc: '穿透18%冰霜抗性，对冰缓目标伤害额外×1.34', pen: 18, more: 1.34 },
 transcend: { name: '超越·寒冬风暴蔓延', desc: '在目标脚下同步生成极寒旋涡持续减速破防', more: 1.30 }
 }
 },
 consecratedPath: {
 id: 'consecratedPath', name: '圣焰瞬移重击', ico: '🔥', tags: ['攻击','近战','范围','位移','火焰'],
 baseDmg: [88, 144], cd: 0.46, mana: 14, radius: 156, staggerMult: 1.80, color: '#fb923c',
 desc: '化作圣光烈焰直接瞬移至目标身旁重锤大地，引发神圣烈焰震波并在脚下铺开每秒回血4%的奉献圣地！',
 awakenings: {
 source: { name: '源初·广域圣堂火环', desc: '震波与奉献圣地半径扩大+40%，秒回效果翻倍', radMult: 1.40, more: 1.26 },
 verity: { name: '真理·千力神圣裁决', desc: '每60点力量额外提高+7%重击总伤害，穿透15%火抗', pen: 15, more: 1.34 },
 transcend: { name: '超越·炽天残影连砸', desc: '落地后圣光残影自动二次重击地面，破韧+45%', stag: 1.45, more: 1.32 }
 }
 },
 divineIre: {
 id: 'divineIre', name: '神圣天谴光束', ico: '⚡', tags: ['法术','闪电','物理','范围','持续引导'],
 baseDmg: [82, 148], cd: 0.32, mana: 14, radius: 165, staggerMult: 1.70, color: '#fef08a',
 desc: '周身电击蓄能并向瞄准方向轰出贯穿全屏的超粗金色神圣天谴轨道炮，瞬间蒸发直线与周围一切强敌！极配【引导时施放 CwC】。',
 awakenings: {
 source: { name: '源初·三叉星河圣炮', desc: '同时轰出3道扇形天谴圣光炮覆盖全场', extraProj: 2, more: 1.28 },
 verity: { name: '真理·二十层满蓄神罚', desc: '暴击伤害+70%，对首领单发天谴总伤×1.38', critMulti: 70, more: 1.38 },
 transcend: { name: '超越·棱光穿透矩阵', desc: '50%转冰50%转电，无视敌人20%元素抗性', pen: 20, more: 1.32 }
 }
 },
 voidSphere: {
 id: 'voidSphere', name: '虚空黑洞引力球', ico: '🕳️', tags: ['法术','范围','混沌','物理','持续'],
 baseDmg: [64, 106], cd: 0.55, mana: 16, radius: 170, staggerMult: 1.50, color: '#9333ea',
 desc: '在目标位置撕开坍缩黑洞奇点，持续3.5秒高频脉冲牵引聚拢周围所有怪物并造成巨额虚空混沌绞杀！',
 awakenings: {
 source: { name: '源初·超巨视界奇点', desc: '黑洞引力半径+45%，脉冲频率加快35%', radMult: 1.45, more: 1.26 },
 verity: { name: '真理·暗物质超新星', desc: '黑洞结束时引发超新星坍缩大爆炸，总伤×1.36', more: 1.36 },
 transcend: { name: '超越·巡航吞噬黑洞', desc: '黑洞自动向最近精英/首领缓慢移动追击', more: 1.32 }
 }
 },
 wildStrike: {
 id: 'wildStrike', name: '三元棱光打击', ico: '🌈', tags: ['攻击','近战','元素','投射物','连锁','范围'],
 baseDmg: [66, 114], cd: 0.25, mana: 9, radius: 142, staggerMult: 1.30, color: '#f472b6',
 desc: '每次挥击同时迸发烈焰爆破、凛冬冰浪投射物与连环闪电弧三重元素奇观！极配【虚空锻炉】与【三相元素穿透】。',
 awakenings: {
 source: { name: '源初·万象三元齐鸣', desc: '火爆半径+30%、冰浪+3枚、电弧连锁+3同时强化', extraProj: 3, extraChain: 3, more: 1.28 },
 verity: { name: '真理·全知棱镜斩', desc: '全属性每100点额外提高10%三元总伤害，穿透15%全抗', pen: 15, more: 1.34 },
 transcend: { name: '超越·虹光幻影连斩', desc: '攻速×1.25，每次挥击唤出三色元素剑气横扫全屏', spdMult: 1.25, more: 1.32 }
 }
 }
};
Object.assign(ACTIVE_SKILLS, NEW_22_ACTIVE_SKILLS);

const NEW_19_SUPPORT_RUNES = {
 cwc: { id: 'cwc', name: '引导时施放 (CwC)', ico: '🌀', type: 'trigger', more: 1.12, manaMult: 1.10,
 desc: '使用持续引导或高频主技能时，每0.32秒自动无消耗触发相邻连接的法术符文（无需暴击，稳定如钟表）！',
 awk: { source: '免除魔力消耗倍率(×1.00)，触发范围+22%', verity: '触发间隔缩减至0.22秒，触发法术总伤×1.24', transcend: '连接符文等级+1，引导期间承受伤害降低10%' } },
 cwdt: { id: 'cwdt', name: '受伤时施放 (CwDT)', ico: '🩸', type: 'trigger', more: 1.15, manaMult: 1.00,
 desc: '角色受击或格挡时（内置冷却0.45s），自动以自身为中心无消耗触发相邻法术反击并回复少量护盾！',
 awk: { source: '格挡成功也可100%触发且回复2%生命护盾', verity: '内置冷却缩减至0.28s，触发总伤×1.28', transcend: '连接符文等级+2，受击获得2秒护体减伤' } },
 castOnDodge: { id: 'castOnDodge', name: '翻滚时施放', ico: '💨', type: 'trigger', more: 1.20, manaMult: 1.00,
 desc: '按下空格战术翻滚或使用位移技能时，自动在落点无消耗释放相邻连接的法术符文！',
 awk: { source: '翻滚冷却恢复加快+25%', verity: '翻滚触发的法术总伤害×1.36', transcend: '连接符文等级+2，翻滚无敌帧延长' } },
 cok: { id: 'cok', name: '击败时施放 (CoK)', ico: '💀', type: 'trigger', more: 1.16, manaMult: 1.10,
 desc: '击败任意敌人（或对首领每8次暴击）自动在目标处无消耗绽放相邻法术符文，极速刷图连环清屏！',
 awk: { source: '免蓝耗惩罚，击杀回复3%生命与魔力', verity: '对首领命中也可每0.5s稳定触发，总伤×1.26', transcend: '连接符文等级+1，范围扩大+28%' } },
 manaforged: { id: 'manaforged', name: '魔力锻造箭矢', ico: '🏹', type: 'trigger', more: 1.18, manaMult: 1.15,
 desc: '施放投射物或攻击技能消耗魔力时（每0.40s），自动齐射相邻连接的另一枚投射物攻击符文！',
 awk: { source: '魔力倍率×1.00，额外+1投射物', verity: '触发冷却缩至0.26s，魔力锻造总伤×1.30', transcend: '连接符文等级+1，穿透+2' } },
 spellTotem: { id: 'spellTotem', name: '法术图腾化', ico: '🗿', type: 'support', isSpellTotem: true, more: 1.18, manaMult: 1.25,
 desc: '将连接的任意主动法术转化为【自动施法圣柱图腾】竖立于战场，持续自动替你倾泻该法术！',
 awk: { source: '魔力倍率×1.00，最大图腾上限+1', verity: '图腾施法速度+25%，总伤提升至×1.32', transcend: '连接法术等级+2，图腾持续时间延长50%' } },
 archmage: { id: 'archmage', name: '大法师魔力辅助', ico: '📘', type: 'support', archmage: true, more: 1.26, manaMult: 1.35,
 desc: '为连接技能附加等同于角色【最大魔力 16%】的巨额闪电与奥术基础点伤，堆蓝流终极核心！',
 awk: { source: '魔力消耗倍率降至×1.10，每秒回蓝+2%', verity: '附加点伤比例提升至最大魔力的 24%，总伤×1.38', transcend: '主动符文等级+1，穿透12%闪电抗性' } },
 lifetap: { id: 'lifetap', name: '嗜血祭礼辅助', ico: '❤️‍🔥', type: 'support', lifetap: true, more: 1.34, manaMult: 1.00,
 desc: '技能改为消耗少量生命代替魔力（永不卡蓝，保留至少15%安全血线），并赋予 ×1.34 嗜血总伤害乘区！',
 awk: { source: '生命消耗减半，击中回复18点生命', verity: '嗜血总伤害乘区提升至 ×1.46', transcend: '主动符文等级+1，生命秒回+1.5%' } },
 energyBlade: { id: 'energyBlade', name: '能量光刃转化', ico: '⚔️', type: 'support', energyBlade: true, more: 1.28, manaMult: 1.15,
 desc: '将角色最大能量护盾的 14% 附加为该技能的闪电与元素基础点伤，万盾流输出倍增器！',
 awk: { source: '魔力倍率×1.00，基础暴击率+2.0%', verity: '护盾转点伤比例升至 22%，总伤×1.40', transcend: '主动符文等级+1，击中回复12点护盾' } },
 ironWill: { id: 'ironWill', name: '钢铁意志(千力)', ico: '💪', type: 'support', strScale: true, more: 1.24, manaMult: 1.15,
 desc: '力量属性的增伤加成同时100%作用于法术与全技能，且每100点力量额外提供 +6% 独立更多伤害！',
 awk: { source: '魔力倍率×1.00，+40力量', verity: '每100点力量提升至 +9% 更多伤害', transcend: '主动符文等级+1，首领破韧+25%' } },
 dexMomentum: { id: 'dexMomentum', name: '疾风千敏辅助', ico: '🍃', type: 'support', dexScale: true, spdMult: 1.20, more: 1.22, manaMult: 1.15,
 desc: '每100点敏捷为连接技能附加冰霜/闪电点伤并额外提高攻施移速，千敏弓/爪核心链接！',
 awk: { source: '魔力倍率×1.00，移速+10%', verity: '攻施速度升至×1.30，总伤×1.34', transcend: '主动符文等级+1，投射物+1' } },
 aegisBastion: { id: 'aegisBastion', name: '圣盾壁垒辅助', ico: '🛡', type: 'support', shieldScale: true, more: 1.28, manaMult: 1.15,
 desc: '基于角色总护甲与副手盾牌防御附加高额物理/元素点伤，施放技能时获得短暂格挡增幅！',
 awk: { source: '魔力倍率×1.00，双格挡+5%', verity: '防御转点伤系数提高50%，总伤×1.40', transcend: '主动符文等级+1，破韧效率+30%' } },
 trinityPen: { id: 'trinityPen', name: '三相元素穿透', ico: '🔺', type: 'support', pen: 18, more: 1.32, manaMult: 1.20,
 desc: '三元共鸣：技能穿透 18% 全部元素与混沌抗性，且元素总伤害 ×1.32！',
 awk: { source: '魔力倍率×1.00，全抗性+8%', verity: '抗性穿透提升至 26%，总伤×1.44', transcend: '主动符文等级+1，附加随机三元异常' } },
 returningProj: { id: 'returningProj', name: '归返飞刃辅助', ico: '🪃', type: 'support', returnProj: true, pierce: 2, more: 1.24, manaMult: 1.20,
 desc: '即使未佩戴尼米斯星戒，连接的所有投射物也会在飞行终点自动折返飞回玩家造成二次贯穿伤害！',
 awk: { source: '魔力倍率×1.00，投射物速度+35%', verity: '折返投射物不衰减，总伤提升至×1.36', transcend: '主动符文等级+1，额外投射物+1' } },
 chainBounce: { id: 'chainBounce', name: '连环弹射辅助', ico: '⛓️', type: 'support', extraChain: 3, more: 1.22, manaMult: 1.20,
 desc: '连锁与投射物弹射次数 +3，每次弹射追踪360度内最近敌人，清图手感丝滑！',
 awk: { source: '魔力倍率×1.00，连锁次数升至+5', verity: '总伤害提升至 ×1.34', transcend: '主动符文等级+1，对首领额外感电' } },
 minionFrenzy: { id: 'minionFrenzy', name: '亡灵狂噬辅助', ico: '🦴', type: 'support', minionBoost: true, spdMult: 1.26, more: 1.34, manaMult: 1.20,
 desc: '召唤物专属强力链接：最大召唤物上限 +2，亡灵索敌移速、攻施速度 ×1.26，召唤总伤 ×1.34！',
 awk: { source: '魔力倍率×1.00，召唤物上限额外+3', verity: '召唤总伤害提升至 ×1.48', transcend: '主动符文等级+2，亡灵攻击附带凋零破甲' } },
 multiTotem: { id: 'multiTotem', name: '多重图腾阵列', ico: '🏛', type: 'support', extraTotem: 2, more: 1.22, manaMult: 1.25,
 desc: '最大激活图腾上限额外 +2，且每次施放直接同时竖立两座图腾！',
 awk: { source: '魔力倍率×1.00，图腾放置速度翻倍', verity: '图腾总伤提升至 ×1.35', transcend: '主动符文等级+1，每座图腾提供每秒回血' } },
 superBrand: { id: 'superBrand', name: '超载聚能烙印', ico: '⚡', type: 'support', extraBrand: 2, spdMult: 1.25, more: 1.30, manaMult: 1.20,
 desc: '最大烙印上限 +2，烙印脉冲激活频率加快 25%，吸附敌人承受伤害提高！',
 awk: { source: '魔力倍率×1.00，烙印自动跳跃半径+40%', verity: '烙印总伤害提升至 ×1.42', transcend: '主动符文等级+1，暴击率+2.5%' } },
 swiftAffliction: { id: 'swiftAffliction', name: '极速腐化燃烧', ico: '🧪', type: 'support', more: 1.38, manaMult: 1.15,
 desc: '持续伤害、正火、流血、中毒与地面漩涡结算频率加快，总伤害 ×1.38！',
 awk: { source: '魔力倍率×1.00，技能范围+20%', verity: '持续与腐蚀总伤害提升至 ×1.50', transcend: '主动符文等级+1，无视敌人生命再生' } }
};
Object.assign(SUPPORT_RUNES, NEW_19_SUPPORT_RUNES);
