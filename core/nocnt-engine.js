// 微光 nocnt · 纯 JS 核心状态引擎（零 DOM / 零浏览器依赖，可直接被原生微信小程序零改动复用）
// 架构原则：所有计算基于严格 UTC epoch 毫秒时间戳，杜绝跨时区或跨午夜漂移。

export const ENGINE_VERSION = '2.3.1';
export const STORAGE_SCHEMA_VERSION = 1;
export const MS_PER_SECOND = 1000;
export const MS_PER_MINUTE = 60 * 1000;
export const MS_PER_HOUR = 60 * 60 * 1000;
export const MS_PER_DAY = 24 * 60 * 60 * 1000;

// 9 档断联与自我重建里程碑（参考生理多巴胺戒断与依恋心理恢复曲线）
export const MILESTONES = [
  {
    days: 1,
    moonStage: 0.08,
    zh: {
      title: '第一个 24 小时',
      phase: '戒断起航期',
      science: '你熬过了惯性最强烈的头一天。大脑正习惯没有对方回音的安静，这一步最难，但你已经做到了。'
    },
    en: {
      title: 'First 24 Hours',
      phase: 'Initial Detachment',
      science: 'You survived the heaviest day of muscle memory. Silence feels sharp right now, yet you kept your boundary.'
    }
  },
  {
    days: 3,
    moonStage: 0.18,
    zh: {
      title: '跨过 72 小时峰值',
      phase: '情绪戒断峰顶',
      science: '急性戒断反应通常在第 3 天达到高点。扛过这一夜，指尖自动点开对话框的冲动会开始回落。'
    },
    en: {
      title: 'Past the 72-Hour Peak',
      phase: 'Withdrawal Crest',
      science: 'Acute emotional cravings peak around day three. Holding steady here begins weakening the urge loop.'
    }
  },
  {
    days: 7,
    moonStage: 0.30,
    zh: {
      title: '清醒一整周',
      phase: '神经降噪期',
      science: '整整七个夜晚没有低头。手机响起时，你的第一反应不再只是猜测那是不是对方发来的消息。'
    },
    en: {
      title: 'One Full Week',
      phase: 'Noise Reduction',
      science: 'Seven nights without reaching out. Every notification stops feeling like a test of your nervous system.'
    }
  },
  {
    days: 14,
    moonStage: 0.45,
    zh: {
      title: '半月微光',
      phase: '滤镜松动期',
      science: '两周后，大脑对回忆的美化滤镜开始松动。你开始分清“怀念那个人”和“怀念被陪伴的感觉”。'
    },
    en: {
      title: 'Two Weeks of Stillness',
      phase: 'Clarity Returning',
      science: 'After fourteen days, euphoric recall begins to fade. You can separate missing them from missing companionship.'
    }
  },
  {
    days: 30,
    moonStage: 0.62,
    zh: {
      title: '满月前夜 · 30 天',
      phase: '日常重建期',
      science: '三十天足以重塑新的日常节律。没有对方的生活不再像一个缺口，而是你亲手铺开的宽阔房间。'
    },
    en: {
      title: 'Thirty Days Clear',
      phase: 'Routine Rebuilt',
      science: 'Thirty days rewires daily habits. Life without them no longer feels like an absence; it feels like space.'
    }
  },
  {
    days: 60,
    moonStage: 0.78,
    zh: {
      title: '六十天稳态',
      phase: '情绪主权回归',
      science: '两个月沉淀下来，偶尔想起也不会再让你心跳失衡。你的注意力真正回到了自己的睡眠、事业与热爱里。'
    },
    en: {
      title: 'Sixty Days Grounded',
      phase: 'Emotional Sovereignty',
      science: 'Two months in, memories pass like weather instead of storms. Your energy belongs back to your own life.'
    }
  },
  {
    days: 90,
    moonStage: 0.90,
    zh: {
      title: '九十天满月',
      phase: '深度脱敏完成',
      science: '整整一个季节过去，你在没有回音的日子里把自己养得很好。你不再需要对方来证明自己的价值。'
    },
    en: {
      title: 'Ninety Days Whole',
      phase: 'Deep Desensitization',
      science: 'An entire season has turned. You proved you can carry yourself with dignity without waiting for closure.'
    }
  },
  {
    days: 180,
    moonStage: 0.96,
    zh: {
      title: '半年山海',
      phase: '轻盈新生期',
      science: '一百八十天足够让旧伤结成很淡的印记。回头看那个凌晨崩溃的自己，你已经走出了很远很远。'
    },
    en: {
      title: 'Half a Year Free',
      phase: 'Lightness & Renewal',
      science: 'Six months turns sharp grief into quiet perspective. You outgrew the version of you that waited by the phone.'
    }
  },
  {
    days: 365,
    moonStage: 1.0,
    zh: {
      title: '完整一轮四季',
      phase: '彻底毕业',
      science: '三百六十五天，所有纪念日和节气都已独自安稳走过。是时候把这段故事轻轻合上，奔向新的月光。'
    },
    en: {
      title: 'One Full Orbit',
      phase: 'Complete Graduation',
      science: 'Every season and date has been reclaimed as yours alone. You are ready to close this chapter for good.'
    }
  }
];

