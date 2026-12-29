/* ==========================================================================
   Lingyv V2 — Typed Rainbow Multi-Planet Universe Data Module
   STRICTLY ZERO OS EMOJIS · 100% LOCAL PUBLIC ASSET PATHS (/art/, /stationery/)
   ========================================================================== */
import type { CompanionId } from "./companion-client";

export type CorePlanetId = "peach" | "amber" | "mint" | "lavender";
export type PlanetThemeId = "rainbow" | CorePlanetId;
export type WeatherMode = "rainbow" | "sunny" | "sunset" | "rainy";
export type ScreenId = "home" | "theater" | "dialogue" | "canvas" | "krn" | "signals" | "archive" | "caseforge";
export type StoryMode = "character" | "rashomon" | "safe";
export type RashomonId = "market" | "lake";
export type DialogueCompKey = CorePlanetId | "weilan" | "qiyu" | "custom";
export type LensId = "self" | "observer" | "future" | "gentle";
export type KrnKey = "keep" | "release" | "next";
export type SignalMetricKey = "sleep" | "hrv" | "rhr";
export type FollowupStatus = "tried" | "adapted" | "resting";
export type MemoryGroup = "偏好边界" | "进行中的事" | "相处策略";

export const CORE_PLANET_ORDER: readonly CorePlanetId[] = ["peach", "amber", "mint", "lavender"];
export const TICKER_PLANETS: readonly CorePlanetId[] = ["amber", "peach", "mint", "lavender"];

export const WEATHER_LABELS: Record<WeatherMode, string> = {
  rainbow: "彩虹星海",
  sunny: "晴朗晨光",
  sunset: "落日暖湾",
  rainy: "细雨星夜",
};

export interface PlanetProfile {
  id: CorePlanetId;
  name: string;
  en: string;
  subtitle: string;
  companionId: CompanionId;
  companionName: string;
  species: string;
  planetImg: string;
  sceneImg: string;
  storyImg: string;
  avatarImg: string;
  peekImg: string;
  washiImg: string;
  badgeId: string;
  ticker: string;
  greeting: string;
  orbitPos: { x: number; y: number };
  archiveZone: { x: number; y: number };
}

export const PLANETS: Record<CorePlanetId, PlanetProfile> = {
  peach: {
    id: "peach",
    name: "云岚星",
    en: "Cloud Cottage",
    subtitle: "晨桃小屋 · 温柔接住",
    companionId: "shiguang",
    companionName: "拾光",
    species: "人类旅伴",
    planetImg: "/art/planet_main_island.webp",
    sceneImg: "/art/scene_cloud_cottage.webp",
    storyImg: "/art/scene_cloud_cottage.webp",
    avatarImg: "/art/comp_shiguang_bust.webp",
    peekImg: "/art/comp_shiguang_peek.webp",
    washiImg: "/stationery/washi-rose-stripe.svg",
    badgeId: "badge_galaxy_key",
    ticker: "云岚星 · 拾光把露台暖灯点亮了，茶桌上多留了一把空椅子等你坐。",
    greeting: "别急着把心情整理得多好听，先把书包放草坪上，我们慢慢吹会儿风吧。",
    orbitPos: { x: 20, y: 20 },
    archiveZone: { x: 21, y: 52 },
  },
  amber: {
    id: "amber",
    name: "橘尾屿",
    en: "Amber Cat Harbor",
    subtitle: "琥珀茶屋 · 护住边界",
    companionId: "juyan",
    companionName: "橘盐",
    species: "橘白小猫",
    planetImg: "/art/planet_amber_cat.webp",
    sceneImg: "/art/scene_amber_cat.webp",
    storyImg: "/art/story_cat_cup.webp",
    avatarImg: "/art/comp_cat_juyan.webp",
    peekImg: "/art/comp_cat_peek.webp",
    washiImg: "/stationery/washi-amber-waves.svg",
    badgeId: "badge_cat_cup",
    ticker: "橘尾屿 · 橘盐碰缺了心爱的茶杯，正在琥珀书屋纠结要不要婉拒今晚聚会。",
    greeting: "又在替别人找借口了？过来，先喝口滚烫的橘皮茶，再说说刚才到底哪句让你不舒服。",
    orbitPos: { x: 80, y: 19 },
    archiveZone: { x: 42, y: 31 },
  },
  mint: {
    id: "mint",
    name: "虹汐湾",
    en: "Rainbow Bay",
    subtitle: "海风灯塔 · 微小破冰",
    companionId: "langzai",
    companionName: "浪仔",
    species: "户外小狗",
    planetImg: "/art/planet_rainbow_bay.webp",
    sceneImg: "/art/scene_rainbow_bay.webp",
    storyImg: "/art/story_dog_lighthouse.webp",
    avatarImg: "/art/comp_dog_langzai.webp",
    peekImg: "/art/comp_dog_langzai.webp",
    washiImg: "/stationery/washi-mint-aurora.svg",
    badgeId: "badge_dog_compass",
    ticker: "虹汐湾 · 浪仔带队去灯塔走到半路遇上阵雨，正甩着耳朵在亭子里晒干指南针。",
    greeting: "脑子打结的时候别硬解！跟我去堤坝走五分钟，吹吹海风，哪怕只买块冰西瓜也算赢。",
    orbitPos: { x: 21, y: 64 },
    archiveZone: { x: 59, y: 61 },
  },
  lavender: {
    id: "lavender",
    name: "苔月秘森",
    en: "Moss-Moon Grove",
    subtitle: "月光温室 · 安静留白",
    companionId: "ronger",
    companionName: "绒耳",
    species: "长耳小兔",
    planetImg: "/art/planet_moss_forest.webp",
    sceneImg: "/art/scene_moss_forest.webp",
    storyImg: "/art/scene_moss_forest.webp",
    avatarImg: "/art/comp_bunny_ronger.webp",
    peekImg: "/art/comp_bunny_ronger.webp",
    washiImg: "/stationery/washi-lav-stars.svg",
    badgeId: "badge_bunny_fern",
    ticker: "苔月秘森 · 绒耳的温室窗台堆了七张写满又揉皱的信纸，正听着蕨叶滴露。",
    greeting: "不想说话也没有关系。我的长耳朵就在温室里陪你一起听雨声，什么时候想开口都行。",
    orbitPos: { x: 79, y: 63 },
    archiveZone: { x: 79, y: 42 },
  },
};

export interface ExtraCompanionProfile {
  id: "weilan" | "qiyu";
  name: string;
  planet: CorePlanetId;
  species: string;
  avatarImg: string;
  greeting: string;
}

export const EXTRA_COMPANIONS: Record<"weilan" | "qiyu", ExtraCompanionProfile> = {
  weilan: {
    id: "weilan",
    name: "未蓝",
    planet: "lavender",
    species: "星轨记录员",
    avatarImg: "/art/comp_weilan_bust.webp",
    greeting: "我带着望远镜路过苔月秘森。如果你愿意，我们可以把刚才的经过按时间线轻轻排开看看。",
  },
  qiyu: {
    id: "qiyu",
    name: "栖雨",
    planet: "mint",
    species: "潮汐守林人",
    avatarImg: "/art/comp_qiyu_bust.webp",
    greeting: "先别急着分析对错，感受一下肩膀是不是一直端着？呼出一口气，让身体先降落。",
  },
};

export interface SouvenirBadge {
  id: string;
  name: string;
  planet: PlanetThemeId;
  img: string;
  storyRef: string;
  note: string;
  defaultUnlocked: boolean;
}

