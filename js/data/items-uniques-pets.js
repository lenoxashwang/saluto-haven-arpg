// 10 Equip Slots, UNDECEMBER Prefix/Suffix T1~T10 Pools, Authorities, 500 Unique Items (36 uMechs) & 18 Identical-Stat Pets

const EQUIP_SLOTS = [
 { key: 'weapon', name: '主手武器', ico: '⚔️' },
 { key: 'offhand', name: '副手/盾牌', ico: '🛡' },
 { key: 'helmet', name: '头部防具', ico: '🪖' },
 { key: 'body', name: '胸甲圣衣', ico: '🧥' },
 { key: 'gloves', name: '手套护腕', ico: '🧤' },
 { key: 'boots', name: '战靴胫甲', ico: '🥾' },
 { key: 'amulet', name: '项链圣徽', ico: '📿' },
 { key: 'ring1', name: '左指魔戒', ico: '💍' },
 { key: 'ring2', name: '右指魔戒', ico: '💫' },
 { key: 'belt', name: '重装腰带', ico: '🎗' }
];

let UID_SEQ = 1000;
function nextUid() { return 'it_' + (++UID_SEQ); }

const UNIQUE_ITEMS = [
 { uId: 'headhunter', name: '猎首 · 皮革重腰带', slot: 'belt', ico: '💀', baseStat: { hp: 95, str: 55, dex: 55 },
 affixes: ['+95 最大生命', '+55 力量与敏捷', '对稀有精英敌人造成 +28% 伤害'],
 uniqueEffect: '击杀稀有精英怪物时，窃取其全部精英词缀增益持续 20 秒（可无限叠加飙车！）' },
 { uId: 'mageblood', name: '法师之血 · 重型水晶腰带', slot: 'belt', ico: '🧪', baseStat: { hp: 70, es: 85, resAll: 22 },
 affixes: ['+70 最大生命 / +85 能量护盾', '+22% 全部元素抗性', '+25% 药剂效果强化'],
 uniqueEffect: '腰带栏 3/4 号功能魔法药剂永久持续生效且永不消耗充能！' },
 { uId: 'cospri', name: '卡斯普里的怨恨 · 宝饰细剑', slot: 'weapon', ico: '🗡', baseStat: { atkMin: 52, atkMax: 98, crit: 9.2, spd: 1.65 },
 affixes: ['附加 45~85 冰霜伤害', '+45% 暴击伤害加成', '+18% 攻击速度'],
 uniqueEffect: '近战暴击命中冰缓敌人时，额外自动触发一次冰霜新星爆发（无视蓝耗）！' },
 { uId: 'voidforge', name: '虚空锻炉 · 塑界巨剑', slot: 'weapon', ico: '⚔️', baseStat: { atkMin: 95, atkMax: 168, crit: 7.5, spd: 1.35 },
 affixes: ['+120 最大生命', '+20% 攻击速度', '元素伤害穿透 +12%'],
 uniqueEffect: '武器物理伤害获得额外 300% 随机火焰/冰霜/闪电元素伤害加成！' },
 { uId: 'alberon', name: '阿尔贝隆的征途 · 军团重靴', slot: 'boots', ico: '🥾', baseStat: { armor: 260, str: 65, moveSpd: 32, chaosRes: 28 },
 affixes: ['+18% 总力量加成', '+32% 移动速度', '+28% 混沌抗性'],
 uniqueEffect: '每 80 点力量为攻击附加 1~80 混沌基础点伤（千力构筑核心）！' },
 { uId: 'shavronne', name: '薛朗的护身长袍 · 秘术长衣', slot: 'body', ico: '🧥', baseStat: { es: 420, int: 60, resAll: 18 },
 affixes: ['+420 最大能量护盾', '+60 智力', '+35% 闪电抗性'],
 uniqueEffect: '混沌伤害无法穿透能量护盾，且能量护盾充能速度提高 +40%！' },
 { uId: 'aegisAurora', name: '极光神盾 · 冠军鸢盾', slot: 'offhand', ico: '🛡', baseStat: { armor: 480, es: 165, block: 32, resAll: 15 },
 affixes: ['+32% 攻击与法术格挡率', '+5% 最大冰霜抗性', '+25% 元素伤害'],
 uniqueEffect: '成功格挡时，立即回复等同于总护甲值 2.5% 的能量护盾（满格挡不死核心）！' },
 { uId: 'starforge', name: '塑星者 · 狱炎重剑', slot: 'weapon', ico: '🌌', baseStat: { atkMin: 155, atkMax: 275, crit: 6.8, spd: 1.30 },
 affixes: ['+110 最大生命', '+30% 技能范围效果', '+42% 近战物理伤害'],
 uniqueEffect: '巨额物理基础面板，且你的物理伤害可以对首领造成最高 50% 感电易伤！' },
 { uId: 'astramentis', name: '敏锐思维 · 玛瑙护身符', slot: 'amulet', ico: '📿', baseStat: { str: 112, dex: 112, int: 112, hp: 50 },
 affixes: ['+112 全黄道基础属性（力量/敏捷/智力）', '承受物理伤害减免 +6%'],
 uniqueEffect: '全属性暴涨 +112，大幅解锁高阶黄道星宫门槛并联动属性叠乘构筑！' },
 { uId: 'stormWhisper', name: '暴风之语 · 秘法魔杖', slot: 'weapon', ico: '🪄', baseStat: { atkMin: 35, atkMax: 78, crit: 8.6, spd: 1.50, mp: 140 },
 affixes: ['+75% 法术与闪电伤害', '+22% 施法速度', '+140 最大魔力'],
 uniqueEffect: '每 100 点最大魔力为法术附加 8~24 闪电点伤，电弧连锁次数额外 +2！' },
 { uId: 'zodiacCrown', name: '萨鲁托黄道神威冠 · 皇冠', slot: 'helmet', ico: '👑', baseStat: { armor: 220, es: 190, hp: 90, resAll: 16 },
 affixes: ['+90 最大生命 / +190 能量护盾', '+16% 全元素抗性', '头部插槽与主动符文等级 +2'],
 uniqueEffect: '所有已点亮黄道星宫专精核心(Mastery)效果提升 35%，技能魔力消耗降低 20%！' },
 { uId: 'abyssGrip', name: '深渊之握 · 暗影护手', slot: 'gloves', ico: '🧤', baseStat: { evasion: 260, es: 95, hp: 75 },
 affixes: ['+22% 攻击与施法速度', '+42% 暴击伤害', '+75 最大生命'],
 uniqueEffect: '击败被诅咒或异常状态的敌人时引发深渊紫炎爆破，造成敌人最大生命 15% 的范围混沌伤害！' },
 { uId: 'deathsDoor', name: '死神之扉 · 圣战胫甲', slot: 'boots', ico: '👢', baseStat: { armor: 380, str: 45, hp: 85, moveSpd: 35, resAll: 15 },
 affixes: ['+35% 移动速度', '+85 最大生命', '免疫流血与腐化之血'],
 uniqueEffect: '耐力球与护甲物理减伤上限提高，移动中每秒回复 2.5% 最大生命！' },
 { uId: 'hollowPalm', name: '萨鲁托圣王之戒 · 潜能之戒', slot: 'ring1', ico: '💍', baseStat: { hp: 80, es: 80, resAll: 20, chaosRes: 20 },
 affixes: ['+80 生命与能量护盾', '+20% 全元素与混沌抗性', '+25% 物品稀有度与金币掉落'],
 uniqueEffect: '已佩戴的黄道护符神威祝福阶梯数值额外 +15%，首领破韧伤害 +25%！' },
 { uId: 'nimisRing', name: '尼米斯 · 归返星戒', slot: 'ring2', ico: '💫', baseStat: { dex: 50, int: 50, hp: 65 },
 affixes: ['+50 敏捷与智力', '+38% 投射物伤害', '+15% 投射物速度'],
 uniqueEffect: '你的所有投射物在飞行终点后自动折返飞回玩家位置造成二次穿透伤害！' }
];