// 每日 1 秒情绪签到档位
export const MOOD_OPTIONS = [
  { id: 'calm', score: 5, zh: '平静松弛', en: 'Calm' },
  { id: 'steady', score: 4, zh: '专注日常', en: 'Steady' },
  { id: 'tender', score: 3, zh: '微微想念', en: 'Tender' },
  { id: 'heavy', score: 2, zh: '情绪低落', en: 'Heavy' },
  { id: 'urge', score: 1, zh: '很想联系', en: 'Strong Urge' }
];

// 破戒归档可选触发原因（帮助复盘而非自责）
export const RELAPSE_TRIGGERS = [
  { id: 'late_night', zh: '深夜独处情绪反扑', en: 'Late-night loneliness' },
  { id: 'social_trigger', zh: '刷到动态或共同好友', en: 'Saw a post or mutual update' },
  { id: 'they_reached_out', zh: '对方先发来试探消息', en: 'They reached out first' },
  { id: 'anniversary', zh: '纪念日或熟悉场景触动', en: 'Anniversary or familiar place' },
  { id: 'stress', zh: '现实压力大想找安慰', en: 'Life stress seeking comfort' }
];

// 默认自带的初始红旗醒脑模板（用户可一键删改或添加自己的真实理由）
export const DEFAULT_RED_FLAGS = {
  zh: [
    '发出去的那一秒也许很痛快，但接下来等回复的每一分钟都会更煎熬。',
    '你现在想念的是美化后的高光碎片，不是当时让你反复内耗的真相。',
    '如果对方真的怕失去你，不需要你委屈自己打破底线去提醒。',
    '深夜两点的情绪只适合睡觉，不适合做任何会让你明天早上后悔的决定。'
  ],
  en: [
    'Sending it brings ten seconds of relief followed by hours of waiting and regret.',
    'You are missing a curated highlight reel, not the version of reality that hurt you.',
    'Someone who truly fears losing you would not leave you carrying all the silence.',
    'Feelings at 2 AM belong in sleep, not in messages you will wish you never sent.'
  ]
};

// 焚毁未寄信后的温柔收尾文案（严格零 em-dash）
export const BURN_CLOSING_LINES = {
  zh: [
    '这句话已经化作微光散去。你没有低头，也没有委屈自己的情绪。',
    '委屈安全落地了。对方不需要知道，你今晚为自己守住了体面。',
    '火光带走了冲动，留下清醒的你。现在放下手机，喝一口温水吧。',
    '这封信永远不会发出，你的连胜与自尊都完好无损。',
    '写完烧掉就是最好的告别。今夜的浪头已经过去了。'
  ],
  en: [
    'Those words turned to embers instead of regret. Your boundary stayed intact.',
    'The feeling has been heard without costing your dignity. Let it go now.',
    'You let the wave pass safely. Put the phone down and take a slow sip of water.',
    'Unsent and unburdened. Your streak and self-respect remain unbroken.',
    'Writing it out broke the spell. Tonight belongs back to you.'
  ]
};

// 紧急心理危机非临床安全护栏关键词（检测到极端自伤/绝望表达时静默弹出专业援助热线）
const CRISIS_KEYWORDS = [
  '自杀', '轻生', '不想活', '活不下去', '割腕', '跳楼', '结束生命', '去死', '伤害自己', '安眠药',
  'suicide', 'kill myself', 'end my life', 'want to die', 'self harm', 'hurt myself', 'no reason to live'
];