export const BADGES: readonly SouvenirBadge[] = [
  {
    id: "badge_galaxy_key",
    name: "星海钥匙",
    planet: "peach",
    img: "/art/badge_galaxy_key.webp",
    storyRef: "云岚星 · 拾光《空着一把椅子的星空茶会》",
    note: "纪念你在星灯下没有急着替别人找答案，先替自己和伙伴留了一把安静的椅子。",
    defaultUnlocked: true,
  },
  {
    id: "badge_cat_cup",
    name: "金缮猫茶杯",
    planet: "amber",
    img: "/art/badge_cat_cup.webp",
    storyRef: "橘尾屿 · 橘盐《摔碎一角的暖茶杯》",
    note: "裂了一道口子的茶杯用金漆补过也能继续盛热茶；拒绝消耗自己的聚会并不可耻。",
    defaultUnlocked: false,
  },
  {
    id: "badge_dog_compass",
    name: "灯塔指南针",
    planet: "mint",
    img: "/art/badge_dog_compass.webp",
    storyRef: "虹汐湾 · 浪仔《没走到顶的半程灯塔》",
    note: "遇到阵雨及时折返不是搞砸计划，在半路亭子里分完零食也是完整的一趟出发。",
    defaultUnlocked: false,
  },
  {
    id: "badge_bunny_fern",
    name: "月光蕨叶",
    planet: "lavender",
    img: "/art/badge_bunny_fern.webp",
    storyRef: "苔月秘森 · 绒耳《塞满草稿纸的温室盒》",
    note: "允许一封写给别人的解释信停在窗台，甚至永远不寄出，也是一种郑重的边界。",
    defaultUnlocked: false,
  },
  {
    id: "badge_prism_four",
    name: "四色棱镜",
    planet: "rainbow",
    img: "/art/badge_prism_four.webp",
    storyRef: "多视角碰撞《星屿秋日市集的骤雨失约》",
    note: "同一阵雨落在四个人肩上，长出了四种真实感受；看见差异，不必强求统一答案。",
    defaultUnlocked: false,
  },
  {
    id: "badge_paper_plane",
    name: "轻放纸飞机",
    planet: "mint",
    img: "/art/badge_paper_plane.webp",
    storyRef: "现实微行动 · 走向真实世界",
    note: "手账收起之后，推开真实世界那扇门，给信任的人发去一张晚霞照片。",
    defaultUnlocked: true,
  },
];

export interface StoryChoice {
  label: string;
  tone: string;
  next: string;
}

export interface StoryBeat {
  isEnding?: boolean;
  sceneTag: string;
  prose: string;
  clue: string;
  choices?: readonly StoryChoice[];
}

export interface CharacterStory {
  planet: CorePlanetId;
  title: string;
  postcardCaption: string;
  postcardImg: string;
  badgeId: string;
  beats: Record<string, StoryBeat>;
}

