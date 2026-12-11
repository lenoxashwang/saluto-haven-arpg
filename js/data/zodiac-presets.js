// 629-Node Colossal PoE x UNDECEMBER Zodiac Star-Web, 6 Ascendancies, 28 Keystones & 14 Endgame BD Presets

const ASCENDANCY_CLASSES = {
 slayer: {
 id: 'slayer', name: '处刑者 (Slayer)', ico: '🩸', desc: '流放之路经典近战与范围霸主：20%血线斩杀、过量生命偷取永不停止、超巨武器基础暴击。',
 nodes: [
 { id: 'sl_1', name: '传奇灾星 (20%斩杀)', desc: '击中生命低于 20% 的任何敌人（含首领）直接将其斩杀秒杀！总伤害 ×1.15' },
 { id: 'sl_2', name: '无尽饥渴 (过量偷取)', desc: '满血时生命偷取效果不会移除，持续提供每秒高额生命秒回且晕眩免疫' },
 { id: 'sl_3', name: '压倒性打击 (8%基础暴击)', desc: '将所有武器基础暴击率覆写提升至最少 8.5%，近战暴击伤害 +45%' },
 { id: 'sl_4', name: '震地冲击 (巨型范围)', desc: '近期每次击杀提供 +6% 范围（最高+40%），对首领独立总伤 ×1.20' }
 ]
 },
 occultist: {
 id: 'occultist', name: '秘术家 (Occultist)', ico: '🔮', desc: '能量护盾、冰霜与混沌诅咒女皇：眩晕打断免疫、受诅咒敌人亵渎紫爆、双重诅咒与极寒减抗。',
 nodes: [
 { id: 'oc_1', name: '邪恶壁垒 (护盾永续)', desc: '+180 基础最大能量护盾，护盾充能不会因受击中断，击杀回复 4% 护盾' },
 { id: 'oc_2', name: '亵渎绽放 (紫炎尸爆)', desc: '被诅咒敌人死亡时 40% 几率引发最大生命 25% 混沌大爆炸，清屏神器！' },
 { id: 'oc_3', name: '虚空道标 (-20%抗性光环)', desc: '周围敌人冰霜与混沌抗性自动降低 -20%，无法恢复生命' },
 { id: 'oc_4', name: '禁忌力量 (法术双增)', desc: '法术与混沌总伤害 ×1.24，技能范围 +25%，暴击球上限+1' }
 ]
 },
 deadeye: {
 id: 'deadeye', name: '锐眼 (Deadeye)', ico: '🏹', desc: '投射物与极速顺风霸主：顺风行动加速、额外箭矢弹射、远射增伤与印记分裂。',
 nodes: [
 { id: 'de_1', name: '聚风 (Tailwind 顺风)', desc: '施放技能获得顺风层数，角色整体行动速度（移速/攻速/施法）×1.20！' },
 { id: 'de_2', name: '无尽弹药 (+2额外投射物)', desc: '所有投射物技能无条件额外发射 +2 枚投射物，且范围扩大 +20%' },
 { id: 'de_3', name: '弹射回旋 (链式弹射)', desc: '投射物连锁次数 +1，碰到地形边缘可自动弹射追踪附近敌人' },
 { id: 'de_4', name: '焦点狙击 (印记倍增)', desc: '你施加的印记效果提高 +50%，承受附近受印记敌人伤害降低 18%' }
 ]
 }
};

Object.assign(ASCENDANCY_CLASSES, {
 necromancer: {
 id: 'necromancer', name: '死灵师 (Necromancer)', ico: '💀', desc: '统御亡灵千军与奉献护体的暗黑统帅：召唤物数量暴涨、骨甲格挡满额、死灵伤害100%套用给自身。',
 nodes: [
 { badge: '九大流派 T0', id: 'ne_1', name: '黑暗统帅 (+3召唤大军)', desc: '最大召唤物上限 +3，你与周围召唤物全元素抗性 +25%、攻施速度 +20%' },
 { badge: '九大流派 T0', id: 'ne_2', name: '骸骨奉献 (双格挡圣盾)', desc: '提供 +22% 攻击与法术格挡率，每次格挡瞬间回复 4% 最大生命与护盾' },
 { badge: '九大流派 T0', id: 'ne_3', name: '灵魂暴食 (召唤增伤共享)', desc: '所有召唤物伤害提高词缀同时套用给你自身，总伤害 ×1.22' },
 { badge: '九大流派 T0', id: 'ne_4', name: '疫病尸爆军团', desc: '召唤物击中附带凋零易伤，阵亡或重召时引发最大生命 30% 死灵爆破' }
 ]
 },
 hierophant: {
 id: 'hierophant', name: '圣宗 (Hierophant)', ico: '🏛', desc: '多图腾齐射、奥术烙印与大法师魔力护盾宗师：最大图腾+2、魔力转能量护盾、心灵升华减伤。',
 nodes: [
 { badge: '九大流派 T0', id: 'hi_1', name: '追求信仰 (+2最大图腾)', desc: '最大先祖/法术图腾上限 +2，每座存活图腾为你提供 +6% 总伤害与 +1% 秒回' },
 { badge: '九大流派 T0', id: 'hi_2', name: '神圣指引 (魔力升华)', desc: '+180 最大魔力，承受伤害的 20% 优先由魔力承担，法术与烙印总伤 ×1.20' },
 { badge: '九大流派 T0', id: 'hi_3', name: '意识圣所 (魔力转护盾)', desc: '最大魔力的 30% 额外转化为最大能量护盾，技能魔力消耗降低 35%' },
 { badge: '九大流派 T0', id: 'hi_4', name: '定罪波纹 (烙印高频)', desc: '烙印激活频率提高 +35%，最大烙印数 +1，全元素抗性穿透 +12%' }
 ]
 },
 juggernaut: {
 id: 'juggernaut', name: '勇士/角斗士 (Juggernaut)', ico: '🛡', desc: '叹息之墙不死重装堡垒：护甲减免元素伤、超巨秒回适配正义之火、满格挡百倍荆棘反震。',
 nodes: [
 { badge: '九大流派 T0', id: 'ju_1', name: '不可撼动 (护甲双倍免伤)', desc: '胸甲提供的护甲翻倍，护甲值的8%同时减免元素伤害，免疫冰缓冻结眩晕' },
 { badge: '九大流派 T0', id: 'ju_2', name: '不灭战魂 (正火永动秒回)', desc: '每秒额外再生 5.5% 最大生命，火焰最大抗性上限 +5%，持续与火焰总伤 ×1.24' },
 { badge: '九大流派 T0', id: 'ju_3', name: '百倍荆棘反震盾墙', desc: '+20% 格挡率，受击或格挡时向320码内爆发护甲值 180% 的钢铁荆棘震波！' },
 { badge: '九大流派 T0', id: 'ju_4', name: '粉碎重锤 (千力霸体)', desc: '+15% 总力量，每 80 点力量提高 6% 范围与 8% 首领破韧效率' }
 ]
 }
});