export const CRISIS_HELP_RESOURCES = {
  zh: {
    title: '这一刻很难熬，你不需要一个人扛',
    body: '微光只是日常断联辅助工具，无法替代专业心理支持。如果你正处于极度痛苦或有伤害自己的念头，请立刻联系身边的亲友，或拨打以下免费、保密的 24 小时心理援助热线。',
    hotlines: [
      { name: '全国心理援助热线（卫健委统一）', number: '12356' },
      { name: '希望 24 热线（全国 24 小时）', number: '400-161-9995' },
      { name: '北京心理危机研究与干预中心', number: '010-82951332' }
    ]
  },
  en: {
    title: 'You do not have to carry this alone tonight',
    body: 'This tool supports daily no-contact habits and is not a clinical service. If you feel overwhelmed or have thoughts of self-harm, please reach out to someone you trust or a free 24/7 crisis line right now.',
    hotlines: [
      { name: 'US & Canada Suicide & Crisis Lifeline', number: '988' },
      { name: 'UK Samaritans (24/7)', number: '116 123' },
      { name: 'International Directory', number: 'findahelpline.com' }
    ]
  }
};

/**
 * 兼容全端（含 iOS Safari / 微信 WebView）严格解析本地 datetime-local 字符串（YYYY-MM-DDTHH:mm）
 */
export function parseLocalDateTimeString(value) {
  const m = String(value || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) return NaN;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  const second = m[6] ? Number(m[6]) : 0;
  const date = new Date(year, month - 1, day, hour, minute, second, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return NaN;
  }
  return date.getTime();
}

/**
 * 格式化本地日期键 YYYY-MM-DD（支持传入 timezoneOffsetMinutes 便于确定性单元测试）
 */