export const CHARACTER_STORIES: Record<CorePlanetId, CharacterStory> = {
  amber: {
    planet: "amber",
    title: "《摔碎一角的暖茶杯与拒绝社交夜》",
    postcardCaption: "橘尾屿 · 琥珀茶屋",
    postcardImg: "/art/story_cat_cup.webp",
    badgeId: "badge_cat_cup",
    beats: {
      start: {
        sceneTag: "茶桌散落着瓷片，手机屏幕亮着聚会邀请",
        prose:
          "橘盐盯着桌角那只陪了它三年的暖橘茶杯——刚才伸懒腰时尾巴一扫，杯口磕掉了一块月牙大小的缺口。偏偏这时，隔壁港口的猫友又发来一连串语音，催它今晚务必去热闹的烧烤派对撑场子。橘盐把耳朵压成飞机耳：「算了，是不是我太矫情了？缺个杯子而已，不去派对人家会不会觉得我不合群？」",
        clue: "故事线索：橘盐今天已经帮邻居搬了一下午旧书，电量早就见底。",
        choices: [
          { label: "「先别管合不合群，你现在其实已经很累了吧？」", tone: "先看见疲惫", next: "beat_boundary" },
          { label: "「不如先找点金缮星漆，把茶杯缺口描成小星星？」", tone: "动手安顿", next: "beat_kintsugi" },
          { label: "暂不表态，静静听完它把烦躁都倒出来", tone: "静静陪伴", next: "beat_quiet" },
        ],
      },
      beat_boundary: {
        sceneTag: "橘盐把手机扣回桌面，长长呼出一口气",
        prose:
          "橘盐愣了两秒，尾巴尖慢慢松了下来：「对啊，搬完三箱书我胳膊还在酸，却一直想着怎么把拒绝的话编得滴水不漏。好像只要自己一喊累，就要附赠一份三百字的愧疚说明似的。」它拿起铅笔在木牌背面写了两个字。",
        clue: "场景变化：琥珀茶屋门口挂出了手写木牌「今日电量歇业」。",
        choices: [
          { label: "「就发一句『今晚想在家歇歇，下次再聚』，不用解释太多。」", tone: "守住边界", next: "end_boundary" },
          { label: "「如果现在还不想回复，放着明天再回也可以。」", tone: "允许延后", next: "end_quiet" },
        ],
      },
      beat_kintsugi: {
        sceneTag: "暖灯下，茶杯缺口多了一道细细的金漆星芒",
        prose:
          "橘盐小心翼翼用细毛笔蘸了金漆，把那块月牙缺口描成了微亮的金色弧线。「其实它没彻底碎掉，只是不再是出厂时那副完美样子了。」它端详着新茶杯，嘴角翘起来一点，「原来我怕的不是杯子坏了，是怕一旦露出一丁点不完美，今晚就撑不住场面。」",
        clue: "场景变化：修补好的金缮茶杯重新倒进了冒热气的橘皮红茶。",
        choices: [
          { label: "「有金线反而成了独一无二的一只，今晚就用它给自己泡茶吧。」", tone: "接纳不完美", next: "end_kintsugi" },
          { label: "暂不替它做决定，陪它把这壶茶安静喝完", tone: "留白收尾", next: "end_quiet" },
        ],
      },
      beat_quiet: {
        sceneTag: "雨前的海风吹动风铃，屋里只有热水壶咕嘟声",
        prose:
          "你没有急着给建议，只是把桌边碎瓷轻轻收进旧信封。橘盐碎碎念了整整三分钟——从搬书、茶杯，到上次聚会结束后自己坐在公交站突然发空。念完之后，它反而自己笑出声：「怪了，刚刚胸口堵得像塞了团湿毛线，说完好像松开了一半。」",
        clue: "场景变化：碎瓷妥帖收好，橘盐自己点亮了窗边的暖黄小台灯。",
        choices: [
          { label: "「不需要现在就想通，今晚按你最舒服的节奏来。」", tone: "尊重节奏", next: "end_quiet" },
          { label: "「顺手给茶杯描道金边，当作今天的纪念吧。」", tone: "留住纪念", next: "end_kintsugi" },
        ],
      },
      end_boundary: {
        isEnding: true,
        sceneTag: "茶屋亮起「今日电量歇业」木牌 · 金缮猫茶杯已收入陈列架",
        prose:
          "橘盐发出了那条短短的婉拒消息，没有加任何多余的抱歉。对方竟然很快回了一句：「好呀，你早点歇着，下周留串烤年糕给你！」橘盐眨眨眼，把那枚金缮猫茶杯徽章推到你手边：「谢谢你没催我大方合群，守住电量的感觉真踏实。」",
        clue: "解锁纪念：金缮猫茶杯（可在 2.5D 成长档案中回看本次选择）。",
      },
      end_kintsugi: {
        isEnding: true,
        sceneTag: "金缮茶杯在暖灯下发亮 · 金缮猫茶杯已收入陈列架",
        prose:
          "茶杯上的金线渐渐干透，橘盐决定今晚留在茶屋听黑胶、喝完这壶热茶。「原来不需要每件事都保持满分无瑕，带一点修补痕迹，也照样盛得住滚烫的茶。」它郑重地把金缮猫茶杯徽章别在了你的手账页角。",
        clue: "解锁纪念：金缮猫茶杯（故事事实已与你的现实经历分开存档）。",
      },
      end_quiet: {
        isEnding: true,
        sceneTag: "茶屋归于柔和安静 · 金缮猫茶杯已收入陈列架",
        prose:
          "橘盐最终决定先把消息留在明早，既没有强迫自己立刻想通，也没有责怪今天的疲惫。「谢谢你刚才只是听着，没有急着给我开药方。」它把一枚温暖的金缮猫茶杯徽章放进你掌心，「有时候，暂不表态就已经是很稳的托住了。」",
        clue: "解锁纪念：金缮猫茶杯（完整允许「暂时不改变」的结尾）。",
      },
    },
  },
  peach: {
    planet: "peach",
    title: "《空着一把椅子的星空茶会》",
    postcardCaption: "云岚星 · 晨桃露台",
    postcardImg: "/art/scene_cloud_cottage.webp",
    badgeId: "badge_galaxy_key",
    beats: {
      start: {
        sceneTag: "露台摆着两盏星灯，其中一把藤椅还空着",
        prose:
          "拾光花了一整个下午，把晒干的桃瓣和薄荷装进玻璃茶壶，约好和老朋友今晚一起在云岚露台看流星。临开场前二十分钟，对方发来消息说临时被实验室叫去补数据，今晚赶不过来了。拾光低头整理着平整的桌布，小声说：「我知道人家不是故意的，可心里还是空落落的，是不是我把这场茶会看得太重了？」",
        clue: "故事线索：拾光手边还放着两张手写流星观测卡，字迹工整得像写给远行的人。",
        choices: [
          { label: "「难过和理解对方并不冲突，空落落是很正常的。」", tone: "接住失落", next: "beat_hold" },
          { label: "「茶都已经泡好了，不如今晚先由我来坐这把椅子？」", tone: "温暖补位", next: "beat_share" },
          { label: "暂不表态，静静听完她把心里的酸涩说完", tone: "静静陪伴", next: "beat_silent" },
        ],
      },
      beat_hold: {
        sceneTag: "露台星灯柔柔亮起，热茶蒸出淡淡桃香",
        prose:
          "拾光轻轻吸了吸鼻子，把那张观测卡翻过来看着背面：「对啊，我刚才一直在劝自己『要懂事、要体谅』，反而把失落塞进抽屉里假装没看见。」她往两个杯子里都倒进了茶。",
        clue: "场景变化：露台围栏挂上了新点亮的桃色星灯。",
        choices: [
          { label: "「给朋友留一包干花茶，也给自己留一晚不被打扰的星空。」", tone: "双份温柔", next: "end_lantern" },
          { label: "「先什么都不安排，把这杯温热喝完再说。」", tone: "慢慢呼吸", next: "end_pause" },
        ],
      },
      beat_share: {
        sceneTag: "两把藤椅都在星光下派上了用场",
        prose:
          "拾光眼睛亮了起来，连忙递来一条毛毯：「还好你在！刚才一个人对着两套茶具，总觉得这场期待被挂在半空下不来。」茶香慢慢漫过露台，第一颗淡金色流星刚好划过云层。",
        clue: "场景变化：茶桌上多了一张写着「今晚也很值得」的压花小卡。",
        choices: [
          { label: "「把这颗流星记进星海手账，下次再一起补办一次茶会。」", tone: "延续期待", next: "end_lantern" },
          { label: "静静看着夜空，不再多说什么", tone: "留白时刻", next: "end_pause" },
        ],
      },
      beat_silent: {
        sceneTag: "云岚星晚风轻拂，露台风铃细碎作响",
        prose:
          "你坐在台阶上陪她看着云海翻涌，没有催她「振作起来」。过了几分钟，拾光自己把那盏备用星灯调暗了一档：「说出来反而轻松了。我其实不是气朋友失约，只是这周积攒的孤单刚好借这件事冒了个头。」",
        clue: "场景变化：拾光在手账空白页贴上了一瓣晒干的晨桃。",
        choices: [
          { label: "「看见这份孤单就够了，不需要今晚立刻解决它。」", tone: "允许停留", next: "end_pause" },
        ],
      },
      end_lantern: {
        isEnding: true,
        sceneTag: "云岚露台点亮桃金星灯 · 星海钥匙已收入陈列架",
        prose:
          "拾光把半包桃瓣茶折成小小的三角形信封留给朋友，又把一枚星海钥匙徽章放到你手边：「期待落空确实会酸一下，但那份认真准备的心意，本身就没有白费。」",
        clue: "解锁纪念：星海钥匙（可在成长档案回顾本次故事后果）。",
      },
      end_pause: {
        isEnding: true,
        sceneTag: "星灯柔亮，露台留着安静余韵 · 星海钥匙已收入陈列架",
        prose:
          "你们没有急着给这场失约下结论，只是把剩下的热茶慢慢喝完。拾光轻声道谢，把星海钥匙徽章夹进了手账扉页：「谢谢你允许我安静地失落一会儿，没有强行把夜晚讲成大道理。」",
        clue: "解锁纪念：星海钥匙（允许不急着释怀的完整结局）。",
      },
    },
  },
  mint: {
    planet: "mint",
    title: "《没走到灯塔顶的半程探险》",
    postcardCaption: "虹汐湾 · 潮汐灯塔路",
    postcardImg: "/art/story_dog_lighthouse.webp",
    badgeId: "badge_dog_compass",
    beats: {
      start: {
        sceneTag: "海堤起风了，浪仔抱着地图在避雨亭前停住脚步",
        prose:
          "浪仔提前三天画好了路线图，信誓旦旦要带大家徒步登顶虹汐湾灯塔看夕阳。谁料走到一半，海面突然滚来大片雨云，礁石路变得又湿又滑。浪仔果断让大家退进半山避雨亭，可一坐下来，它的大耳朵却耷拉得快垂到地上：「都怪我没盯紧潮汐预报……大家兴冲冲跟我出来，结果连灯塔顶都没摸到。」",
        clue: "故事线索：其实同伴们躲进亭子时都在笑，还顺手买了热烤红薯。",
        choices: [
          { label: "「路滑的时候及时喊停，其实是你护住了大家的安全。」", tone: "看见担当", next: "beat_protect" },
          { label: "「先别复盘啦，趁热把背包里的水果和饼干摊开野餐吧！」", tone: "活在当下", next: "beat_picnic" },
          { label: "暂不表态，静静听完它把自责倒干净", tone: "静静听完", next: "beat_rain" },
        ],
      },
      beat_protect: {
        sceneTag: "亭子外拉起彩虹彩旗，浪仔的耳朵重新竖了起来",
        prose:
          "浪仔甩了甩沾着水珠的绒毛，有点不好意思地挠挠指南针：「我总觉得当领队就得把每个环节都走到百分之百，半途折返就像交了一张没写完的卷子。」",
        clue: "场景变化：海湾灯塔在雨雾后亮起一圈清晰的虹光。",
        choices: [
          { label: "「能根据天气调整路线，比硬撑着登顶更有底气。」", tone: "重写标准", next: "end_compass" },
          { label: "「没登顶也留了个下次再来的理由，现在先看雨后彩虹吧。」", tone: "轻盈转身", next: "end_bay" },
        ],
      },
      beat_picnic: {
        sceneTag: "避雨亭长椅铺开了格子餐布与温热小零食",
        prose:
          "热腾腾的烤红薯刚掰开，海风竟然吹散了云缝，一道斜斜的彩虹刚好挂在半山灯塔旁！浪仔瞪圆眼睛：「哇，站在灯塔顶反倒看不见灯塔全貌呢，在这里刚好连彩虹一起装进框里！」",
        clue: "场景变化：亭子柱子上系上了代表「半程也很棒」的小彩旗。",
        choices: [
          { label: "「你看，偏离计划的半程，也长出了它自己的风景。」", tone: "接住意外", next: "end_bay" },
        ],
      },
      beat_rain: {
        sceneTag: "海雨滴答敲在亭顶，远处潮水起伏有节拍",
        prose:
          "你只是递给它一条干毛巾，陪它听着雨敲木檐。浪仔安静了两分钟，忽然小声说：「其实每次我一急着让大家开心，只要有一点没按计划走，我就紧张得像做错事。歇这一会儿，心跳慢下来了。」",
        clue: "场景变化：浪仔把潮湿的地图折好收进防水袋，不再紧盯着时间表。",
        choices: [
          { label: "「不用每次都当满分领队，今天我们就在亭子里吹风。」", tone: "松绑责任", next: "end_compass" },
        ],
      },
      end_compass: {
        isEnding: true,
        sceneTag: "灯塔亮起虹光与小彩旗 · 灯塔指南针已收入陈列架",
        prose:
          "雨停后，浪仔把自己的小铜指南针擦亮，把一枚灯塔指南针徽章郑重交给你：「记住了，及时折返不是半途而废，保护好自己和同行的人，本来就是最酷的导航。」",
        clue: "解锁纪念：灯塔指南针（故事线索已独立记录）。",
      },
      end_bay: {
        isEnding: true,
        sceneTag: "雨后彩虹挂在虹汐湾上空 · 灯塔指南针已收入陈列架",
        prose:
          "大家在半山亭子里拍了一张笑得东倒西歪的合照。浪仔摇着尾巴把灯塔指南针徽章别上你的手账：「原来不需要走到最高点，这一趟海风也已经很完整了。」",
        clue: "解锁纪念：灯塔指南针（可在 2.5D 星海档案随时翻看）。",
      },
    },
  },
  lavender: {
    planet: "lavender",
    title: "《塞满草稿纸的温室蕨叶盒》",
    postcardCaption: "苔月秘森 · 月光温室",
    postcardImg: "/art/scene_moss_forest.webp",
    badgeId: "badge_bunny_fern",
    beats: {
      start: {
        sceneTag: "玻璃温室窗台堆着七张改得密密麻麻的信纸",
        prose:
          "绒耳抱着一只装满月光蕨叶的木盒，面前摊着第七版草稿——上周一次误会后，它一直想给同学写封解释信，既怕语气太硬伤和气，又怕说得太卑微委屈自己。改到第七遍，它小声问你：「如果一直寄不出去，是不是说明我太胆小了？」",
        clue: "故事线索：每张草稿的划痕里，其实都写着同一句没敢留下的真心话。",
        choices: [
          { label: "「如果七版里只留最诚实的一句话，会是哪一句？」", tone: "回到本心", next: "beat_one_line" },
          { label: "「不如把这页折成纸飞机停在窗台，明天醒来再看？」", tone: "留出缓冲", next: "beat_plane" },
          { label: "暂不表态，静静听完绒耳慢慢梳理，不催它寄信", tone: "守护留白", next: "beat_unsent" },
        ],
      },
      beat_one_line: {
        sceneTag: "月光照在苔藓工作台上，其余草稿整齐收进木盒",
        prose:
          "绒耳的长耳朵微微动了一下，用炭笔在新纸上写下短短一行：「『那天其实我有点难过，但我还是珍视我们之前的相处。』……原来剥掉那些反复讨好的垫话，我真正想说的只有这一句。」",
        clue: "场景变化：温室木盒合上，窗台只留下一张干净的短笺。",
        choices: [
          { label: "「这句话不卑不亢，什么时候准备好，什么时候再给出去。」", tone: "温和肯定", next: "end_fern" },
        ],
      },
      beat_plane: {
        sceneTag: "一只淡紫色折纸飞机稳稳停在月光蕨叶旁",
        prose:
          "绒耳认真把草稿对折出机翼，放在沾着水雾的玻璃窗边。「把它折成纸飞机之后，我好像不再被『今晚必须发出去』追着跑了。明天心情变了，也可以换一种方式开口。」",
        clue: "场景变化：温室窗台漂起了两盏淡淡的月紫小光点。",
        choices: [
          { label: "「留一晚缓冲，是对自己很温柔的保护。」", tone: "松弛收尾", next: "end_plane" },
        ],
      },
      beat_unsent: {
        sceneTag: "温室静悄悄的，露珠顺着蕨叶慢慢滑落",
        prose:
          "你轻声表示这封信完全可以永远不寄出。绒耳长长舒了一口气，肩膀肉眼可见地放平了：「听到『不寄也可以』的时候，胸口突然松开了。原来写下来本身，就已经帮我把心事安放好了。」",
        clue: "场景变化：木盒贴上了「仅自己看见」的月紫火漆贴纸。",
        choices: [
          { label: "「允许留白和沉默，本身就是很完整的决定。」", tone: "珍视留白", next: "end_fern" },
        ],
      },
      end_fern: {
        isEnding: true,
        sceneTag: "月光温室亮起柔光蕨叶 · 月光蕨叶已收入陈列架",
        prose:
          "绒耳把那张干净的短笺夹进蕨叶盒，把月光蕨叶徽章轻轻放到你的手账上：「慢一点、小心翼翼一点，并不是胆小，只是你在认真对待自己的感受。」",
        clue: "解锁纪念：月光蕨叶（完整尊重沉默与留白的结局）。",
      },
      end_plane: {
        isEnding: true,
        sceneTag: "窗台停着月紫纸飞机 · 月光蕨叶已收入陈列架",
        prose:
          "绒耳把月光蕨叶徽章放进你掌心，望着窗外的柔和月色说：「等哪天想飞的时候再起飞；不想飞的时候，停在窗台看星星也很好。」",
        clue: "解锁纪念：月光蕨叶（可在成长档案随时回访）。",
      },
    },
  },
};

