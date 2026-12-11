// Saluto Haven World Data: Currencies, Deities, Scarabs, Kirac Crafts, Raid Bosses & 9 Stationed Town NPCs

const CURRENCIES = [
 { id: 'transmute', name: '蜕变石', ico: '🔹', desc: '普通白装升级为魔法蓝装（1-2条词缀）' },
 { id: 'alteration', name: '改造石', ico: '🌀', desc: '重铸魔法蓝装随机词缀' },
 { id: 'regal', name: '富豪石', ico: '👑', desc: '魔法蓝装升级为稀有黄装并追加词缀' },
 { id: 'alchemy', name: '点金石', ico: '🟡', desc: '普通白装直接点化为4-6词缀稀有黄装' },
 { id: 'chaos', name: '混沌石', ico: '🔮', desc: '重铸稀有黄装全部随机词缀（保留品质）' },
 { id: 'exalted', name: '崇高石', ico: '🌟', desc: '为稀有黄装额外崇高附加1条高阶词缀（上限6条）' },
 { id: 'divine', name: '神圣石', ico: '✨', desc: '重roll装备词缀数值区间，或重洗魔像吸收率(75%~125%)' },
 { id: 'vaal', name: '瓦尔宝珠', ico: '🩸', desc: '腐化装备或星盘珠宝，有几率赋予瓦尔基底或传奇异变' },
 { id: 'whetstone', name: '铁匠打磨石', ico: '⚒', desc: '在铁匠克罗科或锻造台提升装备品质(+0%→+20%)' },
 { id: 'skillEngrave', name: '主动符文刻印石', ico: '💠', desc: '令Lv.20+主动技能符文开启【源初/真理/超越】三系形态觉醒' },
 { id: 'linkEngrave', name: '辅助符文刻印石', ico: '🔷', desc: '令辅助/触发符文开启三系刻印觉醒（免蓝耗增幅/缩减CoC冷却/+1等级）' },
 { id: 'unityLink', name: '合一之链', ico: '🔗', desc: '在拉克里玛魔像圣物槽吞噬传奇暗金装备并继承核心词缀' },
 { id: 'charmEssence', name: '传说护符上升精华', ico: '☯', desc: '将稀有护符升华为传说神威护符或洗练传说终局词缀' }
];

const DEITIES = [
 { id: 'casthor', name: '卡斯托尔 (战火之神)', color: '#ef4444', bonus40: '+22% 攻击与火焰伤害', bonus80: '穿透 10% 火焰与物理抗性', bonus140: '【神威阶】总击中伤害 ×1.20 且攻击附带熔火余烬' },
 { id: 'alyssa', name: '阿莉莎 (凛冬女神)', color: '#38bdf8', bonus40: '+25% 冰霜伤害与暴击率', bonus80: '+35% 暴击伤害加成', bonus140: '【神威阶】暴击无视敌人冰抗且冻结阈值减半，总伤 ×1.18' },
 { id: 'boreal', name: '波雷亚尔 (疾风雷神)', color: '#a78bfa', bonus40: '+14% 攻施速度与 +10% 移速', bonus80: '冷却恢复 +20% 且连锁 +1', bonus140: '【神威阶】行动速度 ×1.15 且闪电伤害幸运掷骰' },
 { id: 'vesper', name: '维斯佩尔 (暗影毒神)', color: '#4ade80', bonus40: '+26% 混沌与持续伤害', bonus80: '+25% 混沌抗性且毒伤叠加快', bonus140: '【神威阶】总混沌与持续伤害 ×1.24 且附带10%生命枯萎' },
 { id: 'seraphim', name: '塞拉菲姆 (圣光守护)', color: '#facc15', bonus40: '+16% 最大生命与能量护盾', bonus80: '+8% 格挡率与 +4% 全最大抗性上限', bonus140: '【神威阶】承受全部伤害降低 15%，每秒回复 3% 生命与护盾' },
 { id: 'aquila', name: '阿奎拉 (贪婪星神)', color: '#fb923c', bonus40: '+35% 金币获取与物品数量', bonus80: '+45% 传奇暗金与庆典币掉率', bonus140: '【神威阶】首领双倍掉落几率 +30%，总全伤害 ×1.15' }
];