export function formatDateKey(timestampMs, timezoneOffsetMinutes = null) {
  const safeTs = Number.isFinite(timestampMs) ? timestampMs : Date.now();
  if (typeof timezoneOffsetMinutes === 'number' && Number.isFinite(timezoneOffsetMinutes)) {
    // timezoneOffsetMinutes 按 Date.prototype.getTimezoneOffset() 约定：东八区为 -480
    const shifted = new Date(safeTs - timezoneOffsetMinutes * MS_PER_MINUTE);
    const y = shifted.getUTCFullYear();
    const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const d = String(shifted.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const date = new Date(safeTs);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 清理用户输入的敏感字符串，限制长度并去除首尾空白
 */
export function sanitizeText(input, maxLength = 240) {
  const str = String(input ?? '').replace(/\s+/g, ' ').trim();
  return str.slice(0, maxLength);
}

/**
 * 检测是否触发心理危机安全护栏
 */
export function detectCrisisRisk(text) {
  const raw = String(text ?? '').toLowerCase();
  if (!raw.trim()) return { triggered: false, matched: null };
  for (const kw of CRISIS_KEYWORDS) {
    if (raw.includes(kw.toLowerCase())) {
      return { triggered: true, matched: kw };
    }
  }
  return { triggered: false, matched: null };
}

/**
 * 生成轻量唯一 ID（无外部依赖）
 */
function createId(prefix, nowMs) {
  const rand = Math.floor(Math.random() * 1e6).toString(36).padStart(4, '0');
  return `${prefix}_${nowMs.toString(36)}_${rand}`;
}

/**
 * 创建全新的默认应用状态（支持中文或英文初始化）
 */
export function createInitialState({
  nowMs = Date.now(),
  lang = 'zh',
  alias = '',
  startMs = null,
  themeId = 'midnight',
  navStyle = 'pill',
  trial = null,
  license = null
} = {}) {
  const normalizedLang = lang === 'en' ? 'en' : 'zh';
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  const safeStart = Number.isFinite(startMs) ? Math.min(Math.floor(startMs), safeNow) : safeNow;
  const validThemes = new Set(['midnight', 'camellia', 'seamist', 'matcha', 'velvet', 'editorial']);
  const validNavs = new Set(['pill', 'bar', 'sos', 'duotone', 'editorial']);
  const safeTheme = validThemes.has(themeId) ? themeId : 'midnight';
  const safeNav = validNavs.has(navStyle) ? navStyle : 'pill';
  const safeTrial = trial && Number.isFinite(trial.startedAtMs)
    ? {
        startedAtMs: Math.floor(trial.startedAtMs),
        maxObservedMs: Math.max(Math.floor(trial.maxObservedMs || trial.startedAtMs), safeNow)
      }
    : {
        startedAtMs: safeNow,
        maxObservedMs: safeNow
      };

  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    lang: normalizedLang,
    themeId: safeTheme,
    navStyle: safeNav,
    trial: safeTrial,
    license: license || null,
    alias: sanitizeText(alias, 24),
    // 当前正在进行的断联起始毫秒时间戳
    currentStreakStartMs: safeStart,
    // 破戒归档的历史旅程（每条记录含 startMs, endMs, durationMs, trigger, note）
    archivedStreaks: [],
    // 偷看主页/朋友圈日志（Lurk Days：独立记录，绝不清零主连胜）
    lurkLogs: [],
    // 醒脑红旗清单（Red Flags Vault）
    redFlags: DEFAULT_RED_FLAGS[normalizedLang].map((text, idx) => ({
      id: `rf_seed_${idx + 1}`,
      text,
      createdAt: safeStart,
      isDefault: true
    })),
    // 焚毁未寄信记录（默认只保留焚毁时间、字数与可选自我复盘摘要，彻底销毁扎心正文）
    burnHistory: [],
    // 成功扛过 SOS 冲动的次数与记录
    urgeWins: [],
    // 每日 1 秒情绪签到（按 YYYY-MM-DD 键去重覆盖）
    moodLogs: {},
    // 是否已完成毕业仪式
    graduatedAt: null,
    // 防窥屏伪装模式偏好
    camouflageTitle: normalizedLang === 'en' ? 'Deep Focus' : '专注番茄钟',
    createdAt: safeStart,
    updatedAt: safeNow
  };
}

/**
 * 计算当前实时断联指标、累计清醒总时长、里程碑与偷看统计
 * 严禁包含随机数，同一状态 + 同一 nowMs 输出 100% 确定一致
 */
export function computeMetrics(state, nowMs = Date.now(), timezoneOffsetMinutes = null) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  const startMs = Number.isFinite(state?.currentStreakStartMs)
    ? Math.min(state.currentStreakStartMs, safeNow)
    : safeNow;

  const currentElapsedMs = Math.max(0, safeNow - startMs);
  const currentDays = Math.floor(currentElapsedMs / MS_PER_DAY);
  const remAfterDays = currentElapsedMs % MS_PER_DAY;
  const currentHours = Math.floor(remAfterDays / MS_PER_HOUR);
  const remAfterHours = remAfterDays % MS_PER_HOUR;
  const currentMinutes = Math.floor(remAfterHours / MS_PER_MINUTE);
  const currentSeconds = Math.floor((remAfterHours % MS_PER_MINUTE) / MS_PER_SECOND);

  const archived = Array.isArray(state?.archivedStreaks) ? state.archivedStreaks : [];
  let archivedTotalMs = 0;
  let longestArchivedMs = 0;
  for (const item of archived) {
    const dur = Math.max(0, Number(item?.durationMs) || 0);
    archivedTotalMs += dur;
    if (dur > longestArchivedMs) longestArchivedMs = dur;
  }

  // 累计清醒总时长（即使破戒重启，过去熬过的每一天依然属于用户）
  const totalSoberMs = archivedTotalMs + currentElapsedMs;
  const totalSoberDays = Math.floor(totalSoberMs / MS_PER_DAY);
  const longestStreakMs = Math.max(longestArchivedMs, currentElapsedMs);
  const longestStreakDays = Math.floor(longestStreakMs / MS_PER_DAY);

  // 偷看（Lurk）统计：按独立日期去重计算 Lurk Days，同时保留总次数
  const lurkLogs = Array.isArray(state?.lurkLogs) ? state.lurkLogs : [];
  const lurkDateSet = new Set();
  const currentStreakLurkDateSet = new Set();
  for (const log of lurkLogs) {
    const ts = Number(log?.at);
    if (!Number.isFinite(ts)) continue;
    const key = log.dateKey || formatDateKey(ts, timezoneOffsetMinutes);
    lurkDateSet.add(key);
    if (ts >= startMs) {
      currentStreakLurkDateSet.add(key);
    }
  }

  // 计算当前所属里程碑与下一个里程碑进度
  const unlockedMilestones = MILESTONES.filter((m) => currentDays >= m.days);
  const currentMilestone = unlockedMilestones.length > 0
    ? unlockedMilestones[unlockedMilestones.length - 1]
    : null;
  const nextMilestone = MILESTONES.find((m) => currentDays < m.days) || null;

  let nextMilestoneProgress = 1;
  let moonIllumination = 1.0;
  if (nextMilestone) {
    const prevDays = currentMilestone ? currentMilestone.days : 0;
    const spanMs = Math.max(MS_PER_DAY, (nextMilestone.days - prevDays) * MS_PER_DAY);
    const doneMs = Math.max(0, currentElapsedMs - prevDays * MS_PER_DAY);
    nextMilestoneProgress = Math.min(1, Math.max(0, doneMs / spanMs));

    const prevMoon = currentMilestone ? currentMilestone.moonStage : 0.04;
    moonIllumination = prevMoon + (nextMilestone.moonStage - prevMoon) * nextMilestoneProgress;
  }

  const todayKey = formatDateKey(safeNow, timezoneOffsetMinutes);
  const todayMood = state?.moodLogs?.[todayKey] || null;
  const burnCount = Array.isArray(state?.burnHistory) ? state.burnHistory.length : 0;
  const urgeWinCount = Array.isArray(state?.urgeWins) ? state.urgeWins.length : 0;

  return {
    nowMs: safeNow,
    startMs,
    currentElapsedMs,
    currentDays,
    currentHours,
    currentMinutes,
    currentSeconds,
    totalSoberMs,
    totalSoberDays,
    longestStreakMs,
    longestStreakDays,
    relapseCount: archived.length,
    lurkTotalCount: lurkLogs.length,
    lurkDaysCount: lurkDateSet.size,
    currentStreakLurkDays: currentStreakLurkDateSet.size,
    burnCount,
    urgeWinCount,
    unlockedMilestoneCount: unlockedMilestones.length,
    currentMilestone,
    nextMilestone,
    nextMilestoneProgress,
    moonIllumination: Number(moonIllumination.toFixed(4)),
    todayKey,
    todayMood
  };
}

/**
 * 记一次“偷看主页/朋友圈（Lurk）”——绝不清零主连胜天数！
 */
export function recordLurk(state, { nowMs = Date.now(), note = '', timezoneOffsetMinutes = null } = {}) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  const cleanNote = sanitizeText(note, 120);
  const entry = {
    id: createId('lurk', safeNow),
    at: safeNow,
    dateKey: formatDateKey(safeNow, timezoneOffsetMinutes),
    note: cleanNote
  };
  return {
    ...state,
    lurkLogs: [entry, ...(state.lurkLogs || [])].slice(0, 500),
    updatedAt: safeNow
  };
}