export interface RashomonVoice {
  planet: CorePlanetId;
  name: string;
  avatar: string;
  angle: string;
  quote: string;
  noticed: string;
  unknown: string;
}

export interface RashomonStory {
  id: RashomonId;
  title: string;
  img: string;
  sharedFact: string;
  voices: Record<CorePlanetId, RashomonVoice>;
}

export const RASHOMON_STORIES: Record<RashomonId, RashomonStory> = {
  market: {
    id: "market",
    title: "《星屿秋日市集的骤雨失约》",
    img: "/art/story_market_rain.webp",
    sharedFact:
      "共同发生的事实：傍晚六点半，四位旅伴约在秋日星屿市集汇合，刚逛到第二摊就突然下起一阵急雨；有人顺口问了一句「刚才路线怎么没看天气」，随后屋檐下陷入了整整十秒安静。",
    voices: {
      peach: {
        planet: "peach",
        name: "拾光",
        avatar: "/art/comp_shiguang_bust.webp",
        angle: "她看见了「怕扫兴的紧绷」",
        quote:
          "那十秒里我第一反应是赶紧找话题热场，心想『完了，大家是不是不开心了』——事后才发觉，我把所有人的沉默都自动揽成了自己的责任。",
        noticed: "有人在冷场时会立刻觉得「是不是我没照顾好气氛」",
        unknown: "其实并不知道别人沉默是不是因为责怪谁",
      },
      amber: {
        planet: "amber",
        name: "橘盐",
        avatar: "/art/comp_cat_juyan.webp",
        angle: "它看见了「脱口而出的直球」",
        quote:
          "问天气那句听着有点冲，但说话的人正举伞挡雨。语气硬邦邦常是淋湿时的焦躁，未必在翻旧账。",
        noticed: "一句话的语气，常常夹杂着当下的狼狈与慌张",
        unknown: "不过也无法确定对方心里有没有一点小抱怨",
      },
      mint: {
        planet: "mint",
        name: "浪仔",
        avatar: "/art/comp_dog_langzai.webp",
        angle: "它看见了「三分钟后的笑声」",
        quote:
          "那十秒确实有点尴尬，但我记得三分钟后卖热栗子的大叔递来纸袋，大家抢着暖手又笑成一团了！只盯着最尴尬的那十秒，会漏掉整晚剩下的两小时。",
        noticed: "尴尬只是一个切片，后面大家依然选择站在一起躲雨",
        unknown: "但每个人心里消化那十秒的速度并不一样",
      },
      lavender: {
        planet: "lavender",
        name: "绒耳",
        avatar: "/art/comp_bunny_ronger.webp",
        angle: "它看见了「安静本身的需求」",
        quote:
          "雨声那么大，我那十秒其实只是在甩耳朵上的水珠、顺便发两秒呆。有时候冷场不是关系裂开了，只是四个淋了雨的人刚好都需要喘一口气。",
        noticed: "沉默不一定带有敌意，也可能是共同的缓冲时间",
        unknown: "如果不说出口，别人很容易把发呆脑补成生气",
      },
    },
  },
  lake: {
    id: "lake",
    title: "《湖畔晚霞野餐：为什么大家忽然不说话了？》",
    img: "/art/scene_rainbow_bay.webp",
    sharedFact:
      "共同发生的事实：周末傍晚大家坐在湖边看金紫色晚霞，聊完一轮绩点、论文和实习进度后，湖面起风了，四个人同时安静下来望向水波。",
    voices: {
      peach: {
        planet: "peach",
        name: "拾光",
        avatar: "/art/comp_shiguang_bust.webp",
        angle: "她听见了「想聊点没用的事」",
        quote:
          "那一刻我突然不想再报进度了，好想问问大家：楼下那只三花小猫叫什么名字？你们喜欢脆桃还是软桃？",
        noticed: "高强度比较之后，心里渴望回到具体、无负担的日常",
        unknown: "不确定先换轻松话题会不会显得不够上进",
      },
      amber: {
        planet: "amber",
        name: "橘盐",
        avatar: "/art/comp_cat_juyan.webp",
        angle: "它拆穿了「隐形焦虑传染」",
        quote:
          "其实没谁真的想在湖边开周会！只是大家习惯了用『我最近好忙』当社交开场白，结果越聊越累，把好好的晚霞全让给了焦虑。",
        noticed: "很多沉重话题只是惯性开场，而不是大家真心想聊的",
        unknown: "每个人当下背着的真实压力其实各有难处",
      },
      mint: {
        planet: "mint",
        name: "浪仔",
        avatar: "/art/comp_dog_langzai.webp",
        angle: "它想用「小小动作破冰」",
        quote:
          "所以我悄悄把耳机摘下来，递给大家一人一颗橘子糖——有时候不用讲大道理，一起剥橘子看天慢慢变黑，紧绷就散掉了。",
        noticed: "一个轻松的现实小动作往往比长篇安慰更能松绑",
        unknown: "也许有人此刻正想一个人静静消化，不需要马上热络",
      },
      lavender: {
        planet: "lavender",
        name: "绒耳",
        avatar: "/art/comp_bunny_ronger.webp",
        angle: "它护住了「并肩沉默的松弛」",
        quote:
          "我反而很喜欢晚霞落进湖水时的那几分钟空白——坐在信任的人旁边，一句话不说也不会觉得难堪，那是难得的休息。",
        noticed: "不用时刻输出观点，并肩发呆本身就是很珍贵的陪伴",
        unknown: "如果没互相确认过，有人可能会误以为自己说错了话",
      },
    },
  },
};