const ZODIAC_CONSTELLATIONS = [
 { idx: 0, sign: '♈ 白羊座·战狂星宫', tag: '物理/近战/流血', color: '#ef4444',
 minor: { desc: '+14% 物理与近战伤害，+10 力量', stats: { incDmg: 14, str: 10 } },
 notableA: { name: '白羊·碎骨狂怒', desc: '+34% 物理与近战伤害，+8% 攻击速度，对首领破韧 +15%', stats: { incDmg: 34, atkSpd: 8, stagger: 15 } },
 notableB: { name: '白羊·浴血战魂', desc: '+28% 范围伤害，+45 最大生命，击中15%几率流血', stats: { incDmg: 28, hp: 45, bleedChance: 15 } },
 masteryName: '【物理战技专精 Mastery】',
 masteries: [
 { id: 'm_phys_1', desc: '击杀敌人立即恢复 3% 最大生命，对流血敌人暴击伤害 +35%', stats: { killLifePct: 3, critMulti: 35 } },
 { id: 'm_phys_2', desc: '物理与混沌伤害无视敌人 20% 物理减伤，总伤害 ×1.08', stats: { moreDmg: 8, pen: 10 } },
 { id: 'm_phys_3', desc: '+15% 攻击范围半径，对巨型首领破韧削减效率 +28%', stats: { areaPct: 15, stagger: 28 } }
 ]
 },
 { idx: 1, sign: '♉ 金牛座·壁垒星宫', tag: '生命/护甲/秒回', color: '#f59e0b',
 minor: { desc: '+6% 最大生命，+35 护甲，+0.5% 生命秒回', stats: { incHp: 6, armor: 35, regenPct: 0.5 } },
 notableA: { name: '金牛·不朽重甲', desc: '+14% 最大生命，+180 护甲，+5% 全元素抗性', stats: { incHp: 14, armor: 180, resAll: 5 } },
 notableB: { name: '金牛·大地脉动', desc: '+65 基础最大生命，每秒再生 1.8% 最大生命', stats: { hp: 65, regenPct: 1.8 } },
 masteryName: '【生命壁垒专精 Mastery】',
 masteries: [
 { id: 'm_life_1', desc: '+60 基础最大生命（吃百分比生命加成！）', stats: { hp: 60 } },
 { id: 'm_life_2', desc: '满血状态时全伤害提高 +24%，移动速度 +6%', stats: { incDmg: 24, moveSpd: 6 } },
 { id: 'm_life_3', desc: '承受来自精英与首领的暴击伤害降低 35%，物理减伤 +5%', stats: { physDr: 5, armor: 140 } }
 ]
 },
 { idx: 2, sign: '♊ 双子座·极速星宫', tag: '攻速/施法/冷却', color: '#34d399',
 minor: { desc: '+5% 攻击与施法速度，+3% 移动速度', stats: { atkSpd: 5, castSpd: 5, moveSpd: 3 } },
 notableA: { name: '双子·疾风连携', desc: '+13% 攻击与施法速度，+8% 移动速度', stats: { atkSpd: 13, castSpd: 13, moveSpd: 8 } },
 notableB: { name: '双子·时空回响', desc: '+16% 技能冷却恢复速度，+18% 全伤害', stats: { cdr: 16, incDmg: 18 } },
 masteryName: '【极速律动专精 Mastery】',
 masteries: [
 { id: 'm_spd_1', desc: '+12% 攻击与施法速度，翻滚冷却缩短 20%', stats: { atkSpd: 12, castSpd: 12 } },
 { id: 'm_spd_2', desc: '+12% 移动速度，药剂充能获取提高 +25%', stats: { moveSpd: 12, flaskGain: 25 } },
 { id: 'm_spd_3', desc: '+20% 冷却恢复速度（大幅提升CoC与位移技频率）', stats: { cdr: 20 } }
 ]
 },
 { idx: 3, sign: '♋ 巨蟹座·圣泉星宫', tag: '能量护盾/格挡', color: '#38bdf8',
 minor: { desc: '+8% 最大能量护盾，+25 基础护盾，+2% 格挡', stats: { incEs: 8, es: 25, block: 2 } },
 notableA: { name: '巨蟹·潮汐神盾', desc: '+20% 最大能量护盾，+75 基础护盾，充能速度 +25%', stats: { incEs: 20, es: 75 } },
 notableB: { name: '巨蟹·镜面圣障', desc: '+8% 攻击与法术格挡率，+10% 全元素抗性', stats: { block: 8, resAll: 10 } },
 masteryName: '【护盾格挡专精 Mastery】',
 masteries: [
 { id: 'm_es_1', desc: '成功格挡时立即回复 4% 最大能量护盾与 2% 生命', stats: { esOnBlockPct: 4 } },
 { id: 'm_es_2', desc: '+95 基础最大能量护盾，+15% 混沌抗性', stats: { es: 95, chaosRes: 15 } },
 { id: 'm_es_3', desc: '+7% 攻击与法术格挡率，每 5% 格挡率提供 +4% 法术伤害', stats: { block: 7, incDmg: 16 } }
 ]
 },
 { idx: 4, sign: '♌ 狮子座·霸主星宫', tag: '暴击率/暴击伤害', color: '#fbbf24',
 minor: { desc: '+18% 暴击几率提升，+10% 暴击伤害加成', stats: { incCrit: 18, critMulti: 10 } },
 notableA: { name: '狮子·王权裁决', desc: '+45% 暴击几率提升，+28% 暴击伤害加成', stats: { incCrit: 45, critMulti: 28 } },
 notableB: { name: '狮子·致命弱点', desc: '+1.2% 基础暴击率，+22% 暴击伤害加成', stats: { baseCrit: 1.2, critMulti: 22 } },
 masteryName: '【暴击霸权专精 Mastery】',
 masteries: [
 { id: 'm_crit_1', desc: '+42% 暴击伤害加成（无副作用纯增伤！）', stats: { critMulti: 42 } },
 { id: 'm_crit_2', desc: '基础暴击率额外 +1.8%，暴击时穿透 8% 全抗性', stats: { baseCrit: 1.8, pen: 8 } },
 { id: 'm_crit_3', desc: '暴击击中回复 12 点生命与 12 点能量护盾', stats: { lifeOnHit: 12, esOnHit: 12 } }
 ]
 },
 { idx: 5, sign: '♍ 处女座·穿云星宫', tag: '投射物/穿透/分裂', color: '#a3e635',
 minor: { desc: '+14% 投射物与远程伤害，+10 敏捷', stats: { incDmg: 14, dex: 10 } },
 notableA: { name: '处女·星矢贯日', desc: '+32% 投射物伤害，投射物穿透目标 +1，速度 +20%', stats: { incDmg: 32, pierce: 1 } },
 notableB: { name: '处女·羽翼齐发', desc: '+24% 伤害，+9% 攻击速度，+150 闪避值', stats: { incDmg: 24, atkSpd: 9, evasion: 150 } },
 masteryName: '【投射物专精 Mastery】',
 masteries: [
 { id: 'm_proj_1', desc: '所有投射物技能穿透目标额外 +2，总伤害 ×1.07', stats: { pierce: 2, moreDmg: 7 } },
 { id: 'm_proj_2', desc: '所有投射物技能额外发射 +1 枚投射物！', stats: { extraProj: 1 } },
 { id: 'm_proj_3', desc: '+30% 投射物伤害，击败敌人获得 4 秒猛攻加速', stats: { incDmg: 30, moveSpd: 6 } }
 ]
 },
 { idx: 6, sign: '♎ 天秤座·三元星宫', tag: '全元素伤害/抗性上限', color: '#f472b6',
 minor: { desc: '+14% 元素伤害，+5% 全元素抗性', stats: { incDmg: 14, resAll: 5 } },
 notableA: { name: '天秤·三元共鸣', desc: '+34% 全元素伤害，元素穿透 +6%', stats: { incDmg: 34, pen: 6 } },
 notableB: { name: '天秤·棱镜圣衣', desc: '+16% 全元素抗性，+2% 全部元素最大抗性上限', stats: { resAll: 16, maxRes: 2 } },
 masteryName: '【元素均衡专精 Mastery】',
 masteries: [
 { id: 'm_ele_1', desc: '所有伤害穿透 10% 火焰、冰霜与闪电抗性', stats: { pen: 10 } },
 { id: 'm_ele_2', desc: '+15% 全元素抗性，且全部最大元素抗性上限 +2%（最高85%）', stats: { resAll: 15, maxRes: 2 } },
 { id: 'm_ele_3', desc: '击中时施加三元曝露，总元素伤害 ×1.09', stats: { moreDmg: 9 } }
 ]
 },
 { idx: 7, sign: '♏ 天蝎座·剧毒星宫', tag: '混沌伤害/持续腐蚀', color: '#4ade80',
 minor: { desc: '+15% 混沌与持续伤害，+6% 混沌抗性', stats: { incDmg: 15, chaosRes: 6 } },
 notableA: { name: '天蝎·深渊噬魂', desc: '+36% 混沌与持续伤害，混沌穿透 +8%', stats: { incDmg: 36, pen: 8 } },
 notableB: { name: '天蝎·百毒不侵', desc: '+22% 混沌抗性，+40 最大生命，击杀回血 +25', stats: { chaosRes: 22, hp: 40 } },
 masteryName: '【混沌腐蚀专精 Mastery】',
 masteries: [
 { id: 'm_chaos_1', desc: '+20% 混沌抗性，每 4% 混沌抗性提供 +3% 混沌与全伤害', stats: { chaosRes: 20, incDmg: 28 } },
 { id: 'm_chaos_2', desc: '额外获得 12% 物理与元素伤害的混沌附加伤害', stats: { moreDmg: 10 } },
 { id: 'm_chaos_3', desc: '击败敌人 20% 几率引发天蝎毒爆造成 10% 最大生命范围混沌伤', stats: { chaosPop: 10 } }
 ]
 },
 { idx: 8, sign: '♐ 射手座·雷霆星宫', tag: '闪电/连锁/感电', color: '#818cf8',
 minor: { desc: '+15% 闪电与法术伤害，+10 智力', stats: { incDmg: 15, int: 10 } },
 notableA: { name: '射手·九天落雷', desc: '+35% 闪电伤害，连锁次数 +1，感电强化', stats: { incDmg: 35, extraChain: 1 } },
 notableB: { name: '射手·电光火石', desc: '+10% 攻施速度，+22% 暴击率，+8% 闪电抗性', stats: { atkSpd: 10, castSpd: 10, incCrit: 22, resAll: 4 } },
 masteryName: '【雷霆感电专精 Mastery】',
 masteries: [
 { id: 'm_light_1', desc: '闪电与全技能伤害幸运加成（等效总伤 ×1.10）', stats: { moreDmg: 10 } },
 { id: 'm_light_2', desc: '连锁技能弹射次数额外 +1，穿透 8% 闪电抗性', stats: { extraChain: 1, pen: 8 } },
 { id: 'm_light_3', desc: '感电易伤上限提升，对受感电敌人暴击伤害 +38%', stats: { critMulti: 38 } }
 ]
 },
 { idx: 9, sign: '♑ 摩羯座·凛冬星宫', tag: '冰霜/冻结/破韧', color: '#67e8f9',
 minor: { desc: '+15% 冰霜与范围伤害，+6% 破韧效率', stats: { incDmg: 15, stagger: 6 } },
 notableA: { name: '摩羯·永冻王座', desc: '+35% 冰霜伤害，冰霜穿透 +8%，冰缓减速增强', stats: { incDmg: 35, pen: 8 } },
 notableB: { name: '摩羯·崩山寒狱', desc: '+25% 首领破韧效率，+16% 技能范围半径', stats: { stagger: 25, areaPct: 16 } },
 masteryName: '【凛冬破阵专精 Mastery】',
 masteries: [
 { id: 'm_cold_1', desc: '对冰缓、冻结或破韧眩晕敌人造成 ×1.12 更多伤害', stats: { moreDmg: 12 } },
 { id: 'm_cold_2', desc: '对巨型首领破韧条削减效率 +35%，范围 +12%', stats: { stagger: 35, areaPct: 12 } },
 { id: 'm_cold_3', desc: '穿透 12% 冰霜抗性，承受物理伤害的 10% 转为冰霜承受', stats: { pen: 12, physDr: 4 } }
 ]
 },
 { idx: 10, sign: '♒ 水瓶座·奥术星宫', tag: '魔力/法伤/减耗', color: '#60a5fa',
 minor: { desc: '+12% 最大魔力，+12% 法术伤害，+15 基础魔力', stats: { incMp: 12, incDmg: 12, mp: 15 } },
 notableA: { name: '水瓶·大魔导师', desc: '+28% 最大魔力，+60 基础魔力，魔力再生 +35%', stats: { incMp: 28, mp: 60 } },
 notableB: { name: '水瓶·秘法节流', desc: '技能魔力消耗降低 18%，+26% 法术伤害', stats: { manaCostRed: 18, incDmg: 26 } },
 masteryName: '【奥术源泉专精 Mastery】',
 masteries: [
 { id: 'm_mana_1', desc: '技能魔力消耗额外降低 22%，每秒回复 2.5% 最大魔力', stats: { manaCostRed: 22 } },
 { id: 'm_mana_2', desc: '最大魔力的 15% 转化为额外最大能量护盾，总伤 ×1.08', stats: { moreDmg: 8, es: 65 } },
 { id: 'm_mana_3', desc: '+10% 伤害由魔力优先分担（小MoM），+80 最大魔力', stats: { momPct: 10, mp: 80 } }
 ]
 },
 { idx: 11, sign: '♓ 双鱼座·炎狱星宫', tag: '火焰/范围/生命偷取', color: '#fb7185',
 minor: { desc: '+15% 火焰与范围伤害，+0.6% 全伤害生命偷取', stats: { incDmg: 15, leechPct: 0.6 } },
 notableA: { name: '双鱼·焚天业火', desc: '+36% 火焰伤害，+18% 技能范围半径，点燃增幅', stats: { incDmg: 36, areaPct: 18 } },
 notableB: { name: '双鱼·涅槃圣焰', desc: '+1.5% 全伤害生命偷取，+50 最大生命，+10% 火抗', stats: { leechPct: 1.5, hp: 50, resAll: 4 } },
 masteryName: '【炎狱生机专精 Mastery】',
 masteries: [
 { id: 'm_fire_1', desc: '穿透 12% 火焰抗性，范围半径扩大 +15%', stats: { pen: 12, areaPct: 15 } },
 { id: 'm_fire_2', desc: '+2.0% 全攻击与法术伤害生命偷取，击杀瞬回 2% 生命', stats: { leechPct: 2.0, killLifePct: 2 } },
 { id: 'm_fire_3', desc: '总范围与持续伤害 ×1.10', stats: { moreDmg: 10 } }
 ]
 }
];