[
 { uId: "kaomHeart", name: "冈姆的壮志 · 荣耀战铠", slot: "body", ico: "🔥", baseStat: { armor: 650, hp: 500, str: 60 },
 affixes: ["+500 基础最大生命!", "+40% 火焰与燃烧持续伤害", "+60 力量"],
 uniqueEffect: "血牛与正义之火终极圣衣：提供海量 500 点基础生命池与 +4% 最大火焰抗性！" },
 { uId: "brassDome", name: "坚铜巨穹 · 角斗重铠", slot: "body", ico: "🛡", baseStat: { armor: 1250, maxRes: 5 },
 affixes: ["+1250 超巨额基础护甲", "+5% 全部元素最大抗性上限"],
 uniqueEffect: "承受暴击不造成任何额外伤害，护甲对荆棘反震的转化倍率提高 50%！" },
 { uId: "abyssus", name: "深渊之唤 · 祭礼之面", slot: "helmet", ico: "👹", baseStat: { armor: 280, atkMin: 45, atkMax: 72, critMulti: 110, str: 40 },
 affixes: ["附加 45~72 近战物理基础点伤", "+110% 近战暴击伤害加成!", "+40 全属性"],
 uniqueEffect: "闪打与旋风暴击流极致暴力头盔：提供超百倍近战暴击伤害！" },
 { uId: "hyrrisIre", name: "西里的战衣 · 星辰皮甲", slot: "body", ico: "🏹", baseStat: { evasion: 780, dex: 75, atkMin: 38, atkMax: 68 },
 affixes: ["附加 38~68 冰霜投射物点伤", "+75 敏捷", "+30% 法术压制率"],
 uniqueEffect: "弓手毕业神甲：大幅提高闪避与投射物冰霜点伤，翻滚无敌帧延长 35%！" }
].forEach(u => { if (!UNIQUE_ITEMS.some(x => x.uId === u.uId)) UNIQUE_ITEMS.push(u); });

