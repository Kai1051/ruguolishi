/* 如果历史 — 历史知识、城市、势力与配色数据 */

export const MIN_YEAR = -3000;
export const MAX_YEAR = 2025;

export const SNAPSHOT_YEARS = [-3000, -2000, -1000, -500, -323, -200, -1, 200, 400, 600, 800, 1000, 1200, 1300, 1400, 1492, 1600, 1700, 1800, 1815, 1900, 1914, 1938, 1945, 1960, 1994, 2010];

export const ERAS = [
  {
    from: -3000, to: -2000, chapter: '01', title: '河流与泥板', en: 'RIVERS & TABLETS',
    body: '大河冲积出最早的城邦。尼罗河畔的象形文字、两河流域的楔形文字与印度河谷的印章，几乎同时把口述的记忆钉在石头上。',
    quote: '“王权自天而降。”——《苏美尔王表》',
    events: ['乌鲁克城墙内聚集数万居民', '埃及早王朝统一上下尼罗河', '印度河谷出现规划严整的城市']
  },
  {
    from: -2000, to: -1200, chapter: '02', title: '青铜的秩序', en: 'THE BRONZE ORDER',
    body: '青铜、马与战车把遥远的绿洲连成网络。商王朝在黄河中游筑起城邑，巴比伦的法官把律法刻上玄武岩，克里特的船队驶过东地中海。',
    quote: '“以眼还眼，以牙还牙。”——《汉谟拉比法典》',
    events: ['汉谟拉比统一两河流域', '商王盘庚迁都于殷', '迈锡尼人进入爱琴海世界']
  },
  {
    from: -1200, to: -500, chapter: '03', title: '铁与先知', en: 'IRON & PROPHETS',
    body: '青铜时代的宫廷在连环崩塌中熄灭，铁器却让更多人握住了武器。腓尼基字母、希伯来先知、印度苦行者与中国的诸子，在同一个轴心时代追问秩序。',
    quote: '“知者不惑，仁者不忧，勇者不惧。”——孔子',
    events: ['周室东迁，诸侯争霸', '亚述帝国以铁甲军威震近东', '佛陀在菩提树下悟道']
  },
  {
    from: -500, to: -1, chapter: '04', title: '古典世界', en: 'THE CLASSICAL WORLD',
    body: '从爱琴海到黄河，帝国与城邦同时扩张。亚历山大把希腊语带到印度河，罗马把地中海变成内湖，秦汉则把郡县制推向东亚的尽头。',
    quote: '“我来，我见，我征服。”——恺撒',
    events: ['亚历山大东征至印度河', '秦始皇统一文字与度量衡', '罗马从共和国走向帝国']
  },
  {
    from: -1, to: 500, chapter: '05', title: '帝国的正午', en: 'HIGH NOON OF EMPIRES',
    body: '丝绸之路把长安、贵霜、安息与罗马串成一条昂贵的项链。瘟疫、通胀与边境压力接踵而至，两大古典帝国先后裂开，新的信仰填补了空出的祭坛。',
    quote: '“条条大路通罗马。”——中世纪谚语',
    events: ['基督教在罗马帝国传播', '东汉蔡伦改进造纸术', '萨珊波斯崛起']
  },
  {
    from: 500, to: 1000, chapter: '06', title: '信仰与迁徙', en: 'FAITH & MIGRATION',
    body: '伊斯兰的旗帜从阿拉伯半岛展开，突厥与斯拉夫部族在草原与森林间迁徙。长安的胡商、巴格达的翻译家与科尔多瓦的诗人，共享一个正在变大的世界。',
    quote: '“求知，哪怕远在中国。”——阿拉伯谚语',
    events: ['穆罕默德在麦地那建立共同体', '唐长安成为世界都会', '维京人沿河而下抵达黑海']
  },
  {
    from: 1000, to: 1300, chapter: '07', title: '十字与草原', en: 'CROSS & STEPPE',
    body: '十字军与塞尔柱人在黎凡特反复拉锯，宋、辽、金与西夏在东亚并立。蒙古骑兵从肯特山出发，把欧亚大陆压缩成一张可以骑马穿越的地图。',
    quote: '“大地是马蹄踏过的牧场。”——蒙古谚语',
    events: ['宋辽澶渊之盟', '十字军攻陷耶路撒冷', '成吉思汗统一蒙古高原']
  },
  {
    from: 1300, to: 1492, chapter: '08', title: '黑死病与复兴', en: 'PLAGUE & REBIRTH',
    body: '黑死病夺走欧洲三分之一人口，也松动了庄园与教会的旧锁。奥斯曼越过海峡，帖木儿在中亚重建恐怖秩序，佛罗伦萨的画家开始用透视法重画人间。',
    quote: '“人是万物的尺度。”——文艺复兴的人文主义者',
    events: ['奥斯曼帝国跨入巴尔干', '帖木儿攻陷德里', '古腾堡印刷术问世']
  },
  {
    from: 1492, to: 1700, chapter: '09', title: '海洋的连接', en: 'THE OCEANIC TURN',
    body: '帆船把大西洋、印度洋与太平洋缝在一起，也把疾病、白银与奴役带到新大陆。欧洲的商馆与炮台沿着海岸生长，旧大陆的帝国则被迫重新计算自己的边界。',
    quote: '“世界突然变得只有一个。”——海洋史学家',
    events: ['哥伦布抵达加勒比海', '达伽马绕过好望角', '白银从美洲流入明清中国']
  },
  {
    from: 1700, to: 1815, chapter: '10', title: '革命与拿破仑', en: 'REVOLUTION & EMPEROR',
    body: '蒸汽机、启蒙印刷品与殖民地税收共同撼动旧制度。北美与法国先后宣布人人生而平等，拿破仑的军团则把法典与炮火一起带往欧洲各地。',
    quote: '“自由、平等、博爱。”——法国大革命',
    events: ['美国独立战争结束', '法国大革命爆发', '维也纳会议重画欧洲']
  },
  {
    from: 1815, to: 1914, chapter: '11', title: '蒸汽与帝国', en: 'STEAM & EMPIRE',
    body: '铁路、电报与钢铁船把世界市场变成一张时刻表。欧洲列强瓜分非洲与亚洲，日本以明治维新跃入列强，工业城市的烟囱与贫民窟一起长高。',
    quote: '“全世界无产者，联合起来！”——《共产党宣言》',
    events: ['英国举办万国工业博览会', '日本明治维新', '柏林会议瓜分非洲']
  },
  {
    from: 1914, to: 1945, chapter: '12', title: '总体战', en: 'TOTAL WAR',
    body: '两场世界大战把工业文明的效率用于毁灭。帝国瓦解，革命兴起，航空与广播让战争同时发生在战壕与客厅。核火在广岛升起，旧世界彻底结束。',
    quote: '“这不是和平，这是二十年的休战。”——福煦',
    events: ['第一次世界大战爆发', '俄国十月革命', '第二次世界大战结束']
  },
  {
    from: 1945, to: 1991, chapter: '13', title: '核阴影下的世界', en: 'UNDER THE BOMB',
    body: '联合国、核武器与两大阵营定义了新的秩序。去殖民化让亚非拉出现数十个新国家，太空竞赛与proxy war把竞争推向每个大陆的角落。',
    quote: '“铁幕已经落下。”——丘吉尔',
    events: ['联合国成立', '印度与巴基斯坦独立', '人类首次登上月球']
  },
  {
    from: 1991, to: 2025, chapter: '14', title: '全球化的黎明', en: 'ONE WORLD, MANY CRACKS',
    body: '互联网把信息压缩成光，供应链把工厂与消费者绑在一起。冷战的旧边界消失，新的裂缝却沿着能源、宗教与身份重新生长。历史没有终结，只是换了一张地图。',
    quote: '“历史不会重复，但会押韵。”——马克·吐温',
    events: ['苏联解体', '世界贸易组织成立', '移动互联网席卷全球']
  }
];