const SCARABS_DB = [
 { id: 'sc_abyss', name: '镀金深渊圣甲虫', ico: '🪲', bonusQuant: 35, desc: '地图内额外生成深渊精英裂隙群与深渊尖塔，怪物群密度 +35%' },
 { id: 'sc_titan', name: '犄角泰坦圣甲虫', ico: '🦂', bonusRare: 65, desc: '地图首领生命 ×1.6，但必额外掉落传奇暗金或高阶神威护符与双倍庆典币' },
 { id: 'sc_shrine', name: '璀璨神龛圣甲虫', ico: '⛩️', bonusQuant: 25, desc: '地图内生成 3 座流放加速/暴击/不灭神龛，拾取神龛持续时间延长 100%' },
 { id: 'sc_strongbox', name: '秘宝保险箱圣甲虫', ico: '🧰', bonusQuant: 30, desc: '地图内额外刷出 3 个暗金/通货秘宝箱，开启秘宝箱有 25% 几率二次开箱' },
 { id: 'sc_rune', name: '恶月符文星辰甲虫', ico: '💠', bonusRare: 40, desc: '怪物掉落符文刻印石、传说护符精华与合一之链的几率提高 +120%' },
 { id: 'sc_festival', name: '萨鲁托庆典徽记甲虫', ico: '🪙', bonusQuant: 30, desc: '精英与首领额外掉落 +100% 庆典讨伐徽记与大量金币袋' }
];

const KIRAC_CRAFTS = [
 { id: 'kc_free', name: '标准混沌制图 (免费)', costChaos: 0, quant: 0, desc: '默认开启 6 扇异界传送门，无额外消耗' },
 { id: 'kc_fortune', name: '勇者之运 (消耗 3 混沌石)', costChaos: 3, quant: 28, rare: 35, desc: '物品数量 +28%，稀有度 +35%，随机附赠深渊或秘宝箱词缀' },
 { id: 'kc_ambush', name: '奇袭秘宝狂潮 (消耗 4 混沌石)', costChaos: 4, quant: 32, boxes: 3, desc: '地图内额外生成 3 座可交互高收益秘宝箱' },
 { id: 'kc_domination', name: '神龛庇护 (消耗 3 混沌石)', costChaos: 3, quant: 22, shrines: 3, desc: '地图内额外生成 3 座强化神龛助你高速刷图' },
 { id: 'kc_essence', name: '黄道星辰涌动 (消耗 6 混沌石)', costChaos: 6, quant: 45, rare: 60, desc: '护符、星盘珠宝与高装等 T1 黄装掉率大幅提升' },
 { id: 'kc_delirium', name: '惊惧迷雾压境 (消耗 8 混沌石)', costChaos: 8, quant: 75, rare: 90, monsterMore: 1.35, desc: '怪物伤害与血量提高 35%，物品数量 +75%、稀有度 +90%、金币翻倍！' }
];

const RAID_BOSSES = {
 magroth: {
 id: 'magroth', name: '熔岩灾厄巨神 · 玛格罗斯', ico: '🌋', lvNormal: 80, lvHard: 95,
 hpBase: 165000, dmgBase: 155, staggerMax: 1000, color: '#f97316',
 desc: '恶月十三经典降临突袭巨兽！周期性蓄力【灭世熔核咆哮】，必须在蓄力结束前打满紫色破韧条将其打断眩晕（或躲入圣光护罩），击败必掉限定神圣阵列符石与大量庆典徽记！',
 dropStone: 'magrothStone'
 },
 vilam: {
 id: 'vilam', name: '虚空织命主宰 · 维拉姆', ico: '🌌', lvNormal: 80, lvHard: 95,
 hpBase: 4200000, dmgBase: 265, staggerMax: 1650, color: '#a855f7',
 desc: '统御黄道暗面的终局突袭神明！释放十字虚空激光与追踪暗物质球，蓄力【次元坍缩审判】时破韧效率提升至 2.1×，破韧眩晕 6 秒内承受 1.65× 全伤害！',
 dropStone: 'vilamStone'
 },
 celene: {
 id: 'celene', name: '星穹冰霜女皇 · 塞勒涅', ico: '❄️', lvNormal: 82, lvHard: 96,
 hpBase: 3650000, dmgBase: 245, staggerMax: 1520, color: '#38bdf8',
 desc: '凛冬星宫降临女皇！释放螺旋冰枪弹幕与极寒新星环，蓄力【绝对零度星陨审判】时需迅速破韧或躲入金色圣光护罩，必掉【塞勒涅·星穹凛冬阵列石】！',
 dropStone: 'celeneStone'
 },
 karthus: {
 id: 'karthus', name: '深渊蚀日魔龙 · 卡尔萨斯', ico: '🐲', lvNormal: 85, lvHard: 98,
 hpBase: 4800000, dmgBase: 280, staggerMax: 1780, color: '#f43f5e',
 desc: '吞噬恒星的终极混沌古龙！喷吐五向扇形蚀日龙息与陨星混沌冲击波，蓄力【蚀日灭世吐息】期间破韧易伤大幅提升，击败必掉【卡尔萨斯·蚀日魔龙阵列石】！',
 dropStone: 'karthusStone'
 }
};