/**
 * 记一次“真联系（破戒）”，把当前连胜妥善归档进历史征程，保留累计清醒总天数后重新启程
 */
export function recordContactRelapse(
  state,
  { nowMs = Date.now(), trigger = 'late_night', note = '' } = {}
) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  const prevStart = Number.isFinite(state.currentStreakStartMs)
    ? Math.min(state.currentStreakStartMs, safeNow)
    : safeNow;
  const durationMs = Math.max(0, safeNow - prevStart);

  const validTrigger = RELAPSE_TRIGGERS.some((t) => t.id === trigger) ? trigger : 'late_night';
  const archiveEntry = {
    id: createId('arc', safeNow),
    startMs: prevStart,
    endMs: safeNow,
    durationMs,
    days: Math.floor(durationMs / MS_PER_DAY),
    trigger: validTrigger,
    note: sanitizeText(note, 160)
  };

  return {
    ...state,
    currentStreakStartMs: safeNow,
    archivedStreaks: [archiveEntry, ...(state.archivedStreaks || [])].slice(0, 100),
    graduatedAt: null,
    updatedAt: safeNow
  };
}

/**
 * 补录或调整当前断联起始时间（例如用户其实已经断联了 12 天才刚打开小程序）
 */
export function updateStreakStart(state, newStartMs, nowMs = Date.now()) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  if (!Number.isFinite(newStartMs)) {
    throw new Error('起始时间无效');
  }
  const clampedStart = Math.min(Math.floor(newStartMs), safeNow);
  // 防止早于 1990 年的异常值
  const minValid = Date.UTC(1990, 0, 1);
  if (clampedStart < minValid) {
    throw new Error('起始时间超出合理范围');
  }
  return {
    ...state,
    currentStreakStartMs: clampedStart,
    updatedAt: safeNow
  };
}

/**
 * 焚毁一封未寄出的消息（彻底销毁正文，只保留焚毁统计与可选给自己的复盘短语）
 */
export function recordBurnLetter(
  state,
  { nowMs = Date.now(), charCount = 0, selfNote = '', messageCount = 1 } = {}
) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  const count = Math.max(1, Math.min(99, Math.floor(Number(messageCount) || 1)));
  const chars = Math.max(0, Math.floor(Number(charCount) || 0));
  const entry = {
    id: createId('burn', safeNow),
    at: safeNow,
    charCount: chars,
    messageCount: count,
    selfNote: sanitizeText(selfNote, 80)
  };

  const lang = state.lang === 'en' ? 'en' : 'zh';
  const lines = BURN_CLOSING_LINES[lang];
  const closingLine = lines[(state.burnHistory?.length || 0) % lines.length];

  return {
    nextState: {
      ...state,
      burnHistory: [entry, ...(state.burnHistory || [])].slice(0, 300),
      updatedAt: safeNow
    },
    closingLine,
    entry
  };
}