export function getEra(year) {
  for (let i = ERAS.length - 1; i >= 0; i--) {
    if (year >= ERAS[i].from) return ERAS[i];
  }
  return ERAS[0];
}

export function formatYear(year, long) {
  const y = Math.round(year);
  if (y < 0) return (long ? '公元前 ' : '前') + Math.abs(y) + (long ? ' 年' : '');
  if (y === 0) return long ? '公元前 1 年' : '前1';
  return (long ? '公元 ' : '') + y + (long ? ' 年' : '');
}

export function formatYearShort(year) {
  return formatYear(year, false);
}

export const YEAR_NOTES = {
  '-3000': '尼罗河与两河 · 青铜初现',
  '-2000': '夏商之际 · 汉谟拉比法典',
  '-1000': '西周成康 · 铁器初兴',
  '-500': '孔子时代 · 希波战争前夜',
  '-323': '亚历山大逝世 · 希腊化世界',
  '-200': '秦并六国 · 罗马崛起',
  '-1': '汉哀帝元寿二年 · 奥古斯都',
  '200': '东汉建安五年 · 官渡之战',
  '400': '东晋隆安四年 · 罗马的最后正午',
  '600': '隋大业六年 · 伊斯兰教前夜',
  '800': '唐贞元十六年 · 查理曼加冕',
  '1000': '北宋咸平三年 · 维京远航',
  '1200': '南宋庆元六年 · 成吉思汗统一草原',
  '1300': '元大德四年 · 奥斯曼崛起',
  '1400': '明建文二年 · 帖木儿称雄',
  '1492': '明弘治五年 · 哥伦布抵达美洲',
  '1600': '明万历二十八年 · 东印度公司成立',
  '1700': '清康熙三十九年 · 大北方战争',
  '1800': '清嘉庆五年 · 拿破仑战争',
  '1815': '清嘉庆二十年 · 维也纳体系',
  '1900': '清光绪二十六年 · 义和团与布尔战争',
  '1914': '民国三年 · 第一次世界大战',
  '1938': '民国二十七年 · 慕尼黑协定',
  '1945': '二战终结 · 联合国成立',
  '1960': '冷战高峰 · 非洲独立年',
  '1994': '全球化 · 卢旺达与互联网黎明',
  '2010': '移动互联网 · 阿拉伯之春前夜'
};

export const YEAR_NOTE_BY_YEAR = YEAR_NOTES;

export const PLAYER_COLORS = [
  '#d8b26a', '#c26d55', '#5f9784', '#7f8fc0', '#b87e9d', '#91a85b',
  '#d4905c', '#55a0a8', '#a1815d', '#b25f6d', '#6f96bd', '#9a7cb8',
  '#c4ab61', '#ca9676', '#5d8d77', '#8fa4c5', '#d2a3a3', '#82b0a9',
  '#c8b884', '#a77460', '#74879a', '#c09463', '#a08297', '#7dac7a'
];

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function subjectColor(name) {
  return PLAYER_COLORS[hashString(String(name)) % PLAYER_COLORS.length];
}

const ERA_ACCENTS = ['#c49a5a', '#5c8b7a', '#b56a4a', '#728095', '#5f9ba3'];