const UD_PREFIX_POOL = [
 { key: 'incDmg', label: '全技能伤害提高', slots: 'all', baseMin: 8, baseMax: 58, weight: 100, fmt: v => `+${v}% 全技能伤害` },
 { key: 'hp', label: '最大生命', slots: 'all', baseMin: 18, baseMax: 135, weight: 110, fmt: v => `+${v} 最大生命` },
 { key: 'es', label: '最大能量护盾', slots: 'all', baseMin: 16, baseMax: 140, weight: 95, fmt: v => `+${v} 最大能量护盾` },
 { key: 'atkFlat', label: '附加物理与元素基础点伤', slots: ['weapon','offhand','gloves','ring1','ring2','amulet'], baseMin: 6, baseMax: 52, weight: 95, fmt: v => `+${v} 武器与法术基础点伤` },
 { key: 'incHp', label: '最大生命百分比', slots: ['body','helmet','belt','amulet','offhand'], baseMin: 3, baseMax: 18, weight: 80, fmt: v => `+${v}% 最大生命上限` },
 { key: 'armor', label: '复合护甲与闪避强化', slots: ['body','helmet','gloves','boots','offhand','belt'], baseMin: 45, baseMax: 360, weight: 90, fmt: v => `+${v} 护甲与闪避值` },
 { key: 'areaPct', label: '技能范围与投射穿透', slots: ['weapon','helmet','gloves','amulet'], baseMin: 6, baseMax: 32, weight: 75, fmt: v => `+${v}% 技能范围半径` },
 { key: 'pen', label: '全元素与混沌抗性穿透', slots: ['weapon','amulet','ring1','ring2'], baseMin: 3, baseMax: 16, weight: 65, fmt: v => `+${v}% 全抗性穿透` },
 { key: 'moveSpd', label: '猎人行军移动速度', slots: ['boots','amulet','belt'], baseMin: 6, baseMax: 35, weight: 95, fmt: v => `+${v}% 移动速度` },
 { key: 'leechPct', label: '生命与护盾击中回复', slots: ['weapon','gloves','ring1','ring2'], baseMin: 4, baseMax: 28, weight: 75, fmt: v => `击中回复 +${v} 生命与护盾` }
];

const UD_SUFFIX_POOL = [
 { key: 'atkSpd', label: '攻击与施法速度', slots: 'all', baseMin: 4, baseMax: 24, weight: 100, fmt: v => `+${v}% 攻击与施法速度` },
 { key: 'incCrit', label: '暴击几率提高', slots: 'all', baseMin: 12, baseMax: 56, weight: 95, fmt: v => `+${v}% 暴击几率` },
 { key: 'critMulti', label: '暴击伤害加成', slots: 'all', baseMin: 12, baseMax: 58, weight: 90, fmt: v => `+${v}% 暴击伤害加成` },
 { key: 'resAll', label: '全部元素抗性', slots: 'all', baseMin: 5, baseMax: 26, weight: 110, fmt: v => `+${v}% 全部元素抗性` },
 { key: 'chaosRes', label: '混沌抗性', slots: 'all', baseMin: 7, baseMax: 34, weight: 95, fmt: v => `+${v}% 混沌抗性` },
 { key: 'str', label: '力量属性', slots: 'all', baseMin: 10, baseMax: 60, weight: 90, fmt: v => `+${v} 力量` },
 { key: 'dex', label: '敏捷属性', slots: 'all', baseMin: 10, baseMax: 60, weight: 90, fmt: v => `+${v} 敏捷` },
 { key: 'int', label: '智力属性', slots: 'all', baseMin: 10, baseMax: 60, weight: 90, fmt: v => `+${v} 智力` },
 { key: 'cdr', label: '技能与触发冷却恢复', slots: ['belt','boots','amulet','helmet','offhand'], baseMin: 4, baseMax: 22, weight: 75, fmt: v => `+${v}% 冷却恢复速度` },
 { key: 'stagger', label: '首领破韧与召唤/图腾增幅', slots: 'all', baseMin: 8, baseMax: 38, weight: 80, fmt: v => `+${v}% 首领破韧与军团伤害` }
];

const UD_AUTHORITIES = [
 { id: 'casthor', name: '卡斯托尔战神权能', ico: '🔥', color: '#ef4444', implicit: '【战神权能基底】攻击与法术总伤害 +14%，首领破韧 +15%', stats: { incDmg: 14, stagger: 15 } },
 { id: 'alyssa', name: '阿莉莎冰神权能', ico: '❄', color: '#38bdf8', implicit: '【冰神权能基底】基础暴击率 +1.2%，暴击伤害 +24%', stats: { baseCrit: 1.2, critMulti: 24 } },
 { id: 'boreal', name: '波雷亚尔雷神权能', ico: '⚡', color: '#60a5fa', implicit: '【雷神权能基底】攻施速度 +10%，冷却恢复 +10%', stats: { atkSpd: 10, castSpd: 10, cdr: 10 } },
 { id: 'vesper', name: '维斯佩尔暗影权能', ico: '🐍', color: '#4ade80', implicit: '【暗影权能基底】全抗穿透 +8%，混沌抗性 +18%', stats: { pen: 8, chaosRes: 18 } },
 { id: 'seraphim', name: '塞拉菲姆圣光权能', ico: '☀️', color: '#facc15', implicit: '【圣光权能基底】最大生命 +8%，全最大抗性上限 +2%', stats: { incHp: 8, maxRes: 2 } },
 { id: 'aquila', name: '阿奎拉星神权能', ico: '🦅', color: '#fb923c', implicit: '【星神权能基底】移动速度 +10%，物品稀有度与金币 +30%', stats: { moveSpd: 10, mfRare: 30, goldFind: 30 } }
];

const UD_LEGENDARY_7TH_POOL = [
 { id: 'leg_more', text: '🔥【传说第7词缀】全部主动/触发/召唤/图腾总伤害独立 ×1.16', stats: { moreDmg: 16 } },
 { id: 'leg_crit', text: '🔥【传说第7词缀】基础暴击率 +1.8%，暴击伤害加成 +48%', stats: { baseCrit: 1.8, critMulti: 48 } },
 { id: 'leg_tank', text: '🔥【传说第7词缀】全元素最大抗性 +3%，最大生命与护盾 +14%', stats: { maxRes: 3, incHp: 14, incEs: 14 } },
 { id: 'leg_army', text: '🔥【传说第7词缀】最大召唤物+2 / 最大图腾+1 / 最大烙印+1，攻施速度 +14%', stats: { extraMinion: 2, extraTotem: 1, extraBrand: 1, atkSpd: 14, castSpd: 14 } },
 { id: 'leg_pen', text: '🔥【传说第7词缀】无视并穿透 16% 全抗性，技能冷却恢复 +16%', stats: { pen: 16, cdr: 16 } }
];