const OUTER_SPECIALIZATIONS = [
 { name: '🌟 恶月VIII阶·光辉专精星宫 (Brilliance)', angleDeg: -90, color: '#fde047', reqAttr: 120,
 nodes: [
 { name: '光辉·星芒引', desc: '+20% 元素与法术伤害，+6% 施法速度', stats: { incDmg: 20, castSpd: 6 } },
 { name: '光辉·神圣棱镜', desc: '+8% 全部元素抗性，+8% 元素穿透', stats: { resAll: 8, pen: 8 } },
 { name: '光辉·苍穹之冠 (大点)', notable: true, desc: '【VIII阶专精】全技能总伤害 ×1.12，范围半径 +20%，+80 能量护盾', stats: { moreDmg: 12, areaPct: 20, es: 80 } }
 ]
 },
 { name: '🌀 恶月VIII阶·真空专精星宫 (Vacuum)', angleDeg: 0, color: '#38bdf8', reqAttr: 120,
 nodes: [
 { name: '真空·疾影步', desc: '+8% 移动速度，+8% 攻施速度', stats: { moveSpd: 8, atkSpd: 8, castSpd: 8 } },
 { name: '真空·裂隙回流', desc: '+14% 冷却恢复速度，魔力消耗 -12%', stats: { cdr: 14, manaCostRed: 12 } },
 { name: '真空·零时领域 (大点)', notable: true, desc: '【VIII阶专精】行动速度 +10%，冷却恢复 +18%，投射物穿透 +2', stats: { atkSpd: 12, castSpd: 12, moveSpd: 10, cdr: 18, pierce: 2 } }
 ]
 },
 { name: '🔥 恶月VIII阶·愤怒专精星宫 (Wrath)', angleDeg: 90, color: '#f87171', reqAttr: 120,
 nodes: [
 { name: '愤怒·狂暴血脉', desc: '+25% 暴击率，+16% 暴击伤害', stats: { incCrit: 25, critMulti: 16 } },
 { name: '愤怒·摧城重击', desc: '+22% 全伤害，+20% 首领破韧效率', stats: { incDmg: 22, stagger: 20 } },
 { name: '愤怒·毁灭化身 (大点)', notable: true, desc: '【VIII阶专精】总伤害 ×1.14，暴击伤害 +38%，首领破韧 +25%', stats: { moreDmg: 14, critMulti: 38, stagger: 25 } }
 ]
 },
 { name: '💰 恶月VIII阶·贪婪专精星宫 (Greed)', angleDeg: 180, color: '#4ade80', reqAttr: 100,
 nodes: [
 { name: '贪婪·寻宝直觉', desc: '+28% 金币获取量，+18% 物品稀有度，+35 生命', stats: { goldFind: 28, mfRare: 18, hp: 35 } },
 { name: '贪婪·丰饶契约', desc: '+20% 物品掉落数量，+25% 药剂充能获取', stats: { mfQuant: 20, flaskGain: 25 } },
 { name: '贪婪·黄金圣杯 (大点)', notable: true, desc: '【VIII阶专精】金币与庆典徽记掉落 +45%，传奇暗金掉率 +35%，最大生命 +10%', stats: { goldFind: 45, mfRare: 35, incHp: 10 } }
 ]
 }
];

const KEYSTONES_LIST = [
 { kId: 'ks_rt', name: '必中技 (Resolute Technique)', angle: -165, color: '#ef4444', desc: '你的攻击永不落空，永远无法暴击，但获得 1.20× 稳定总伤害乘区（千力重锤必点）。' },
 { kId: 'ks_bm', name: '祭血术 (Blood Magic)', angle: -142, color: '#dc2626', desc: '移除全部魔力上限，技能改为消耗生命施放，最大生命额外提高 +35%！' },
 { kId: 'ks_ci', name: '异灵之体 (Chaos Inoculation)', angle: -68, color: '#67e8f9', desc: '最大生命变为 1，100% 完全免疫一切混沌与毒素伤害，总能量护盾额外 ×1.45！' },
 { kId: 'ks_eo', name: '元素超载 (Elemental Overload)', angle: -45, color: '#fb923c', desc: '近期暴击后 8 秒内元素总伤害 ×1.40，但暴击本身不再享受额外暴击伤害加成。' },
 { kId: 'ks_ir', name: '钢铁反射 (Iron Reflexes)', angle: 165, color: '#f59e0b', desc: '将所有闪避值 100% 转化为护甲值，且总护甲额外提高 +25%（极配极光神盾）！' },
 { kId: 'ks_pa', name: '苦痛灵曲 (Pain Attunement)', angle: -22, color: '#c084fc', desc: '处于低血状态或点出【异灵之体】时，法术总伤害 ×1.30！' },
 { kId: 'ks_acro', name: '风舞灵巧 (Acrobatics)', angle: 22, color: '#34d399', desc: '获得 +20% 全伤害法术压制减免与 +8% 格挡率，护甲值降低 25%。' },
 { kId: 'ks_df', name: '神圣血肉 (Divine Flesh)', angle: 45, color: '#4ade80', desc: '承受元素伤害的 50% 转化为混沌伤害结算，且最大混沌抗性上限 +5% (80%)。' },
 { kId: 'ks_pb', name: '零点射击 (Point Blank)', angle: 68, color: '#a3e635', desc: '近距离（220码内）投射物击中总伤害 ×1.30，超远距离伤害略微衰减。' },
 { kId: 'ks_gr', name: '灵能护盾 (Ghost Reaver)', angle: -112, color: '#38bdf8', desc: '所有生命偷取转化为能量护盾偷取，护盾回复速率翻倍！' },
 { kId: 'ks_echo', name: '恶月·暗影双生 (Shadow Echo)', angle: 112, color: '#a855f7', desc: '主动技能施放时有 30% 几率唤出恶月暗影残像免费追击一次（造成 45% 伤害）！' },
 { kId: 'ks_crimson', name: '绯红之舞 (Crimson Dance)', angle: 138, color: '#f43f5e', desc: '流血效果最多可叠加 8 层持续腐蚀首领生命，且流血总伤 ×1.25。' },
 { kId: 'ks_mom', name: '心灵升华 (Mind Over Matter)', angle: -96, color: '#60a5fa', desc: '生命承受击中伤害前，优先由魔力分担 35% 的伤害！' },
 { kId: 'ks_eb', name: '异能魔力 (Eldritch Battery)', angle: -82, color: '#818cf8', desc: '技能可透支能量护盾代替魔力消耗，施法速度 +16% 且永不卡蓝。' },
 { kId: 'ks_zodiac', name: '恶月·黄道超限 (Zodiac Overdrive)', angle: 82, color: '#fde047', desc: '每累计投入 30 点黄道基础三围属性（力/敏/智），总全伤害额外叠乘 ×1.04！' },
 { kId: 'ks_vp', name: '瓦尔冥约 (Vaal Pact)', angle: 96, color: '#fb7185', desc: '生命与护盾偷取瞬间生效且偷取量翻倍，移除自然每秒生命再生。' }
];