/**
 * 记录一次成功扛过 SOS 冲动（完成呼吸或点击“我忍住了”）
 */
export function recordUrgeWin(state, { nowMs = Date.now(), method = 'breath', durationSec = 90 } = {}) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  const entry = {
    id: createId('win', safeNow),
    at: safeNow,
    method: sanitizeText(method, 32) || 'breath',
    durationSec: Math.max(0, Math.floor(Number(durationSec) || 0))
  };
  return {
    ...state,
    urgeWins: [entry, ...(state.urgeWins || [])].slice(0, 300),
    updatedAt: safeNow
  };
}

/**
 * 新增一条醒脑红旗理由
 */
export function addRedFlag(state, text, nowMs = Date.now()) {
  const clean = sanitizeText(text, 160);
  if (!clean) return state;
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  const item = {
    id: createId('rf', safeNow),
    text: clean,
    createdAt: safeNow,
    isDefault: false
  };
  return {
    ...state,
    redFlags: [item, ...(state.redFlags || [])].slice(0, 60),
    updatedAt: safeNow
  };
}

/**
 * 删除一条醒脑红旗理由
 */
export function removeRedFlag(state, id, nowMs = Date.now()) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  return {
    ...state,
    redFlags: (state.redFlags || []).filter((item) => item.id !== id),
    updatedAt: safeNow
  };
}

/**
 * 记录当日情绪签到
 */
export function recordMoodCheckin(
  state,
  moodId,
  { nowMs = Date.now(), note = '', timezoneOffsetMinutes = null } = {}
) {
  const mood = MOOD_OPTIONS.find((m) => m.id === moodId);
  if (!mood) return state;
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  const key = formatDateKey(safeNow, timezoneOffsetMinutes);
  return {
    ...state,
    moodLogs: {
      ...(state.moodLogs || {}),
      [key]: {
        moodId: mood.id,
        score: mood.score,
        note: sanitizeText(note, 100),
        at: safeNow
      }
    },
    updatedAt: safeNow
  };
}

/**
 * 切换语言并同步未手动改动的默认红旗模板
 */
export function switchLanguage(state, nextLang, nowMs = Date.now()) {
  const lang = nextLang === 'en' ? 'en' : 'zh';
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  const existingFlags = Array.isArray(state.redFlags) ? state.redFlags : [];
  const customFlags = existingFlags.filter((f) => !f.isDefault);
  const hadDefaults = existingFlags.some((f) => f.isDefault);

  const nextFlags = hadDefaults
    ? [
        ...customFlags,
        ...DEFAULT_RED_FLAGS[lang].map((text, idx) => ({
          id: `rf_seed_${idx + 1}`,
          text,
          createdAt: state.createdAt || safeNow,
          isDefault: true
        }))
      ]
    : existingFlags;

  return {
    ...state,
    lang,
    redFlags: nextFlags,
    camouflageTitle: lang === 'en' ? 'Deep Focus' : '专注番茄钟',
    updatedAt: safeNow
  };
}

/**
 * 切换视觉主题版本（保留全部用户记录）
 */
export function setTheme(state, themeId, nowMs = Date.now()) {
  const validThemes = new Set(['midnight', 'camellia', 'seamist', 'matcha', 'velvet', 'editorial']);
  const safeTheme = validThemes.has(themeId) ? themeId : 'midnight';
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  return {
    ...state,
    themeId: safeTheme,
    updatedAt: safeNow
  };
}

/**
 * 切换底部 4 菜单样式版本（保留全部用户记录）
 */
export function setNavStyle(state, navStyle, nowMs = Date.now()) {
  const validNavs = new Set(['pill', 'bar', 'sos', 'duotone', 'editorial']);
  const safeNav = validNavs.has(navStyle) ? navStyle : 'pill';
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  return {
    ...state,
    navStyle: safeNav,
    updatedAt: safeNow
  };
}

/**
 * 彻底清空全部历史、偷看与计数，保留语言、主题、底部菜单、试用起始锚点与已购会员权益
 */
export function resetAllData(state, nowMs = Date.now()) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  return createInitialState({
    nowMs: safeNow,
    lang: state?.lang === 'en' ? 'en' : 'zh',
    themeId: state?.themeId || 'midnight',
    navStyle: state?.navStyle || 'pill',
    trial: state?.trial || null,
    license: state?.license || null,
    alias: '',
    startMs: safeNow
  });
}