function hexRgb(hex) {
  const h = String(hex || '#d8b26a').replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function rgbHex(rgb) {
  return '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

export function eraColor(name, year) {
  const base = hexRgb(subjectColor(name));
  const y = Number(year) || 1000;
  const accent = hexRgb(ERA_ACCENTS[y >= 1900 ? 4 : y >= 1700 ? 3 : y >= 1300 ? 2 : y >= 500 ? 1 : 0]);
  return rgbHex(base.map((v, i) => v * 0.86 + accent[i] * 0.14));
}

export function subjectSeed(name) {
  return hashString(String(name));
}

export const POLITY_CN = {
  'Roman Empire': '罗马帝国', 'Eastern Roman Empire': '东罗马帝国', 'Western Roman Empire': '西罗马帝国',
  'Byzantine Empire': '拜占庭帝国', 'Holy Roman Empire': '神圣罗马帝国', 'Carolingian Empire': '加洛林帝国',
  'Achaemenid Empire': '阿契美尼德波斯', 'Seleucid Kingdom': '塞琉古王国', 'Parthian Empire': '安息帝国',
  'Sasanian Empire': '萨珊波斯', 'Persia': '波斯', 'Persi': '波斯', 'Empire of Alexander': '亚历山大帝国',
  'Han': '汉朝', 'Han Empire': '汉帝国', 'Tang Empire': '唐帝国', 'Song Empire': '宋帝国',
  'Sui Empire': '隋帝国', 'Jin': '晋朝', 'Qin': '秦朝', 'Zhou states': '周代诸侯', 'Shang': '商朝',
  'Xiongnu': '匈奴', 'Ruanruan': '柔然', 'Göktürks': '突厥', 'Uyghurs': '回鹘', 'Tibetan Empire': '吐蕃帝国',
  'Tibet': '吐蕃', 'Tibetans': '吐蕃诸部', 'Liao': '辽朝', 'Xixia': '西夏', 'Jin dynasty': '金朝',
  'Southern Song': '南宋', 'Ming Empire': '明帝国', 'Ming Chinese Empire': '明帝国', 'Qing Empire': '清帝国',
  'Manchu Empire': '清帝国', 'Yuan Empire': '元帝国', 'Mongol Empire': '蒙古帝国', 'Kara Khitai Khaganate': '西辽',
  'Ilkhanate': '伊儿汗国', 'Chagatai Khanate': '察合台汗国', 'Khanate of the Golden Horde': '金帐汗国',
  'Timurid Empire': '帖木儿帝国', 'Timurid Emirates': '帖木儿诸埃米尔', 'Mughal Empire': '莫卧儿帝国',
  'Sultanate of Delhi': '德里苏丹国', 'Delhi Sultanate': '德里苏丹国', 'Maratha Confederacy': '马拉塔联盟',
  'Mauryan Empire': '孔雀帝国', 'Gupta Empire': '笈多帝国', 'Chola Empire': '朱罗帝国',
  'Vijayanagara Empire': '维查耶那加尔帝国', 'Rajput kingdoms': '拉其普特诸国', 'Hindu kingdoms': '印度教诸国',
  'Abbasid Caliphate': '阿拔斯哈里发国', 'Umayyad Caliphate': '倭马亚哈里发国', 'Fatimid Caliphate': '法蒂玛哈里发国',
  'Rashidun Caliphate': '正统哈里发国', 'Ottoman Empire': '奥斯曼帝国', 'Safavid Empire': '萨法维帝国',
  'Buyid Emirate': '白益埃米尔国', 'Buwayhid Emirates': '白益诸埃米尔', 'Ghaznavid Emirate': '伽色尼埃米尔国',
  'Khwarazmian Empire': '花剌子模帝国', 'Seljuk Empire': '塞尔柱帝国', 'Ayyubid Sultanate': '阿尤布苏丹国',
  'Mamluk Sultanate': '马穆鲁克苏丹国', 'Kingdom of Jerusalem': '耶路撒冷王国', 'Crusader states': '十字军诸国',
  'Egypt': '埃及', 'Kush': '库施', 'Aksum': '阿克苏姆', 'Ethiopia': '埃塞俄比亚', 'Nubia': '努比亚',
  'Carthage': '迦太基', 'Numidia': '努米底亚', 'Mali': '马里', 'Songhai Empire': '桑海帝国',
  'Ghana': '加纳帝国', 'Kanem': '卡涅姆', 'Kanem-Bornu': '卡涅姆-博尔努', 'Great Zimbabwe': '大津巴布韦',
  'Merina Kingdom': '梅里纳王国', 'Madagascar': '马达加斯加', 'Morocco': '摩洛哥', 'Almoravid Empire': '穆拉比特帝国',
  'Almohad Caliphate': '穆瓦希德哈里发国', 'Tunisia': '突尼斯', 'Algeria': '阿尔及利亚', 'Libya': '利比亚',
  'Macedonia': '马其顿', 'Athens': '雅典', 'Sparta': '斯巴达', 'Thrace': '色雷斯', 'Dacia': '达契亚',
  'Gaul': '高卢', 'Celtic kingdoms': '凯尔特诸国', 'Britannia': '不列颠', 'England': '英格兰',
  'Scotland': '苏格兰', 'Ireland': '爱尔兰', 'France': '法兰西', 'Franks': '法兰克人', 'Burgandy': '勃艮第',
  'Spain': '西班牙', 'Portugal': '葡萄牙', 'Castile': '卡斯蒂利亚', 'Aragon': '阿拉贡', 'Granada': '格拉纳达',
  'Denmark': '丹麦', 'Denmark-Norway': '丹麦-挪威', 'Sweden': '瑞典', 'Norway': '挪威', 'Iceland': '冰岛',
  'Finland': '芬兰', 'Poland': '波兰', 'Poland-Lithuania': '波兰-立陶宛', 'Lithuania': '立陶宛',
  'Hungary': '匈牙利', 'Bohemia': '波希米亚', 'Austria': '奥地利', 'Austria-Hungary': '奥匈帝国',
  'Switzerland': '瑞士', 'Netherlands': '尼德兰', 'Belgium': '比利时', 'Luxembourg': '卢森堡',
  'Russia': '俄罗斯', 'Russian Empire': '俄罗斯帝国', 'USSR': '苏联', 'Tsardom of Muscovy': '莫斯科沙皇国',
  'Grand Duchy of Moscow': '莫斯科大公国', 'Kyivan Rus': '基辅罗斯', 'Ukraine': '乌克兰', 'Belarus': '白俄罗斯',
  'Crimean Khanate': '克里米亚汗国', 'Cossack Hetmanate': '哥萨克酋长国', 'Bulgaria': '保加利亚',
  'Serbia': '塞尔维亚', 'Croatia': '克罗地亚', 'Bosnia': '波斯尼亚', 'Albania': '阿尔巴尼亚',
  'Greece': '希腊', 'Romania': '罗马尼亚', 'Moldavia': '摩尔达维亚', 'Wallachia': '瓦拉几亚',
  'Italy': '意大利', 'Venice': '威尼斯', 'Genoa': '热那亚', 'Papal States': '教宗国',
  'Two Sicilies': '两西西里', 'Sardinia': '撒丁', 'Sicily': '西西里', 'Naples': '那不勒斯',
  'Milan': '米兰', 'Florence': '佛罗伦萨', 'Savoy': '萨伏依', 'Tuscany': '托斯卡纳',
  'Japan': '日本', 'Imperial Japan (Fujiwara)': '藤原氏日本', 'Empire of Japan': '大日本帝国',
  'Korea': '朝鲜', 'Joseon': '朝鲜王朝', 'Goryeo': '高丽', 'Silla': '新罗', 'Goguryeo': '高句丽',
  'China': '中国', 'Chinese warlords': '中国军阀', 'Xinjiang': '新疆', 'Manchuria': '满洲',
  'Mongolia': '蒙古', 'Kazakhstan': '哈萨克斯坦', 'Uzbekistan': '乌兹别克斯坦', 'Turkmenistan': '土库曼斯坦',
  'Kyrgyzstan': '吉尔吉斯斯坦', 'Tajikistan': '塔吉克斯坦', 'Afghanistan': '阿富汗', 'Kabul': '喀布尔',
  'Iran': '伊朗', 'Iraq': '伊拉克', 'Syria': '叙利亚', 'Turkey': '土耳其', 'Saudi Arabia': '沙特阿拉伯',
  'Yemen': '也门', 'Oman': '阿曼', 'Muscat': '马斯喀特', 'United Arab Emirates': '阿联酋',
  'Qatar': '卡塔尔', 'Kuwait': '科威特', 'Bahrain': '巴林', 'Israel': '以色列', 'Palestine': '巴勒斯坦',
  'Jordan': '约旦', 'Lebanon': '黎巴嫩', 'Cyprus': '塞浦路斯', 'Georgia': '格鲁吉亚', 'Armenia': '亚美尼亚',
  'Azerbaijan': '阿塞拜疆', 'India': '印度', 'Pakistan': '巴基斯坦', 'Bangladesh': '孟加拉国',
  'Nepal': '尼泊尔', 'Sri Lanka': '斯里兰卡', 'Myanmar': '缅甸', 'Thailand': '泰国', 'Siam': '暹罗',
  'Vietnam': '越南', 'Annam': '安南', 'Champa': '占婆', 'Cambodia': '柬埔寨', 'Laos': '老挝',
  'Malaysia': '马来西亚', 'Singapore': '新加坡', 'Indonesia': '印度尼西亚', 'Philippines': '菲律宾',
  'Brunei': '文莱', 'East Java': '东爪哇', 'China Sea': '南海',
  'Australia': '澳大利亚', 'New Zealand': '新西兰', 'Canada': '加拿大', 'United States': '美国',
  'United States of America': '美国', 'USA': '美国', 'Mexico': '墨西哥', 'Brazil': '巴西',
  'Argentina': '阿根廷', 'Chile': '智利', 'Peru': '秘鲁', 'Colombia': '哥伦比亚', 'Venezuela': '委内瑞拉',
  'Bolivia': '玻利维亚', 'Ecuador': '厄瓜多尔', 'Paraguay': '巴拉圭', 'Uruguay': '乌拉圭',
  'Cuba': '古巴', 'Haiti': '海地', 'Dominican Republic': '多米尼加', 'Guatemala': '危地马拉',
  'Honduras': '洪都拉斯', 'El Salvador': '萨尔瓦多', 'Nicaragua': '尼加拉瓜', 'Costa Rica': '哥斯达黎加',
  'Panama': '巴拿马', 'Jamaica': '牙买加', 'Puerto Rico': '波多黎各',
  'Inca Empire': '印加帝国', 'Aztec Empire': '阿兹特克帝国', 'Maya city-states': '玛雅城邦',
  'Toltec Empire': '托尔特克帝国', 'Teotihuacan': '特奥蒂瓦坎', 'Zapotec': '萨波特克',
  'Muisca': '穆伊斯卡', 'Chimú Empire': '奇穆帝国', 'Tiahuanaco Empire': '蒂亚瓦纳科帝国',
  'United Kingdom': '联合王国', 'United Kingdom of Great Britain and Ireland': '大不列颠及爱尔兰联合王国',
  'Great Britain': '大不列颠', 'British Empire': '大英帝国', 'Germany': '德国', 'Prussia': '普鲁士',
  'Bavaria': '巴伐利亚', 'Saxony': '萨克森', 'German Empire': '德意志帝国', 'Weimar Republic': '魏玛共和国',
  'Nazi Germany': '纳粹德国', 'West Germany': '西德', 'East Germany': '东德', 'Austrian Empire': '奥地利帝国',
  'Belgium': '比利时', 'Netherlands': '尼德兰', 'Denmark': '丹麦', 'Norway': '挪威', 'Sweden': '瑞典',
  'Ottoman Empire': '奥斯曼帝国', 'Turkey': '土耳其', 'Bulgaria': '保加利亚', 'Serbia': '塞尔维亚'
};

Object.assign(POLITY_CN, {
  'Songhai': '桑海', 'Mamluke Sultanate': '马穆鲁克苏丹国', 'Mamluk Sultanate': '马穆鲁克苏丹国',
  'Khmer Empire': '高棉帝国', 'Srivijaya': '三佛齐', 'Majapahit': '满者伯夷', 'Pagan Kingdom': '蒲甘王国',
  'Ayutthaya Kingdom': '阿瑜陀耶王国', 'Pechenegs': '佩切涅格人', 'Peshemegs': '佩切涅格人', 'Kimek-Kipchak khaganate': '基马克-钦察汗国',
  'Samis': '萨米人', 'Sami': '萨米人', 'Volga Bulgars': '伏尔加保加尔', 'Volga Bulgaria': '伏尔加保加尔',
  'Kievan Rus': '基辅罗斯', 'Vladimir-Suzdal': '弗拉基米尔-苏兹达尔', 'Novgorod Republic': '诺夫哥罗德共和国',
  'Malaysian Islamic states': '马来伊斯兰诸国', 'Arabs': '阿拉伯部落', 'Siberians': '西伯利亚诸族',
  'Khoisan': '科伊桑诸族', 'Bantu peoples': '班图诸族', 'Australian aboriginal hunter-gatherers': '澳洲原住民诸部',
  'Paleo-Siberian hunter-gatherers': '古西伯利亚诸族', 'Arctic marine mammal hunters': '北极海猎民族',
  'Dorset': '多塞特文化', 'Thule': '图勒文化', 'Inuit': '因纽特人', 'Cree': '克里人',
  'Maya city-states': '玛雅城邦', 'Mesoamerican city-states and chiefdoms': '中美洲城邦与酋邦',
  'Arabs': '阿拉伯部落', 'Tuareg Nomadic Tribes': '图阿雷格游牧部族', 'Berber Tribes': '柏柏尔部族',
  'Slavonic tribes': '斯拉夫诸部', 'Turcik tribes': '突厥诸部', 'Iranian pastoralists': '伊朗游牧民族',
  'Semites': '闪米特诸族', 'Dravidians': '达罗毗荼诸族', 'Tibetans': '吐蕃诸部', 'Thai': '泰人诸部',

  'White Horde': '白帐汗国', 'Golden Horde': '金帐汗国', 'Chagatai Khanate': '察合台汗国',
  'Oirat Confederation': '瓦剌联盟', 'Khanate of Sibir': '西伯利亚汗国', 'Nogai Horde': '诺盖汗国',
  'Great Horde': '大帐汗国', 'Kazan Khanate': '喀山汗国', 'Astrakhan Khanate': '阿斯特拉罕汗国',
  'Emirate of the White Sheep Turks': '白羊王朝', 'Qara Qoyunlu': '黑羊王朝',
  'Mamluke Sultanate': '马穆鲁克苏丹国', 'Denmark-Norway': '丹麦-挪威', 'Kalmar Union': '卡尔马联盟',
  'Grand Duchy of Moscow': '莫斯科大公国', 'Tsardom of Muscovy': '莫斯科沙皇国',
  'Polish-Lithuanian Commonwealth': '波兰-立陶宛联邦', 'Habsburg Monarchy': '哈布斯堡君主国',
  'Spanish Habsburg': '西班牙哈布斯堡', 'Austrian Habsburg': '奥地利哈布斯堡',
  'Kingdom of France': '法兰西王国', 'Kingdom of England': '英格兰王国',
  'Papal States': '教宗国', 'Republic of Venice': '威尼斯共和国', 'Republic of Genoa': '热那亚共和国',
  'Knights Hospitaller': '医院骑士团', 'Teutonic Order': '条顿骑士团',
  'Byzantine Empire': '拜占庭帝国', 'Latin Empire': '拉丁帝国', 'Empire of Nicaea': '尼西亚帝国',
  'Despotate of Epirus': '伊庇鲁斯专制国', 'Empire of Trebizond': '特拉比松帝国',
  'Sultanate of Rum': '罗姆苏丹国', 'Danishmends': '达尼什曼德王朝',
  'Fatimid Caliphate': '法蒂玛哈里发国', 'Ayyubid Sultanate': '阿尤布苏丹国',
  'Zengid Dynasty': '赞吉王朝', 'Buyid Emirate': '白益埃米尔国', 'Samanid Empire': '萨曼帝国',
  'Ghaznavid Emirate': '伽色尼埃米尔国', 'Ghurid Sultanate': '古尔苏丹国',
  'Khwarazmian Empire': '花剌子模帝国', 'Ilkhanate': '伊儿汗国', 'Chagatai Khanate': '察合台汗国',
  'Golden Horde': '金帐汗国', 'Timurid Empire': '帖木儿帝国', 'Timurid Emirates': '帖木儿诸埃米尔',
  'Safavid Empire': '萨法维帝国', 'Afsharid Empire': '阿夫沙尔帝国', 'Zand Dynasty': '赞德王朝',
  'Qajar Dynasty': '恺加王朝', 'Pahlavi Dynasty': '巴列维王朝',
  'Delhi Sultanate': '德里苏丹国', 'Sultanate of Delhi': '德里苏丹国', 'Mughal Empire': '莫卧儿帝国',
  'Maratha Confederacy': '马拉塔联盟', 'Sikh Empire': '锡克帝国', 'Vijayanagara Empire': '维查耶那加尔帝国',
  'Bahmani Sultanate': '巴赫曼尼苏丹国', 'Deccan Sultanates': '德干诸苏丹国',
  'Ming Empire': '明帝国', 'Qing Empire': '清帝国', 'Yuan Empire': '元帝国', 'Song Empire': '宋帝国',
  'Liao': '辽朝', 'Jin': '金朝', 'Xixia': '西夏', 'Tibet': '吐蕃', 'Tibetan Empire': '吐蕃帝国',
  'Goryeo': '高丽', 'Joseon': '朝鲜王朝', 'Silla': '新罗', 'Goguryeo': '高句丽', 'Balhae': '渤海国',
  'Ashikaga Shogunate': '足利幕府', 'Kamakura Shogunate': '镰仓幕府', 'Tokugawa Shogunate': '德川幕府',
  'Aztec Empire': '阿兹特克帝国', 'Inca Empire': '印加帝国', 'Maya city-states': '玛雅城邦',
  'Toltec Empire': '托尔特克帝国', 'Texcoco': '特斯科科', 'Tlaxcala': '特拉斯卡拉',
  'Purépecha Empire': '普雷佩查帝国', 'Muisca': '穆伊斯卡', 'Chimú Empire': '奇穆帝国',
  'Kingdom of Kongo': '刚果王国', 'Benin Kingdom': '贝宁王国', 'Oyo Empire': '奥约帝国',
  'Songhai Empire': '桑海帝国', 'Mali Empire': '马里帝国', 'Kanem-Bornu': '卡涅姆-博尔努',
  'Ethiopian Empire': '埃塞俄比亚帝国', 'Ajuran Sultanate': '阿朱兰苏丹国',
  'Adal Sultanate': '阿达尔苏丹国', 'Kilwa Sultanate': '基尔瓦苏丹国',
  'Mutapa Kingdom': '穆塔帕王国', 'Luba Empire': '卢巴帝国', 'Lunda Empire': '隆达帝国',
  'Marinid Sultanate': '马林苏丹国', 'Wattasid Dynasty': '瓦塔斯王朝', 'Saadi Sultanate': '萨阿德苏丹国',
  'Almoravid Empire': '穆拉比特帝国', 'Almohad Caliphate': '穆瓦希德哈里发国',
  'Kingdom of Castile': '卡斯蒂利亚王国', 'Crown of Aragon': '阿拉贡王冠', 'Emirate of Granada': '格拉纳达埃米尔国',
  'Kingdom of Portugal': '葡萄牙王国', 'Kingdom of Scotland': '苏格兰王国', 'Kingdom of Ireland': '爱尔兰王国'
});

export function cnName(name) {
  if (!name) return '未知势力';
  if (POLITY_CN[name]) return POLITY_CN[name];
  const n = String(name);
  const direct = n.split('(')[0].trim();
  if (POLITY_CN[direct]) return POLITY_CN[direct];
  return n;
}

const ERA_POLITY_CN = {
  'Song Empire': [[-3000, '宋'], [960, '北宋'], [1127, '南宋'], [1279, '宋']],
  'Southern Song': [[1127, '南宋']],
  'Ming Empire': [[1368, '明帝国']],
  'Ming Chinese Empire': [[1368, '明帝国']],
  'Qing Empire': [[1636, '清帝国']],
  'Manchu Empire': [[1636, '清帝国']],
  'Prussians': [[-3000, '古普鲁士人'], [1525, '普鲁士公国'], [1701, '普鲁士王国'], [1918, '普鲁士自由邦']],
  'Poland': [[-3000, '波兰诸部'], [1025, '波兰王国'], [1569, '波兰立陶宛'], [1795, '波兰'], [1918, '波兰共和国']],
  'France': [[-3000, '高卢'], [843, '西法兰克'], [987, '法兰西王国'], [1792, '法兰西共和国'], [1870, '法兰西第三共和国']],
  'England': [[-3000, '不列颠诸部'], [927, '英格兰王国'], [1707, '英国']],
  'Russia': [[-3000, '罗斯诸部'], [1283, '莫斯科公国'], [1547, '俄罗斯沙皇国'], [1721, '俄罗斯帝国'], [1917, '苏俄'], [1922, '苏联'], [1991, '俄罗斯']],
  'Germany': [[-3000, '日耳曼诸部'], [962, '神圣罗马帝国'], [1871, '德意志帝国'], [1918, '魏玛共和国'], [1933, '德意志第三帝国'], [1945, '德国']],
  'Roman Empire': [[-3000, '罗马共和国'], [27, '罗马帝国'], [395, '西罗马帝国']],
  'Byzantine Empire': [[395, '拜占庭帝国']],
  'Eastern Roman Empire': [[395, '东罗马帝国']],
  'Ottoman Empire': [[1299, '奥斯曼帝国'], [1922, '土耳其']],
  'Persia': [[-3000, '波斯'], [1935, '伊朗']],
  'Iran': [[1935, '伊朗']],
  'China': [[-3000, '中国']],
  'Japan': [[-3000, '日本']],
  'India': [[-3000, '印度诸邦'], [1947, '印度']],
  'Denmark-Norway': [[1523, '丹麦-挪威'], [1814, '丹麦']],
  'Austria-Hungary': [[1867, '奥匈帝国'], [1918, '奥地利']],
  'Spain': [[-3000, '伊比利亚诸部'], [1479, '西班牙帝国'], [1978, '西班牙']],
  'Portugal': [[-3000, '葡萄牙诸部'], [1139, '葡萄牙王国'], [1910, '葡萄牙共和国']],
  'Netherlands': [[-3000, '尼德兰诸部'], [1581, '尼德兰联省共和国'], [1815, '荷兰王国']],
  'Sweden': [[-3000, '瑞典诸部'], [1523, '瑞典王国']],
  'Mongol Empire': [[-3000, '蒙古诸部'], [1206, '蒙古帝国'], [1368, '蒙古诸部']],
  'Timurid Empire': [[1370, '帖木儿帝国']],
  'Mughal Empire': [[1526, '莫卧儿帝国']],
  'Safavid Empire': [[1501, '萨法维帝国']],
  'Abbasid Caliphate': [[750, '阿拔斯哈里发国']],
  'Umayyad Caliphate': [[661, '倭马亚哈里发国']]
};

export function eraPolityName(name, year) {
  const fallback = cnName(name);
  const rules = ERA_POLITY_CN[name];
  if (!rules) return fallback;
  const y = Number(year);
  if (!Number.isFinite(y)) return fallback;
  let out = rules[0][1];
  for (const [from, label] of rules) if (y >= from) out = label;
  return out;
}

export const ARMY_TITLES = {
  'Roman Empire': '罗马军团', 'Eastern Roman Empire': '东罗马野战军', 'Western Roman Empire': '西罗马卫队',
  'Byzantine Empire': '拜占庭禁军', 'Han': '汉军', 'Han Empire': '汉军', 'Tang Empire': '唐军',
  'Song Empire': '宋军', 'Sui Empire': '隋军', 'Ming Empire': '明军', 'Ming Chinese Empire': '明军',
  'Qing Empire': '八旗军', 'Manchu Empire': '八旗军', 'Mongol Empire': '蒙古铁骑',
  'Empire of Alexander': '马其顿伙伴骑兵', 'Achaemenid Empire': '波斯不朽军', 'Sasanian Empire': '萨珊重骑兵',
  'Parthian Empire': '安息铁甲骑兵', 'Seleucid Kingdom': '塞琉古银盾兵', 'Mauryan Empire': '孔雀军',
  'Gupta Empire': '笈多象军', 'Chola Empire': '朱罗海军', 'Ottoman Empire': '奥斯曼禁卫军',
  'Abbasid Caliphate': '阿拔斯呼罗珊军', 'Umayyad Caliphate': '倭马亚阿拉伯军', 'Fatimid Caliphate': '法蒂玛柏柏尔军',
  'Mughal Empire': '莫卧儿曼萨布达尔', 'Safavid Empire': '萨法维红头军', 'Timurid Empire': '帖木儿骑兵',
  'Delhi Sultanate': '德里马穆鲁克', 'Sultanate of Delhi': '德里马穆鲁克', 'Mali': '马里骑兵',
  'Songhai Empire': '桑海骑兵', 'Inca Empire': '印加战团', 'Aztec Empire': '阿兹特克美洲豹武士',
  'Maya city-states': '玛雅战团', 'Egypt': '埃及战车军', 'Kush': '库施弓手', 'Carthage': '迦太基佣兵',
  'Macedonia': '马其顿方阵', 'Athens': '雅典重装步兵', 'Sparta': '斯巴达重装步兵',
  'United States': '美军', 'USA': '美军', 'USSR': '苏联红军', 'Russian Empire': '俄军', 'Russia': '俄军',
  'United Kingdom': '英军', 'England': '英格兰长弓军', 'France': '法兰西军团', 'Germany': '德军',
  'Nazi Germany': '国防军', 'Japan': '日本军', 'Empire of Japan': '大日本帝国军', 'China': '中国军队',
  'Chinese warlords': '军阀联军', 'Korea': '朝鲜军', 'Joseon': '朝鲜军', 'Mongolia': '蒙古军',
  'Spain': '西班牙方阵', 'Portugal': '葡萄牙远征军', 'Netherlands': '尼德兰海军', 'Sweden': '瑞典军',
  'Poland': '波兰翼骑兵', 'Poland-Lithuania': '波兰翼骑兵', 'Hungary': '匈牙利骠骑兵',
  'Austria-Hungary': '奥匈联军', 'Prussia': '普鲁士军', 'German Empire': '德意志帝国军',
  'India': '印度军', 'Pakistan': '巴基斯坦军', 'Brazil': '巴西远征军', 'Argentina': '阿根廷军'
};

export function armyTitle(subject) {
  if (ARMY_TITLES[subject]) return ARMY_TITLES[subject];
  const cn = cnName(subject);
  if (cn === subject) return subject + '军团';
  return cn + '军团';
}

/* 城市与历史地名。names: [from, to, 中文名, 英文名] */
function city(id, lon, lat, rank, from, to, zh, en, names) {
  return {
    id, lon, lat, rank, from, to,
    names: names || [[from, to, zh, en]]
  };
}

export const CITIES = [
  city('uruk', 45.636, 31.322, 7, -4000, -3100, '乌鲁克', 'URUK'),
  city('ur', 46.103, 30.963, 7, -3800, -500, '乌尔', 'UR'),
  city('memphis', 31.251, 29.849, 8, -3100, 641, '孟菲斯', 'MEMPHIS'),
  city('thebes', 32.654, 25.688, 7, -2100, 1000, '底比斯', 'THEBES'),
  city('babylon', 44.421, 32.536, 9, -1894, -141, '巴比伦', 'BABYLON', [
    [-1894, -539, '巴比伦', 'BABYLON'],
    [-539, -141, '巴比伦', 'BABYLON']
  ]),
  city('nineveh', 43.152, 36.360, 7, -2500, -612, '尼尼微', 'NINEVEH'),
  city('hattusa', 34.615, 40.020, 6, -1650, -1180, '哈图沙', 'HATTUSA'),
  city('troy', 26.239, 39.957, 6, -3000, 500, '特洛伊', 'TROY'),
  city('athens', 23.727, 37.984, 9, -1400, 2025, '雅典', 'ATHENS'),
  city('sparta', 22.429, 37.075, 6, -900, 400, '斯巴达', 'SPARTA'),
  city('rome', 12.496, 41.903, 10, -753, 2025, '罗马', 'ROME'),
  city('carthage', 10.323, 36.853, 8, -814, 698, '迦太基', 'CARTHAGE'),
  city('alexandria', 29.918, 31.200, 9, -331, 2025, '亚历山大港', 'ALEXANDRIA'),
  city('antioch', 36.161, 36.202, 7, -300, 1268, '安条克', 'ANTIOCH'),
  city('jerusalem', 35.214, 31.768, 8, -1000, 2025, '耶路撒冷', 'JERUSALEM'),
  city('damascus', 36.291, 33.513, 8, -3000, 2025, '大马士革', 'DAMASCUS'),
  city('mecca', 39.826, 21.423, 8, 570, 2025, '麦加', 'MECCA'),
  city('medina', 39.614, 24.468, 7, 622, 2025, '麦地那', 'MEDINA'),
  city('ctesiphon', 44.580, 33.094, 7, -120, 637, '泰西封', 'CTESIPHON'),
  city('persepolis', 52.891, 29.935, 7, -515, -330, '波斯波利斯', 'PERSEPOLIS'),
  city('isfahan', 51.667, 32.654, 7, -600, 2025, '伊斯法罕', 'ISFAHAN'),
  city('tehran', 51.389, 35.689, 7, 1796, 2025, '德黑兰', 'TEHRAN'),
  city('baghdad', 44.361, 33.315, 9, 762, 2025, '巴格达', 'BAGHDAD'),
  city('samarkand', 66.960, 39.654, 7, -700, 2025, '撒马尔罕', 'SAMARKAND'),
  city('bukhara', 64.423, 39.775, 6, -500, 2025, '布哈拉', 'BUKHARA'),
  city('merv', 62.192, 37.662, 6, -500, 1221, '木鹿', 'MERV'),
  city('kabul', 69.207, 34.555, 6, -1500, 2025, '喀布尔', 'KABUL'),
  city('lahore', 74.358, 31.520, 7, 1000, 2025, '拉合尔', 'LAHORE'),
  city('delhi', 77.209, 28.614, 9, 736, 2025, '德里', 'DELHI', [
    [736, 1206, '德里', 'DELHI'],
    [1206, 1857, '德里', 'DELHI'],
    [1857, 1947, '德里', 'DELHI'],
    [1947, 2025, '新德里', 'NEW DELHI']
  ]),
  city('varanasi', 82.973, 25.318, 7, -1000, 2025, '瓦拉纳西', 'VARANASI'),
  city('pataliputra', 85.137, 25.594, 7, -490, 600, '华氏城', 'PATALIPUTRA'),
  city('thanjavur', 79.138, 10.787, 6, 300, 2025, '坦贾武尔', 'THANJAVUR'),
  city('anuradhapura', 80.403, 8.311, 6, -400, 1017, '阿努拉德普勒', 'ANURADHAPURA'),
  city('dhaka', 90.412, 23.810, 6, 1608, 2025, '达卡', 'DHAKA'),
  city('lhasa', 91.140, 29.646, 7, 633, 2025, '逻些', 'LHASA', [
    [633, 1300, '逻些', 'LHASA'],
    [1300, 2025, '拉萨', 'LHASA']
  ]),
  city('karakorum', 102.827, 47.197, 6, 1220, 1388, '哈拉和林', 'KARAKORUM'),
  city('shangdu', 116.185, 42.358, 5, 1256, 1368, '上都', 'SHANGDU'),
  city('xian', 108.940, 34.341, 9, -1046, 2025, '长安', 'CHANG AN', [
    [-1046, -771, '镐京', 'HAOJING'],
    [-771, -202, '咸阳', 'XIANYANG'],
    [-202, 618, '长安', 'CHANG AN'],
    [618, 907, '长安', 'CHANG AN'],
    [907, 1370, '京兆', 'JINGZHAO'],
    [1370, 2025, '西安', 'XI AN']
  ]),
  city('luoyang', 112.454, 34.619, 8, -1036, 2025, '洛阳', 'LUOYANG', [
    [-1036, -221, '洛邑', 'LUOYI'],
    [-221, 25, '洛阳', 'LUOYANG'],
    [25, 220, '洛阳', 'LUOYANG'],
    [220, 589, '洛阳', 'LUOYANG'],
    [589, 2025, '洛阳', 'LUOYANG']
  ]),
  city('kaifeng', 114.307, 34.797, 7, -364, 2025, '开封', 'KAIFENG', [
    [-364, -225, '大梁', 'DALIANG'],
    [-225, 960, '汴州', 'BIANZHOU'],
    [960, 1127, '东京', 'DONGJING'],
    [1127, 2025, '开封', 'KAIFENG']
  ]),
  city('beijing', 116.407, 39.904, 9, -1000, 2025, '北京', 'BEIJING', [
    [-1000, -221, '蓟', 'JI'],
    [-221, 938, '幽州', 'YOUZHOU'],
    [938, 1153, '南京', 'NANJING (LIAO)'],
    [1153, 1271, '中都', 'ZHONGDU'],
    [1271, 1368, '大都', 'DADU'],
    [1368, 1928, '北京', 'BEIJING'],
    [1928, 1949, '北平', 'BEIPING'],
    [1949, 2025, '北京', 'BEIJING']
  ]),
  city('nanjing', 118.796, 32.060, 8, -571, 2025, '南京', 'NANJING', [
    [-571, 229, '金陵', 'JINLING'],
    [229, 313, '建业', 'JIANYE'],
    [313, 589, '建康', 'JIANKANG'],
    [589, 1368, '江宁', 'JIANGNING'],
    [1368, 1421, '应天', 'YINGTIAN'],
    [1421, 2025, '南京', 'NANJING']
  ]),
  city('hangzhou', 120.155, 30.274, 8, -222, 2025, '杭州', 'HANGZHOU', [
    [-222, 589, '钱唐', 'QIANTANG'],
    [589, 1129, '杭州', 'HANGZHOU'],
    [1129, 1276, '临安', 'LIN AN'],
    [1276, 2025, '杭州', 'HANGZHOU']
  ]),
  city('chengdu', 104.066, 30.572, 7, -311, 2025, '成都', 'CHENGDU'),
  city('guangzhou', 113.264, 23.129, 7, -214, 2025, '广州', 'GUANGZHOU', [
    [-214, 226, '番禺', 'PANYU'],
    [226, 2025, '广州', 'GUANGZHOU']
  ]),
  city('quanzhou', 118.676, 24.874, 6, 700, 2025, '泉州', 'QUANZHOU', [
    [700, 1400, '刺桐', 'ZAYTON'],
    [1400, 2025, '泉州', 'QUANZHOU']
  ]),
  city('shanghai', 121.474, 31.230, 8, 1291, 2025, '上海', 'SHANGHAI'),
  city('hongkong', 114.169, 22.319, 6, 1841, 2025, '香港', 'HONG KONG'),
  city('taipei', 121.565, 25.033, 6, 1709, 2025, '台北', 'TAIPEI'),
  city('seoul', 126.978, 37.566, 8, -18, 2025, '汉城', 'HANYANG', [
    [-18, 1394, '汉阳', 'HANYANG'],
    [1394, 1910, '汉城', 'HANSEONG'],
    [1910, 1945, '京城', 'KEIJO'],
    [1945, 2025, '首尔', 'SEOUL']
  ]),
  city('pyongyang', 125.762, 39.039, 6, -108, 2025, '平壤', 'PYONGYANG'),
  city('kyoto', 135.768, 35.011, 8, 794, 2025, '平安京', 'HEIAN', [
    [794, 1868, '平安京', 'HEIAN'],
    [1868, 2025, '京都', 'KYOTO']
  ]),
  city('nara', 135.804, 34.685, 6, 710, 784, '平城京', 'HEIJO'),
  city('tokyo', 139.691, 35.689, 8, 1457, 2025, '江户', 'EDO', [
    [1457, 1868, '江户', 'EDO'],
    [1868, 2025, '东京', 'TOKYO']
  ]),
  city('osaka', 135.502, 34.693, 6, 1496, 2025, '大阪', 'OSAKA'),
  city('hanoi', 105.834, 21.027, 7, 1010, 2025, '升龙', 'THANG LONG', [
    [1010, 1804, '升龙', 'THANG LONG'],
    [1804, 2025, '河内', 'HANOI']
  ]),
  city('ayutthaya', 100.587, 14.353, 6, 1351, 1767, '大城', 'AYUTTHAYA'),
  city('bangkok', 100.501, 13.756, 7, 1782, 2025, '曼谷', 'BANGKOK'),
  city('angkor', 103.867, 13.412, 7, 802, 1431, '吴哥', 'ANGKOR'),
  city('pagan', 94.858, 21.172, 6, 849, 1297, '蒲甘', 'PAGAN'),
  city('malacca', 102.250, 2.189, 6, 1400, 1511, '马六甲', 'MALACCA'),
  city('singapore', 103.819, 1.352, 6, 1819, 2025, '新加坡', 'SINGAPORE'),
  city('jakarta', 106.845, -6.208, 7, 1619, 2025, '巴达维亚', 'BATAVIA', [
    [1619, 1942, '巴达维亚', 'BATAVIA'],
    [1942, 2025, '雅加达', 'JAKARTA']
  ]),
  city('manila', 120.984, 14.599, 6, 1571, 2025, '马尼拉', 'MANILA'),
  city('constantinople', 28.979, 41.008, 10, -667, 2025, '君士坦丁堡', 'CONSTANTINOPLE', [
    [-667, 330, '拜占庭', 'BYZANTIUM'],
    [330, 1930, '君士坦丁堡', 'CONSTANTINOPLE'],
    [1930, 2025, '伊斯坦布尔', 'ISTANBUL']
  ]),
  city('yerevan', 44.515, 40.187, 5, -782, 2025, '埃里温', 'YEREVAN'),
  city('tbilisi', 44.827, 41.715, 6, 458, 2025, '第比利斯', 'TBILISI'),
  city('cairo', 31.236, 30.044, 9, 641, 2025, '福斯塔特', 'FUSTAT', [
    [641, 969, '福斯塔特', 'FUSTAT'],
    [969, 2025, '开罗', 'CAIRO']
  ]),
  city('timbuktu', -3.002, 16.774, 7, 1100, 2025, '廷巴克图', 'TIMBUKTU'),
  city('djenne', -4.555, 13.905, 5, 800, 2025, '杰内', 'DJENNE'),
  city('marrakesh', -7.981, 31.630, 6, 1070, 2025, '马拉喀什', 'MARRAKESH'),
  city('fez', -5.000, 34.033, 6, 789, 2025, '非斯', 'FEZ'),
  city('tunis', 10.181, 36.806, 6, 698, 2025, '突尼斯', 'TUNIS'),
  city('benin', 5.604, 6.335, 5, 1180, 2025, '贝宁城', 'BENIN CITY'),
  city('zimbabwe', 30.933, -20.267, 5, 1100, 1450, '大津巴布韦', 'GREAT ZIMBABWE'),
  city('aksum', 38.719, 14.121, 6, 100, 900, '阿克苏姆', 'AKSUM'),
  city('lalibela', 39.047, 12.032, 5, 1100, 2025, '拉利贝拉', 'LALIBELA'),
  city('mombasa', 39.668, -4.043, 5, 900, 2025, '蒙巴萨', 'MOMBASA'),
  city('kilwa', 39.508, -8.933, 5, 900, 1500, '基尔瓦', 'KILWA'),
  city('capetown', 18.424, -33.925, 6, 1652, 2025, '开普敦', 'CAPE TOWN'),
  city('lisbon', -9.139, 38.722, 7, -1000, 2025, '里斯本', 'LISBON'),
  city('madrid', -3.703, 40.417, 7, 870, 2025, '马德里', 'MADRID'),
  city('seville', -5.985, 37.389, 6, -800, 2025, '塞维利亚', 'SEVILLE'),
  city('granada', -3.598, 37.177, 6, 700, 2025, '格拉纳达', 'GRANADA'),
  city('cordoba', -4.780, 37.888, 7, -200, 2025, '科尔多瓦', 'CORDOBA'),
  city('toledo', -4.027, 39.862, 5, -200, 2025, '托莱多', 'TOLEDO'),
  city('paris', 2.352, 48.857, 10, -250, 2025, '巴黎', 'PARIS', [
    [-250, 360, '卢泰西亚', 'LUTETIA'],
    [360, 2025, '巴黎', 'PARIS']
  ]),
  city('london', -0.128, 51.507, 10, 47, 2025, '伦敦', 'LONDON', [
    [47, 500, '伦蒂尼恩', 'LONDINIUM'],
    [500, 2025, '伦敦', 'LONDON']
  ]),
  city('dublin', -6.260, 53.350, 5, 841, 2025, '都柏林', 'DUBLIN'),
  city('edinburgh', -3.188, 55.953, 5, 600, 2025, '爱丁堡', 'EDINBURGH'),
  city('amsterdam', 4.904, 52.367, 7, 1275, 2025, '阿姆斯特丹', 'AMSTERDAM'),
  city('brussels', 4.352, 50.847, 6, 979, 2025, '布鲁塞尔', 'BRUSSELS'),
  city('berlin', 13.405, 52.520, 8, 1244, 2025, '柏林', 'BERLIN'),
  city('vienna', 16.373, 48.208, 7, 1137, 2025, '维也纳', 'VIENNA'),
  city('prague', 14.438, 50.076, 6, 870, 2025, '布拉格', 'PRAGUE'),
  city('warsaw', 21.012, 52.230, 6, 1300, 2025, '华沙', 'WARSAW'),
  city('budapest', 19.040, 47.498, 6, 896, 2025, '布达佩斯', 'BUDAPEST'),
  city('moscow', 37.618, 55.756, 9, 1147, 2025, '莫斯科', 'MOSCOW'),
  city('kyiv', 30.523, 50.450, 7, 482, 2025, '基辅', 'KYIV'),
  city('novgorod', 31.271, 58.521, 5, 859, 2025, '诺夫哥罗德', 'NOVGOROD'),
  city('stpetersburg', 30.316, 59.939, 6, 1703, 2025, '圣彼得堡', 'ST PETERSBURG'),
  city('stockholm', 18.069, 59.329, 6, 1252, 2025, '斯德哥尔摩', 'STOCKHOLM'),
  city('copenhagen', 12.568, 55.677, 5, 800, 2025, '哥本哈根', 'COPENHAGEN'),
  city('oslo', 10.752, 59.914, 5, 1000, 2025, '奥斯陆', 'OSLO'),
  city('reykjavik', -21.943, 64.147, 4, 874, 2025, '雷克雅未克', 'REYKJAVIK'),
  city('venice', 12.316, 45.441, 7, 421, 2025, '威尼斯', 'VENICE'),
  city('florence', 11.255, 43.770, 6, 59, 2025, '佛罗伦萨', 'FLORENCE'),
  city('genoa', 8.946, 44.405, 6, -600, 2025, '热那亚', 'GENOA'),
  city('naples', 14.268, 40.852, 6, -600, 2025, '那不勒斯', 'NAPLES'),
  city('palermo', 13.361, 38.116, 5, -734, 2025, '巴勒莫', 'PALERMO'),
  city('mexico', -99.133, 19.433, 8, 1325, 2025, '特诺奇蒂特兰', 'TENOCHTITLAN', [
    [1325, 1521, '特诺奇蒂特兰', 'TENOCHTITLAN'],
    [1521, 2025, '墨西哥城', 'MEXICO CITY']
  ]),
  city('teotihuacan', -98.844, 19.692, 6, -100, 550, '特奥蒂瓦坎', 'TEOTIHUACAN'),
  city('chichen', -88.568, 20.684, 5, 600, 1200, '奇琴伊察', 'CHICHEN ITZA'),
  city('tikal', -89.624, 17.222, 5, -600, 900, '蒂卡尔', 'TIKAL'),
  city('cusco', -71.967, -13.532, 7, 1100, 2025, '库斯科', 'CUSCO'),
  city('lima', -77.043, -12.046, 6, 1535, 2025, '利马', 'LIMA'),
  city('saopaulo', -46.633, -23.551, 7, 1554, 2025, '圣保罗', 'SAO PAULO'),
  city('rio', -43.173, -22.907, 7, 1565, 2025, '里约热内卢', 'RIO DE JANEIRO'),
  city('buenosaires', -58.382, -34.604, 7, 1536, 2025, '布宜诺斯艾利斯', 'BUENOS AIRES'),
  city('newyork', -74.006, 40.713, 9, 1624, 2025, '新阿姆斯特丹', 'NEW AMSTERDAM', [
    [1624, 1664, '新阿姆斯特丹', 'NEW AMSTERDAM'],
    [1664, 2025, '纽约', 'NEW YORK']
  ]),
  city('boston', -71.059, 42.360, 6, 1630, 2025, '波士顿', 'BOSTON'),
  city('washington', -77.037, 38.907, 8, 1790, 2025, '华盛顿', 'WASHINGTON'),
  city('quebec', -71.208, 46.814, 5, 1608, 2025, '魁北克', 'QUEBEC'),
  city('havana', -82.367, 23.113, 5, 1519, 2025, '哈瓦那', 'HAVANA'),
  city('santodomingo', -69.931, 18.486, 5, 1496, 2025, '圣多明各', 'SANTO DOMINGO'),
  city('sanfrancisco', -122.419, 37.775, 6, 1776, 2025, '旧金山', 'SAN FRANCISCO'),
  city('losangeles', -118.244, 34.052, 7, 1781, 2025, '洛杉矶', 'LOS ANGELES'),
  city('chicago', -87.630, 41.878, 6, 1833, 2025, '芝加哥', 'CHICAGO'),
  city('neworleans', -90.072, 29.951, 5, 1718, 2025, '新奥尔良', 'NEW ORLEANS'),
  city('toronto', -79.383, 43.653, 6, 1793, 2025, '多伦多', 'TORONTO'),
  city('vancouver', -123.121, 49.283, 5, 1886, 2025, '温哥华', 'VANCOUVER'),
  city('sydney', 151.209, -33.869, 6, 1788, 2025, '悉尼', 'SYDNEY'),
  city('melbourne', 144.963, -37.814, 6, 1835, 2025, '墨尔本', 'MELBOURNE'),
  city('auckland', 174.764, -36.850, 5, 1840, 2025, '奥克兰', 'AUCKLAND'),
  city('honolulu', -157.858, 21.307, 4, 1800, 2025, '檀香山', 'HONOLULU')
];

/* 部分势力首都提示，用于军队图标落点 */
export const CAPITAL_HINTS = {
  'Roman Empire': 'rome', 'Western Roman Empire': 'rome', 'Eastern Roman Empire': 'constantinople',
  'Byzantine Empire': 'constantinople', 'Ottoman Empire': 'constantinople', 'Turkey': 'constantinople',
  'Han': 'xian', 'Han Empire': 'xian', 'Tang Empire': 'xian', 'Sui Empire': 'xian', 'Qin': 'xian',
  'Song Empire': 'kaifeng', 'Jin': 'luoyang', 'Zhou states': 'luoyang',
  'Ming Empire': 'nanjing', 'Ming Chinese Empire': 'beijing', 'Qing Empire': 'beijing', 'Manchu Empire': 'beijing',
  'China': 'beijing', 'Yuan Empire': 'beijing', 'Mongol Empire': 'karakorum', 'Mongolia': 'karakorum',
  'Achaemenid Empire': 'persepolis', 'Sasanian Empire': 'ctesiphon', 'Parthian Empire': 'ctesiphon',
  'Seleucid Kingdom': 'antioch', 'Empire of Alexander': 'babylon', 'Macedonia': 'athens',
  'Abbasid Caliphate': 'baghdad', 'Umayyad Caliphate': 'damascus', 'Fatimid Caliphate': 'cairo',
  'Rashidun Caliphate': 'medina', 'Safavid Empire': 'isfahan', 'Buyid Emirate': 'baghdad',
  'Timurid Empire': 'samarkand', 'Mughal Empire': 'delhi', 'Delhi Sultanate': 'delhi', 'Sultanate of Delhi': 'delhi',
  'Mauryan Empire': 'pataliputra', 'Gupta Empire': 'pataliputra', 'Chola Empire': 'thanjavur',
  'Egypt': 'cairo', 'Kush': 'memphis', 'Carthage': 'carthage', 'Mali': 'timbuktu', 'Songhai Empire': 'timbuktu',
  'Inca Empire': 'cusco', 'Aztec Empire': 'mexico', 'Maya city-states': 'tikal',
  'United States': 'washington', 'USA': 'washington', 'USSR': 'moscow', 'Russian Empire': 'stpetersburg',
  'Russia': 'moscow', 'United Kingdom': 'london', 'England': 'london', 'France': 'paris', 'Spain': 'madrid',
  'Portugal': 'lisbon', 'Netherlands': 'amsterdam', 'Sweden': 'stockholm', 'Denmark': 'copenhagen',
  'Norway': 'oslo', 'Poland': 'warsaw', 'Poland-Lithuania': 'warsaw', 'Austria': 'vienna',
  'Austria-Hungary': 'vienna', 'Hungary': 'budapest', 'Prussia': 'berlin', 'Germany': 'berlin',
  'German Empire': 'berlin', 'Japan': 'tokyo', 'Empire of Japan': 'tokyo', 'Korea': 'seoul', 'Joseon': 'seoul',
  'India': 'delhi', 'Pakistan': 'lahore', 'Tibet': 'lhasa', 'Tibetan Empire': 'lhasa',
  'Kyivan Rus': 'kyiv', 'Grand Duchy of Moscow': 'moscow', 'Tsardom of Muscovy': 'moscow',
  'Sasanian Empire ': 'ctesiphon', 'Holy Roman Empire': 'vienna', 'Papal States': 'rome',
  'Venice': 'venice', 'Genoa': 'genoa', 'Florence': 'florence', 'Milan': 'milan'
};