const BD_ARCHETYPE_CLUSTERS = [
 { tag: '近战物理', name: '狂战破城星团', color: '#ef4444', minor: { incDmg: 12, hp: 14 }, notA: ['断骨重击', '+36% 近战与范围伤害，+18% 首领破韧', { incDmg: 36, stagger: 18 }], notB: ['嗜血战吼', '+8% 攻击速度，+1.5% 生命偷取', { atkSpd: 8, leechPct: 1.5 }], mName: '近战破阵专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_0a', desc: '对满血敌人总伤害 +30%，近战打击距离 +25%', stats: { incDmg: 30, areaPct: 15 } }, { badge: '九大流派 T0', id: 'bm_0b', desc: '对首领破韧效率额外 +35%', stats: { stagger: 35 } }, { badge: '九大流派 T0', id: 'bm_0c', desc: '攻击击中回复 +20 生命', stats: { lifeOnHit: 20 } }] },
 { tag: '闪打狂怒', name: '次元剑圣星团', color: '#facc15', minor: { atkSpd: 4, incCrit: 14 }, notA: ['瞬狱剑心', '+14% 攻施速度，+32% 暴击伤害', { atkSpd: 14, critMulti: 32 }], notB: ['无影疾风', '+10% 移动速度，+28% 闪电与物理伤害', { moveSpd: 10, incDmg: 28 }], mName: '闪打狂怒专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_1a', desc: '位移与近战技能冷却恢复速度 +28%', stats: { cdr: 28, atkSpd: 8 } }, { badge: '九大流派 T0', id: 'bm_1b', desc: '+45% 暴击伤害加成', stats: { critMulti: 45 } }, { badge: '九大流派 T0', id: 'bm_1c', desc: '击杀回复 3% 生命与魔力', stats: { killLifePct: 3 } }] },
 { tag: '正火燃烧', name: '日冕圣炎星团', color: '#f97316', minor: { incHp: 4, hp: 18 }, notA: ['不灭圣火', '+12% 最大生命，每秒再生 +1.8% 生命', { incHp: 12, regenPct: 1.8 }], notB: ['焦土净世', '+38% 火焰与持续伤害，+18% 范围', { incDmg: 38, areaPct: 18 }], mName: '正义之火专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_2a', desc: '+3% 火焰与全元素最大抗性上限，+1.5% 秒回', stats: { maxRes: 3, regenPct: 1.5 } }, { badge: '九大流派 T0', id: 'bm_2b', desc: '+50 最大生命，+30% 持续灼烧伤害', stats: { hp: 50, incDmg: 30 } }, { badge: '九大流派 T0', id: 'bm_2c', desc: '技能范围半径扩大 +22%', stats: { areaPct: 22 } }] },
 { tag: '先祖图腾', name: '远古图腾星团', color: '#fb923c', minor: { incDmg: 12, str: 6 }, notA: ['双生图腾阵', '最大图腾上限 +1，图腾伤害 +34%', { extraTotem: 1, incDmg: 34 }], notB: ['石魂铁卫', '图腾攻施速度 +14%，自身物理减伤 +5%', { atkSpd: 14, castSpd: 14, physDr: 5 }], mName: '攻城图腾专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_3a', desc: '图腾继承你 100% 破韧加成且额外 +25% 破韧', stats: { stagger: 25, incDmg: 20 } }, { badge: '九大流派 T0', id: 'bm_3b', desc: '放置图腾后 4 秒内自身承受伤害降低 +8% 全抗', stats: { resAll: 8, hp: 35 } }, { badge: '九大流派 T0', id: 'bm_3c', desc: '图腾暴击伤害 +42%', stats: { critMulti: 42 } }] },
 { tag: '死灵召唤', name: '亡者统御星团', color: '#4ade80', minor: { incDmg: 12, int: 6 }, notA: ['百鬼夜行', '最大召唤物上限 +2，召唤物伤害 +35%', { extraMinion: 2, incDmg: 35 }], notB: ['冥界号角', '召唤物攻施移速 +16%，自身 +45 生命', { atkSpd: 16, hp: 45 }], mName: '死灵大军专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_4a', desc: '最大召唤物数量再 +1，召唤物总伤 +18%', stats: { extraMinion: 1, incDmg: 18 } }, { badge: '九大流派 T0', id: 'bm_4b', desc: '召唤物暴击率 +40%，暴击伤害 +35%', stats: { incCrit: 40, critMulti: 35 } }, { badge: '九大流派 T0', id: 'bm_4c', desc: '每只存活召唤物为你提供每秒回血与 +8% 全抗', stats: { resAll: 10, regenPct: 1.2 } }] },
 { tag: '弓箭投射', name: '追风神射星团', color: '#22c55e', minor: { dex: 8, incDmg: 11 }, notA: ['万箭穿心', '额外发射 +1 投射物，穿透 +2 目标', { extraProj: 1, pierce: 2 }], notB: ['鹰眼狙杀', '+35% 投射物暴击率，+28% 暴击伤害', { incCrit: 35, critMulti: 28 }], mName: '穿云弓术专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_5a', desc: '投射物额外连锁弹射 +1 次', stats: { extraChain: 1, incDmg: 18 } }, { badge: '九大流派 T0', id: 'bm_5b', desc: '距离敌人越远伤害越高（等效 +32% 伤害）', stats: { incDmg: 32 } }, { badge: '九大流派 T0', id: 'bm_5c', desc: '+12% 移动速度与 +8% 攻击速度', stats: { moveSpd: 12, atkSpd: 8 } }] },
 { tag: '剧毒混沌', name: '凋零瘟疫星团', color: '#a3e635', minor: { incDmg: 12, chaosRes: 4 }, notA: ['致命毒腺', '+40% 混沌与腐蚀持续伤害，+15% 混沌抗性', { incDmg: 40, chaosRes: 15 }], notB: ['暗影蔓延', '+12% 攻施速度，穿透 10% 抗性', { atkSpd: 12, castSpd: 12, pen: 10 }], mName: '瘟疫毒伤专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_6a', desc: '+25% 混沌抗性，毒伤叠加无上限增幅', stats: { chaosRes: 25, incDmg: 22 } }, { badge: '九大流派 T0', id: 'bm_6b', desc: '对中毒/受诅咒敌人暴击伤害 +42%', stats: { critMulti: 42 } }, { badge: '九大流派 T0', id: 'bm_6c', desc: '技能范围 +20%，击杀回复 3% 生命', stats: { areaPct: 20, killLifePct: 3 } }] },
 { tag: '冰霜暴击', name: '凛冬零度星团', color: '#38bdf8', minor: { incCrit: 16, incDmg: 10 }, notA: ['极寒碎冰', '+36% 冰霜伤害，穿透 12% 冰霜抗性', { incDmg: 36, pen: 12 }], notB: ['霜星脉冲', '+42% 法术与攻击暴击率，+24% 范围', { incCrit: 42, areaPct: 24 }], mName: '极寒暴击专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_7a', desc: '穿透 15% 全元素抗性', stats: { pen: 15 } }, { badge: '九大流派 T0', id: 'bm_7b', desc: '对冰缓敌人暴击伤害 +45%', stats: { critMulti: 45 } }, { badge: '九大流派 T0', id: 'bm_7c', desc: '+18% 能量护盾与 +10% 冷却恢复', stats: { incEs: 18, cdr: 10 } }] },
 { tag: '奥术烙印', name: '星界雷烙星团', color: '#60a5fa', minor: { castSpd: 5, incDmg: 11 }, notA: ['双生圣印', '最大烙印上限 +1，烙印与连锁伤害 +36%', { extraBrand: 1, incDmg: 36 }], notB: ['万钧导电', '连锁次数 +2，施法速度 +14%', { extraChain: 2, castSpd: 14 }], mName: '雷霆烙印专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_8a', desc: '烙印每次跳动附带 12% 抗性穿透', stats: { pen: 12, incDmg: 20 } }, { badge: '九大流派 T0', id: 'bm_8b', desc: '施法与触发冷却恢复速度 +18%', stats: { cdr: 18, castSpd: 8 } }, { badge: '九大流派 T0', id: 'bm_8c', desc: '闪电伤害幸运掷骰（等效 +12% 更多总伤）', stats: { moreDmg: 12 } }] },
 { tag: '触发CoC', name: '律动触发星团', color: '#c084fc', minor: { incCrit: 18, cdr: 3 }, notA: ['暴击谐振', '+18% 冷却恢复速度，+35% 暴击几率', { cdr: 18, incCrit: 35 }], notB: ['星轨同调', '+12% 攻击与施法速度，魔力消耗 -18%', { atkSpd: 12, castSpd: 12, manaCostRed: 18 }], mName: 'CoC触发专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_9a', desc: '+1.5% 基础暴击率，触发法术伤害 +28%', stats: { baseCrit: 1.5, incDmg: 28 } }, { badge: '九大流派 T0', id: 'bm_9b', desc: '+20% 冷却恢复速度（突破CoC档位核心）', stats: { cdr: 20 } }, { badge: '九大流派 T0', id: 'bm_9c', desc: '击中回复 +15 能量护盾与生命', stats: { esOnHit: 15, lifeOnHit: 15 } }] },
 { tag: '能量护盾', name: '虚空秘盾星团', color: '#67e8f9', minor: { es: 22, incEs: 6 }, notA: ['不破星障', '+22% 最大能量护盾，+65 基础能量护盾', { incEs: 22, es: 65 }], notB: ['秘法虹吸', '+10% 全元素抗性，护盾击中回复 +16', { resAll: 10, esOnHit: 16 }], mName: '能量护盾专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_10a', desc: '+120 基础最大能量护盾', stats: { es: 120 } }, { badge: '九大流派 T0', id: 'bm_10b', desc: '智力的 25% 额外加成护盾恢复与 +15% 最大护盾', stats: { incEs: 15, int: 20 } }, { badge: '九大流派 T0', id: 'bm_10c', desc: '+18% 混沌抗性与 +8% 全抗', stats: { chaosRes: 18, resAll: 8 } }] },
 { tag: '大法师蓝量', name: '浩瀚奥法星团', color: '#818cf8', minor: { mp: 26, int: 8 }, notA: ['无尽魔泉', '+24% 最大魔力，+90 最大魔力，法术伤 +30%', { incMp: 24, mp: 90, incDmg: 30 }], notB: ['心灵壁垒', '承受伤害的 10% 由魔力分担，施法速度 +12%', { momPct: 10, castSpd: 12 }], mName: '大法师魔力专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_11a', desc: '最大魔力的 15% 额外转化为基础点伤加成（+36%全伤）', stats: { incDmg: 36, mp: 80 } }, { badge: '九大流派 T0', id: 'bm_11b', desc: '技能魔力消耗降低 25%', stats: { manaCostRed: 25 } }, { badge: '九大流派 T0', id: 'bm_11c', desc: '+35 智力与 +15% 最大能量护盾', stats: { int: 35, incEs: 15 } }] },
 { tag: '格挡荆棘', name: '叹息盾墙星团', color: '#f43f5e', minor: { armor: 90, block: 2 }, notA: ['绝对防御', '+12% 格挡几率，+320 护甲值，+2% 最大全抗', { block: 12, armor: 320, maxRes: 2 }], notB: ['钢铁逆鳞', '受击/格挡爆发高额荆棘反震伤害，生命 +55', { thorns: 260, hp: 55 }], mName: '满格挡荆棘专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_12a', desc: '格挡时回复 +45 生命并爆发 420 点荆棘冲击', stats: { thorns: 420, lifeOnHit: 25 } }, { badge: '九大流派 T0', id: 'bm_12b', desc: '+10% 格挡率与 +6% 物理伤害减免', stats: { block: 10, physDr: 6 } }, { badge: '九大流派 T0', id: 'bm_12c', desc: '+450 基础护甲值', stats: { armor: 450 } }] },
 { tag: '千力全知', name: '神躯属性星团', color: '#fbbf24', minor: { str: 8, dex: 8, int: 8 }, notA: ['泰坦神力', '+42 力量，+10% 最大生命，+28% 近战/投射伤', { str: 42, incHp: 10, incDmg: 28 }], notB: ['三相全知', '+24 力量 / +24 敏捷 / +24 智力，全抗 +10%', { str: 24, dex: 24, int: 24, resAll: 10 }], mName: '千属性堆叠专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_13a', desc: '+30 全属性（力量+30 / 敏捷+30 / 智力+30）', stats: { str: 30, dex: 30, int: 30 } }, { badge: '九大流派 T0', id: 'bm_13b', desc: '每点力量提供的生命与伤害收益提高（+12%生命/+25%全伤）', stats: { incHp: 12, incDmg: 25 } }, { badge: '九大流派 T0', id: 'bm_13c', desc: '全元素抗性穿透 +12%', stats: { pen: 12 } }] },
 { tag: '药侠永续', name: '炼金圣瓶星团', color: '#2dd4bf', minor: { hp: 16, moveSpd: 3 }, notA: ['百草圣手', '药剂充能获取 +45%，药剂持续期间全伤 +32%', { incDmg: 32, moveSpd: 10 }], notB: ['翠玉生机', '+12% 最大生命，+12% 全元素与混沌抗性', { incHp: 12, resAll: 12, chaosRes: 12 }], mName: '药侠圣瓶专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_14a', desc: '使用药剂瞬间恢复额外生命，移速 +14%', stats: { moveSpd: 14, incHp: 8 } }, { badge: '九大流派 T0', id: 'bm_14b', desc: '+4% 全元素最大抗性上限', stats: { maxRes: 4 } }, { badge: '九大流派 T0', id: 'bm_14c', desc: '免疫流血与腐化之血，+60 最大生命', stats: { hp: 60 } }] },
 { tag: '物理飞刃', name: '千刃风暴星团', color: '#e2e8f0', minor: { castSpd: 4, incDmg: 12 }, notA: ['万剑归宗', '+36% 物理与范围法术伤害，+22% 范围半径', { incDmg: 36, areaPct: 22 }], notB: ['棱光转化', '物理获得额外元素增伤（+34%伤害，+30%爆伤）', { incDmg: 34, critMulti: 30 }], mName: '物理飞刃专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_15a', desc: '持续物理法术技能范围 +28%', stats: { areaPct: 28 } }, { badge: '九大流派 T0', id: 'bm_15b', desc: '+1.2% 基础暴击率与 +32% 暴击伤害', stats: { baseCrit: 1.2, critMulti: 32 } }, { badge: '九大流派 T0', id: 'bm_15c', desc: '+16% 施法速度', stats: { castSpd: 16 } }] },
 { tag: '烈焰陨星', name: '天火毁灭星团', color: '#fb7185', minor: { incDmg: 13, areaPct: 4 }, notA: ['末日浩劫', '+40% 火焰与爆炸范围伤害，穿透 12% 火抗', { incDmg: 40, pen: 12 }], notB: ['炽天使之翼', '+14% 攻施速度，+32% 暴击伤害加成', { atkSpd: 14, castSpd: 14, critMulti: 32 }], mName: '烈焰爆破专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_16a', desc: '范围爆炸总伤害额外 ×1.12', stats: { moreDmg: 12 } }, { badge: '九大流派 T0', id: 'bm_16b', desc: '穿透 15% 火焰与全元素抗性', stats: { pen: 15 } }, { badge: '九大流派 T0', id: 'bm_16c', desc: '击中点燃敌人回复 +18 生命', stats: { lifeOnHit: 18, incHp: 8 } }] },
 { tag: '异界打宝', name: '阿奎拉贪婪星团', color: '#f59e0b', minor: { goldFind: 12, mfQuant: 5 }, notA: ['黄金国度', '+55% 金币获取量，+25% 物品掉落数量', { goldFind: 55, mfQuant: 25 }], notB: ['秘宝猎手', '+45% 物品稀有度，+12% 移动速度', { mfRare: 45, moveSpd: 12 }], mName: '打宝贪婪专精', mOpts: [{ badge: '九大流派 T0', id: 'bm_17a', desc: '+35% 物品掉落数量与通货掉率', stats: { mfQuant: 35, goldFind: 30 } }, { badge: '九大流派 T0', id: 'bm_17b', desc: '+65% 传奇暗金与高阶装备稀有度', stats: { mfRare: 65 } }, { badge: '九大流派 T0', id: 'bm_17c', desc: '打宝不亏输出：全技能伤害 +32%', stats: { incDmg: 32 } }] }
];

