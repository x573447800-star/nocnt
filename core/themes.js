// 微光 · 6 套高定视觉与小红书女性向主题配置（零 DOM 依赖，可供微信小程序与 3:4 海报直接复用）
// 包含：原版深夜微光 + 5 套专为小红书女性设计的独立氛围版本

export const DEFAULT_THEME_ID = 'midnight';

export const THEMES = [
  {
    id: 'midnight',
    isDark: true,
    emblem: 'moon',
    zhName: '深夜微光',
    enName: 'Midnight',
    zhTagline: '暗夜护眼 · 原版月相',
    enTagline: 'Dark velvet moon',
    zhLead: '夺回自己的静谧时光',
    enLead: 'Reclaiming your quiet days',
    zhBrand: '微光',
    enBrand: 'still light',
    zhInitNote: '把今晚的静默当成第一块基石。你不需要立刻想通一切，只要今晚不发那条消息就够了。',
    zhPosterQuotes: {
      moonlight: (d) =>
        d >= 30
          ? '没有回音的日子里，我把自己安顿得很好。'
          : d >= 7
            ? '指尖不再急着点开对话框，夜晚终于重新属于睡眠。'
            : '把深夜两点的冲动交给月光，天亮后再看，一切都会变轻。',
      clear: (d) =>
        d >= 14
          ? '怀念的是那个认真爱过的自己，不是让你反复内耗的关系。'
          : '发出去的那一秒很痛快，但等回复的每一分钟都在透支尊严。',
      minimal: () => '安静地走远，体面地归位。'
    },
    poster: {
      bgTop: '#090B0F',
      bgMid: '#0E121A',
      bgBottom: '#090B10',
      glowPrimary: 'rgba(226, 168, 107, 0.16)',
      glowSecondary: 'rgba(123, 156, 196, 0.06)',
      frameBorder: 'rgba(242, 239, 233, 0.12)',
      brandColor: 'rgba(242, 239, 233, 0.88)',
      mutedColor: 'rgba(154, 163, 178, 0.88)',
      accentColor: '#E2A86B',
      accentLight: '#F6DFC2',
      accentDeep: '#B87E48',
      numberColor: '#F6F2EB',
      textColor: '#EAE5DC',
      dividerColor: 'rgba(242, 239, 233, 0.14)',
      maskCutColor: '#0D1016',
      footerColor: 'rgba(154, 163, 178, 0.62)'
    },
    previewSwatch: ['#0B0D11', '#E2A86B', '#F2EFE9']
  },
  {
    id: 'camellia',
    isDark: false,
    emblem: 'camellia',
    zhName: '晨露山茶',
    enName: 'Camellia Dew',
    zhTagline: '小红书温柔手账 · 奶油山茶粉',
    enTagline: 'Soft cream & camellia',
    zhLead: '把温柔还给自己的日子',
    enLead: 'Returning softness to yourself',
    zhBrand: '微光 · 山茶',
    enBrand: 'still · camellia',
    zhInitNote: '好好敷一张面膜、早点盖上被子。你本来就值得被坚定偏爱，不需要低声下气去等一条回音。',
    zhPosterQuotes: {
      moonlight: (d) =>
        d >= 30
          ? '把曾经给别人的满腔温柔，一瓣一瓣全收回来养自己。'
          : d >= 7
            ? '不再反复刷新对话框以后，连清晨的阳光都变得清透起来。'
            : '今晚早点睡吧，明天醒来你依然是闪闪发光的自己。',
      clear: (d) =>
        d >= 14
          ? '离开消耗你的人不是损失，是把好运和好睡眠重新请回身边。'
          : '真正的偏爱从不让你在深夜猜来猜去，忍住不联系就是爱自己。',
      minimal: () => '山茶自开，不待回音。'
    },
    poster: {
      bgTop: '#FCF9F6',
      bgMid: '#F6EEEA',
      bgBottom: '#F8F2EE',
      glowPrimary: 'rgba(196, 122, 130, 0.18)',
      glowSecondary: 'rgba(232, 198, 186, 0.22)',
      frameBorder: 'rgba(130, 92, 98, 0.16)',
      brandColor: '#3C2D30',
      mutedColor: '#7C686C',
      accentColor: '#B8646E',
      accentLight: '#E8B8BE',
      accentDeep: '#8E4650',
      numberColor: '#2A1F22',
      textColor: '#3E2F33',
      dividerColor: 'rgba(130, 92, 98, 0.16)',
      maskCutColor: '#F6EEEA',
      footerColor: '#8F7B7F'
    },
    previewSwatch: ['#FAF6F2', '#B8646E', '#2A1F22']
  },
  {
    id: 'seamist',
    isDark: false,
    emblem: 'ripple',
    zhName: '盐系海雾',
    enName: 'Sea Mist',
    zhTagline: '清冷韩系 ins · 冰川盐蓝',
    enTagline: 'Cool glacial mist',
    zhLead: '海面重归平静的清醒时光',
    enLead: 'Calm waters returning',
    zhBrand: '微光 · 海雾',
    enBrand: 'still · mist',
    zhInitNote: '允许风吹过，也允许自己偶尔想念。但不回头、不打扰，是你留给这段关系最清冷体面的句号。',
    zhPosterQuotes: {
      moonlight: (d) =>
        d >= 30
          ? '潮水退去之后，我才看清原来没有你的海面如此辽阔。'
          : d >= 7
            ? '把注意力从手机屏幕移开，今天的海风只吹向我自己的方向。'
            : '情绪像涨潮一样会来也会退，站稳别走回头路。',
      clear: (d) =>
        d >= 14
          ? '你怀念的是那阵风，不是差点把你淹没的那片海。'
          : '保持安静和体面，比任何长篇大论的质问都更有力量。',
      minimal: () => '海面平静，各自安好。'
    },
    poster: {
      bgTop: '#F4F8FB',
      bgMid: '#EAF2F7',
      bgBottom: '#F1F6FA',
      glowPrimary: 'rgba(74, 116, 151, 0.16)',
      glowSecondary: 'rgba(147, 184, 210, 0.18)',
      frameBorder: 'rgba(42, 74, 102, 0.15)',
      brandColor: '#1E3448',
      mutedColor: '#5B7388',
      accentColor: '#3C6B91',
      accentLight: '#A8C8DF',
      accentDeep: '#264B69',
      numberColor: '#162736',
      textColor: '#243B4F',
      dividerColor: 'rgba(42, 74, 102, 0.14)',
      maskCutColor: '#EAF2F7',
      footerColor: '#6D8599'
    },
    previewSwatch: ['#F3F7FA', '#3C6B91', '#162736']
  },
  {
    id: 'matcha',
    isDark: false,
    emblem: 'leaf',
    zhName: '森林抹茶',
    enName: 'Forest Matcha',
    zhTagline: '松弛治愈日常 · 燕麦鼠尾草',
    enTagline: 'Oat linen & sage leaf',
    zhLead: '把自己重新养一遍的时光',
    enLead: 'Growing gently back to life',
    zhBrand: '微光 · 苔青',
    enBrand: 'still · sage',
    zhInitNote: '今天记得按时吃一顿热乎饭、喝够温水、散十五分钟步。把滋养关系的力气，全都拿来浇灌自己。',
    zhPosterQuotes: {
      moonlight: (d) =>
        d >= 30
          ? '按时吃饭、认真运动、早睡早起，我在没有你的日子里长出了新叶子。'
          : d >= 7
            ? '把原本用来内耗的时间拿来散步和看书，原来松弛感这么舒服。'
            : '慢一点也没关系，每一天不联系都是在给新的自己腾出土壤。',
      clear: (d) =>
        d >= 14
          ? '不对的土壤开不出好花，及时止损就是最好的自我养护。'
          : '你的时间和心情都很贵，别再浪费在没有回音的对话框里。',
      minimal: () => '向阳生长，松弛自洽。'
    },
    poster: {
      bgTop: '#F7F6F0',
      bgMid: '#EEF1E8',
      bgBottom: '#F5F4ED',
      glowPrimary: 'rgba(78, 112, 89, 0.16)',
      glowSecondary: 'rgba(176, 194, 168, 0.20)',
      frameBorder: 'rgba(68, 92, 74, 0.15)',
      brandColor: '#26342A',
      mutedColor: '#637165',
      accentColor: '#4B7058',
      accentLight: '#B4CBB9',
      accentDeep: '#32513D',
      numberColor: '#1E2A21',
      textColor: '#2F3D33',
      dividerColor: 'rgba(68, 92, 74, 0.15)',
      maskCutColor: '#EEF1E8',
      footerColor: '#738275'
    },
    previewSwatch: ['#F6F5EE', '#4B7058', '#1E2A21']
  },
  {
    id: 'velvet',
    isDark: true,
    emblem: 'vinyl',
    zhName: '玫瑰黑胶',
    enName: 'Rose Velvet',
    zhTagline: '大女主暗红微醺 · 反恋爱脑',
    enTagline: 'Burgundy silk & gold',
    zhLead: '把皇冠戴回自己头上的日子',
    enLead: 'Reclaiming your crown',
    zhBrand: '微光 · 玫瑰',
    enBrand: 'still · velvet',
    zhInitNote: '放下手机，去照照镜子。你这么迷人，不需要为了任何一段让你掉价的关系委屈自己一秒钟。',
    zhPosterQuotes: {
      moonlight: (d) =>
        d >= 30
          ? '不回头、不解释、不降格，最好的复仇是我过得越来越漂亮。'
          : d >= 7
            ? '戒掉廉价的期待之后，每一杯微醺和每一场日落都只属于我。'
            : '今晚把手机调静音，大女主从不主动给沉默的人发第二条消息。',
      clear: (d) =>
        d >= 14
          ? '恋爱脑戒断中，搞钱、变美和爱自己永远不会背叛我。'
          : '回头看一眼就已经是仁至义尽，再走一步就是看轻自己。',
      minimal: () => '独美清醒，绝不回头。'
    },
    poster: {
      bgTop: '#160B10',
      bgMid: '#211017',
      bgBottom: '#12090D',
      glowPrimary: 'rgba(209, 98, 120, 0.20)',
      glowSecondary: 'rgba(232, 207, 168, 0.08)',
      frameBorder: 'rgba(232, 207, 168, 0.16)',
      brandColor: '#F3E3D2',
      mutedColor: '#B59AA3',
      accentColor: '#DC7388',
      accentLight: '#F2C6CE',
      accentDeep: '#993D52',
      numberColor: '#F9EFE6',
      textColor: '#EEDCE0',
      dividerColor: 'rgba(232, 207, 168, 0.16)',
      maskCutColor: '#211017',
      footerColor: 'rgba(181, 154, 163, 0.72)'
    },
    previewSwatch: ['#190C12', '#DC7388', '#F3E3D2']
  },
  {
    id: 'editorial',
    isDark: false,
    emblem: 'dial',
    zhName: '杂志清醒',
    enName: 'Editorial Red',
    zhTagline: '法式画报大字报 · 极简黑白红',
    enTagline: 'Gallery print & vermilion',
    zhLead: '戒断成功 · 自我主权回归',
    enLead: 'Self-sovereignty edition',
    zhBrand: '微光 · 画报',
    enBrand: 'still · issue',
    zhInitNote: '情绪是一瞬间的，尊严是一辈子的。把想发消息的力气省下来，明天继续过你漂亮利落的人生。',
    zhPosterQuotes: {
      moonlight: (d) =>
        d >= 30
          ? '三十天足够戒掉一种习惯，也足够看清自己原本就光芒万丈。'
          : d >= 7
            ? '不联系、不视奸、不内耗，生活立刻清爽得像一张留白画报。'
            : '从这一秒起，停止向任何消耗你的人提供免费情绪价值。',
      clear: (d) =>
        d >= 14
          ? '你不是放不下那个人，只是不甘心沉默成本。今天起，翻篇。'
          : '清醒的女生懂得及时离席，把体面和主动权牢牢握在手里。',
      minimal: () => '保持清醒，拒绝内耗。'
    },
    poster: {
      bgTop: '#FFFFFF',
      bgMid: '#FBFBF9',
      bgBottom: '#F5F4F0',
      glowPrimary: 'rgba(200, 62, 55, 0.09)',
      glowSecondary: 'rgba(17, 17, 17, 0.04)',
      frameBorder: 'rgba(17, 17, 17, 0.16)',
      brandColor: '#111111',
      mutedColor: '#5C5C5C',
      accentColor: '#C83E37',
      accentLight: '#E88B86',
      accentDeep: '#8F231E',
      numberColor: '#111111',
      textColor: '#1C1C1C',
      dividerColor: 'rgba(17, 17, 17, 0.14)',
      maskCutColor: '#FBFBF9',
      footerColor: '#727272'
    },
    previewSwatch: ['#FFFFFF', '#C83E37', '#111111']
  }
];