export interface SafeTheaterPreset {
  id: string;
  label: string;
  text: string;
  echoes: Record<CorePlanetId, string>;
}

export const SAFE_THEATER_PRESETS: readonly SafeTheaterPreset[] = [
  {
    id: "burnout",
    label: "不想再聊绩点、科研和实习了，只想找个地方喘口气",
    text: "这周从早到晚都在听别人聊绩点、项目和进度，其实我也没偷懒，可就是觉得整个人像被拧干的海绵，连晚霞都没力气抬头看。",
    echoes: {
      peach: "听起来你一直在撑着赶路，连喘口气都要先证明自己没偷懒。这页手账只装你的累，绝不计进度。",
      amber: "把『别人聊进度』和『我不够好』拆开看吧——你只是电量见底了，不是能力出问题。今晚先给自己挂个免打扰牌。",
      mint: "既然脑子已经被数字占满了，待会要不要做一件完全不计分的笨事？比如买一颗喜欢的水果，或下楼走五分钟看天变黑。",
      lavender: "不想振作、不想规划的时候，完全可以先躺平发会儿呆。什么都不产出的这个夜晚，也是属于你的时间。",
    },
  },
  {
    id: "group_silence",
    label: "小组讨论突然冷场，我一直怀疑是不是自己说错了话",
    text: "今天小组开会我提了一个修改意见，说完后群里和现场安静了好几秒，后来话题被带过去了。回宿舍后我一直在脑子里回放，怀疑自己太突兀。",
    echoes: {
      peach: "反复回放那几秒真的很耗神，好像把整场会议的压力都背回了自己房间。先停一下，抱抱那个努力想把事做好的你。",
      amber: "事实只是『安静了几秒后换了话题』，『他们觉得我突兀』目前只是你的脑内剧本。别拿还没证实的猜测先罚自己一晚上。",
      mint: "如果心里一直悬着，明天可以只挑一位平时好说话的队友，轻松问一句『昨天那个点你觉得还用改吗』，一两句就能破除脑补。",
      lavender: "哪怕真有一瞬间节奏没对上，也不代表你这个人不好。如果今晚不想再想协作的事，先把这条折起来放到明天吧。",
    },
  },
  {
    id: "unreplied",
    label: "在意的人已读未回，脑子里已经演完了一整场告别戏",
    text: "给很在意的朋友发了一段认真分享的日常，看见已读却半天没回复。理性上知道对方可能在忙，但心里还是一阵发酸，想把消息撤回。",
    echoes: {
      peach: "认真递出去的一份分享暂时悬在半空，会发酸是很自然的，不需要笑自己玻璃心。",
      amber: "已读未回的可能理由至少有十种——上地铁、临时被叫走、想等有空认真回。把『对方在忙』和『我被讨厌了』分开，别替对方写完剧本。",
      mint: "盯着对话框越看越难受，不如把手机扣在桌上十分钟，去倒杯温水或听一首你喜欢的歌，把注意力先领回自己身边。",
      lavender: "在意一段关系才会敏感，这份柔软不是缺点。如果不确定怎么安放，就在心象画布的『留白』卡里先替它留个位置吧。",
    },
  },
];

export interface MoodCloud {
  id: string;
  label: string;
  img: string;
  weather: WeatherMode;
  replyHint: string;
}

export const MOOD_CLOUDS: readonly MoodCloud[] = [
  { id: "happy", label: "明亮轻快", img: "/art/mood_cloud_happy.webp", weather: "rainbow", replyHint: "听起来今天口袋里装了一点小光亮！" },
  { id: "calm", label: "松弛平和", img: "/art/mood_cloud_calm.webp", weather: "sunny", replyHint: "这份安稳很难得，我们慢慢把这份松弛记下来。" },
  { id: "sleepy", label: "电量见底", img: "/art/mood_cloud_sleepy.webp", weather: "sunset", replyHint: "电量见底的时候不用硬撑，说短句、甚至只点点头都可以。" },
  { id: "confused", label: "一团线球", img: "/art/mood_cloud_confused.webp", weather: "sunset", replyHint: "线球打结很正常，我们不用一口气解完，先挑出最显眼的那一根。" },
  { id: "hurt", label: "委屈发酸", img: "/art/mood_cloud_hurt.webp", weather: "rainy", replyHint: "细雨夜刚好适合躲在暖灯下，不用急着大度，先把委屈讲明白。" },
];