// Expand KEYSTONES_LIST to 28 Build-Defining Keystones
const EXTRA_KEYSTONES_12 = [
 { kId: 'ks_ancestral_bond', name: '先祖魂约 (Ancestral Bond)', angle: -173, color: '#fb923c', desc: '【图腾核心基石】最大图腾数量额外 +2，图腾总伤害 ×1.28；你本体的非图腾/非持续光环直接击中伤害降为 25%。' },
 { kId: 'ks_necromantic_aegis', name: '死灵神盾 (Necromantic Pact)', angle: -147, color: '#4ade80', desc: '【死灵核心基石】最大召唤物上限 +2，副手盾牌防具加成同时赋予全体召唤物，召唤大军总伤 ×1.30！' },
 { kId: 'ks_glancing_blows', name: '偏斜打击 (Glancing Blows)', angle: -122, color: '#f43f5e', desc: '【满格挡荆棘核心】攻击与法术格挡几率直接翻倍（最高 75%），每次格挡触发双倍荆棘反震冲击！' },
 { kId: 'ks_divine_flesh', name: '神圣血肉 (Divine Flesh)', angle: -97, color: '#a3e635', desc: '所有伤害穿透能量护盾，承受元素伤害的 50% 转为混沌伤害，最大混沌抗性上限 +10%（达85%）！' },
 { kId: 'ks_magebane', name: '法师克星 (Spell Suppression)', angle: -72, color: '#22c55e', desc: '每 15 点敏捷提供 +3% 法术压制减伤（最高压制减免 40% 首领技能伤害），移速 +10%。' },
 { kId: 'ks_eldritch_battery', name: '异能魔力 (Eldritch Battery)', angle: -47, color: '#67e8f9', desc: '能量护盾改为覆盖保护魔力池，技能可无限消耗护盾释放且魔力消耗降低 40%，施法速度 +18%。' },
 { kId: 'ks_runebinder', name: '符文绑定者 (Runebinder)', angle: -22, color: '#38bdf8', desc: '【烙印核心基石】同一首领/精英目标可额外多附着 +2 枚风暴烙印，烙印激活总伤害 ×1.28！' },
 { kId: 'ks_wind_dancer', name: '风舞者 (Wind Dancer)', angle: 8, color: '#34d399', desc: '近期未受击时承受击中伤害降低 25%，闪避值提高 +40%，敏捷收益翻倍。' },
 { kId: 'ks_solipsism', name: '唯我独尊 (Supreme Ego)', angle: 38, color: '#fde047', desc: '光环与正义之火效果提高 +40%，总范围伤害 ×1.24，最大魔力保留效率提升。' },
 { kId: 'ks_eternal_youth', name: '永恒青春 (Eternal Youth)', angle: 68, color: '#fb7185', desc: '能量护盾充能改为每秒直接恢复生命值（每秒额外 +4% 生命回复），适配血牛正火与处刑者！' },
 { kId: 'ks_versatile_combatant', name: '百战老兵 (Versatile Combatant)', angle: 112, color: '#f59e0b', desc: '每超过 50% 的攻击格挡转化为最大抗性与 +30% 近战反击总伤，免疫暴击额外伤害。' },
 { kId: 'ks_transcendence', name: '超然飞升 (Transcendence)', angle: 158, color: '#c084fc', desc: '护甲值完美容纳减免火焰/冰霜/闪电击中伤害，十二神权能装备词缀效果提高 +35%！' }
];
EXTRA_KEYSTONES_12.forEach(k => {
 if (!KEYSTONES_LIST.some(x => x.kId === k.kId)) KEYSTONES_LIST.push(k);
});