export function getThemeById(themeId) {
  return THEMES.find((item) => item.id === themeId) || THEMES[0];
}

// 5 套对标市面爆款竞品的底部 4 菜单完整版本配置（零 DOM 依赖，可供微信小程序直接复用）
export const DEFAULT_NAV_STYLE = 'pill';

export const NAV_VARIANTS = [
  {
    id: 'pill',
    zhName: '版 1 · 温柔陪伴岛',
    enName: '1 · Floating Pill',
    zhDesc: '悬浮玻璃药丸岛 · 今日/稳住/树洞/自己',
    enDesc: 'Floating glass dock · Today / Steady / Vault / Self',
    tabs: {
      home: { zh: '今日', en: 'Today' },
      sos: { zh: '稳住', en: 'Steady' },
      burn: { zh: '树洞', en: 'Vault' },
      archive: { zh: '自己', en: 'Self' }
    }
  },
  {
    id: 'bar',
    zhName: '版 2 · 极简克制光条',
    enName: '2 · Minimal Glow Bar',
    zhDesc: '顶部柔光指示条 · 戒断/呼吸/未寄/成长',
    enDesc: 'Top hairline indicator · Clear / Breathe / Unsent / Growth',
    tabs: {
      home: { zh: '戒断', en: 'Clear' },
      sos: { zh: '呼吸', en: 'Breathe' },
      burn: { zh: '未寄', en: 'Unsent' },
      archive: { zh: '成长', en: 'Growth' }
    }
  },
  {
    id: 'sos',
    zhName: '版 3 · 大女主 SOS 强调',
    enName: '3 · SOS Spotlight',
    zhDesc: 'SOS 微凸圆钮高亮 · 清醒/SOS/烧掉/战报',
    enDesc: 'Raised SOS focal button · Awake / SOS / Burn / Card',
    tabs: {
      home: { zh: '清醒', en: 'Awake' },
      sos: { zh: 'SOS', en: 'SOS' },
      burn: { zh: '烧掉', en: 'Burn' },
      archive: { zh: '战报', en: 'Card' }
    }
  },
  {
    id: 'duotone',
    zhName: '版 4 · 诗意手账防社死',
    enName: '4 · Poetic Duotone',
    zhDesc: '圆弧双色面性图标 · 安屿/止念/焚信/拾光',
    enDesc: 'Soft duotone journal · Isle / Pause / Ember / Glow',
    tabs: {
      home: { zh: '安屿', en: 'Isle' },
      sos: { zh: '止念', en: 'Pause' },
      burn: { zh: '焚信', en: 'Ember' },
      archive: { zh: '拾光', en: 'Glow' }
    }
  },
  {
    id: 'editorial',
    zhName: '版 5 · 法式画报纯排版',
    enName: '5 · Editorial Type',
    zhDesc: '无图标纯衬线字标 · 序章/冷静/私语/画册',
    enDesc: 'Pure serif typography · Day / Calm / Note / Issue',
    tabs: {
      home: { zh: '序章', en: 'Day' },
      sos: { zh: '冷静', en: 'Calm' },
      burn: { zh: '私语', en: 'Note' },
      archive: { zh: '画册', en: 'Issue' }
    }
  }
];

export function getNavVariantById(navId) {
  return NAV_VARIANTS.find((item) => item.id === navId) || NAV_VARIANTS[0];
}