export interface ChatMessageItem {
  who: "companion" | "user";
  time: string;
  text: string;
}

export const INITIAL_CHAT_BY_PLANET: Record<CorePlanetId, ChatMessageItem[]> = {
  peach: [
    {
      who: "companion",
      time: "20:12",
      text: "云岚星今晚的风很轻。刚才在星球剧场逛累了吗？不管是现实里的一点小委屈，还是想随便聊聊今天吃到的水果，都可以放这页纸上。",
    },
    {
      who: "user",
      time: "20:14",
      text: "今天小组汇报改了三版，大家最后突然安静下来，我回宿舍路上一直在想是不是我刚才提意见太急了。",
    },
    {
      who: "companion",
      time: "20:15",
      text: "改了三版还一路在心里复盘，肩膀一定端了很久吧。我们先把『现场安静了几秒』和『是不是我太急』轻轻分开——你现在最想先放下来的是哪一块？",
    },
  ],
  amber: [
    {
      who: "companion",
      time: "20:18",
      text: "橘尾屿的橘皮热茶刚泡好。说吧，今天又是哪件事让你一边觉得累，一边还在替别人找理由？",
    },
    {
      who: "user",
      time: "20:20",
      text: "其实今天已经忙了一整天，晚上被叫去聚会有点不想去，但又怕直接拒绝太生硬。",
    },
    {
      who: "companion",
      time: "20:21",
      text: "听好了，电量见底本来就是正当理由，不需要附赠三百字愧疚说明。先喝口热茶，等会儿去画布把『事实』和『脑补』拆开看。",
    },
  ],
  mint: [
    {
      who: "companion",
      time: "20:20",
      text: "虹汐湾风正好！不想长篇大论的话，直接告诉我今天最卡壳的一件具体小事，我们一起想个两分钟就能做完的小动作。",
    },
    {
      who: "user",
      time: "20:22",
      text: "今天感觉自己把计划走偏了一半，明明也没闲着，心里还是有点闷闷的。",
    },
    {
      who: "companion",
      time: "20:23",
      text: "半程遇雨躲进亭子里吹风，也照样算出发！先甩掉必须走完百分百的包袱，待会我们挑一个两分钟现实小步子松松筋骨。",
    },
  ],
  lavender: [
    {
      who: "companion",
      time: "20:22",
      text: "月光温室很安静。哪怕现在还理不清头绪，只写半句话、或者先点一朵情绪云，我都在这里陪你。",
    },
    {
      who: "user",
      time: "20:24",
      text: "有句解释在草稿箱改了好几遍，怕说重了伤和气，又怕说轻了自己委屈。",
    },
    {
      who: "companion",
      time: "20:25",
      text: "小心翼翼地斟酌不是胆小，是在认真照顾自己的感受。今晚不用急着寄出，聊累了就喊停，留白卡一直替你留着位置。",
    },
  ],
};

export const COMPANION_REPLIES: Record<CorePlanetId, readonly string[]> = {
  peach: [
    "我听见了。你已经很努力在照顾大家的节奏，先不用急着给自己挑毛病；如果愿意，我们可以把这句话记成一条画布线索。",
    "这句话很有分量。先在云岚露台歇一会儿，觉得聊得差不多了，随时点右下角『喊停 · 铺成画布』。",
  ],
  amber: [
    "停一下——你看，你刚说完自己累，下一秒又开始替别人解释了。把事实摆在桌上，你的疲惫本来就算数。",
    "犀利地说一句：哪怕真是沟通有点磕绊，也不等于你要整晚自责。先喝口水，等会儿去画布把猜测圈出来。",
  ],
  mint: [
    "抓到重点啦！既然在脑子里转圈圈没有答案，等会儿去 K/R/N 卡片挑一个两分钟现实小步子，先让身体动一格试试？",
    "没关系，半程调整路线照样算出发。你刚刚已经把最闷的那句说出口了，这本身就是往前迈了一步！",
  ],
  lavender: [
    "谢谢你愿意把这么细腻的感受交给我。不需要现在就得出结论，等会儿在心象画布里，留白卡一直替你开着。",
    "嗯，我记住了。这只是此时此刻的感受，不是永久的定论。想停下的时候，点火漆印就好。",
  ],
};

export interface PerspectiveItem {
  id: string;
  name: string;
  tag: string;
  avatar?: string;
  img?: string;
  text: string;
  suggestion: string;
}

export const PERSPECTIVE_LAB: {
  friends: Record<CorePlanetId, PerspectiveItem>;
  lenses: Record<LensId, PerspectiveItem>;
} = {
  friends: {
    peach: {
      id: "peach",
      name: "拾光",
      tag: "温柔接住视角 · 仅供参考",
      avatar: "/art/comp_shiguang_bust.webp",
      text: "你一直在担心让别人不舒服，恰恰说明你很在意这段合作。如果把同样的话讲给最好的朋友听，你大概会先心疼她连改三版有多累。",
      suggestion: "也许我并不是『太急躁』，只是连续赶工后太希望把事情稳妥收尾。",
    },
    amber: {
      id: "amber",
      name: "橘盐",
      tag: "边界拆解视角 · 仅供参考",
      avatar: "/art/comp_cat_juyan.webp",
      text: "画布里真正发生的只有『改了三版』和『安静几秒』，后面那整段『大家嫌我突兀』都是你自掏腰包补写的剧本，咱先把不属于你的锅放桌上。",
      suggestion: "那几秒安静也可能是大家都在消化修改点，目前并没有证据说明是在针对我。",
    },
    mint: {
      id: "mint",
      name: "浪仔",
      tag: "具体行动视角 · 仅供参考",
      avatar: "/art/comp_dog_langzai.webp",
      text: "如果一直在宿舍猜心思，越晚越容易放大！明天顺口找一位顺眼的队友核对一句，两分钟就能换来真实信息，比自己猜两小时轻松多啦。",
      suggestion: "比起今晚独自反复复盘，明天用一句轻松确认就能拿到真实反馈。",
    },
    lavender: {
      id: "lavender",
      name: "绒耳",
      tag: "允许留白视角 · 仅供参考",
      avatar: "/art/comp_bunny_ronger.webp",
      text: "其实今晚不用把这件事解释得特别圆满。如果心里还是酸酸的，把它安放在『留白』那张硫酸纸上，睡醒后再决定要不要理它，也很好。",
      suggestion: "今晚先允许这件事停在『还不确定』的状态，不急着替所有人下结论。",
    },
  },
  lenses: {
    self: {
      id: "self",
      name: "自己的视角",
      tag: "自我诚实镜 · 仅供参考",
      img: "/art/lens_self.webp",
      text: "先诚实承认：我确实投入了很多心血，也真的希望自己的意见被认真听见，而不只是被客气带过。",
      suggestion: "我希望自己的认真付出能被看见，而不是只能自己消化尴尬。",
    },
    observer: {
      id: "observer",
      name: "旁观者视角",
      tag: "镜头拉远镜 · 仅供参考",
      img: "/art/lens_observer.webp",
      text: "如果像旁观一场晚间讨论那样回看，那几秒安静其实很寻常——每个人都熬到晚上，反应慢半拍远远多过刻意冷落。",
      suggestion: "从旁观镜头看，晚间开会时的短暂停顿大概率只是大家都在疲惫消化。",
    },
    future: {
      id: "future",
      name: "两周后的视角",
      tag: "时间望远镜 · 仅供参考",
      img: "/art/lens_future.webp",
      text: "把日历往后翻两周，汇报早已结束，这段十秒钟的卡壳大概只会缩成一句『那天大家都很累』，不再占满全部画面。",
      suggestion: "放到两周后的时间尺度里，这只是忙碌一周里的一个小插曲。",
    },
    gentle: {
      id: "gentle",
      name: "更温柔的视角",
      tag: "暖灯滤镜 · 仅供参考",
      img: "/art/lens_gentle.webp",
      text: "你已经把能做的部分交得很认真了。剩下的不确定属于明天和他人，今晚把温柔优先留给自己的睡眠。",
      suggestion: "我已经尽了自己那份认真，今晚可以先对自己说一声辛苦了。",
    },
  },
};