function buildColossal629Tree() {
 const nodes = {};
 const edges = [];
 const edgeSet = new Set();

 function addNode(id, obj) {
 const adj = []; nodes[id] = Object.assign({ id, adj, neighbors: adj, stats: {}, bdTag: obj.bdTag || '通用' }, obj);
 }
 function link(a, b) {
 if (!nodes[a] || !nodes[b] || a === b) return;
 const key = a < b ? `${a}|${b}` : `${b}|${a}`;
 if (edgeSet.has(key)) return;
 edgeSet.add(key);
 nodes[a].neighbors.push(b);
 nodes[b].neighbors.push(a);
 edges.push([a, b]);
 }

 // 1. Origin (1) + 6 Primary Spokes (6) + 24 Scion Inner Ring (24) = 31 Nodes
 addNode('origin', { name: '萨鲁托猎人创世星核', desc: '流放之路巨型天赋盘 × 恶月十三黄道十二星宫交汇原点（永久点亮）', x: 0, y: 0, kind: 'origin', bdTag: '通用', stats: { hp: 30, mp: 20 } });
 const spokeDefs = [
 { badge: '九大流派 T0', id: 'sp_0', name: '战火力量主干', ang: -150, stats: { str: 16, hp: 28 }, desc: '+16 力量，+28 最大生命', bdTag: '近战物理' },
 { badge: '九大流派 T0', id: 'sp_1', name: '圣堂力智主干', ang: -90, stats: { str: 12, int: 12, resAll: 6 }, desc: '+12 力量与智力，+6% 全元素抗性', bdTag: '正火燃烧' },
 { badge: '九大流派 T0', id: 'sp_2', name: '奥术智力主干', ang: -30, stats: { int: 16, es: 32 }, desc: '+16 智力，+32 最大能量护盾', bdTag: '死灵召唤' },
 { badge: '九大流派 T0', id: 'sp_3', name: '暗影敏智主干', ang: 30, stats: { dex: 12, int: 12, incCrit: 20 }, desc: '+12 敏捷与智力，+20% 暴击几率', bdTag: '触发CoC' },
 { badge: '九大流派 T0', id: 'sp_4', name: '游侠敏捷主干', ang: 90, stats: { dex: 16, atkSpd: 6 }, desc: '+16 敏捷，+6% 攻击速度', bdTag: '弓箭投射' },
 { badge: '九大流派 T0', id: 'sp_5', name: '决斗力敏主干', ang: 150, stats: { str: 12, dex: 12, incDmg: 15 }, desc: '+12 力量与敏捷，+15% 全伤害', bdTag: '闪打狂怒' }
 ];
 spokeDefs.forEach(s => {
 const rad = s.ang * Math.PI / 180;
 addNode(s.id, { name: s.name, desc: s.desc, x: Math.cos(rad)*72, y: Math.sin(rad)*72, kind: 'spoke', bdTag: s.bdTag, stats: s.stats });
 link('origin', s.id);
 });

 // 24-Node Scion Life/ES/Speed Wheel (R = 132)
 const scionWheelPool = [
 { name: '贵族·生命之环', desc: '+5% 最大生命，+16 生命', stats: { incHp: 5, hp: 16 } },
 { name: '贵族·星盾之环', desc: '+7% 能量护盾，+18 护盾', stats: { incEs: 7, es: 18 } },
 { name: '贵族·全抗棱镜', desc: '+5% 全元素抗性，+5% 混沌抗性', stats: { resAll: 5, chaosRes: 5 } },
 { name: '贵族·神速技艺', desc: '+5% 攻施速度，+3% 移速', stats: { atkSpd: 5, castSpd: 5, moveSpd: 3 } }
 ];
 for (let i = 0; i < 24; i++) {
 const deg = -180 + i * 15;
 const rad = deg * Math.PI / 180;
 const tpl = scionWheelPool[i % 4];
 const id = 'scw_' + i;
 addNode(id, { name: tpl.name, desc: tpl.desc, x: Math.cos(rad)*132, y: Math.sin(rad)*132, kind: i % 6 === 0 ? 'notable' : 'minor', color: '#fde047', stats: tpl.stats });
 if (i > 0) link('scw_' + (i - 1), id);
 }
 link('scw_23', 'scw_0');
 [2, 6, 10, 14, 18, 22].forEach((wi, si) => link('sp_' + si, 'scw_' + wi));

 // 2. 48-Node Inner Highway Ring (R = 212)
 const hwStatsPool = [
 { name: '内环·强健', desc: '+5% 最大生命，+15 生命', stats: { incHp: 5, hp: 15 } },
 { name: '内环·锋芒', desc: '+13% 全技能伤害', stats: { incDmg: 13 } },
 { name: '内环·迅捷', desc: '+4% 攻施速度，+2% 移速', stats: { atkSpd: 4, castSpd: 4, moveSpd: 2 } },
 { name: '内环·星障', desc: '+7% 能量护盾，+4% 全抗', stats: { incEs: 7, resAll: 4 } },
 { name: '内环·鹰眼', desc: '+16% 暴击几率，+8% 暴击伤害', stats: { incCrit: 16, critMulti: 8 } },
 { name: '内环·三才', desc: '+8 力量 / +8 敏捷 / +8 智力', stats: { str: 8, dex: 8, int: 8 } }
 ];
 for (let i = 0; i < 48; i++) {
 const deg = -180 + i * 7.5;
 const rad = deg * Math.PI / 180;
 const tpl = hwStatsPool[i % hwStatsPool.length];
 const id = 'hw_' + i;
 addNode(id, { name: tpl.name, desc: tpl.desc, x: Math.cos(rad)*212, y: Math.sin(rad)*212, kind: 'minor', stats: tpl.stats });
 if (i > 0) link('hw_' + (i - 1), id);
 if (i % 2 === 0) link('scw_' + (i / 2), id);
 }
 link('hw_47', 'hw_0');

 // 3. 12 Zodiac Constellations x 12 Nodes = 144 Nodes (R = 360)
 // Keep original node IDs zc_X_w0..w5 + zc_X_mastery intact AND add outer star ring s0..s4 (5 extra per constellation -> 12 nodes each!)
 ZODIAC_CONSTELLATIONS.forEach((zc, idx) => {
 const baseDeg = -165 + idx * 30;
 const cRad = baseDeg * Math.PI / 180;
 const cx = Math.cos(cRad) * 360;
 const cy = Math.sin(cRad) * 360;
 const wheelR = 62;
 const prefix = 'zc_' + idx;

 const localOffsets = [180, 120, 60, 0, -60, -120];
 localOffsets.forEach((off, w) => {
 const a = (baseDeg + off) * Math.PI / 180;
 const nx = cx + Math.cos(a) * wheelR;
 const ny = cy + Math.sin(a) * wheelR;
 const wId = `${prefix}_w${w}`;
 if (w === 2) {
 addNode(wId, { name: zc.notableA.name, desc: `【${zc.sign}】${zc.notableA.desc}`, x: nx, y: ny, kind: 'notable', sign: zc.sign, color: zc.color, clusterIdx: idx, stats: zc.notableA.stats });
 } else if (w === 4) {
 addNode(wId, { name: zc.notableB.name, desc: `【${zc.sign}】${zc.notableB.desc}`, x: nx, y: ny, kind: 'notable', sign: zc.sign, color: zc.color, clusterIdx: idx, stats: zc.notableB.stats });
 } else {
 addNode(wId, { name: `${zc.sign.split('·')[0]}·星轨`, desc: `【${zc.sign}】${zc.minor.desc}`, x: nx, y: ny, kind: 'minor', sign: zc.sign, color: zc.color, clusterIdx: idx, stats: zc.minor.stats });
 }
 });
 for (let w = 0; w < 6; w++) link(`${prefix}_w${w}`, `${prefix}_w${(w+1)%6}`);
 const hwTarget = Math.round(((baseDeg + 180) % 360) / 7.5) % 48;
 link(`hw_${hwTarget}`, `${prefix}_w0`);

 // 5 Satellite Constellation Star Points around each Zodiac wheel (making 6 + 1 mastery + 5 = 12 per Zodiac = 144!)
 const satAngles = [-95, -45, 0, 45, 95];
 satAngles.forEach((sa, sIdx) => {
 const a = (baseDeg + sa) * Math.PI / 180;
 const sr = sIdx === 2 ? 104 : 94;
 const sId = `${prefix}_s${sIdx}`;
 const isNot = sIdx === 2;
 addNode(sId, {
 name: isNot ? `${zc.sign.split('·')[0]}·极星圣辉` : `${zc.sign.split('·')[0]}·伴星`,
 desc: isNot ? `【${zc.sign}极星大点】${zc.notableA.desc}` : `【${zc.sign}】${zc.minor.desc}`,
 x: cx + Math.cos(a) * sr, y: cy + Math.sin(a) * sr,
 kind: isNot ? 'notable' : 'minor', sign: zc.sign, color: zc.color, clusterIdx: idx,
 stats: isNot ? zc.notableA.stats : zc.minor.stats
 });
 if (sIdx > 0) link(`${prefix}_s${sIdx-1}`, sId);
 });
 link(`${prefix}_w5`, `${prefix}_s0`);
 link(`${prefix}_w3`, `${prefix}_s2`);
 link(`${prefix}_w1`, `${prefix}_s4`);

 const mId = `${prefix}_mastery`;
 addNode(mId, {
 name: zc.masteryName,
 desc: `流放×恶月专精核心：点亮【${zc.sign}】任意大点后可花费1点在此 3 选 1 专精词缀！`,
 x: cx, y: cy, kind: 'mastery', sign: zc.sign, color: zc.color, clusterIdx: idx,
 masteryOptions: zc.masteries, stats: {}
 });
 link(`${prefix}_w2`, mId);
 link(`${prefix}_w4`, mId);
 link(`${prefix}_s2`, mId);
 });

 // 4. 72-Node Outer Celestial Highway Ring (R = 515)
 for (let i = 0; i < 72; i++) {
 const deg = -180 + i * 5;
 const rad = deg * Math.PI / 180;
 const tpl = hwStatsPool[i % hwStatsPool.length];
 const id = 'ohw_' + i;
 addNode(id, { name: '外环·' + tpl.name.split('·')[1], desc: tpl.desc, x: Math.cos(rad)*515, y: Math.sin(rad)*515, kind: 'minor', stats: tpl.stats });
 if (i > 0) link('ohw_' + (i - 1), id);
 }
 link('ohw_71', 'ohw_0');
 ZODIAC_CONSTELLATIONS.forEach((zc, idx) => {
 const baseDeg = -165 + idx * 30;
 const ohwIdx = ((Math.round((baseDeg + 180) / 5) % 72) + 72) % 72;
 link(`zc_${idx}_s2`, `ohw_${ohwIdx}`);
 });

 // 5. 18 Specialized BD Archetype Mega-Clusters x 13 Nodes = 234 Nodes (R = 675)
 // Each cluster: 8 ring nodes + 4 outer prongs + 1 Central BD Mastery Core = 13 nodes!
 BD_ARCHETYPE_CLUSTERS.forEach((cl, cIdx) => {
 const baseDeg = -170 + cIdx * 20;
 const rad = baseDeg * Math.PI / 180;
 const cx = Math.cos(rad) * 675;
 const cy = Math.sin(rad) * 675;
 const pre = `bdc_${cIdx}`;
 const rRing = 56;

 for (let k = 0; k < 8; k++) {
 const a = (baseDeg + 180 - k * 45) * Math.PI / 180;
 const nId = `${pre}_r${k}`;
 if (k === 3) {
 addNode(nId, { name: cl.notA[0], desc: `【${cl.tag}】${cl.notA[1]}`, x: cx + Math.cos(a)*rRing, y: cy + Math.sin(a)*rRing, kind: 'notable', bdTag: cl.tag, color: cl.color, stats: cl.notA[2] });
 } else if (k === 5) {
 addNode(nId, { name: cl.notB[0], desc: `【${cl.tag}】${cl.notB[1]}`, x: cx + Math.cos(a)*rRing, y: cy + Math.sin(a)*rRing, kind: 'notable', bdTag: cl.tag, color: cl.color, stats: cl.notB[2] });
 } else {
 addNode(nId, { name: `${cl.name}·小点`, desc: `【${cl.tag}】流派基础强化节点`, x: cx + Math.cos(a)*rRing, y: cy + Math.sin(a)*rRing, kind: 'minor', bdTag: cl.tag, color: cl.color, stats: cl.minor });
 }
 if (k > 0) link(`${pre}_r${k-1}`, nId);
 }
 link(`${pre}_r7`, `${pre}_r0`);

 // Connect inward r0 to nearest Outer Highway node
 const ohwIdx = ((Math.round((baseDeg + 180) / 5) % 72) + 72) % 72;
 link(`ohw_${ohwIdx}`, `${pre}_r0`);

 // 4 Outer Prong Nodes (p0..p3)
 [-32, -10, 10, 32].forEach((off, pIdx) => {
 const a = (baseDeg + off) * Math.PI / 180;
 const pId = `${pre}_p${pIdx}`;
 const isApex = (pIdx === 1 || pIdx === 2);
 addNode(pId, {
 name: isApex ? `${cl.notA[0]}·极意` : `${cl.name}·延展`,
 desc: isApex ? `【${cl.tag}核心进阶】${cl.notA[1]}` : `【${cl.tag}】延伸强化节点`,
 x: cx + Math.cos(a)*92, y: cy + Math.sin(a)*92,
 kind: isApex ? 'notable' : 'minor', bdTag: cl.tag, color: cl.color,
 stats: isApex ? cl.notB[2] : cl.minor
 });
 if (pIdx > 0) link(`${pre}_p${pIdx-1}`, pId);
 });
 link(`${pre}_r3`, `${pre}_p0`);
 link(`${pre}_r4`, `${pre}_p1`);
 link(`${pre}_r4`, `${pre}_p2`);
 link(`${pre}_r5`, `${pre}_p3`);

 // Central BD Mastery Core
 const mId = `${pre}_mastery`;
 addNode(mId, {
 name: cl.mName,
 desc: `【${cl.tag}流派专精核】点亮本星团任意大点后可在此 3 选 1 终局专精！`,
 x: cx, y: cy, kind: 'mastery', bdTag: cl.tag, color: cl.color,
 masteryOptions: cl.mOpts, stats: {}
 });
 link(`${pre}_r3`, mId);
 link(`${pre}_r5`, mId);
 });

 // 6. 28 Build-Defining Keystones on Grand Rim (R = 835)
 KEYSTONES_LIST.slice(0, 28).forEach((ks, i) => {
 const deg = -180 + (i * 360 / 28);
 const rad = deg * Math.PI / 180;
 const x = Math.cos(rad) * 835, y = Math.sin(rad) * 835;
 addNode(ks.kId, { name: ks.name, desc: ks.desc, x, y, kind: 'keystone', color: ks.color, stats: {} });
 let bestId = null, bestD = 1e9;
 Object.values(nodes).forEach(cand => {
 if (cand.id === ks.kId || cand.kind === 'keystone' || cand.kind === 'mastery' || cand.kind === 'jewel') return;
 const d = Math.hypot(cand.x - x, cand.y - y);
 if (d < bestD) { bestD = d; bestId = cand.id; }
 });
 if (bestId) link(bestId, ks.kId);
 });

 // 7. 18 Jewel Sockets (9 Mid-Ring R=442 + 9 Outer-Ring R=588)
 for (let j = 0; j < 18; j++) {
 const ringR = j < 9 ? 442 : 588;
 const deg = -160 + (j % 9) * 40 + (j >= 9 ? 20 : 0);
 const rad = deg * Math.PI / 180;
 const x = Math.cos(rad) * ringR, y = Math.sin(rad) * ringR;
 const jId = 'jw_' + j;
 addNode(jId, { name: `💎 星界珠宝槽 #${j+1}`, desc: '镶嵌星团/三相守望珠宝：+12% 全技能伤害，+28 最大生命，+6% 攻施速度', x, y, kind: 'jewel', color: '#67e8f9', stats: { incDmg: 12, hp: 28, atkSpd: 6, castSpd: 6 } });
 let bestId = null, bestD = 1e9;
 Object.values(nodes).forEach(cand => {
 if (cand.id === jId || cand.kind === 'jewel' || cand.kind === 'keystone' || cand.kind === 'mastery') return;
 const d = Math.hypot(cand.x - x, cand.y - y);
 if (d < bestD) { bestD = d; bestId = cand.id; }
 });
 if (bestId) link(bestId, jId);
 }

 // 8. 54 Radial Bridge Nodes (3 rings x 18 spokes = 54) bringing exact total to 31+48+144+72+234+28+18+54 = 629 Nodes!
 const bridgeRadii = [282, 438, 765];
 bridgeRadii.forEach((br, rIdx) => {
 for (let b = 0; b < 18; b++) {
 const deg = -175 + b * 20 + rIdx * 5;
 const rad = deg * Math.PI / 180;
 const x = Math.cos(rad) * br, y = Math.sin(rad) * br;
 const bId = `br_${rIdx}_${b}`;
 addNode(bId, {
 name: '黄道星桥节点',
 desc: '+10% 全伤害，+18 最大生命，+4 全属性',
 x, y, kind: 'minor', color: '#94a3b8',
 stats: { incDmg: 10, hp: 18, str: 4, dex: 4, int: 4 }
 });
 // Connect each bridge node to its 2 nearest structural nodes for rich pathing flexibility!
 const cands = Object.values(nodes)
 .filter(c => c.id !== bId && c.kind !== 'mastery' && c.kind !== 'keystone' && c.kind !== 'jewel')
 .sort((a, c) => Math.hypot(a.x - x, a.y - y) - Math.hypot(c.x - x, c.y - y));
 if (cands[0]) link(bId, cands[0].id);
 if (cands[1]) link(bId, cands[1].id);
 }
 });

 return { nodes, edges, totalCount: Object.keys(nodes).length };
}