// Official UNDECEMBER Tier 1..10 Weights (gated by item iLvl!)
const UD_TIER_WEIGHTS = [
 { tier: 1, weight: 1, minIlvl: 1 },
 { tier: 2, weight: 6, minIlvl: 1 },
 { tier: 3, weight: 8, minIlvl: 10 },
 { tier: 4, weight: 12, minIlvl: 25 },
 { tier: 5, weight: 15, minIlvl: 40 },
 { tier: 6, weight: 18, minIlvl: 52 },
 { tier: 7, weight: 18, minIlvl: 62 },
 { tier: 8, weight: 12, minIlvl: 70 },
 { tier: 9, weight: 6, minIlvl: 78 },
 { tier: 10, weight: 4, minIlvl: 85 }
];

const PET_COMPANIONS = {};

// 18 Cosmetic 2.5D Pets — 100% IDENTICAL FUNCTIONALITY & STATS (UNIFIED_PET_SPEC)!
const UNIFIED_PET_SPEC = {
 radius: 520,
 speed: 680,
 goldBonus: 30,
 currBonus: 25,
 salvageBonusChance: 0.30
};

const COSMETIC_PETS_18 = [
 { id: 'owl', ico: '🦉', name: '🦉 奥尔星界猫头鹰', bodyCol: '#60a5fa', auraCol: '#38bdf8', shape: 'winged', theme: '萨鲁托观星塔灵禽，双翼洒下星尘微光' },
 { id: 'shiba', ico: '🐕', name: '🐕 萨鲁托猎宝柴犬', bodyCol: '#f59e0b', auraCol: '#fde047', shape: 'beast', theme: '身背迷你寻宝罗盘与行囊的忠诚金毛柴犬' },
 { id: 'dragon', ico: '🐉', name: '🐉 烬灭迷你炎龙', bodyCol: '#ef4444', auraCol: '#fb923c', shape: 'winged', theme: '玛格罗斯火山孵化的赤鳞幼龙，吐息火星' },
 { id: 'fairy', ico: '🧚', name: '🧚 虚空星灵仙子', bodyCol: '#c084fc', auraCol: '#e879f9', shape: 'spirit', theme: '流淌十二神星辉的蝶翼光灵' },
 { id: 'boneRaven', ico: '🐦‍⬛', name: '🐦‍⬛ 幽冥死灵骨鸦', bodyCol: '#34d399', auraCol: '#10b981', shape: 'winged', theme: '萦绕冥界碧火的亡灵渡鸦，眼眸闪烁魂光' },
 { id: 'cherubLion', ico: '🦁', name: '🦁 圣光炽天幼狮', bodyCol: '#fde047', auraCol: '#fef08a', shape: 'beast', theme: '披戴塞拉菲姆圣金鬃毛的守护幼狮' },
 { id: 'voidEye', ico: '👁', name: '👁 深渊触须魔眼', bodyCol: '#9333ea', auraCol: '#a855f7', shape: 'orb', theme: '维拉姆裂隙漂浮的微型观测魔眼' },
 { id: 'snowFox', ico: '🦊', name: '🦊 凛冬极光雪狐', bodyCol: '#bae6fd', auraCol: '#67e8f9', shape: 'beast', theme: '阿莉莎冰原双尾雪狐，踏过之处凝结冰晶' },
 { id: 'clockOwl', ico: '⚙️', name: '⚙️ 黄金发条机械鸮', bodyCol: '#d97706', auraCol: '#fbbf24', shape: 'construct',theme: '乌尔德工坊精制齿轮发条驱动的蒸汽机械鸟' },
 { id: 'bloodBat', ico: '🦇', name: '🦇 血月蝙蝠伯爵', bodyCol: '#be123c', auraCol: '#fb7185', shape: 'winged', theme: '身披猩红小斗篷的夜族蝠灵' },
 { id: 'jadeStag', ico: '🦌', name: '🦌 翡翠森灵幼鹿', bodyCol: '#4ade80', auraCol: '#86efac', shape: 'beast', theme: '鹿角盛开荧光灵花的森林守护幼鹿' },
 { id: 'stormHawk', ico: '🦅', name: '🦅 雷霆风暴幼鹰', bodyCol: '#818cf8', auraCol: '#60a5fa', shape: 'winged', theme: '波雷亚尔雷云之巅的闪电雏鹰' },
 { id: 'lavaTurtle', ico: '🐢', name: '🐢 熔核曜石火龟', bodyCol: '#ea580c', auraCol: '#f97316', shape: 'construct',theme: '背负微型黑曜石熔炉的憨厚火龟' },
 { id: 'arcaneCube', ico: '💠', name: '💠 星界奥术魔方', bodyCol: '#38bdf8', auraCol: '#7dd3fc', shape: 'orb', theme: '水瓶星宫自旋悬浮的几何符文魔方' },
 { id: 'shadowCat', ico: '🐈‍⬛', name: '🐈‍⬛ 暗影九尾灵猫', bodyCol: '#6366f1', auraCol: '#a5b4fc', shape: 'beast', theme: '悄无声息穿梭暗影裂隙的紫瞳灵猫' },
 { id: 'griffinCub', ico: '🪶', name: '🪶 皇家狮鹫幼崽', bodyCol: '#eab308', auraCol: '#fde68a', shape: 'winged', theme: '萨鲁托圣殿骑士团徽章同款狮鹫幼崽' },
 { id: 'alchSlime', ico: '🧪', name: '🧪 翠毒炼金软泥怪', bodyCol: '#84cc16', auraCol: '#bef264', shape: 'orb', theme: '阿黛尔炼金釜中诞生的半透明果冻灵宠' },
 { id: 'zodiacWisp', ico: '✨', name: '✨ 混沌黄道星灵', bodyCol: '#f472b6', auraCol: '#fbcfe8', shape: 'spirit', theme: '环绕微缩十二宫星环的创世星灵' }
];