export const KRN_PROMPTS_BY_PLANET: Record<CorePlanetId, readonly string[]> = {
  peach: [
    "Keep：今天最想替自己保留的一件微小善意或认真瞬间是？",
    "Release：哪一句反复循环的自我怀疑，今晚可以先轻放在云端？",
    "Next：不要求宏大改变，明天睡醒后最轻的一小步是什么？",
  ],
  amber: [
    "Keep：今天哪一刻，我守住了自己的底线或电量？",
    "Release：把原本不属于我的那份猜测和内疚，顺手倒出茶杯吧。",
    "Next：给自己留一段不被打扰的真实休息时间。",
  ],
  mint: [
    "Keep：即使偏离了原计划，今天还是稳稳做成了哪件小事？",
    "Release：把『必须走完百分百才算数』的紧绷感先卸下来。",
    "Next：挑一个两分钟现实小动作，去吹风、买水果或联系一个朋友。",
  ],
  lavender: [
    "Keep：哪怕还没想明白，今天诚实写下来的那半句话本身就值得留存。",
    "Release：放开『今晚必须立刻想通并给所有人交代』的催促。",
    "Next：允许今晚先不行动，只安静喝杯温水、早点关灯。",
  ],
};

export const MICRO_ACTIONS = [
  {
    id: "sunset_photo",
    short: "发晚霞给朋友",
    text: "明天傍晚给信任的人发一张路上的天空照片，顺口问句『今天吃什么了』。",
  },
  {
    id: "walk_5min",
    short: "下楼散步 5 分钟",
    text: "今晚或明天下楼慢走 5 分钟，不看手机，顺路买一颗喜欢的水果。",
  },
  {
    id: "rest_tonight",
    short: "今晚先安心睡一觉",
    text: "今晚暂时不做任何决定也不复盘，洗个热水澡，先安稳睡一觉。",
  },
] as const;

export interface BodySignalDay {
  date: string;
  weekday: string;
  sleep: number | null;
  hrv: number | null;
  rhr: number | null;
  moodImg: string;
  moodLabel: string;
  planet: CorePlanetId;
  note: string;
}

export const BODY_SIGNALS_WEEK: readonly BodySignalDay[] = [
  {
    date: "11/13",
    weekday: "周四",
    sleep: 7.4,
    hrv: 50,
    rhr: 63,
    moodImg: "/art/mood_cloud_calm.webp",
    moodLabel: "松弛平和",
    planet: "peach",
    note: "傍晚去操场慢走了两圈，晚上十一点半就犯困了，醒来脑袋挺清亮。",
  },
  {
    date: "11/14",
    weekday: "周五",
    sleep: 6.9,
    hrv: 46,
    rhr: 65,
    moodImg: "/art/mood_cloud_confused.webp",
    moodLabel: "一团线球",
    planet: "amber",
    note: "连着改了两版汇报提纲，晚饭吃得有点赶，睡前还在翻群消息。",
  },
  {
    date: "11/15",
    weekday: "周六",
    sleep: null,
    hrv: null,
    rhr: null,
    moodImg: "/art/mood_cloud_sleepy.webp",
    moodLabel: "未佩戴留空",
    planet: "lavender",
    note: "周六把手表放在书桌充电没戴出门，去湖边吹了整下午的风——曲线诚实留空，不做补值。",
  },
  {
    date: "11/16",
    weekday: "周日",
    sleep: 8.1,
    hrv: 55,
    rhr: 61,
    moodImg: "/art/mood_cloud_happy.webp",
    moodLabel: "明亮轻快",
    planet: "mint",
    note: "自然醒的一天，和朋友吃了热腾腾的牛肉面，还摸到了宿舍楼下的橘猫。",
  },
  {
    date: "11/17",
    weekday: "周一",
    sleep: 6.7,
    hrv: 44,
    rhr: 66,
    moodImg: "/art/mood_cloud_sleepy.webp",
    moodLabel: "电量见底",
    planet: "amber",
    note: "早八叠加小组开会，下午三点明显发困，提醒自己晚上别硬熬。",
  },
  {
    date: "11/18",
    weekday: "周二",
    sleep: 6.4,
    hrv: 41,
    rhr: 68,
    moodImg: "/art/mood_cloud_hurt.webp",
    moodLabel: "委屈发酸",
    planet: "lavender",
    note: "改稿加冷场那晚睡得比较浅，肩膀一直端着，比平时少睡了将近一小时。",
  },
  {
    date: "11/19",
    weekday: "周三",
    sleep: 7.5,
    hrv: 51,
    rhr: 63,
    moodImg: "/art/mood_cloud_calm.webp",
    moodLabel: "慢慢回暖",
    planet: "peach",
    note: "把猜测写进手账画布后早早关灯，清晨醒来胸口松弛了很多。",
  },
];

export interface SignalBaselineCfg {
  label: string;
  unit: string;
  base: number;
  bandMin: number;
  bandMax: number;
  min: number;
  max: number;
  stroke: string;
}

export const SIGNAL_BASELINES: Record<SignalMetricKey, SignalBaselineCfg> = {
  sleep: { label: "睡眠时长", unit: "小时", base: 7.3, bandMin: 6.9, bandMax: 7.7, min: 5.5, max: 9.0, stroke: "#188666" },
  hrv: { label: "心率变异性 HRV", unit: "ms", base: 48, bandMin: 44, bandMax: 52, min: 34, max: 62, stroke: "#634EC6" },
  rhr: { label: "静息心率", unit: "bpm", base: 64, bandMin: 62, bandMax: 66, min: 56, max: 74, stroke: "#CE4D70" },
};

export interface ArchiveEntry {
  id: string;
  date: string;
  month: string;
  planet: CorePlanetId;
  title: string;
  landmarkImg: string;
  x: number;
  y: number;
  storySource: string;
  keep: string;
  release: string;
  next: string;
  followupStatus: FollowupStatus;
  followup: string;
  persistedCardId?: string;
}

export const LANDMARK_BY_PLANET: Record<CorePlanetId, string> = {
  peach: "/art/landmark_cottage.webp",
  amber: "/art/landmark_tent.webp",
  mint: "/art/landmark_pier.webp",
  lavender: "/art/landmark_rain_pavilion.webp",
};

export const SECONDARY_ANCHORS: Record<CorePlanetId, readonly { x: number; y: number }[]> = {
  peach: [{ x: 14, y: 31 }, { x: 31, y: 63 }],
  amber: [{ x: 54, y: 32 }, { x: 34, y: 40 }],
  mint: [{ x: 45, y: 71 }, { x: 69, y: 71 }],
  lavender: [{ x: 85, y: 69 }, { x: 68, y: 33 }],
};