const ZODIAC_GRAPH = buildColossal629Tree();

const BUILD_PRESETS = [];

[
 { badge: '九大流派 T0', id: 'coc_frost', name: '① 秘术家 · 旋风CoC冰霜新星流', asc: 'occultist', ascNodes: ['oc_1','oc_2','oc_3','oc_4'],
 skills: ['whirlwind','frostNova','leapSlam','arc'], uniques: ['cospri','shavronne','mageblood','aegisAurora'], devour: 'headhunter',
 keystones: ['ks_ci','ks_gr','ks_pa'], bdcTargets: ['bdc_7_r3','bdc_9_r3','bdc_10_r3'], bonusInt: 140,
 desc: '异界混沌免疫护盾流：旋风斩高频暴击0.10秒无缝触发满屏冰霜新星与紫炎尸爆！' },
 { badge: '九大流派 T0', id: 'necro_army', name: '② 死灵师 · 十重亡者魔导大军流', asc: 'necromancer', ascNodes: ['ne_1','ne_2','ne_3','ne_4'],
 skills: ['summonArmy','stormBrand','frostNova','leapSlam'], uniques: ['aegisAurora','shavronne','mageblood'], devour: 'astramentis',
 keystones: ['ks_necromantic_aegis','ks_mom'], bdcTargets: ['bdc_4_r3','bdc_4_r5','bdc_10_r3'], bonusInt: 150,
 desc: '纯正暗黑死灵统帅：常驻10+只2.5D骷髅武士/幽冥魔导师与骸骨泰坦自动平推全图与首领！' },
 { badge: '九大流派 T0', id: 'hiero_totem', name: '③ 圣宗 · 六座先祖攻城图腾流', asc: 'hierophant', ascNodes: ['hi_1','hi_2','hi_3','hi_4'],
 skills: ['ancestralTotem','stormBrand','leapSlam','frostNova'], uniques: ['voidforge','mageblood','astramentis'], devour: 'starforge',
 keystones: ['ks_ancestral_bond','ks_mom'], bdcTargets: ['bdc_3_r3','bdc_3_r5','bdc_11_r3'], bonusStr: 90, bonusInt: 110,
 desc: '点亮【先祖魂约】+圣宗同时竖立6座先祖重锤/连弩图腾，安全走位看6座炮台瞬间融化突袭巨兽！' },
 { badge: '九大流派 T0', id: 'jugg_rf', name: '④ 勇士 · 不死血牛神圣正义之火', asc: 'juggernaut', ascNodes: ['ju_1','ju_2','ju_3','ju_4'],
 skills: ['righteousFire','earthshatter','leapSlam','whirlwind'], uniques: ['kaomHeart','mageblood','aegisAurora'], devour: 'alberon',
 keystones: ['ks_rt','ks_ir','ks_solipsism','ks_eternal_youth'], bdcTargets: ['bdc_2_r3','bdc_2_r5','bdc_12_r3'], bonusStr: 180,
 desc: '流放经典散步模拟器：万血秒回顶满85%火抗，开启金色日冕火环走路自动烧穿深渊怪物群！' },
 { badge: '九大流派 T0', id: 'slayer_flicker', name: '⑤ 处刑者 · 无尽狂怒闪现打击流', asc: 'slayer', ascNodes: ['sl_1','sl_2','sl_3','sl_4'],
 skills: ['flickerStrike','whirlwind','leapSlam','bladeVortex'], uniques: ['starforge','headhunter','abyssus'], devour: 'voidforge',
 keystones: ['ks_vp','ks_zodiac'], bdcTargets: ['bdc_1_r3','bdc_1_r5','bdc_0_r3'], bonusStr: 120, bonusDex: 120,
 desc: '极致视觉盛宴：按住左键全屏化作金色刀光瞬移连斩，配合猎首偷词缀与20%首领斩杀爽感拉满！' },
 { badge: '九大流派 T0', id: 'hiero_brand', name: '⑥ 圣宗 · 七曜奥术风暴烙印流', asc: 'hierophant', ascNodes: ['hi_1','hi_2','hi_3','hi_4'],
 skills: ['stormBrand','arc','frostNova','leapSlam'], uniques: ['stormWhisper','shavronne','mageblood'], devour: 'cospri',
 keystones: ['ks_runebinder','ks_eo','ks_eldritch_battery'], bdcTargets: ['bdc_8_r3','bdc_8_r5','bdc_11_r3'], bonusInt: 160,
 desc: '点亮【符文绑定者】让3枚超载雷霆烙印死死吸附首领头顶高频电击，走位躲技能全程满输出！' },
 { badge: '九大流派 T0', id: 'glad_thorns', name: '⑦ 角斗士 · 75%满格挡百倍荆棘反震', asc: 'juggernaut', ascNodes: ['ju_1','ju_2','ju_3','ju_4'],
 skills: ['earthshatter','righteousFire','leapSlam','whirlwind'], uniques: ['aegisAurora','kaomHeart','mageblood'], devour: 'brassDome',
 keystones: ['ks_glancing_blows','ks_ir','ks_transcendence'], bdcTargets: ['bdc_12_r3','bdc_12_r5','bdc_0_r3'], bonusStr: 170,
 desc: '站撸之王：75%满格挡配合极光神盾回盾与百倍护甲荆棘新星，怪物越打你死得越快！' },
 { badge: '九大流派 T0', id: 'deadeye_bow', name: '⑧ 锐眼 · 尼米斯往返穿云毒箭流', asc: 'deadeye', ascNodes: ['de_1','de_2','de_3','de_4'],
 skills: ['multishot','toxicRain','bladeVortex','leapSlam'], uniques: ['nimisRing','headhunter','hyrrisIre'], devour: 'mageblood',
 keystones: ['ks_acro','ks_pb','ks_echo'], bdcTargets: ['bdc_5_r3','bdc_6_r3','bdc_14_r3'], bonusDex: 175,
 desc: '顺风加速+漫天14支穿云羽箭自动折返二次穿透，搭配猎首清图效率冠绝萨鲁托！' },
 { badge: '九大流派 T0', id: 'str_omni_slam', name: '⑨ 处刑者 · 千力裂地重锤破韧王', asc: 'slayer', ascNodes: ['sl_1','sl_2','sl_3','sl_4'],
 skills: ['earthshatter','leapSlam','whirlwind','righteousFire'], uniques: ['starforge','alberon','kaomHeart','mageblood'], devour: 'astramentis',
 keystones: ['ks_rt','ks_zodiac','ks_crimson'], bdcTargets: ['bdc_13_r3','bdc_0_r3','bdc_16_r3'], bonusStr: 240,
 desc: '堆叠破千点力量转化巨额混沌/火焰重锤伤害，2锤直接砸空降临突袭巨兽紫色破韧条！' }
].forEach(b => BUILD_PRESETS.push(b));