// Rebuild PET_COMPANIONS with ALL 18 unlocked cosmetic skins sharing UNIFIED_PET_SPEC!
Object.keys(PET_COMPANIONS).forEach(k => delete PET_COMPANIONS[k]);
COSMETIC_PETS_18.forEach(cp => {
 PET_COMPANIONS[cp.id] = {
 id: cp.id,
 ico: cp.ico,
 name: cp.name,
 bodyCol: cp.bodyCol,
 auraCol: cp.auraCol,
 shape: cp.shape,
 theme: cp.theme,
 radius: UNIFIED_PET_SPEC.radius,
 speed: UNIFIED_PET_SPEC.speed,
 goldBonus: UNIFIED_PET_SPEC.goldBonus,
 currBonus: UNIFIED_PET_SPEC.currBonus,
 salvageBonusChance: UNIFIED_PET_SPEC.salvageBonusChance,
 unlocked: true,
 desc: `【外观专属·全萌宠同属性】${cp.theme}。全屏拾取半径 ${UNIFIED_PET_SPEC.radius} 码 · 移速 ${UNIFIED_PET_SPEC.speed} · 金币 +${UNIFIED_PET_SPEC.goldBonus}% · 通货 +${UNIFIED_PET_SPEC.currBonus}% · 自动分解 30% 返还通货！`
 };
});

const UNIQUE_36_MECHS = [
 { id: 'hh_steal', tag: '猎首飙车', desc: '击败稀有精英窃取其词缀20秒（每层+28%伤/+10%攻施移速）' },
 { id: 'mb_flask', tag: '药剂永续', desc: '功能药剂永久生效不耗充能，且药剂效果提高 +25%' },
 { id: 'cospri_nova', tag: '暴击冰爆', desc: '暴击命中时自动在目标处额外释放一次无消耗【冰霜新星】' },
 { id: 'mjolner_arc', tag: '雷锤电弧', desc: '攻击命中时自动触发无消耗【连环闪电弧】弹射清场' },
 { id: 'void_tri', tag: '三元神剑', desc: '物理与基础伤害获得额外 +95% 随机火焰/冰霜/闪电三元增幅' },
 { id: 'str_chaos', tag: '千力混沌', desc: '总力量提高 +15%，每 80 点力量附加 22~78 混沌基础点伤' },
 { id: 'dex_speed', tag: '千敏幻影', desc: '总敏捷提高 +15%，每 100 点敏捷提供 +6% 行动速度与额外冰点伤' },
 { id: 'int_archmage', tag: '千智奥术', desc: '总智力提高 +15%，每 100 点智力提供 +55 护盾与 +18% 法术总伤' },
 { id: 'omni_all', tag: '全知星链', desc: '全黄道三围属性 +65，每 150 点全属性穿透 +5% 全抗性' },
 { id: 'shav_ci', tag: '护盾壁垒', desc: '混沌伤害无法穿透能量护盾，最大能量护盾额外 ×1.22' },
 { id: 'aegis_block', tag: '极光格挡', desc: '+14% 双格挡率，成功格挡立即回复等同护甲值 3% 的能量护盾与生命' },
 { id: 'thorns_quake', tag: '荆棘反震', desc: '格挡或受击时爆发护甲 220% 的范围物理荆棘震波' },
 { id: 'rf_solar', tag: '正火日冕', desc: '最大火焰抗性 +4%，每秒生命再生 +2.8%，持续与火焰范围伤害 ×1.26' },
 { id: 'minion_legion', tag: '亡灵统帅', desc: '最大召唤物上限 +3，召唤物攻施速度 +28% 且总伤害 ×1.25' },
 { id: 'totem_bastion', tag: '先祖炮台', desc: '最大图腾上限 +2，每座激活图腾为你提供 4% 减伤与 ×1.10 伤害' },
 { id: 'brand_over', tag: '超载烙印', desc: '最大奥术烙印上限 +2，烙印激活频率 +25% 且附带感电曝露' },
 { id: 'nimis_return', tag: '归返飞弹', desc: '投射物数量 +2，所有投射物飞行终点自动折返二次穿透目标' },
 { id: 'chain_fork', tag: '弹射雷网', desc: '连锁弹射次数 +3，投射物穿透 +2，连锁伤害 ×1.22' },
 { id: 'coc_turbo', tag: '触发超频', desc: '所有触发类符文(CoC/CwC/CwDT)冷却缩减 28%，触发法术总伤 ×1.24' },
 { id: 'blood_sac', tag: '猩红献祭', desc: '最大生命 +18%，技能消耗生命或低血时暴击伤害 +65%、总伤 ×1.22' },
 { id: 'arch_mana', tag: '大魔导师', desc: '最大魔力 +240，法术附加最大魔力 12% 的额外闪电/奥术基础点伤' },
 { id: 'shield_scale', tag: '灵盾重装', desc: '盾牌与防具护甲/护盾提高 +30%，盾系技能额外获得副手防御 18% 点伤' },
 { id: 'bleed_rupture', tag: '绯红撕裂', desc: '攻击 100% 施加流血腐蚀，对流血或中毒敌人总伤害 ×1.25' },
 { id: 'poison_plague', tag: '瘟疫毒爆', desc: '混沌与毒伤 ×1.24，击败受毒/诅咒敌人 45% 几率引发 20% 生命紫炎毒爆' },
 { id: 'freeze_shatter', tag: '凛冬碎冰', desc: '穿透 15% 冰霜抗性，击中冰缓敌人暴击率 +3.5% 且碎冰范围爆炸' },
 { id: 'fire_meteor', tag: '天火陨星', desc: '穿透 15% 火焰抗性，暴击或重击时有 35% 几率召唤熔火陨石轰击' },
 { id: 'stagger_titan', tag: '破韧巨锤', desc: '对首领紫色破韧条削减效率 +48%，对破韧眩晕首领伤害 ×1.30' },
 { id: 'flicker_frenzy', tag: '闪打狂怒', desc: '位移与近战攻速 +24%，闪现/跃击后 4 秒内获得 ×1.24 狂怒连斩增伤' },
 { id: 'energy_blade', tag: '能量光刃', desc: '将最大能量护盾的 15% 转化为武器全技能闪电与奥术附加点伤' },
 { id: 'cull_reaper', tag: '死神斩杀', desc: '直接斩杀生命低于 15% 的敌人（含异界首领），击杀瞬回 5% 生命护盾' },
 { id: 'zodiac_mastery', tag: '黄道神威', desc: '所有已激活黄道专精核心(Mastery)与神威祝福效果提高 +30%' },
 { id: 'echo_mirage', tag: '残像双生', desc: '施放主动技能有 28% 几率唤出恶月幻影免费追击一次（55%伤害）' },
 { id: 'blackhole_pull', tag: '虚空引力', desc: '范围技能半径 +28%，击中时自动向技能中心牵引聚拢周围非首领敌人' },
 { id: 'greed_jackpot', tag: '黄金圣杯', desc: '萨鲁托金币获取 +65%，物品稀有度 +50%，庆典讨伐徽记掉率翻倍' },
 { id: 'immortal_ward', tag: '不朽圣衣', desc: '全部元素与混沌最大抗性上限 +3%，物理减伤 +8%，免疫腐化流血' },
 { id: 'prism_trinity', tag: '三相棱光', desc: '全元素伤害 ×1.26，元素穿透 +12%，同时施加点燃/冰缓/感电三元异常' }
];