export const INITIAL_ARCHIVES: Record<string, ArchiveEntry[]> = {
  "2026-11": [
    {
      id: "arc-1104",
      date: "11/04",
      month: "2026-11",
      planet: "peach",
      title: "云岚露台的桃瓣茶",
      landmarkImg: "/art/landmark_cottage.webp",
      x: 21,
      y: 52,
      storySource: "云岚星 · 拾光对话与故事",
      keep: "即使期待落空了一下，认真准备茶会的那份心意依然算数。",
      release: "放下了『是不是我太粘人』的自我怀疑（未入长期记忆）。",
      next: "周末给好朋友发一张校园银杏照片，顺口约顿晚饭。",
      followupStatus: "tried",
      followup: "周六真的一起去吃了热汤面，聊完才发现对方那天确实忙到飞起，心里彻底踏实了。",
    },
    {
      id: "arc-1110",
      date: "11/10",
      month: "2026-11",
      planet: "amber",
      title: "琥珀茶屋的电量边界",
      landmarkImg: "/art/landmark_tent.webp",
      x: 42,
      y: 31,
      storySource: "橘尾屿 · 橘盐《摔碎一角的暖茶杯》",
      keep: "学会直接说『今晚有点累想早点歇着』，不用附赠三百字愧疚解释。",
      release: "放下了怕被说不合群的紧绷感（未入长期记忆）。",
      next: "下班后关掉非紧急群提醒两小时，安静听完一张专辑。",
      followupStatus: "adapted",
      followup: "虽然只安静了四十分钟，但婉拒聚会后对方竟然很理解，原来真的没那么可怕。",
    },
    {
      id: "arc-1116",
      date: "11/16",
      month: "2026-11",
      planet: "mint",
      title: "虹汐湾半程彩虹亭",
      landmarkImg: "/art/landmark_pier.webp",
      x: 59,
      y: 61,
      storySource: "虹汐湾 · 浪仔《没走到顶的半程灯塔》",
      keep: "在半路停下来看海风和买烤红薯，这一趟也完整算数。",
      release: "放下了『没做到满分就等于搞砸』的苛刻标准（未入长期记忆）。",
      next: "周日下午下楼走 5 分钟买一颗脆桃吃。",
      followupStatus: "tried",
      followup: "买到了很甜的秋桃，在湖边椅子上坐着发了十分钟呆，手机都没掏出来。",
    },
    {
      id: "arc-1119",
      date: "11/19",
      month: "2026-11",
      planet: "lavender",
      title: "苔月温室的未寄短笺",
      landmarkImg: "/art/landmark_rain_pavilion.webp",
      x: 79,
      y: 42,
      storySource: "苔月秘森 · 绒耳与心象画布",
      keep: "把『安静几秒』和『别人责怪我』成功分成了两张纸条。",
      release: "把脑内反复重播的那十秒尴尬留在雨夜（未入长期记忆）。",
      next: "今晚先安稳睡一觉，明天再轻松问队友一句修改点。",
      followupStatus: "resting",
      followup: "先歇着也没关系，明早醒来再补充『后来呢？』。",
    },
  ],
  "2026-10": [
    {
      id: "arc-1012",
      date: "10/12",
      month: "2026-10",
      planet: "peach",
      title: "十月桂花风里的散步",
      landmarkImg: "/art/landmark_cottage.webp",
      x: 22,
      y: 54,
      storySource: "云岚星 · 拾光谈心簿",
      keep: "记得路过教学楼转角时闻到的那阵甜桂花香。",
      release: "放下了期中前的那波盲目横向比较（未入长期记忆）。",
      next: "每天晚饭后留十分钟走路听歌。",
      followupStatus: "tried",
      followup: "十月坚持了大半个月，走路时竟然想通了两道卡住的题。",
    },
    {
      id: "arc-1025",
      date: "10/25",
      month: "2026-10",
      planet: "mint",
      title: "秋雨夜栈桥边的热豆浆",
      landmarkImg: "/art/landmark_pier.webp",
      x: 59,
      y: 62,
      storySource: "虹汐湾 · 浪仔现实微行动",
      keep: "原来心情闷的时候，一杯温热的豆浆和真实朋友的一句吐槽就能救场。",
      release: "把那晚淋雨的狼狈留在十月（未入长期记忆）。",
      next: "记得多给室友带一杯热饮。",
      followupStatus: "tried",
      followup: "和室友一起在宿舍楼下聊了半小时天，笑到肚子疼。",
    },
  ],
};

export interface MemoryItem {
  id: string;
  group: MemoryGroup;
  text: string;
  source: string;
  date: string;
  paused: boolean;
  persistedCardId?: string;
}

export const INITIAL_MEMORIES: readonly MemoryItem[] = [
  {
    id: "mem-1",
    group: "偏好边界",
    text: "电量见底的时候不喜欢被长篇大道理催促，更希望先被静静听完，再慢慢聊下一步。",
    source: "云岚星 · 拾光",
    date: "11/04",
    paused: false,
  },
  {
    id: "mem-2",
    group: "偏好边界",
    text: "婉拒消耗自己的社交聚会时，不需要写三百字愧疚小作文，短短一句说明就够了。",
    source: "橘尾屿 · 橘盐",
    date: "11/10",
    paused: false,
  },
  {
    id: "mem-3",
    group: "进行中的事",
    text: "十一月下旬在准备小组课程汇报，容易在连续改稿后因为短暂冷场而过度自责。",
    source: "心象画布 · Keep",
    date: "11/19",
    paused: false,
  },
  {
    id: "mem-4",
    group: "进行中的事",
    text: "希望在忙碌周里保留一点与绩点无关的日常小锚点（比如看晚霞、吃喜欢的水果）。",
    source: "虹汐湾 · 浪仔",
    date: "11/16",
    paused: false,
  },
  {
    id: "mem-5",
    group: "相处策略",
    text: "遇到脑补循环时，用『共同事实 vs 未必如此』拆开两栏最能让我迅速松弛下来。",
    source: "多视角棱镜 · Keep",
    date: "11/18",
    paused: false,
  },
  {
    id: "mem-6",
    group: "相处策略",
    text: "睡前如果情绪很沉，优先允许『今晚暂不行动，先安稳睡一觉』，明天再决定。",
    source: "苔月秘森 · 绒耳",
    date: "11/19",
    paused: false,
  },
];

export interface TrustedContact {
  name: string;
  note: string;
}

export const REALITY_BRIDGE = {
  defaultContacts: [
    { name: "阿禾（本科室友）", note: "发晚霞照片随时会秒回" },
    { name: "林姐（社团学姐）", note: "聊日常不卷绩点的安全角落" },
  ] as readonly TrustedContact[],
  templates: [
    "今天有点累，不用安慰我，能不能随便发张你那边正在做什么的照片？",
    "突然不想聊任务和进度了，你有空一起下楼买杯热饮或散步五分钟吗？",
    "我今天心里有点乱，想找个信得过的人随便说两句废话，你今晚方便接个十分钟语音吗？",
  ] as readonly string[],
  hotlines: [
    {
      number: "12356",
      name: "全国统一心理援助热线",
      note: "国家卫健委统一公益热线 · 每日不少于 18 小时（部分省市 24 小时）",
    },
    {
      number: "12355",
      name: "共青团青少年服务台",
      note: "面向青年与学生的公益心理与成长支持热线",
    },
    {
      number: "400-161-9995",
      name: "希望 24 热线",
      note: "全天候公益生命教育与情绪支持热线",
    },
  ] as const,
};

export interface ClueItem {
  src: string;
  text: string;
}

export const INITIAL_CLUES: readonly ClueItem[] = [
  { src: "对话摘录", text: "小组汇报连改三版后出现几秒安静，我担心自己提意见太急。" },
  { src: "故事灵感", text: "橘盐的茶杯故事提醒：先把疲惫和自责分开看。" },
];