[
 { badge: '新流派 T0', id: 'shield_aegis', name: '⑩ 圣堂 · 灵盾投掷×暴风荆棘满格挡流', asc: 'juggernaut', ascNodes: ['ju_1','ju_2','ju_3','ju_4'],
 skills: ['shieldThrow','tempestShield','consecratedPath','righteousFire'], uniques: ['aegisAurora','brassDome','mageblood'], devour: 'kaomHeart',
 supports: ['aegisBastion','returningProj','chainBounce'],
 keystones: ['ks_ir','ks_glancing_blows'], bdcTargets: ['bdc_12_r3','bdc_12_r5','bdc_5_r3'], bonusStr: 160,
 desc: '攻防一体：掷出灌注高额护甲护盾的回旋弹射灵盾，开启暴风荆棘圣盾75%满格挡站撸一切突袭巨兽！' },
 { badge: '新流派 T0', id: 'archmage_storm', name: '⑪ 圣宗 · 万蓝大法师CwC天谴魔力风暴', asc: 'hierophant', ascNodes: ['hi_1','hi_2','hi_3','hi_4'],
 skills: ['divineIre','manastorm','arc','frostNova'], uniques: ['stormWhisper','shavronne','astramentis'], devour: 'mageblood',
 supports: ['cwc','archmage','trinityPen'],
 keystones: ['ks_mom','ks_eo'], bdcTargets: ['bdc_11_r3','bdc_11_r5','bdc_8_r3'], bonusInt: 230,
 desc: '万蓝倾泻：神圣天谴轨道炮连接【引导时施放 CwC】+【大法师魔力辅助】无缝降下满屏奥术魔力雷暴！' },
 { badge: '新流派 T0', id: 'blood_reaper', name: '⑫ 处刑者 · 嗜血祭礼双月猩红血镰流', asc: 'slayer', ascNodes: ['sl_1','sl_2','sl_3','sl_4'],
 skills: ['reapScythe','darkPact','consecratedPath','voidSphere'], uniques: ['kaomHeart','deathsDoor','headhunter'], devour: 'starforge',
 supports: ['lifetap','swiftAffliction','brutality'],
 keystones: ['ks_bm','ks_crimson','ks_vp'], bdcTargets: ['bdc_0_r3','bdc_2_r3','bdc_16_r3'], bonusStr: 210,
 desc: '点出祭血术+嗜血祭礼永不耗蓝，万血加持双月猩红血镰横扫叠加5层血之代价，20%血线直接斩杀首领！' },
 { badge: '新流派 T0', id: 'tornado_manaforged', name: '⑬ 锐眼 · 飓风散射×魔力锻造雷箭齐射', asc: 'deadeye', ascNodes: ['de_1','de_2','de_3','de_4'],
 skills: ['tornadoShot','lightningArrow','iceSpear','spectralHelix'], uniques: ['nimisRing','hyrrisIre','headhunter'], devour: 'mageblood',
 supports: ['manaforged','gmp','dexMomentum'],
 keystones: ['ks_acro','ks_pb','ks_echo'], bdcTargets: ['bdc_5_r3','bdc_5_r5','bdc_6_r3'], bonusDex: 220,
 desc: '千敏神弓：主射360度爆裂飓风神箭，【魔力锻造】全自动伴随齐射漫天雷霆万钧箭，全屏弹幕覆盖！' },
 { badge: '新流派 T0', id: 'spell_totem_meteor', name: '⑭ 圣宗 · 多重法术图腾天火陨星矩阵', asc: 'hierophant', ascNodes: ['hi_1','hi_2','hi_3','hi_4'],
 skills: ['meteorVolley','shockwaveTotem','penanceBrand','voidSphere'], uniques: ['zodiacCrown','shavronne','mageblood'], devour: 'voidforge',
 supports: ['spellTotem','multiTotem','superBrand'],
 keystones: ['ks_ancestral_bond','ks_runebinder'], bdcTargets: ['bdc_3_r3','bdc_3_r5','bdc_8_r3'], bonusInt: 185, bonusStr: 95,
 desc: '利用【法术图腾化】+【多重图腾阵列】同时竖立多座全自动天火流星图腾与圣裁聚能烙印，走位看陨石洗地！' }
].forEach(b => BUILD_PRESETS.push(b));