/**
 * 导出标准 JSON 备份载荷（带签名标识与版本，解决无账号换机丢数据痛点）
 */
export function exportBackupPayload(state, nowMs = Date.now()) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  return JSON.stringify(
    {
      app: 'nocnt-pwa',
      engineVersion: ENGINE_VERSION,
      exportedAt: safeNow,
      state
    },
    null,
    2
  );
}

/**
 * 校验并无损还原 JSON 备份载荷（拦截损坏、恶意超大或字段缺失的数据）
 */
export function importBackupPayload(rawJson, nowMs = Date.now()) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  if (typeof rawJson !== 'string' || rawJson.length === 0 || rawJson.length > 512 * 1024) {
    throw new Error('备份文件为空或体积超出限制');
  }
  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('备份文件不是有效的 JSON 格式');
  }
  if (!parsed || parsed.app !== 'nocnt-pwa' || !parsed.state || typeof parsed.state !== 'object') {
    throw new Error('这不是微光 nocnt 的合法备份文件');
  }

  const incoming = parsed.state;
  const startMs = Number(incoming.currentStreakStartMs);
  if (!Number.isFinite(startMs) || startMs < Date.UTC(1990, 0, 1)) {
    throw new Error('备份中的断联起始时间损坏');
  }

  const safeTrial = incoming.trial && Number.isFinite(Number(incoming.trial.startedAtMs))
    ? {
        startedAtMs: Math.floor(Number(incoming.trial.startedAtMs)),
        maxObservedMs: Math.max(
          Math.floor(Number(incoming.trial.maxObservedMs || incoming.trial.startedAtMs)),
          safeNow
        )
      }
    : null;
  const validPlans = new Set(['30d', '90d', '365d', 'lifetime']);
  const safeLicense = incoming.license && validPlans.has(incoming.license.plan) && typeof incoming.license.codeId === 'string'
    ? {
        plan: incoming.license.plan,
        codeId: sanitizeText(incoming.license.codeId, 40),
        activatedAtMs: Number.isFinite(Number(incoming.license.activatedAtMs)) ? Math.floor(Number(incoming.license.activatedAtMs)) : safeNow,
        expiresAtMs: incoming.license.plan !== 'lifetime' && Number.isFinite(Number(incoming.license.expiresAtMs))
          ? Math.floor(Number(incoming.license.expiresAtMs))
          : null
      }
    : null;

  const base = createInitialState({
    nowMs: safeNow,
    lang: incoming.lang === 'en' ? 'en' : 'zh',
    themeId: incoming.themeId || 'midnight',
    navStyle: incoming.navStyle || 'pill',
    trial: safeTrial,
    license: safeLicense,
    alias: incoming.alias || '',
    startMs: Math.min(startMs, safeNow)
  });

  const safeArchived = Array.isArray(incoming.archivedStreaks)
    ? incoming.archivedStreaks
        .filter((x) => x && Number.isFinite(Number(x.durationMs)) && Number(x.durationMs) >= 0)
        .slice(0, 100)
        .map((x) => ({
          id: sanitizeText(x.id || createId('arc', safeNow), 40),
          startMs: Number(x.startMs) || 0,
          endMs: Number(x.endMs) || 0,
          durationMs: Math.max(0, Math.floor(Number(x.durationMs))),
          days: Math.floor(Math.max(0, Number(x.durationMs)) / MS_PER_DAY),
          trigger: RELAPSE_TRIGGERS.some((t) => t.id === x.trigger) ? x.trigger : 'late_night',
          note: sanitizeText(x.note || '', 160)
        }))
    : [];

  const safeLurks = Array.isArray(incoming.lurkLogs)
    ? incoming.lurkLogs
        .filter((x) => x && Number.isFinite(Number(x.at)))
        .slice(0, 500)
        .map((x) => ({
          id: sanitizeText(x.id || createId('lurk', safeNow), 40),
          at: Math.floor(Number(x.at)),
          dateKey: sanitizeText(x.dateKey || formatDateKey(Number(x.at)), 16),
          note: sanitizeText(x.note || '', 120)
        }))
    : [];

  const safeRedFlags = Array.isArray(incoming.redFlags)
    ? incoming.redFlags
        .filter((x) => x && sanitizeText(x.text, 160).length > 0)
        .slice(0, 60)
        .map((x) => ({
          id: sanitizeText(x.id || createId('rf', safeNow), 40),
          text: sanitizeText(x.text, 160),
          createdAt: Number.isFinite(Number(x.createdAt)) ? Math.floor(Number(x.createdAt)) : safeNow,
          isDefault: Boolean(x.isDefault)
        }))
    : base.redFlags;

  const safeBurns = Array.isArray(incoming.burnHistory)
    ? incoming.burnHistory
        .filter((x) => x && Number.isFinite(Number(x.at)))
        .slice(0, 300)
        .map((x) => ({
          id: sanitizeText(x.id || createId('burn', safeNow), 40),
          at: Math.floor(Number(x.at)),
          charCount: Math.max(0, Math.floor(Number(x.charCount) || 0)),
          messageCount: Math.max(1, Math.floor(Number(x.messageCount) || 1)),
          selfNote: sanitizeText(x.selfNote || '', 80)
        }))
    : [];

  const safeWins = Array.isArray(incoming.urgeWins)
    ? incoming.urgeWins
        .filter((x) => x && Number.isFinite(Number(x.at)))
        .slice(0, 300)
        .map((x) => ({
          id: sanitizeText(x.id || createId('win', safeNow), 40),
          at: Math.floor(Number(x.at)),
          method: sanitizeText(x.method || 'breath', 32),
          durationSec: Math.max(0, Math.floor(Number(x.durationSec) || 0))
        }))
    : [];

  const safeMoods = {};
  if (incoming.moodLogs && typeof incoming.moodLogs === 'object' && !Array.isArray(incoming.moodLogs)) {
    for (const [k, v] of Object.entries(incoming.moodLogs)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v && MOOD_OPTIONS.some((m) => m.id === v.moodId)) {
        safeMoods[k] = {
          moodId: v.moodId,
          score: Number(v.score) || 3,
          note: sanitizeText(v.note || '', 100),
          at: Number.isFinite(Number(v.at)) ? Math.floor(Number(v.at)) : safeNow
        };
      }
    }
  }

  return {
    ...base,
    archivedStreaks: safeArchived,
    lurkLogs: safeLurks,
    redFlags: safeRedFlags,
    burnHistory: safeBurns,
    urgeWins: safeWins,
    moodLogs: safeMoods,
    graduatedAt: Number.isFinite(Number(incoming.graduatedAt)) ? Math.floor(Number(incoming.graduatedAt)) : null,
    createdAt: Number.isFinite(Number(incoming.createdAt)) ? Math.floor(Number(incoming.createdAt)) : base.createdAt,
    updatedAt: safeNow
  };
}