(function buildExact500Uniques() {
 const existingBySlot = {};
 EQUIP_SLOTS.forEach(s => { existingBySlot[s.key] = []; });

 // Tag existing classic uniques with matching uMech & preserve them first!
 const classicMechMap = {
 headhunter: 'hh_steal', mageblood: 'mb_flask', cospri: 'cospri_nova',
 voidforge: 'void_tri', alberon: 'str_chaos', shavronne: 'shav_ci',
 aegisAurora: 'aegis_block', starforge: 'stagger_titan', astramentis: 'omni_all',
 stormWhisper: 'arch_mana', zodiacCrown: 'zodiac_mastery', abyssGrip: 'poison_plague',
 deathsDoor: 'immortal_ward', hollowPalm: 'zodiac_mastery', nimisRing: 'nimis_return',
 kaomHeart: 'rf_solar', abyssus: 'flicker_frenzy', hyrrisIre: 'dex_speed',
 brassDome: 'thorns_quake', omniscience: 'omni_all'
 };

 const usedNames = new Set();
 const usedIds = new Set();
 const cleanList = [];

 UNIQUE_ITEMS.forEach(u => {
 if (!u || !u.slot || !existingBySlot[u.slot] || usedIds.has(u.uId) || usedNames.has(u.name)) return;
 if (existingBySlot[u.slot].length >= 50) return;
 u.uMech = classicMechMap[u.uId] || UNIQUE_36_MECHS[cleanList.length % UNIQUE_36_MECHS.length].id;
 usedIds.add(u.uId);
 usedNames.add(u.name);
 existingBySlot[u.slot].push(u);
 cleanList.push(u);
 });

 const slotLore = {
 weapon: {
 icos: ['🗡','⚔️','🪄','🏹','🪓','🔨','🔱','🌙'],
 prefixes: ['塑星','裂界','卡斯托尔','维拉姆','玛格罗斯','凛冬','炽天','虚空','血月','雷霆','冥神','黄道','深渊','审判','苍穹','噬魂','破晓','永夜','龙脊','星陨','神罚','暗影','混沌','圣裁','极光','绯红','翠毒','奥术','幻影','不朽','灾厄','风行','霜语','炎狱','秘法','古神','圣殿','狂猎','天谴','禁忌','星辰','暴君','救赎','湮灭','虹光','涅槃','织命','碎骨','万钧','创世'],
 nouns: ['魔剑','巨刃','秘杖','神弓','战斧','重锤','星枪','月刃','细剑','法杖']
 },
 offhand: {
 icos: ['🛡','📖','🔮','⚜️','🧿'],
 prefixes: ['极光','圣堂','不灭','镜面','埃癸斯','塞拉菲姆','深渊','星轨','荆棘','龙鳞','凛冬','炽炎','虚空','死灵','秘术','磐石','苍穹','混沌','月影','王权','铁壁','神恩','噬魔','雷鸣','霜心','血誓','古神','黄道','守望','圣耀','冥河','幻象','重力','棱镜','天启','宿命','永生','逆鳞','裁决','圣盾','暗星','秘典','魂瓮','箭袋','法球','壁垒','星盘','圣杯','魔眼','圣物'],
 nouns: ['鸢盾','塔盾','魔典','法球','圣盾','魂匣']
 },
 helmet: {
 icos: ['👑','🪖','🎭',' horned '],
 prefixes: ['萨鲁托','无上','深渊','白羊','狮子','摩羯','死神','虚空','星冕','炽天','冰凰','雷帝','毒蛇','狂战','先祖','圣宗','秘术','暗影','幻梦','永夜','破晓','猎魔','龙角','荆棘','血誓','大魔导','神谕','审判','星界','混沌','苍白','黄金','黑曜','棱光','风暴','冥府','不朽','暴君','圣光','月神','禁忌','织命','灾厄','极寒','熔火','疾风','铁血','万象','宿命','创世'],
 nouns: ['神威冠','帝王盔','秘术冕','骸骨冠','战狂盔','假面']
 },
 body: {
 icos: ['🧥','🥋','🦺','🛡'],
 prefixes: ['薛朗','冈姆','贪婪','黄道','炽天使','维拉姆','玛格罗斯','星辰','虚空','不朽','荆棘','极光','深渊','血誓','冥王','龙鳞','凛冬','雷霆','翠毒','圣殿','幻影','大奥术','先祖','铁壁','暗夜','破界','混沌','苍穹','神恩','灾厄','日冕','月华','暴君','救赎','禁忌','织命','星界','秘法','狂猎','永冻','炎狱','风神','古神','碎星','棱镜','涅槃','猎魔','圣裁','宿命','创世'],
 nouns: ['护身长袍','重装胸甲','圣战板甲','秘术祭衣','猎手皮甲','龙鳞战衣']
 },
 gloves: {
 icos: ['🧤','👊','🦾'],
 prefixes: ['深渊','阿兹里','塑界','战狂','凛冬','雷霆','虚空','噬魂','星轨','血爪','极速','神射手','死灵','先祖','炽炎','翠毒','黄金','铁拳','幻影','秘法','圣光','暗影','混沌','苍穹','破阵','荆棘','龙爪','霜握','炎拳','风行','暴君','审判','禁忌','织命','灾厄','月影','日冕','棱光','大魔导','猎鹰','不朽','古神','碎骨','万钧','星界','宿命','逆鳞','裁决','涅槃','创世'],
 nouns: ['暗影护手','重装铁腕','秘术丝手套','龙鳞拳甲','猎手护腕']
 },
 boots: {
 icos: ['🥾','👢','⚡'],
 prefixes: ['阿尔贝隆','死神','疾风','踏星','虚空','炽焰','凌波','雷霆','猎影','金牛','双子','深渊','极光','血迹','亡灵','先祖','圣殿','幻步','秘法','苍穹','混沌','铁蹄','龙行','霜踏','炎踪','翠毒','黄金','暴君','审判','禁忌','织命','灾厄','月影','日冕','棱光','顺风','不朽','古神','碎地','万钧','星界','宿命','逆风','裁决','涅槃','流光','追猎','破界','神行','创世'],
 nouns: ['军团重靴','圣战胫甲','逐风长靴','秘术便鞋','踏云战靴']
 },
 amulet: {
 icos: ['📿','🧿','💠','☀️'],
 prefixes: ['敏锐','全知','群星','卡斯托尔','阿莉莎','波雷亚尔','维斯佩尔','塞拉菲姆','阿奎拉','虚空','深渊','血誓','永恒','黄道','炽天','凛冬','雷神','冥界','龙魂','凤凰','圣光','暗影','混沌','苍穹','大魔导','先祖','死灵','猎首','棱镜','宿命','禁忌','织命','灾厄','月华','日冕','星核','不朽','古神','破晓','永夜','暴君','救赎','幻象','黄金','翠毒','万象','神谕','涅槃','圣裁','创世'],
 nouns: ['玛瑙护符','星辰项链','神威圣徽','黑曜吊坠','黄道星链']
 },
 ring1: {
 icos: ['💍','🔮','⭕'],
 prefixes: ['萨鲁托','明恩','赌神','元素','虚空','白羊','狮子','天蝎','射手','水瓶','炽炎','极寒','雷暴','深渊','血盟','死灵','先祖','秘法','星界','混沌','黄金','苍穹','荆棘','龙眼','霜环','炎戒','风语','暴君','审判','禁忌','织命','灾厄','月影','日冕','棱光','不朽','古神','破阵','万钧','宿命','幻影','圣光','暗夜','翠毒','大魔导','猎魔','涅槃','王权','契约','创世'],
 nouns: ['圣王之戒','潜能魔戒','黄道指环','紫晶宝戒','暗金印戒']
 },
 ring2: {
 icos: ['💫','💍','🌟'],
 prefixes: ['尼米斯','归返','星陨','双子','处女','天秤','巨蟹','双鱼','摩羯','虚空','极光','雷霆','凛冬','业火','剧毒','幻象','回响','秘术','暗影','混沌','苍穹','神恩','血月','龙魂','霜星','炎阳','疾风','暴君','裁决','禁忌','织命','灾厄','永夜','破晓','棱镜','不朽','古神','碎星','万象','宿命','顺风','铁壁','凋零','大奥术','圣堂','狂猎','涅槃','星轨','神威','创世'],
 nouns: ['归返星戒','幻影指环','双生魔戒','星辰宝戒','秘法印戒']
 },
 belt: {
 icos: ['🎗','💀','🧪','⛓️'],
 prefixes: ['猎首','法师','不朽','巨人','深渊','黄道','雷霆','凛冬','炽炎','虚空','泰坦','狂战','炼金','死灵','先祖','圣殿','幻影','秘法','苍穹','混沌','铁血','龙脊','霜缚','炎链','翠毒','黄金','暴君','审判','禁忌','织命','灾厄','月影','日冕','棱光','千力','千敏','千智','古神','碎地','万钧','星界','宿命','永生','逆鳞','裁决','涅槃','猎魔','圣光','暗夜','创世'],
 nouns: ['重型腰带','水晶腰带','皮革腰带','军团扣带','链甲腰带']
 }
 };

 EQUIP_SLOTS.forEach((sl, sIdx) => {
 const lore = slotLore[sl.key];
 let idx = 0;
 while (existingBySlot[sl.key].length < 50) {
 const nIdx = existingBySlot[sl.key].length;
 const mech = UNIQUE_36_MECHS[(sIdx * 7 + nIdx) % UNIQUE_36_MECHS.length];
 const pfx = lore.prefixes[nIdx % lore.prefixes.length];
 const noun = lore.nouns[(nIdx + sIdx) % lore.nouns.length];
 let candName = `${pfx}之${noun}`;
 if (usedNames.has(candName)) candName = `${pfx}·${mech.tag}${noun}`;
 if (usedNames.has(candName)) candName = `${pfx}·第${nIdx + 1}圣物${noun}`;
 usedNames.add(candName);

 const uId = `u500_${sl.key}_${nIdx + 1}_${ idx++ }`;
 usedIds.add(uId);

 const baseStat = {};
 const affixes = [];
 if (sl.key === 'weapon') {
 baseStat.atkMin = 68 + (nIdx % 9) * 11;
 baseStat.atkMax = 138 + (nIdx % 11) * 16;
 baseStat.crit = +(7.2 + (nIdx % 6) * 0.4).toFixed(1);
 baseStat.incDmg = 32 + (nIdx % 5) * 6;
 affixes.push(`+${baseStat.incDmg}% 武器与全技能伤害`, `+${12 + (nIdx % 4) * 4}% 攻击与施法速度`, `+${25 + (nIdx % 5) * 8}% 暴击伤害加成`);
 } else if (sl.key === 'offhand') {
 baseStat.armor = 280 + (nIdx % 8) * 35;
 baseStat.es = 135 + (nIdx % 7) * 22;
 baseStat.block = 24 + (nIdx % 4) * 3;
 affixes.push(`+${baseStat.block}% 攻击与法术格挡`, `+${60 + (nIdx % 5) * 15} 最大生命与护盾`, `+${12 + (nIdx % 4) * 3}% 全部元素抗性`);
 } else if (['helmet', 'body', 'gloves', 'boots'].includes(sl.key)) {
 const m = sl.key === 'body' ? 1.85 : 1.0;
 baseStat.armor = Math.round((190 + (nIdx % 7) * 28) * m);
 baseStat.es = Math.round((95 + (nIdx % 6) * 20) * m);
 baseStat.hp = Math.round((68 + (nIdx % 6) * 12) * m);
 if (sl.key === 'boots') baseStat.moveSpd = 28 + (nIdx % 3) * 4;
 affixes.push(`+${baseStat.hp} 最大生命 / +${baseStat.es} 能量护盾`, `+${14 + (nIdx % 5) * 4}% 全元素与混沌抗性`, sl.key === 'boots' ? `+${baseStat.moveSpd}% 移动速度` : `+${18 + (nIdx % 5) * 5}% 契合流派总伤害`);
 } else {
 baseStat.hp = 62 + (nIdx % 6) * 10;
 baseStat.str = 24 + (nIdx % 5) * 8;
 baseStat.dex = 24 + ((nIdx + 2) % 5) * 8;
 baseStat.int = 24 + ((nIdx + 4) % 5) * 8;
 baseStat.resAll = 12 + (nIdx % 4) * 3;
 affixes.push(`+${baseStat.hp} 最大生命`, `+${baseStat.str}力 / +${baseStat.dex}敏 / +${baseStat.int}智`, `+${baseStat.resAll}% 全部元素抗性`);
 }

 const itemObj = {
 uId,
 name: candName,
 slot: sl.key,
 ico: lore.icos[nIdx % lore.icos.length].trim() || sl.ico,
 uMech: mech.id,
 mechTag: mech.tag,
 baseStat,
 affixes,
 uniqueEffect: `【${mech.tag}】${mech.desc}`
 };
 existingBySlot[sl.key].push(itemObj);
 cleanList.push(itemObj);
 }
 });

 UNIQUE_ITEMS.length = 0;
 cleanList.forEach(x => UNIQUE_ITEMS.push(x));
})();