const SALUTO_TOWN_NPCS = [];

[
 { badge: '十四流派 T0', id: 'blacksmith', name: '铁匠宗师·克罗科', role: '恶月十三附魔台 / 前后缀精铸 / 自动连洗', ico: '⚒', x: -295, y: -155, color: '#f97316',
 greeting: '“来对地方了猎人！把装备放上我的黄道符文铁砧——前后缀分栏精洗、艾莉莎锁词、维斯佩尔必出T10顶阶，还支持一键自动连续附魔！”' },
 { badge: '十四流派 T0', id: 'merchant', name: '行商与赌徒·布朗', role: '金币军械铺 / 暗黑未鉴定神秘盲盒', ico: '💰', x: 295, y: -155, color: '#facc15',
 greeting: '“刚从混沌裂隙背回来的未鉴定秘宝匣！只要萨鲁托金币管够，猎首和法师之血随时可能从盒子里跳出来！”' },
 { badge: '十四流派 T0', id: 'eventTrader', name: '庆典黑市官·卡门', role: '庆典徽记兑换 / 神圣符石 / 限定萌宠', ico: '🎪', x: -340, y: 120, color: '#ec4899',
 greeting: '“用讨伐深渊与突袭巨兽赢取的【庆典讨伐徽记】，来换取神圣阵列符石、合一之链与炎龙星灵萌宠吧！”' },
 { badge: '十四流派 T0', id: 'mystic', name: '占星与符文导师·波琳', role: '六角符文三系觉醒 / 黄道星盘洗点', ico: '🔮', x: 340, y: 120, color: '#a855f7',
 greeting: '“十二神的星轨因你而流转。满级符文可在此开启【源初·真理·超越】形态变异，也可重置629节点星盘。”' },
 { badge: '十四流派 T0', id: 'alchemist', name: '皇家炼金师·阿黛尔', role: '圣瓶药剂调配 / 精华通货快速兑换', ico: '🧪', x: -165, y: -255, color: '#34d399',
 greeting: '“一瓶调配得当的水银或坚岩圣瓶能在突袭首领灭世重击下救你一命！缺附魔精华也可以找我用金币调配。”' },
 { badge: '十四流派 T0', id: 'highPriest', name: '十二神大主教·塞缪尔', role: '六大升华试炼转职 / 护符混沌之星', ico: '🏛', x: 165, y: -255, color: '#fde047',
 greeting: '“处刑者、秘术家、锐眼、死灵师、圣宗、勇士——踏上神殿祭坛，缔结你的终局升华契约与十二神祝福！”' },
 { badge: '十四流派 T0', id: 'chaosStatue', name: '奇拉克与混沌制图雕像', role: '开启6门异界 / 38点星图 / 四大降临突袭', ico: '🌀', x: 0, y: -285, color: '#38bdf8',
 greeting: '“镶嵌圣甲虫，点亮38节点异界星图，6扇实体异界传送门与裂隙迷雾将在此环绕展开！”' },
 { badge: '十四流派 T0', id: 'lacrimaStatue', name: '拉克里玛魔像守卫', role: '魔像圣物槽吞噬暗金 / 跨部位双传奇', ico: '🗿', x: 195, y: 245, color: '#fb923c',
 greeting: '“向远古魔像献祭任意传奇暗金装备，即可在不占用穿戴栏位的前提下完整继承其核心特效！”' },
 { badge: '十四流派 T0', id: 'drillmaster', name: '皇家演武教官·雷恩', role: '十四大BD毕业流派试穿 / 木桩DPS实测', ico: '🎯', x: -235, y: 255, color: '#a3e635',
 greeting: '“想体验死灵大军、攻城图腾、正火散步、闪打瞬杀、大法师电弧还是CoC冰新星？在我身旁一键试穿14大毕业BD直接轰木桩！”' }
].forEach(n => SALUTO_TOWN_NPCS.push(n));

// 1. Move Drillmaster Raine AWAY from South-Courtyard Training Dummies so Left-Click NEVER hijacks movement!
(function repositionDrillmasterAwayFromDummies() {
 const dm = SALUTO_TOWN_NPCS.find(n => n.id === 'drillmaster');
 if (dm) {
 dm.x = -395;
 dm.y = 245;
 }
})();