/**
 * 生成可直接复制的小红书/朋友圈脱敏打卡文案与标签（绝不暴露前任备注和私密红旗）
 */
export function generateShareCopy(metrics, { lang = 'zh', style = 'moonlight' } = {}) {
  const days = metrics.currentDays;
  const totalDays = metrics.totalSoberDays;
  const wins = metrics.urgeWinCount + metrics.burnCount;

  if (lang === 'en') {
    const quoteMap = {
      moonlight: `Day ${days} of reclaiming my own quiet. ${wins > 0 ? `Let ${wins} late-night urges pass safely.` : 'Keeping the phone face down tonight.'}`,
      clear: `No contact Day ${days}. Total sober days: ${totalDays}. Missing a memory is not a reason to reopen a wound.`,
      minimal: `Day ${days} back to myself.`
    };
    const title = `Day ${days} No Contact | Reclaiming my peace`;
    const body = `${quoteMap[style] || quoteMap.moonlight}\n\nNo accounts, no noise, just watching the moon slowly fill back up.\n\n#NoContact #HealingJourney #SelfRespect #BreakupRecovery #NightThoughts`;
    return { title, body };
  }

  const quoteMap = {
    moonlight: `夺回自己的第 ${days} 天。${wins > 0 ? `把 ${wins} 次深夜冲动留在了微光里，没有低头。` : '今晚手机朝下，睡个安稳觉。'}`,
    clear: `断联第 ${days} 天，累计清醒 ${totalDays} 天。想念一段回忆，不代表要重新走回让你内耗的结局。`,
    minimal: `第 ${days} 天，重新成为自己的光。`
  };
  const title = `夺回自己的第 ${days} 天｜熬过深夜两点的安静`;
  const body = `${quoteMap[style] || quoteMap.moonlight}\n\n没有打扰，也没有内耗。偷看不会让努力归零，把委屈写完烧掉，天亮又是新的一天。\n\n#断联打卡 #分手后如何走出来 #清醒自律 #熬过情绪反扑 #爱自己`;
  return { title, body };
}
