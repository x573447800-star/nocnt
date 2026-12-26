// 微光 v2.0.0 · 6 套小红书女性向高定版本 + 全手机端适配前端主控制器（纯原生 ESM，XSS 免疫）
import {
  ENGINE_VERSION,
  MILESTONES,
  MOOD_OPTIONS,
  RELAPSE_TRIGGERS,
  CRISIS_HELP_RESOURCES,
  createInitialState,
  computeMetrics,
  recordLurk,
  recordContactRelapse,
  updateStreakStart,
  recordBurnLetter,
  recordUrgeWin,
  addRedFlag,
  removeRedFlag,
  recordMoodCheckin,
  switchLanguage,
  setTheme,
  setNavStyle,
  resetAllData,
  parseLocalDateTimeString,
  detectCrisisRisk,
  exportBackupPayload,
  importBackupPayload,
  generateShareCopy,
  formatDateKey
} from './core/nocnt-engine.js';
import { THEMES, getThemeById, NAV_VARIANTS, getNavVariantById } from './core/themes.js';
import {
  FREE_THEME_ID,
  FREE_NAV_STYLE,
  advanceTrialClock,
  evaluateEntitlement,
  checkFeatureAccess,
  verifyActivationCode,
  buildLicenseRecord
} from './core/trial-engine.js';
import { POSTER_STYLES, renderPosterToCanvas } from './core/poster-renderer.js';

const STORAGE_KEY = 'nocnt_still_light_state_v1';
const TRIAL_ANCHOR_KEY = 'nocnt_trial_anchor_v1';

// 中英双语文案字典（严格零 em-dash）
const I18N = {
  zh: {
    themeBtnLabel: '版本与菜单',
    themeGalleryTitle: '外观与底部菜单版本',
    navGroupTitle: '底部 4 菜单版本（5 选 1 实时对比）',
    themeGroupTitle: '氛围配色与主屏图腾（共 6 套）',
    dayUnit: '天',
    metricSober: '累计清醒天数',
    metricLurk: '偷看日·不清零',
    metricBurn: '已焚冲动信',
    ctaSos: '深夜急救 · 帮我忍住',
    actionLurk: '手滑偷看了主页',
    actionRelapse: '真联系了，归档重来',
    moodHeading: '今晚状态如何',
    milestoneHeading: '自我重建阶梯',
    sosHeading: '先熬过这 90 秒冲动浪头',
    sosSub: '生理上一次强烈想发消息的冲动通常在 90 秒内达到峰顶并回落。跟着圆环慢慢吸气，把手机从指尖情绪里夺回来。',
    breathReady: '准备就绪',
    breathStart: '开始 90 秒 4-7-8 呼吸',
    breathStop: '暂停呼吸',
    breathReset: '重置 90 秒',
    soundOff: '柔和节拍音：关',
    soundOn: '柔和节拍音：开',
    markWin: '记我忍住 1 次',
    redFlagHeading: '清醒时留给自己的提醒',
    nextRedFlag: '换一条',
    manageRedFlags: '添加或管理我的醒脑清单',
    addBtn: '存入',
    sosToBurnDesc: '还是满肚子话憋得难受？把想发给对方的每一个字敲进虚拟对话框，亲手点燃烧掉。',
    sosToBurnBtn: '进入未寄焚毁信箱 →',
    burnSafety: '本地离线虚拟窗口 · 绝不会发给任何人，焚毁后正文彻底清空',
    burnAll: '全部点燃焚毁',
    burnEmptyTitle: '想发给对方的，全部打在这里',
    burnEmptySub: '委屈、质问、思念都可以发泄出来，然后亲手看它们化作余烬散去。',
    burnSendDraft: '放进待焚',
    posterHeading: '3:4 脱敏战报海报',
    posterPrivacyTag: '自动隐藏姓名与私密内容',
    downloadPoster: '保存高清 PNG 海报（1080×1440）',
    copyShareCopy: '复制小红书 / 朋友圈配文与标签',
    journeyHeading: '征程与清醒档案',
    journeySub: '即便曾经反复，你熬过的每一天依然真实算数。这里记录你的累计清醒天数与历次复盘。',
    vaultHeading: '本地设置与数据备份',
    localOnlyTag: '纯本机存储',
    labelStartDate: '断联起始时间（支持补录）',
    labelAlias: '焚毁窗口模糊代号（仅本机可见）',
    saveSettings: '保存设置',
    exportBackup: '导出 JSON 备份',
    importBackup: '导入恢复',
    resetAllBtn: '重置全部记录',
    forceUpdate: '更新版本',
    tabHome: '守夜',
    tabSos: '急诊',
    tabBurn: '焚毁',
    tabArchive: '档案',
    cancelBtn: '取消',
    closeBtn: '关闭',
    posterSaveTitle: '高清脱敏海报已生成',
    posterSaveHint: '手机或微信里请直接长按下方图片保存到相册，电脑端可点击下方按钮下载。',
    posterDirectDl: '下载 PNG 原图',
    lurkNoteLabel: '刚才是什么触发了你（选填）',
    confirmLurkBtn: '记一次偷看（保留主连胜）',
    relapseTriggerLabel: '这次触发点是什么',
    relapseNoteLabel: '留给下一次自己的提醒（选填）',
    confirmRelapseBtn: '归档本段历程并重新启程',
    confirmResetAllBtn: '确认清空全部记录并从 0 开始',
    camoIdle: '保持专注，减少外界干扰',
    camoRunning: '专注进行中',
    camoStart: '开始专注',
    camoPause: '暂停',
    camoReset: '重置',
    defaultAlias: '那个人',
    inhale: '缓缓吸气',
    hold: '轻轻屏息',
    exhale: '慢慢吐气',
    breathDone: '90 秒已熬过',
    deleteBtn: '移除',
    noArchiveYet: '目前仍在同一段清醒旅程里，没有破戒归档记录。继续保持。',
    lurkSheetTitle: '记一次偷看主页',
    lurkSheetDesc: '手滑点开朋友圈或主页是人之常情，这不会清零你的断联主天数。记下来，只是帮自己看清下一次的触发点。',
    relapseSheetTitle: '归档本段旅程并重新启程',
    relapseSheetDesc: '反复不代表前功尽弃。你已经守住的清醒天数会永久计入累计清醒总天数，不会归零消失。',
    resetAllSheetTitle: '清空全部记录并重新开始',
    resetAllSheetDesc: '此操作会清空本机的断联计时、偷看天数、历史归档与焚毁次数，并从此刻重新记为第 0 天（保留当前主题风格）。建议先导出 JSON 备份。',
    trialAction: '权益与激活',
    openUnlockBtn: '输入激活码',
    perkThemes: '解锁全部 6 套小红书女性高定氛围皮肤与动态图腾',
    perkNav: '解锁全部 5 套竞品对标底部 4 菜单样式自由混搭',
    perkPoster: '无限导出 1080×1440 高清脱敏 3:4 小红书战报海报',
    perkTools: '不限次数未寄焚毁信箱 + 一键防窥屏 25:00 专注番茄钟',
    plan30Name: '月卡',
    plan30Desc: '30 天治愈期',
    plan90Name: '季卡',
    plan90Desc: '90 天 · 省¥8.8',
    plan365Name: '年卡',
    plan365Desc: '全年爱自己陪伴',
    copyOrderBtn: '复制当前套餐获取口令',
    activateLabel: '已有小红书 / 微信获取的激活码',
    pasteBtn: '粘贴',
    activateSubmit: '立即验签解锁'
  },
  en: {
    themeBtnLabel: 'Style & Bar',
    themeGalleryTitle: 'Themes & Bottom Navigation',
    navGroupTitle: 'Bottom 4-Tab Bar Editions (5 Styles)',
    themeGroupTitle: 'Atmosphere Themes & Emblems (6 Editions)',
    dayUnit: 'days',
    metricSober: 'Total sober days',
    metricLurk: 'Lurk days (no reset)',
    metricBurn: 'Letters burned',
    ctaSos: 'Late-Night SOS · Hold Steady',
    actionLurk: 'Log a profile peek',
    actionRelapse: 'Reached out, archive & restart',
    moodHeading: 'How does tonight feel',
    milestoneHeading: 'Rebuilding milestones',
    sosHeading: 'Ride out the 90-second urge wave',
    sosSub: 'An emotional impulse peaks and softens within ninety seconds. Follow the halo and take your peace back from the screen.',
    breathReady: 'Ready',
    breathStart: 'Start 90s 4-7-8 breathing',
    breathStop: 'Pause',
    breathReset: 'Reset 90s',
    soundOff: 'Soft pulse audio: Off',
    soundOn: 'Soft pulse audio: On',
    markWin: 'Log +1 win',
    redFlagHeading: 'Notes left by your clear self',
    nextRedFlag: 'Another',
    manageRedFlags: 'Add or edit your red flags list',
    addBtn: 'Save',
    sosToBurnDesc: 'Still carrying words you want to send? Type them into the offline burn box and watch them turn to embers.',
    sosToBurnBtn: 'Open Burn-After-Writing Box →',
    burnSafety: 'Offline sandbox · Never sent anywhere, erased permanently once burned',
    burnAll: 'Burn all drafts',
    burnEmptyTitle: 'Type everything you want to send here',
    burnEmptySub: 'Let it out without breaking no contact, then release it into warm embers.',
    burnSendDraft: 'Stage draft',
    posterHeading: '3:4 Privacy-Safe Milestone Card',
    posterPrivacyTag: 'Names & notes stripped automatically',
    downloadPoster: 'Save HD PNG Poster (1080×1440)',
    copyShareCopy: 'Copy caption & hashtags',
    journeyHeading: 'Sober History & Archive',
    journeySub: 'Even if you slip, every sober day still belongs to you. Review past runs without guilt.',
    vaultHeading: 'Local Settings & Backup',
    localOnlyTag: 'On-device only',
    labelStartDate: 'No-contact start date (backdate supported)',
    labelAlias: 'Masked chat alias (local only)',
    saveSettings: 'Save changes',
    exportBackup: 'Export JSON backup',
    importBackup: 'Import backup',
    resetAllBtn: 'Reset all data',
    forceUpdate: 'Refresh version',
    tabHome: 'Watch',
    tabSos: 'SOS',
    tabBurn: 'Burn',
    tabArchive: 'Archive',
    cancelBtn: 'Cancel',
    closeBtn: 'Close',
    posterSaveTitle: 'HD Privacy-Safe Poster Ready',
    posterSaveHint: 'On mobile or WeChat, long-press the image below to save to Photos.',
    posterDirectDl: 'Download PNG File',
    lurkNoteLabel: 'What triggered the urge to look (optional)',
    confirmLurkBtn: 'Log lurk (keep streak intact)',
    relapseTriggerLabel: 'What triggered reaching out',
    relapseNoteLabel: 'A gentle note for next time (optional)',
    confirmRelapseBtn: 'Archive run & start fresh',
    confirmResetAllBtn: 'Confirm clear all data & restart',
    camoIdle: 'Stay present and minimize distractions',
    camoRunning: 'Focus session active',
    camoStart: 'Start focus',
    camoPause: 'Pause',
    camoReset: 'Reset',
    defaultAlias: 'Them',
    inhale: 'Inhale slowly',
    hold: 'Hold gently',
    exhale: 'Exhale long',
    breathDone: '90s wave survived',
    deleteBtn: 'Remove',
    noArchiveYet: 'You are still on your current clear run with zero archived resets. Keep going.',
    lurkSheetTitle: 'Log a profile peek (Lurk)',
    lurkSheetDesc: 'Checking their profile happens. It will not reset your primary no-contact streak; logging it simply builds awareness.',
    relapseSheetTitle: 'Archive run and restart gently',
    relapseSheetDesc: 'A relapse never erases the days you earned. Your previous sober days stay permanently inside your lifetime total.',
    resetAllSheetTitle: 'Clear all local records and restart',
    resetAllSheetDesc: 'This clears your timer, lurk logs, archived runs, and burn counts back to Day 0 while keeping your selected theme.',
    trialAction: 'Perks & Unlock',
    openUnlockBtn: 'Redeem code',
    perkThemes: 'All 6 aesthetic themes and live geometric emblems',
    perkNav: 'All 5 curated bottom navigation bar editions',
    perkPoster: 'Unlimited HD 1080×1440 3:4 privacy-safe posters',
    perkTools: 'Unlimited burn-after-writing + 1-tap focus camouflage',
    plan30Name: 'Monthly',
    plan30Desc: '30-day healing',
    plan90Name: 'Quarterly',
    plan90Desc: '90d · Save ¥8.8',
    plan365Name: 'Annual',
    plan365Desc: 'Full-year self-care',
    copyOrderBtn: 'Copy request note for selected plan',
    activateLabel: 'Have an activation code',
    pasteBtn: 'Paste',
    activateSubmit: 'Verify & Unlock'
  }
};

// 状态与运行时句柄（严禁在声明完成前写入 state）
let state = null;
let activeTab = 'home';
let activePosterStyle = 'moonlight';
let selectedPaywallPlan = '90d';
let activeRedFlagIndex = 0;
let burnDrafts = [];
let toastTimer = null;

// 呼吸引擎运行时状态
let breathRunning = false;
let breathSoundEnabled = false;
let breathRemainingSec = 90;
let breathPhaseSec = 0;
let breathTimerId = null;
let audioCtx = null;

// 伪装番茄钟运行时状态
let camoRunning = false;
let camoRemainingSec = 25 * 60;
let camoTimerId = null;

// 火焰火星动画句柄
let emberAnimId = null;

// DOM 缓存
const els = {
  metaThemeColor: document.getElementById('metaThemeColor'),
  brandWordmark: document.getElementById('brandWordmark'),
  themeGalleryBtn: document.getElementById('themeGalleryBtn'),
  themeTriggerText: document.getElementById('themeTriggerText'),
  langToggleBtn: document.getElementById('langToggleBtn'),
  camouflageBtn: document.getElementById('camouflageBtn'),
  quickSettingsBtn: document.getElementById('quickSettingsBtn'),
  crisisBanner: document.getElementById('crisisBanner'),
  crisisTitle: document.getElementById('crisisTitle'),
  crisisBody: document.getElementById('crisisBody'),
  crisisHotlines: document.getElementById('crisisHotlines'),
  closeCrisisBtn: document.getElementById('closeCrisisBtn'),

  mainViewport: document.querySelector('.main-viewport'),
  mainTabbar: document.getElementById('mainTabbar'),
  panels: document.querySelectorAll('.tab-panel'),
  tabButtons: document.querySelectorAll('.tab-item'),

  emblemWrap: document.getElementById('emblemWrap'),
  stageLeadText: document.getElementById('stageLeadText'),
  currentDaysNum: document.getElementById('currentDaysNum'),
  currentDaysUnit: document.getElementById('currentDaysUnit'),
  liveClock: document.getElementById('liveClock'),
  phaseScienceNote: document.getElementById('phaseScienceNote'),
  metricTotalSober: document.getElementById('metricTotalSober'),
  metricLurkDays: document.getElementById('metricLurkDays'),
  metricBurnCount: document.getElementById('metricBurnCount'),

  goSosBtn: document.getElementById('goSosBtn'),
  openLurkSheetBtn: document.getElementById('openLurkSheetBtn'),
  openRelapseSheetBtn: document.getElementById('openRelapseSheetBtn'),
  moodSegment: document.getElementById('moodSegment'),
  moodStatusText: document.getElementById('moodStatusText'),
  nextMilestoneMeta: document.getElementById('nextMilestoneMeta'),
  milestoneFillBar: document.getElementById('milestoneFillBar'),
  milestoneList: document.getElementById('milestoneList'),

  breathArena: document.querySelector('.breath-arena'),
  breathCue: document.getElementById('breathCue'),
  breathTimer: document.getElementById('breathTimer'),
  breathToggleBtn: document.getElementById('breathToggleBtn'),
  breathResetBtn: document.getElementById('breathResetBtn'),
  breathSoundBtn: document.getElementById('breathSoundBtn'),
  markUrgeWinBtn: document.getElementById('markUrgeWinBtn'),
  featuredRedFlag: document.getElementById('featuredRedFlag'),
  nextRedFlagBtn: document.getElementById('nextRedFlagBtn'),
  redFlagForm: document.getElementById('redFlagForm'),
  redFlagInput: document.getElementById('redFlagInput'),
  redFlagList: document.getElementById('redFlagList'),
  sosToBurnBtn: document.getElementById('sosToBurnBtn'),

  burnTargetName: document.getElementById('burnTargetName'),
  burnAllBtn: document.getElementById('burnAllBtn'),
  burnStage: document.getElementById('burnStage'),
  emberCanvas: document.getElementById('emberCanvas'),
  burnEmptyHint: document.getElementById('burnEmptyHint'),
  burnBubbles: document.getElementById('burnBubbles'),
  burnClosingBanner: document.getElementById('burnClosingBanner'),
  burnComposer: document.getElementById('burnComposer'),
  burnInput: document.getElementById('burnInput'),

  posterStyleSegment: document.getElementById('posterStyleSegment'),
  posterCanvas: document.getElementById('posterCanvas'),
  downloadPosterBtn: document.getElementById('downloadPosterBtn'),
  copyShareCopyBtn: document.getElementById('copyShareCopyBtn'),
  longestStreakMeta: document.getElementById('longestStreakMeta'),
  archiveList: document.getElementById('archiveList'),
  settingsAnchor: document.getElementById('settingsAnchor'),
  startDateInput: document.getElementById('startDateInput'),
  aliasInput: document.getElementById('aliasInput'),
  saveSettingsBtn: document.getElementById('saveSettingsBtn'),
  exportBackupBtn: document.getElementById('exportBackupBtn'),
  importBackupBtn: document.getElementById('importBackupBtn'),
  openResetAllSheetBtn: document.getElementById('openResetAllSheetBtn'),
  importFileInput: document.getElementById('importFileInput'),
  appVersionText: document.getElementById('appVersionText'),
  forceUpdateBtn: document.getElementById('forceUpdateBtn'),

  sheetBackdrop: document.getElementById('sheetBackdrop'),
  sheetTitle: document.getElementById('sheetTitle'),
  sheetDesc: document.getElementById('sheetDesc'),
  closeSheetBtn: document.getElementById('closeSheetBtn'),
  lurkForm: document.getElementById('lurkForm'),
  lurkNoteInput: document.getElementById('lurkNoteInput'),
  relapseForm: document.getElementById('relapseForm'),
  relapseTriggerSelect: document.getElementById('relapseTriggerSelect'),
  relapseNoteInput: document.getElementById('relapseNoteInput'),
  resetAllForm: document.getElementById('resetAllForm'),

  themeModalBackdrop: document.getElementById('themeModalBackdrop'),
  closeThemeModalBtn: document.getElementById('closeThemeModalBtn'),
  navStyleList: document.getElementById('navStyleList'),
  themeGrid: document.getElementById('themeGrid'),

  posterModalBackdrop: document.getElementById('posterModalBackdrop'),
  closePosterModalBtn: document.getElementById('closePosterModalBtn'),
  posterSavedImg: document.getElementById('posterSavedImg'),
  posterDirectDownloadLink: document.getElementById('posterDirectDownloadLink'),

  trialBanner: document.getElementById('trialBanner'),
  trialBannerText: document.getElementById('trialBannerText'),
  openPaywallBtn: document.getElementById('openPaywallBtn'),
  membershipTitle: document.getElementById('membershipTitle'),
  membershipSub: document.getElementById('membershipSub'),
  archivePaywallBtn: document.getElementById('archivePaywallBtn'),
  paywallBackdrop: document.getElementById('paywallBackdrop'),
  paywallTitle: document.getElementById('paywallTitle'),
  paywallSubtitle: document.getElementById('paywallSubtitle'),
  closePaywallBtn: document.getElementById('closePaywallBtn'),
  planCard30d: document.getElementById('planCard30d'),
  planCard90d: document.getElementById('planCard90d'),
  planCard365d: document.getElementById('planCard365d'),
  selectedPlanGuide: document.getElementById('selectedPlanGuide'),
  copyOrderInquiryBtn: document.getElementById('copyOrderInquiryBtn'),
  activateCodeForm: document.getElementById('activateCodeForm'),
  activationCodeInput: document.getElementById('activationCodeInput'),
  pasteCodeBtn: document.getElementById('pasteCodeBtn'),
  activateErrorText: document.getElementById('activateErrorText'),
  activateSubmitBtn: document.getElementById('activateSubmitBtn'),

  camouflageLayer: document.getElementById('camouflageLayer'),
  camoTitle: document.getElementById('camoTitle'),
  camoClock: document.getElementById('camoClock'),
  camoStatus: document.getElementById('camoStatus'),
  camoToggleBtn: document.getElementById('camoToggleBtn'),
  camoResetBtn: document.getElementById('camoResetBtn'),
  exitCamouflageBtn: document.getElementById('exitCamouflageBtn'),

  toast: document.getElementById('toast')
};

function t(key) {
  const dict = I18N[state.lang === 'en' ? 'en' : 'zh'];
  return dict[key] ?? key;
}

function getRequestedUrlTheme() {
  try {
    const params = new URLSearchParams(window.location.search);
    const candidate = params.get('theme');
    if (candidate && THEMES.some((th) => th.id === candidate)) {
      return candidate;
    }
  } catch {
    // 忽略 URL 解析异常
  }
  return null;
}

function getRequestedUrlNav() {
  try {
    const params = new URLSearchParams(window.location.search);
    const candidate = params.get('nav');
    if (candidate && NAV_VARIANTS.some((nv) => nv.id === candidate)) {
      return candidate;
    }
  } catch {
    // 忽略 URL 解析异常
  }
  return null;
}

function isPreviewTrialExpired() {
  try {
    return new URLSearchParams(window.location.search).get('previewTrial') === 'expired';
  } catch {
    return false;
  }
}

function syncTrialAnchor(trial, nowMs) {
  let merged = advanceTrialClock(trial, nowMs);
  try {
    const rawAnchor = localStorage.getItem(TRIAL_ANCHOR_KEY);
    if (rawAnchor) {
      const parsed = JSON.parse(rawAnchor);
      if (parsed && Number.isFinite(parsed.startedAtMs)) {
        merged = {
          startedAtMs: Math.min(merged.startedAtMs, Math.floor(parsed.startedAtMs)),
          maxObservedMs: Math.max(merged.maxObservedMs, Math.floor(parsed.maxObservedMs || parsed.startedAtMs), nowMs)
        };
      }
    }
    localStorage.setItem(TRIAL_ANCHOR_KEY, JSON.stringify(merged));
  } catch {
    // 忽略无痕模式异常
  }
  return merged;
}

function getCurrentEntitlement(nowMs = Date.now()) {
  return evaluateEntitlement(state, nowMs, {
    forceExpiredPreview: isPreviewTrialExpired()
  });
}

function getEffectiveThemeId(entitlement) {
  return entitlement.hasProAccess ? (state.themeId || FREE_THEME_ID) : FREE_THEME_ID;
}

function getEffectiveNavStyle(entitlement) {
  return entitlement.hasProAccess ? (state.navStyle || FREE_NAV_STYLE) : FREE_NAV_STYLE;
}

function getTodayBurnCount(nowMs = Date.now()) {
  const todayKey = formatDateKey(nowMs);
  const history = Array.isArray(state?.burnHistory) ? state.burnHistory : [];
  return history.filter((item) => formatDateKey(item.at) === todayKey).length;
}

const PAYWALL_PLAN_INFO = {
  '30d': {
    zhLabel: '月卡 30 天 ¥12.9',
    enLabel: 'Monthly 30-Day Pass (¥12.9)',
    prefix: 'WG-30D',
    zhOrder: '微光 · 月卡 30 天（¥12.9）获取激活码',
    enOrder: 'Still Light · Monthly 30-Day Pass (¥12.9) Activation Code Request'
  },
  '90d': {
    zhLabel: '季卡 90 天 ¥29.9（立省 ¥8.8）',
    enLabel: 'Quarterly 90-Day Pass (¥29.9)',
    prefix: 'WG-90D',
    zhOrder: '微光 · 季卡 90 天（¥29.9）获取激活码',
    enOrder: 'Still Light · Quarterly 90-Day Pass (¥29.9) Activation Code Request'
  },
  '365d': {
    zhLabel: '年卡 365 天 ¥69.9（全年爱自己陪伴）',
    enLabel: 'Annual 365-Day Pass (¥69.9)',
    prefix: 'WG-365D',
    zhOrder: '微光 · 年卡 365 天（¥69.9）获取激活码',
    enOrder: 'Still Light · Annual 365-Day Pass (¥69.9) Activation Code Request'
  }
};

function selectPaywallPlan(planId, withToast = false) {
  selectedPaywallPlan = PAYWALL_PLAN_INFO[planId] ? planId : '90d';
  const isEn = state.lang === 'en';
  const meta = PAYWALL_PLAN_INFO[selectedPaywallPlan];

  const cards = [
    { el: els.planCard30d, active: selectedPaywallPlan === '30d' },
    { el: els.planCard90d, active: selectedPaywallPlan === '90d' },
    { el: els.planCard365d, active: selectedPaywallPlan === '365d' }
  ];
  for (const item of cards) {
    if (!item.el) continue;
    item.el.classList.toggle('is-selected', item.active);
    item.el.setAttribute('aria-checked', String(item.active));
    const mark = item.el.querySelector('.plan-picked-mark');
    if (mark) mark.textContent = item.active ? (isEn ? 'Picked' : '已选') : '';
  }

  if (els.selectedPlanGuide) {
    els.selectedPlanGuide.textContent = isEn
      ? `Selected: ${meta.enLabel} · Zero auto-renewals. Copy the note below to get your ${meta.prefix} code, then paste it underneath.`
      : `已选「${meta.zhLabel}」· 零自动续费。点击下方复制获取口令，在小红书店铺或私信领取 ${meta.prefix} 激活码后粘贴解锁。`;
  }

  if (els.activationCodeInput) {
    els.activationCodeInput.placeholder = isEn
      ? `Paste ${meta.prefix}-... activation code`
      : `粘贴 ${meta.prefix}-... 激活码`;
  }

  if (withToast) {
    showToast(isEn ? `Selected ${meta.enLabel}.` : `已切换为「${meta.zhLabel}」`);
  }
}

function getActivePlanLabel(entitlement, isEn) {
  if (entitlement.plan === '365d') return isEn ? 'Annual Pass' : '年卡 365 天';
  if (entitlement.plan === '90d') return isEn ? 'Quarterly Pass' : '季卡 90 天';
  if (entitlement.plan === '30d') return isEn ? 'Monthly Pass' : '月卡 30 天';
  return isEn ? 'Pro Pass' : '微光会员';
}

function openPaywall(reason = null) {
  const isEn = state.lang === 'en';
  const ent = getCurrentEntitlement();
  const reasonMapZh = {
    pro_theme: '7 天试用已结束 · 解锁全部 5 套小红书女性高定皮肤',
    pro_nav: '7 天试用已结束 · 解锁全部 5 套底部 4 菜单样式',
    pro_poster: '7 天试用已结束 · 解锁高清 3:4 脱敏战报海报导出',
    pro_camouflage: '7 天试用已结束 · 解锁一键防窥屏 25:00 专注番茄钟',
    pro_burn_unlimited: '今日免费焚毁次数已用完 · 解锁无限次未寄焚毁信箱'
  };
  const reasonMapEn = {
    pro_theme: '7-day trial ended · Unlock all 6 aesthetic themes',
    pro_nav: '7-day trial ended · Unlock all 5 bottom bar styles',
    pro_poster: '7-day trial ended · Unlock HD 3:4 poster exports',
    pro_camouflage: '7-day trial ended · Unlock 1-tap focus camouflage',
    pro_burn_unlimited: 'Daily free burn limit reached · Unlock unlimited burns'
  };

  if (reason && (isEn ? reasonMapEn[reason] : reasonMapZh[reason])) {
    els.paywallTitle.textContent = isEn ? reasonMapEn[reason] : reasonMapZh[reason];
  } else if (ent.status === 'pro_lifetime') {
    els.paywallTitle.textContent = isEn ? 'Pro Active' : '微光会员已激活';
  } else if (ent.status.startsWith('pro_')) {
    const planLabel = getActivePlanLabel(ent, isEn);
    els.paywallTitle.textContent = isEn
      ? `${planLabel} Active (${ent.daysRemaining}d left)`
      : `${planLabel}生效中（还剩 ${ent.daysRemaining} 天）`;
  } else if (ent.isTrial) {
    els.paywallTitle.textContent = isEn
      ? `7-Day Free Trial · ${ent.daysRemaining} Days Left`
      : `7 天全功能免费试用中 · 还剩 ${ent.daysRemaining} 天`;
  } else {
    els.paywallTitle.textContent = isEn ? 'Keep This Gentle Space Yours' : '你已熬过最难的前 7 天，留住这份陪伴';
  }

  els.paywallSubtitle.textContent = isEn
    ? 'No credit card required and zero auto-renewals. Your day counter, history, and local backups stay free forever.'
    : '无需绑卡、绝无自动续费。无论是否解锁，你的断联天数、过往档案与本地 JSON 备份均永久免费。';
  els.activateErrorText.hidden = true;
  els.activateErrorText.textContent = '';
  selectPaywallPlan(selectedPaywallPlan, false);
  els.paywallBackdrop.hidden = false;
}

function closePaywall() {
  els.paywallBackdrop.hidden = true;
}

function renderTrialStatus(entitlement) {
  const isEn = state.lang === 'en';
  if (entitlement.status === 'pro_lifetime') {
    els.trialBanner.hidden = true;
    els.membershipTitle.textContent = isEn ? 'Lifetime Pro Unlocked' : '微光永久礼遇已激活';
    els.membershipSub.textContent = isEn
      ? `Activated cleanly on this device (${entitlement.codeId}). Every theme, bottom bar, and HD poster is yours permanently.`
      : `本机已永久解锁全部 6 套主题、5 套底栏与高清海报（凭证 ${entitlement.codeId}）。`;
    els.archivePaywallBtn.textContent = isEn ? 'View perks' : '查看权益';
  } else if (entitlement.status.startsWith('pro_')) {
    const planLabel = getActivePlanLabel(entitlement, isEn);
    els.trialBanner.hidden = true;
    els.membershipTitle.textContent = isEn
      ? `${planLabel} · ${entitlement.daysRemaining}d left`
      : `${planLabel}生效中 · 还剩 ${entitlement.daysRemaining} 天`;
    els.membershipSub.textContent = isEn
      ? `License ${entitlement.codeId} active. All 6 themes, 5 bottom bars, and HD posters are open.`
      : `已激活凭证 ${entitlement.codeId}，全部 6 套主题、5 套底栏与高清海报均已开放（续费自动顺延天数）。`;
    els.archivePaywallBtn.textContent = isEn ? 'Renew / Extend' : '续期叠加天数';
  } else if (entitlement.isTrial) {
    els.trialBanner.hidden = false;
    els.trialBannerText.textContent = isEn
      ? `7-day free Pro trial · ${entitlement.daysRemaining}d left (no card, no auto-charge)`
      : `7 天全功能免费试用中 · 还剩 ${entitlement.daysRemaining} 天（无需绑卡）`;
    els.openPaywallBtn.textContent = t('trialAction');
    els.membershipTitle.textContent = isEn
      ? `7-Day Free Trial · ${entitlement.daysRemaining}d Left`
      : `7 天全功能免费礼遇 · 还剩 ${entitlement.daysRemaining} 天`;
    els.membershipSub.textContent = isEn
      ? 'Enjoy all 6 themes, 5 bottom bars, and HD posters free for 7 days. Basic day tracking stays free forever afterward.'
      : '前 7 天完整开放全部 6 套小红书女性主题、5 套底部菜单与高清海报。无需绑卡、绝无自动扣费，到期后基础计时依然永久免费。';
    els.archivePaywallBtn.textContent = t('openUnlockBtn');
  } else {
    els.trialBanner.hidden = false;
    els.trialBannerText.textContent = isEn
      ? '7-day trial ended · Basic day tracking stays free forever'
      : '7 天试用已满 · 基础断联计时与备份依然永久免费';
    els.openPaywallBtn.textContent = isEn ? 'Unlock Pro' : '解锁全部高定';
    els.membershipTitle.textContent = isEn ? 'Free Basic Mode (Trial Ended)' : '基础免费版（7 天礼遇已满）';
    els.membershipSub.textContent = isEn
      ? 'Your streak counter, SOS breathing, and JSON backups stay free forever. Redeem a code anytime to restore all 6 themes and HD posters.'
      : '你的断联计时、SOS 呼吸与 JSON 备份永久免费不锁。随时输入激活码即可恢复全部 6 套女性主题、5 套底栏与高清战报海报。';
    els.archivePaywallBtn.textContent = isEn ? 'Unlock Pro' : '立即输入激活码';
  }
}

function loadState() {
  const nowMs = Date.now();
  const urlTheme = getRequestedUrlTheme();
  const urlNav = getRequestedUrlNav();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Number.isFinite(parsed.currentStreakStartMs)) {
        const syncedTrial = syncTrialAnchor(parsed.trial, nowMs);
        const merged = {
          ...parsed,
          themeId: urlTheme || parsed.themeId || 'midnight',
          navStyle: urlNav || parsed.navStyle || 'pill',
          trial: syncedTrial,
          license: parsed.license || null
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        return merged;
      }
    }
  } catch {
    // 本地存储异常时安全回退
  }
  const syncedTrial = syncTrialAnchor(null, nowMs);
  const initial = createInitialState({
    nowMs,
    lang: 'zh',
    themeId: urlTheme || 'midnight',
    navStyle: urlNav || 'pill',
    trial: syncedTrial
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // 忽略无痕模式配额异常
  }
  return initial;
}

function persistState(nextState) {
  state = nextState;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 忽略无痕模式配额异常
  }
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2600);
}

function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function toLocalDateTimeInputValue(epochMs) {
  const d = new Date(epochMs);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function formatReadableDate(epochMs) {
  const d = new Date(epochMs);
  return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;
}

/**
 * 同步当前视觉主题至 DOM 根节点与浏览器状态栏颜色
 */
function applyTheme(themeId) {
  const theme = getThemeById(themeId);
  document.documentElement.setAttribute('data-theme', theme.id);
  if (els.metaThemeColor) {
    els.metaThemeColor.setAttribute('content', theme.poster.bgTop);
  }
  const isEn = state.lang === 'en';
  els.brandWordmark.textContent = isEn ? theme.enBrand : theme.zhBrand;
  els.stageLeadText.textContent = isEn ? theme.enLead : theme.zhLead;
  els.themeTriggerText.textContent = isEn ? theme.enName : theme.zhName;
  document.title = isEn ? `${theme.enBrand} · No Contact Tracker` : `${theme.zhBrand} · 情感断联与冲动熔断`;
}

/**
 * 根据当前主题绘制主屏专属动态 SVG 图腾（6 套版本一版一图腾）
 */
function renderMainEmblem(theme, illumination) {
  const ratio = Math.max(0.06, Math.min(1, illumination || 0.12));
  const p = theme.poster;
  const circumference = 2 * Math.PI * 92;
  const dash = `${(circumference * ratio).toFixed(1)} ${circumference.toFixed(1)}`;

  let innerMarkup = '';
  if (theme.emblem === 'camellia') {
    const petals = [0, 60, 120, 180, 240, 300]
      .map(
        (deg) =>
          `<ellipse cx="110" cy="84" rx="19" ry="30" fill="url(#emblemGrad)" opacity="0.86" transform="rotate(${deg} 110 110)"/>`
      )
      .join('');
    innerMarkup = `${petals}<circle cx="110" cy="110" r="11" fill="${p.bgTop}" stroke="${p.accentDeep}" stroke-width="2.4"/>`;
  } else if (theme.emblem === 'ripple') {
    innerMarkup = `
      <circle cx="110" cy="110" r="54" fill="none" stroke="${p.accentColor}" stroke-opacity="0.28" stroke-width="1.8"/>
      <circle cx="110" cy="110" r="38" fill="none" stroke="${p.accentColor}" stroke-opacity="0.52" stroke-width="2.2"/>
      <circle cx="110" cy="110" r="22" fill="none" stroke="${p.accentColor}" stroke-opacity="0.78" stroke-width="2.4"/>
      <circle cx="110" cy="110" r="9" fill="${p.accentColor}"/>
    `;
  } else if (theme.emblem === 'leaf') {
    innerMarkup = `
      <path d="M110 58 Q162 96 110 162 Q58 96 110 58 Z" fill="url(#emblemGrad)"/>
      <path d="M110 74 L110 148" stroke="${p.bgTop}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M110 100 L124 89 M110 118 L96 107" stroke="${p.bgTop}" stroke-width="1.6" stroke-linecap="round"/>
    `;
  } else if (theme.emblem === 'vinyl') {
    innerMarkup = `
      <circle cx="110" cy="110" r="56" fill="#180B11" stroke="rgba(232,207,168,0.22)" stroke-width="1.5"/>
      <circle cx="110" cy="110" r="46" fill="none" stroke="rgba(232,207,168,0.22)" stroke-width="1.2"/>
      <circle cx="110" cy="110" r="36" fill="none" stroke="rgba(232,207,168,0.22)" stroke-width="1.2"/>
      <circle cx="110" cy="110" r="19" fill="url(#emblemGrad)"/>
      <circle cx="110" cy="110" r="5" fill="${p.bgTop}"/>
    `;
  } else if (theme.emblem === 'dial') {
    const ticks = Array.from({ length: 12 }, (_, idx) => {
      const ang = (idx * Math.PI * 2) / 12;
      const rIn = idx % 3 === 0 ? 40 : 46;
      const rOut = 54;
      const x1 = (110 + Math.cos(ang) * rIn).toFixed(1);
      const y1 = (110 + Math.sin(ang) * rIn).toFixed(1);
      const x2 = (110 + Math.cos(ang) * rOut).toFixed(1);
      const y2 = (110 + Math.sin(ang) * rOut).toFixed(1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${p.numberColor}" stroke-width="${idx % 3 === 0 ? 2 : 1.2}"/>`;
    }).join('');
    innerMarkup = `
      <circle cx="110" cy="110" r="54" fill="none" stroke="${p.numberColor}" stroke-width="1.6"/>
      ${ticks}
      <circle cx="110" cy="110" r="15" fill="${p.accentColor}"/>
    `;
  } else {
    const offset = 52 * (0.28 + ratio * 1.72);
    const shadowCircle = ratio >= 0.98
      ? ''
      : `<circle cx="${(110 - offset).toFixed(1)}" cy="107" r="53" fill="${p.maskCutColor}"/>`;
    innerMarkup = `
      <clipPath id="emblemMoonClip"><circle cx="110" cy="110" r="52"/></clipPath>
      <circle cx="110" cy="110" r="52" fill="url(#emblemGrad)" opacity="0.22"/>
      <g clip-path="url(#emblemMoonClip)">
        <circle cx="110" cy="110" r="52" fill="url(#emblemGrad)"/>
        ${shadowCircle}
      </g>
    `;
  }

  // 图腾 SVG 完全来自内部静态常量（零用户输入拼接）
  els.emblemWrap.innerHTML = `
    <svg class="moon-ring-svg" viewBox="0 0 220 220" aria-hidden="true">
      <defs>
        <linearGradient id="emblemGrad" x1="20%" y1="15%" x2="82%" y2="85%">
          <stop offset="0%" stop-color="${p.accentLight}"/>
          <stop offset="56%" stop-color="${p.accentColor}"/>
          <stop offset="100%" stop-color="${p.accentDeep}"/>
        </linearGradient>
      </defs>
      <circle cx="110" cy="110" r="92" fill="none" stroke="${p.dividerColor}" stroke-width="1.6"/>
      <circle cx="110" cy="110" r="92" fill="none" stroke="${p.accentColor}" stroke-opacity="0.82" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="${dash}" transform="rotate(-90 110 110)"/>
      ${innerMarkup}
    </svg>
  `;
}

/**
 * 心理危机词非临床护栏检查
 */
function checkCrisisGuardrail(text) {
  const check = detectCrisisRisk(text);
  if (!check.triggered) return false;

  const pack = CRISIS_HELP_RESOURCES[state.lang === 'en' ? 'en' : 'zh'];
  els.crisisTitle.textContent = pack.title;
  els.crisisBody.textContent = pack.body;
  els.crisisHotlines.textContent = '';
  for (const line of pack.hotlines) {
    const li = document.createElement('li');
    const nameSpan = document.createElement('span');
    nameSpan.textContent = line.name;
    const numSpan = document.createElement('strong');
    numSpan.textContent = line.number;
    li.append(nameSpan, numSpan);
    els.crisisHotlines.appendChild(li);
  }
  els.crisisBanner.hidden = false;
  return true;
}

/**
 * 同步界面全部静态双语标签与当前主题
 */
function applyTranslations(entitlement = getCurrentEntitlement()) {
  const isEn = state.lang === 'en';
  const effThemeId = getEffectiveThemeId(entitlement);
  const theme = getThemeById(effThemeId);
  document.documentElement.lang = isEn ? 'en' : 'zh-CN';
  els.langToggleBtn.textContent = isEn ? '中文' : 'EN';
  els.appVersionText.textContent = isEn
    ? `${theme.enBrand} · v${ENGINE_VERSION}`
    : `${theme.zhBrand} · v${ENGINE_VERSION}`;

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (key) node.textContent = t(key);
  });

  applyTheme(effThemeId);

  els.redFlagInput.placeholder = isEn
    ? 'Write one clear truth you never want to forget'
    : '写下一件曾让你彻底清醒的事';
  els.burnInput.placeholder = isEn
    ? 'Type what you almost sent them...'
    : '把想说却不该发出的话敲在这里…';
  els.aliasInput.placeholder = isEn ? 'e.g. Them / M' : '例如：那个人 / M';
  els.lurkNoteInput.placeholder = isEn
    ? 'e.g. Scrolled before sleep by habit'
    : '例如：睡前刷朋友圈顺手点进去了';
  els.relapseNoteInput.placeholder = isEn
    ? 'e.g. Texting did not bring the peace I hoped for'
    : '例如：发完之后还是没有得到想要的答案';

  els.camoTitle.textContent = state.camouflageTitle || (isEn ? 'Deep Focus' : '专注番茄钟');
  els.breathToggleBtn.textContent = breathRunning ? t('breathStop') : t('breathStart');
  els.breathSoundBtn.textContent = breathSoundEnabled ? t('soundOn') : t('soundOff');
  els.camoToggleBtn.textContent = camoRunning ? t('camoPause') : t('camoStart');
  els.camoStatus.textContent = camoRunning ? t('camoRunning') : t('camoIdle');

  els.relapseTriggerSelect.textContent = '';
  for (const item of RELAPSE_TRIGGERS) {
    const opt = document.createElement('option');
    opt.value = item.id;
    opt.textContent = isEn ? item.en : item.zh;
    els.relapseTriggerSelect.appendChild(opt);
  }
}

/**
 * 渲染主屏计数、主题图腾、双轨指标与里程碑
 */
function renderHomeMetrics(metrics, entitlement = getCurrentEntitlement()) {
  const isEn = state.lang === 'en';
  const theme = getThemeById(getEffectiveThemeId(entitlement));

  els.currentDaysNum.textContent = String(metrics.currentDays);
  els.currentDaysUnit.textContent = isEn
    ? metrics.currentDays === 1
      ? 'day'
      : 'days'
    : '天';

  els.liveClock.textContent = isEn
    ? `${pad2(metrics.currentHours)}h ${pad2(metrics.currentMinutes)}m ${pad2(metrics.currentSeconds)}s`
    : `${pad2(metrics.currentHours)} 时 ${pad2(metrics.currentMinutes)} 分 ${pad2(metrics.currentSeconds)} 秒`;

  renderMainEmblem(theme, metrics.moonIllumination);

  if (metrics.currentMilestone) {
    const mCopy = isEn ? metrics.currentMilestone.en : metrics.currentMilestone.zh;
    els.phaseScienceNote.textContent = `${mCopy.phase} · ${mCopy.science}`;
  } else {
    els.phaseScienceNote.textContent = isEn
      ? 'Treat tonight as your first quiet foundation. You do not have to solve everything tonight; simply keep the boundary.'
      : theme.zhInitNote;
  }

  els.metricTotalSober.textContent = String(metrics.totalSoberDays);
  els.metricLurkDays.textContent = String(metrics.lurkDaysCount);
  els.metricBurnCount.textContent = String(metrics.burnCount);

  if (metrics.nextMilestone) {
    const nextCopy = isEn ? metrics.nextMilestone.en : metrics.nextMilestone.zh;
    const remainDays = Math.max(1, metrics.nextMilestone.days - metrics.currentDays);
    els.nextMilestoneMeta.textContent = isEn
      ? `${remainDays}d to ${nextCopy.title}`
      : `距「${nextCopy.title}」还差 ${remainDays} 天`;
  } else {
    els.nextMilestoneMeta.textContent = isEn ? 'Full orbit reached' : '已完成 365 天完整四季';
  }
  els.milestoneFillBar.style.width = `${Math.round(metrics.nextMilestoneProgress * 100)}%`;

  els.milestoneList.textContent = '';
  for (const ms of MILESTONES) {
    const unlocked = metrics.currentDays >= ms.days;
    const li = document.createElement('li');
    li.className = `milestone-row${unlocked ? ' is-unlocked' : ''}`;

    const daySpan = document.createElement('span');
    daySpan.className = 'milestone-days';
    daySpan.textContent = `${ms.days}d`;

    const nameSpan = document.createElement('span');
    nameSpan.className = 'milestone-name';
    nameSpan.textContent = isEn ? ms.en.title : ms.zh.title;

    const stateSpan = document.createElement('span');
    stateSpan.className = 'milestone-state';
    stateSpan.textContent = unlocked
      ? isEn
        ? 'Reached'
        : '已抵达'
      : isEn
        ? ms.en.phase
        : ms.zh.phase;

    li.append(daySpan, nameSpan, stateSpan);
    els.milestoneList.appendChild(li);
  }
}

// 5 套底部菜单专属定制 SVG 图标库（全静态内置，零外部请求）
const NAV_ICONS = {
  pill: {
    home: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><circle cx="12" cy="12" r="8" fill="currentColor" fill-opacity="0.14"/><path d="M14.8 5.4A7.4 7.4 0 1 0 18.6 15a6.2 6.2 0 0 1-3.8-9.6Z" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/></svg>',
    sos: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><circle cx="12" cy="12" r="8.2" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3.2" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.5"/></svg>',
    burn: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><path d="M12.3 3.6c.5 3.1-2.1 4.7-2.1 7.4a3.3 3.3 0 0 0 6.3 1.2c1.3 1.4 1.8 3.2 1.1 4.9A6 6 0 0 1 6.2 15c0-4.2 3.2-6.1 6.1-11.4Z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    archive: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><circle cx="12" cy="8.5" r="3.4" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 19.2c.9-3.2 3.4-4.9 6.5-4.9s5.6 1.7 6.5 4.9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  },
  bar: {
    home: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v4.5l3 1.8"/></svg>',
    sos: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4.5 12c2-3.5 5-5.2 7.5-5.2s5.5 1.7 7.5 5.2c-2 3.5-5 5.2-7.5 5.2S6.5 15.5 4.5 12Z"/><circle cx="12" cy="12" r="2.2"/></svg>',
    burn: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="16" height="12" rx="2.4"/><path d="m5.5 7.5 6.5 5 6.5-5"/></svg>',
    archive: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17.5 9.5 13l3.2 2.8L19 8.5"/><path d="M15.2 8.5H19v3.8"/></svg>'
  },
  sos: {
    home: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.2 14.2 9l5.2.6-3.9 3.5 1 5.1L12 15.6 7.5 18.2l1-5.1-3.9-3.5L9.8 9 12 4.2Z"/></svg>',
    sos: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.8 18.5 6.8v5c0 4.2-2.7 7.2-6.5 8.6-3.8-1.4-6.5-4.4-6.5-8.6v-5L12 3.8Z"/><path d="M12 8.8v3.6"/><circle cx="12" cy="15.3" r="0.8" fill="currentColor"/></svg>',
    burn: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12.4 3.4c.5 3.2-2.2 4.8-2.2 7.6a3.4 3.4 0 0 0 6.5 1.3c1.3 1.4 1.8 3.2 1.1 5A6.2 6.2 0 0 1 6 15.2c0-4.4 3.4-6.4 6.4-11.8Z"/></svg>',
    archive: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="4" width="15" height="16" rx="2.4"/><path d="M8.5 9.5h7"/><path d="M8.5 14h4.5"/></svg>'
  },
  duotone: {
    home: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><path d="M4.5 17.5c2.2-2.8 4.8-4.2 7.5-4.2s5.3 1.4 7.5 4.2H4.5Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="15.5" cy="8.2" r="2.6" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5"/></svg>',
    sos: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><path d="M12 19.2s-6.8-4.3-6.8-9.2a4 4 0 0 1 6.8-2.8A4 4 0 0 1 18.8 10c0 4.9-6.8 9.2-6.8 9.2Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    burn: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><rect x="4.5" y="5.5" width="15" height="13" rx="3" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/><path d="m6 7.5 6 4.8 6-4.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    archive: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><path d="M12 3.8 14 9.8l6 2-6 2-2 6-2-6-6-2 6-2 2-6Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'
  }
};

/**
 * 按当前底部菜单版本渲染底部 4 Tab 栏体样式、定制图标与文案
 */
function renderTabbar(entitlement = getCurrentEntitlement()) {
  const variant = getNavVariantById(getEffectiveNavStyle(entitlement));
  const isEn = state.lang === 'en';
  if (els.mainTabbar) {
    els.mainTabbar.setAttribute('data-nav', variant.id);
  }
  const iconPack = NAV_ICONS[variant.id] || NAV_ICONS.pill;

  els.tabButtons.forEach((btn) => {
    const tabKey = btn.getAttribute('data-tab');
    const icoEl = btn.querySelector('.tab-ico');
    const labelEl = btn.querySelector('.tab-label');
    if (labelEl && variant.tabs[tabKey]) {
      labelEl.textContent = isEn ? variant.tabs[tabKey].en : variant.tabs[tabKey].zh;
    }
    if (icoEl) {
      icoEl.innerHTML = variant.id === 'editorial' ? '' : (iconPack[tabKey] || '');
    }
  });
}

/**
 * 渲染底部 5 版菜单选择器 + 6 套主题版本画廊抽屉
 */
function renderThemeGallery(entitlement = getCurrentEntitlement()) {
  const isEn = state.lang === 'en';
  const effNav = getEffectiveNavStyle(entitlement);
  const effTheme = getEffectiveThemeId(entitlement);

  // 1. 底部 4 菜单 5 版实时选择器
  if (els.navStyleList) {
    els.navStyleList.textContent = '';
    for (const nv of NAV_VARIANTS) {
      const checked = effNav === nv.id;
      const access = checkFeatureAccess(entitlement, 'nav', { navStyle: nv.id });
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-style-option';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('data-nav-id', nv.id);
      btn.setAttribute('aria-checked', String(checked));

      const textWrap = document.createElement('span');
      const titleEl = document.createElement('span');
      titleEl.className = 'nav-style-title';
      titleEl.textContent = isEn ? nv.enName : nv.zhName;
      const descEl = document.createElement('span');
      descEl.className = 'nav-style-desc';
      descEl.textContent = isEn ? nv.enDesc : nv.zhDesc;
      textWrap.append(titleEl, descEl);

      const mark = document.createElement('span');
      mark.className = 'nav-style-active-mark';
      mark.textContent = checked ? (isEn ? 'Active' : '当前') : (!access.allowed ? 'Pro' : '');

      btn.append(textWrap, mark);
      btn.addEventListener('click', () => {
        if (!access.allowed) {
          els.themeModalBackdrop.hidden = true;
          openPaywall(access.reason);
          return;
        }
        const updated = setNavStyle(state, nv.id, Date.now());
        persistState(updated);
        try {
          const nextUrl = new URL(window.location.href);
          nextUrl.searchParams.set('nav', nv.id);
          window.history.replaceState(null, '', nextUrl.toString());
        } catch {
          // 忽略受限环境 history 异常
        }
        renderTabbar();
        renderThemeGallery();
        els.themeModalBackdrop.hidden = true;
        showToast(isEn ? `Bottom bar: ${nv.enName}` : `底部菜单已切为「${nv.zhName}」`);
      });
      els.navStyleList.appendChild(btn);
    }
  }

  // 2. 6 套高定氛围配色与图腾
  els.themeGrid.textContent = '';

  for (const theme of THEMES) {
    const access = checkFeatureAccess(entitlement, 'theme', { themeId: theme.id });
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-option';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('data-theme-id', theme.id);
    btn.setAttribute('aria-checked', String(effTheme === theme.id));

    const swatches = document.createElement('div');
    swatches.className = 'theme-swatches';
    swatches.style.width = '100%';
    for (const color of theme.previewSwatch) {
      const dot = document.createElement('span');
      dot.className = 'swatch-dot';
      dot.style.backgroundColor = color;
      swatches.appendChild(dot);
    }
    if (!access.allowed) {
      const lockSpan = document.createElement('span');
      lockSpan.className = 'option-lock-tag';
      lockSpan.textContent = 'Pro';
      swatches.appendChild(lockSpan);
    }

    const nameEl = document.createElement('span');
    nameEl.className = 'theme-name';
    nameEl.textContent = isEn ? theme.enName : theme.zhName;

    const tagEl = document.createElement('span');
    tagEl.className = 'theme-tag';
    tagEl.textContent = isEn ? theme.enTagline : theme.zhTagline;

    btn.append(swatches, nameEl, tagEl);
    btn.addEventListener('click', () => {
      if (!access.allowed) {
        els.themeModalBackdrop.hidden = true;
        openPaywall(access.reason);
        return;
      }
      const updated = setTheme(state, theme.id, Date.now());
      persistState(updated);
      try {
        const nextUrl = new URL(window.location.href);
        nextUrl.searchParams.set('theme', theme.id);
        window.history.replaceState(null, '', nextUrl.toString());
      } catch {
        // 忽略受限环境 history 异常
      }
      els.themeModalBackdrop.hidden = true;
      renderAll();
      showToast(isEn ? `Switched to ${theme.enName}.` : `已切换至「${theme.zhName}」版本。`);
    });
    els.themeGrid.appendChild(btn);
  }
}

/**
 * 渲染每日 1 秒情绪分段选择器
 */
function renderMoodControl(metrics) {
  const isEn = state.lang === 'en';
  const currentId = metrics.todayMood?.moodId || null;

  els.moodStatusText.textContent = currentId
    ? isEn
      ? 'Checked in today'
      : '今日已签到'
    : isEn
      ? 'Tap once to log'
      : '点一下记录今晚';

  els.moodSegment.textContent = '';
  for (const mood of MOOD_OPTIONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'segment-option';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(currentId === mood.id));
    btn.textContent = isEn ? mood.en : mood.zh;
    btn.addEventListener('click', () => {
      const updated = recordMoodCheckin(state, mood.id, { nowMs: Date.now() });
      persistState(updated);
      renderAll();
      showToast(isEn ? 'Tonight mood saved locally.' : '今晚状态已轻轻记下。');
    });
    els.moodSegment.appendChild(btn);
  }
}

/**
 * 渲染 SOS 醒脑红旗保险箱
 */
function renderRedFlags() {
  const isEn = state.lang === 'en';
  const list = state.redFlags || [];
  if (list.length === 0) {
    els.featuredRedFlag.textContent = isEn
      ? 'Add one honest reminder below so midnight nostalgia cannot rewrite your memory.'
      : '在下方写下至少一条让你清醒的理由，深夜想低头时直接翻给自己看。';
  } else {
    activeRedFlagIndex = activeRedFlagIndex % list.length;
    els.featuredRedFlag.textContent = list[activeRedFlagIndex].text;
  }

  els.redFlagList.textContent = '';
  for (const item of list) {
    const li = document.createElement('li');
    li.className = 'plain-list-item';

    const span = document.createElement('span');
    span.textContent = item.text;

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'text-link-btn';
    delBtn.textContent = t('deleteBtn');
    delBtn.addEventListener('click', () => {
      const next = removeRedFlag(state, item.id, Date.now());
      persistState(next);
      activeRedFlagIndex = 0;
      renderRedFlags();
    });

    li.append(span, delBtn);
    els.redFlagList.appendChild(li);
  }
}

/**
 * 渲染未寄焚毁信箱
 */
function renderBurnRoom() {
  els.burnTargetName.textContent = state.alias || t('defaultAlias');
  els.burnAllBtn.disabled = burnDrafts.length === 0;
  els.burnEmptyHint.hidden = burnDrafts.length > 0 || !els.burnClosingBanner.hidden;

  els.burnBubbles.textContent = '';
  for (const draft of burnDrafts) {
    const div = document.createElement('div');
    div.className = 'draft-bubble';
    div.textContent = draft.text;
    els.burnBubbles.appendChild(div);
  }
}

/**
 * 触发 Canvas 火星焚毁特效并彻底清空草稿正文
 */
function igniteAndBurnAll() {
  if (burnDrafts.length === 0) return;

  const ent = getCurrentEntitlement();
  const access = checkFeatureAccess(ent, 'burn', { todayBurnCount: getTodayBurnCount() });
  if (!access.allowed) {
    openPaywall(access.reason);
    return;
  }

  const totalChars = burnDrafts.reduce((sum, d) => sum + d.text.length, 0);
  const messageCount = burnDrafts.length;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const theme = getThemeById(getEffectiveThemeId(ent));

  const bubbleNodes = Array.from(els.burnBubbles.querySelectorAll('.draft-bubble'));
  const stageRect = els.burnStage.getBoundingClientRect();
  const spawnBoxes = bubbleNodes.map((n) => {
    const r = n.getBoundingClientRect();
    return {
      x: r.left - stageRect.left,
      y: r.top - stageRect.top,
      w: r.width,
      h: r.height
    };
  });

  bubbleNodes.forEach((n) => n.classList.add('is-burning'));

  if (!reducedMotion && spawnBoxes.length > 0) {
    launchEmberParticles(spawnBoxes, theme);
  }

  if (navigator.vibrate) {
    navigator.vibrate([18, 36, 22]);
  }

  const { nextState, closingLine } = recordBurnLetter(state, {
    nowMs: Date.now(),
    charCount: totalChars,
    messageCount
  });
  persistState(nextState);

  els.burnAllBtn.disabled = true;

  setTimeout(() => {
    burnDrafts = [];
    els.burnBubbles.textContent = '';
    els.burnClosingBanner.textContent = closingLine;
    els.burnClosingBanner.hidden = false;
    els.burnEmptyHint.hidden = true;
    renderAll();
  }, reducedMotion ? 120 : 680);
}

/**
 * Canvas 粒子消融系统（自动匹配当前主题微光色盘）
 */
function launchEmberParticles(boxes, theme) {
  const canvas = els.emberCanvas;
  const rect = els.burnStage.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(dpr, dpr);

  const p = theme.poster;
  const palette = [p.accentLight, p.accentColor, p.accentDeep, '#E2876B'];
  const particles = [];
  for (const box of boxes) {
    const count = Math.min(85, Math.max(36, Math.floor(box.w * 0.25)));
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: box.x + Math.random() * box.w,
        y: box.y + Math.random() * box.h,
        vx: (Math.random() - 0.5) * 1.3,
        vy: -0.9 - Math.random() * 2.4,
        size: 1.5 + Math.random() * 2.6,
        alpha: 0.78 + Math.random() * 0.22,
        decay: 0.013 + Math.random() * 0.015,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  if (emberAnimId) cancelAnimationFrame(emberAnimId);

  function step() {
    ctx.clearRect(0, 0, rect.width, rect.height);
    let alive = 0;
    for (const pt of particles) {
      if (pt.alpha <= 0.02) continue;
      alive += 1;
      pt.x += pt.vx + Math.sin(pt.y * 0.05) * 0.35;
      pt.y += pt.vy;
      pt.alpha -= pt.decay;

      ctx.globalAlpha = Math.max(0, pt.alpha);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (alive > 0) {
      emberAnimId = requestAnimationFrame(step);
    } else {
      ctx.clearRect(0, 0, rect.width, rect.height);
      emberAnimId = null;
    }
  }
  emberAnimId = requestAnimationFrame(step);
}

/**
 * 渲染档案页（联动 6 套主题的 3:4 脱敏海报、历史征程、设置回填）
 */
function renderArchive(metrics) {
  const isEn = state.lang === 'en';

  els.posterStyleSegment.textContent = '';
  for (const s of POSTER_STYLES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'segment-option';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(activePosterStyle === s.id));
    btn.textContent = isEn ? s.enLabel : s.zhLabel;
    btn.addEventListener('click', () => {
      activePosterStyle = s.id;
      renderArchive(computeMetrics(state, Date.now()));
    });
    els.posterStyleSegment.appendChild(btn);
  }

  const ctx = els.posterCanvas.getContext('2d');
  if (ctx) {
    renderPosterToCanvas(ctx, metrics, {
      lang: state.lang,
      styleId: activePosterStyle,
      themeId: getEffectiveThemeId(getCurrentEntitlement())
    });
  }

  els.longestStreakMeta.textContent = isEn
    ? `Longest: ${metrics.longestStreakDays}d`
    : `最长连续 ${metrics.longestStreakDays} 天`;

  els.archiveList.textContent = '';
  const archived = state.archivedStreaks || [];
  if (archived.length === 0) {
    const li = document.createElement('li');
    li.className = 'plain-list-item';
    li.textContent = t('noArchiveYet');
    els.archiveList.appendChild(li);
  } else {
    for (const run of archived) {
      const li = document.createElement('li');
      li.className = 'plain-list-item';

      const left = document.createElement('div');
      const trigObj = RELAPSE_TRIGGERS.find((x) => x.id === run.trigger);
      const trigLabel = trigObj ? (isEn ? trigObj.en : trigObj.zh) : '';
      const headLine = document.createElement('div');
      headLine.textContent = isEn
        ? `${run.days} days (${formatReadableDate(run.startMs)} to ${formatReadableDate(run.endMs)})`
        : `坚持 ${run.days} 天（${formatReadableDate(run.startMs)} 至 ${formatReadableDate(run.endMs)}）`;
      headLine.style.color = 'var(--text-primary)';

      const subLine = document.createElement('div');
      subLine.style.fontSize = 'var(--text-sm)';
      subLine.style.color = 'var(--text-muted)';
      subLine.textContent = run.note ? `${trigLabel} · ${run.note}` : trigLabel;

      left.append(headLine, subLine);
      li.appendChild(left);
      els.archiveList.appendChild(li);
    }
  }

  if (document.activeElement !== els.startDateInput) {
    els.startDateInput.value = toLocalDateTimeInputValue(state.currentStreakStartMs);
  }
  if (document.activeElement !== els.aliasInput) {
    els.aliasInput.value = state.alias || '';
  }
}

/**
 * 统一全量渲染入口
 */
function renderAll() {
  const ent = getCurrentEntitlement();
  applyTranslations(ent);
  renderTrialStatus(ent);
  renderTabbar(ent);
  const metrics = computeMetrics(state, Date.now());
  renderHomeMetrics(metrics, ent);
  renderMoodControl(metrics);
  renderRedFlags();
  renderBurnRoom();
  renderArchive(metrics);
  renderThemeGallery(ent);
}

function tickClock() {
  const metrics = computeMetrics(state, Date.now());
  const isEn = state.lang === 'en';
  els.currentDaysNum.textContent = String(metrics.currentDays);
  els.liveClock.textContent = isEn
    ? `${pad2(metrics.currentHours)}h ${pad2(metrics.currentMinutes)}m ${pad2(metrics.currentSeconds)}s`
    : `${pad2(metrics.currentHours)} 时 ${pad2(metrics.currentMinutes)} 分 ${pad2(metrics.currentSeconds)} 秒`;
}

function switchTab(tabName) {
  activeTab = tabName;
  els.toast.hidden = true;
  els.panels.forEach((p) => {
    p.hidden = p.getAttribute('data-panel') !== tabName;
  });
  els.tabButtons.forEach((b) => {
    const selected = b.getAttribute('data-tab') === tabName;
    b.classList.toggle('is-active', selected);
    b.setAttribute('aria-selected', String(selected));
  });
  if (els.mainViewport) els.mainViewport.scrollTop = 0;
  window.scrollTo(0, 0);
  if (tabName === 'archive') {
    renderArchive(computeMetrics(state, Date.now()));
  }
  if (tabName === 'burn') {
    els.burnClosingBanner.hidden = true;
    renderBurnRoom();
  }
}

// ==================== SOS 90 秒 4-7-8 呼吸熔断器 ====================
function playSoftPulseTone(freq = 220) {
  if (!breathSoundEnabled) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.04, audioCtx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.75);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.8);
  } catch {
    // 忽略浏览器静音策略异常
  }
}

function updateBreathVisual() {
  const mins = Math.floor(breathRemainingSec / 60);
  const secs = breathRemainingSec % 60;
  els.breathTimer.textContent = `${pad2(mins)}:${pad2(secs)}`;

  if (!breathRunning) {
    els.breathArena.classList.remove('phase-inhale', 'phase-hold', 'phase-exhale');
    return;
  }

  const cyclePos = breathPhaseSec % 19;
  els.breathArena.classList.remove('phase-inhale', 'phase-hold', 'phase-exhale');
  if (cyclePos < 4) {
    els.breathArena.classList.add('phase-inhale');
    els.breathCue.textContent = t('inhale');
    if (cyclePos === 0) {
      playSoftPulseTone(232);
      if (navigator.vibrate) navigator.vibrate(14);
    }
  } else if (cyclePos < 11) {
    els.breathArena.classList.add('phase-hold');
    els.breathCue.textContent = t('hold');
    if (cyclePos === 4) playSoftPulseTone(276);
  } else {
    els.breathArena.classList.add('phase-exhale');
    els.breathCue.textContent = t('exhale');
    if (cyclePos === 11) playSoftPulseTone(196);
  }
}

function stopBreathSession(resetToFull = false) {
  breathRunning = false;
  if (breathTimerId) {
    clearInterval(breathTimerId);
    breathTimerId = null;
  }
  if (resetToFull) {
    breathRemainingSec = 90;
    breathPhaseSec = 0;
    els.breathCue.textContent = t('breathReady');
  }
  els.breathToggleBtn.textContent = t('breathStart');
  updateBreathVisual();
}

function toggleBreathSession() {
  if (breathRunning) {
    stopBreathSession(false);
    return;
  }
  if (breathRemainingSec <= 0) {
    breathRemainingSec = 90;
    breathPhaseSec = 0;
  }
  breathRunning = true;
  els.breathToggleBtn.textContent = t('breathStop');
  updateBreathVisual();

  breathTimerId = setInterval(() => {
    breathRemainingSec -= 1;
    breathPhaseSec += 1;
    if (breathRemainingSec <= 0) {
      stopBreathSession(false);
      els.breathCue.textContent = t('breathDone');
      const next = recordUrgeWin(state, { nowMs: Date.now(), method: 'breath_90s', durationSec: 90 });
      persistState(next);
      renderAll();
      showToast(state.lang === 'en' ? 'You rode out the full 90 seconds.' : '你稳稳熬过了整整 90 秒，记一次冲动胜利。');
      return;
    }
    updateBreathVisual();
  }, 1000);
}

// ==================== 底部抽屉控制 ====================
function openSheet(mode) {
  els.lurkForm.hidden = mode !== 'lurk';
  els.relapseForm.hidden = mode !== 'relapse';
  els.resetAllForm.hidden = mode !== 'reset_all';

  if (mode === 'lurk') {
    els.sheetTitle.textContent = t('lurkSheetTitle');
    els.sheetDesc.textContent = t('lurkSheetDesc');
    els.lurkNoteInput.value = '';
  } else if (mode === 'relapse') {
    els.sheetTitle.textContent = t('relapseSheetTitle');
    els.sheetDesc.textContent = t('relapseSheetDesc');
    els.relapseNoteInput.value = '';
  } else {
    els.sheetTitle.textContent = t('resetAllSheetTitle');
    els.sheetDesc.textContent = t('resetAllSheetDesc');
  }
  els.sheetBackdrop.hidden = false;
}

function closeSheet() {
  els.sheetBackdrop.hidden = true;
}

// ==================== 防窥屏真实专注番茄钟 ====================
function renderCamoClock() {
  const m = Math.floor(camoRemainingSec / 60);
  const s = camoRemainingSec % 60;
  els.camoClock.textContent = `${pad2(m)}:${pad2(s)}`;
}

function resetCamoTimer(withToast = true) {
  if (camoTimerId) {
    clearInterval(camoTimerId);
    camoTimerId = null;
  }
  camoRunning = false;
  camoRemainingSec = 25 * 60;
  els.camoToggleBtn.textContent = t('camoStart');
  els.camoStatus.textContent = t('camoIdle');
  renderCamoClock();
  if (withToast) {
    showToast(state.lang === 'en' ? 'Focus timer reset to 25:00.' : '专注番茄钟已重置为 25:00');
  }
}

function setCamouflageMode(enabled) {
  els.camouflageLayer.hidden = !enabled;
  if (enabled) {
    renderCamoClock();
  } else {
    resetCamoTimer(false);
  }
}

// ==================== 事件绑定 ====================
function bindEvents() {
  els.tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });

  els.themeGalleryBtn.addEventListener('click', () => {
    renderThemeGallery();
    els.themeModalBackdrop.hidden = false;
  });
  els.closeThemeModalBtn.addEventListener('click', () => {
    els.themeModalBackdrop.hidden = true;
  });
  els.themeModalBackdrop.addEventListener('click', (e) => {
    if (e.target === els.themeModalBackdrop) els.themeModalBackdrop.hidden = true;
  });

  els.langToggleBtn.addEventListener('click', () => {
    const nextLang = state.lang === 'en' ? 'zh' : 'en';
    persistState(switchLanguage(state, nextLang, Date.now()));
    renderAll();
  });

  els.camouflageBtn.addEventListener('click', () => {
    const access = checkFeatureAccess(getCurrentEntitlement(), 'camouflage');
    if (!access.allowed) {
      openPaywall(access.reason);
      return;
    }
    setCamouflageMode(true);
  });
  els.exitCamouflageBtn.addEventListener('click', () => setCamouflageMode(false));

  // 试用礼遇条与付费墙事件
  els.openPaywallBtn.addEventListener('click', () => openPaywall());
  els.archivePaywallBtn.addEventListener('click', () => openPaywall());
  els.closePaywallBtn.addEventListener('click', closePaywall);
  els.paywallBackdrop.addEventListener('click', (e) => {
    if (e.target === els.paywallBackdrop) closePaywall();
  });

  els.planCard30d.addEventListener('click', () => selectPaywallPlan('30d', true));
  els.planCard90d.addEventListener('click', () => selectPaywallPlan('90d', true));
  els.planCard365d.addEventListener('click', () => selectPaywallPlan('365d', true));

  els.copyOrderInquiryBtn.addEventListener('click', async () => {
    const isEn = state.lang === 'en';
    const meta = PAYWALL_PLAN_INFO[selectedPaywallPlan] || PAYWALL_PLAN_INFO['90d'];
    const text = isEn ? meta.enOrder : meta.zhOrder;

    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    showToast(
      copied
        ? (isEn ? 'Request note copied! Paste it to get your code.' : `已复制「${text}」，发给小红书店铺或私信即可领码。`)
        : (isEn ? 'Please contact the shop for your activation code.' : `请私信小红书店铺说明：${text}`)
    );
  });

  els.pasteCodeBtn.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const clip = await navigator.clipboard.readText();
        if (clip) {
          els.activationCodeInput.value = clip.trim();
          els.activateErrorText.hidden = true;
          return;
        }
      }
    } catch {
      // 浏览器不允许自动读剪贴板时温和提醒长按粘贴
    }
    els.activationCodeInput.focus();
    showToast(state.lang === 'en' ? 'Long-press the input box to paste your code.' : '请长按输入框直接粘贴你的激活码');
  });

  els.activateCodeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const raw = els.activationCodeInput.value.trim();
    els.activateErrorText.hidden = true;
    els.activateSubmitBtn.disabled = true;
    try {
      const verified = await verifyActivationCode(raw);
      if (!verified.valid) {
        els.activateErrorText.textContent = verified.error;
        els.activateErrorText.hidden = false;
        return;
      }
      const license = buildLicenseRecord(verified, Date.now(), state.license);
      persistState({
        ...state,
        license,
        updatedAt: Date.now()
      });
      els.activationCodeInput.value = '';
      closePaywall();
      renderAll();
      const labelZh = { '30d': '月卡（30 天）', '90d': '季卡（90 天）', '365d': '年卡（365 天）', lifetime: '微光会员' }[license.plan] || '微光会员';
      const labelEn = { '30d': 'Monthly 30-Day Pass', '90d': 'Quarterly 90-Day Pass', '365d': 'Annual 365-Day Pass', lifetime: 'Pro Pass' }[license.plan] || 'Pro Pass';
      showToast(
        state.lang === 'en'
          ? `${labelEn} unlocked! Thank you.`
          : `激活成功！微光${labelZh}已生效，感谢支持。`
      );
    } finally {
      els.activateSubmitBtn.disabled = false;
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!els.paywallBackdrop.hidden) {
        closePaywall();
      } else if (!els.themeModalBackdrop.hidden) {
        els.themeModalBackdrop.hidden = true;
      } else if (!els.posterModalBackdrop.hidden) {
        els.posterModalBackdrop.hidden = true;
      } else if (!els.sheetBackdrop.hidden) {
        closeSheet();
      } else {
        setCamouflageMode(els.camouflageLayer.hidden);
      }
    }
  });

  els.quickSettingsBtn.addEventListener('click', () => {
    switchTab('archive');
    setTimeout(() => {
      els.settingsAnchor?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  });

  els.closeCrisisBtn.addEventListener('click', () => {
    els.crisisBanner.hidden = true;
  });

  els.goSosBtn.addEventListener('click', () => switchTab('sos'));
  els.sosToBurnBtn.addEventListener('click', () => switchTab('burn'));

  els.openLurkSheetBtn.addEventListener('click', () => openSheet('lurk'));
  els.openRelapseSheetBtn.addEventListener('click', () => openSheet('relapse'));
  els.openResetAllSheetBtn.addEventListener('click', () => openSheet('reset_all'));
  els.closeSheetBtn.addEventListener('click', closeSheet);
  els.sheetBackdrop.addEventListener('click', (e) => {
    if (e.target === els.sheetBackdrop) closeSheet();
  });

  // 提交一次 Lurk（偷看主页，绝不清零主天数）
  els.lurkForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const note = els.lurkNoteInput.value;
    checkCrisisGuardrail(note);
    const next = recordLurk(state, { nowMs: Date.now(), note });
    persistState(next);
    closeSheet();
    renderAll();
    showToast(state.lang === 'en' ? 'Peek logged. Your main streak remains intact.' : '已记录本次偷看，你的断联主连胜完整保留。');
  });

  // 提交一次真联系（归档保留累计清醒天数并重启）
  els.relapseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const trigger = els.relapseTriggerSelect.value;
    const note = els.relapseNoteInput.value;
    checkCrisisGuardrail(note);
    const next = recordContactRelapse(state, { nowMs: Date.now(), trigger, note });
    persistState(next);
    closeSheet();
    switchTab('home');
    renderAll();
    showToast(state.lang === 'en' ? 'Previous days archived safely. Fresh start begun.' : '已妥善归档过往清醒天数，已重新从第 0 天启程。');
  });

  // 确认彻底重置全部本地数据
  els.resetAllForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const fresh = resetAllData(state, Date.now());
    burnDrafts = [];
    stopBreathSession(true);
    persistState(fresh);
    closeSheet();
    switchTab('home');
    renderAll();
    showToast(state.lang === 'en' ? 'All records reset cleanly to Day 0.' : '全部本地记录已清空重置，从第 0 天重新出发。');
  });

  // SOS 呼吸启停、独立重置与冲动胜利
  els.breathToggleBtn.addEventListener('click', toggleBreathSession);
  els.breathResetBtn.addEventListener('click', () => {
    stopBreathSession(true);
    showToast(state.lang === 'en' ? 'Breathing timer reset to 01:30.' : '呼吸倒计时已重置为 90 秒');
  });
  els.breathSoundBtn.addEventListener('click', () => {
    breathSoundEnabled = !breathSoundEnabled;
    els.breathSoundBtn.setAttribute('aria-pressed', String(breathSoundEnabled));
    els.breathSoundBtn.textContent = breathSoundEnabled ? t('soundOn') : t('soundOff');
    if (breathSoundEnabled) playSoftPulseTone(232);
  });

  els.markUrgeWinBtn.addEventListener('click', () => {
    const next = recordUrgeWin(state, { nowMs: Date.now(), method: 'manual_win', durationSec: 90 - breathRemainingSec });
    persistState(next);
    stopBreathSession(true);
    renderAll();
    showToast(state.lang === 'en' ? 'Win recorded. Proud of your restraint.' : '已记下这次清醒胜利，今晚你赢了。');
  });

  els.nextRedFlagBtn.addEventListener('click', () => {
    const len = (state.redFlags || []).length;
    if (len > 1) {
      activeRedFlagIndex = (activeRedFlagIndex + 1) % len;
      renderRedFlags();
    }
  });

  els.redFlagForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = els.redFlagInput.value.trim();
    if (!val) return;
    checkCrisisGuardrail(val);
    const next = addRedFlag(state, val, Date.now());
    persistState(next);
    els.redFlagInput.value = '';
    activeRedFlagIndex = 0;
    renderRedFlags();
    showToast(state.lang === 'en' ? 'Reminder saved to your vault.' : '已存入清醒红旗清单。');
  });

  // 未寄焚毁信箱
  function stageBurnDraft() {
    const text = els.burnInput.value.trim();
    if (!text) return;
    checkCrisisGuardrail(text);
    els.burnClosingBanner.hidden = true;
    burnDrafts.push({ id: Date.now(), text });
    els.burnInput.value = '';
    renderBurnRoom();
  }

  els.burnComposer.addEventListener('submit', (e) => {
    e.preventDefault();
    stageBurnDraft();
  });

  els.burnInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      stageBurnDraft();
    }
  });

  els.burnAllBtn.addEventListener('click', igniteAndBurnAll);

  // 下载 / 微信长按保存 3:4 高清 PNG 海报
  els.downloadPosterBtn.addEventListener('click', () => {
    const ent = getCurrentEntitlement();
    const access = checkFeatureAccess(ent, 'poster');
    if (!access.allowed) {
      openPaywall(access.reason);
      return;
    }
    const metrics = computeMetrics(state, Date.now());
    const dataUrl = els.posterCanvas.toDataURL('image/png');
    const filename = `weiguang-${getEffectiveThemeId(ent)}-day-${metrics.currentDays}-${metrics.todayKey}.png`;
    els.posterSavedImg.src = dataUrl;
    els.posterDirectDownloadLink.href = dataUrl;
    els.posterDirectDownloadLink.download = filename;
    els.posterModalBackdrop.hidden = false;
  });

  els.closePosterModalBtn.addEventListener('click', () => {
    els.posterModalBackdrop.hidden = true;
  });
  els.posterModalBackdrop.addEventListener('click', (e) => {
    if (e.target === els.posterModalBackdrop) els.posterModalBackdrop.hidden = true;
  });

  // 一键复制小红书/朋友圈脱敏配文与标签（支持微信 WebView 降级复制）
  els.copyShareCopyBtn.addEventListener('click', async () => {
    const metrics = computeMetrics(state, Date.now());
    const { title, body } = generateShareCopy(metrics, { lang: state.lang, style: activePosterStyle });
    const fullText = `${title}\n\n${body}`;
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullText);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = fullText;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, fullText.length);
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    showToast(
      copied
        ? state.lang === 'en'
          ? 'Caption & hashtags copied.'
          : '小红书/朋友圈脱敏文案与标签已复制。'
        : state.lang === 'en'
          ? 'Clipboard blocked by browser.'
          : '当前浏览器限制自动复制，请长按海报截屏分享。'
    );
  });

  // 保存起始时间（全端严格解析）与代号
  els.saveSettingsBtn.addEventListener('click', () => {
    try {
      let next = state;
      if (els.startDateInput.value) {
        const parsedMs = parseLocalDateTimeString(els.startDateInput.value);
        if (!Number.isFinite(parsedMs)) {
          throw new Error(state.lang === 'en' ? 'Invalid start date format.' : '请填写有效的起始日期与时间');
        }
        next = updateStreakStart(next, parsedMs, Date.now());
      }
      next = {
        ...next,
        alias: els.aliasInput.value.trim().slice(0, 24),
        updatedAt: Date.now()
      };
      persistState(next);
      renderAll();
      showToast(state.lang === 'en' ? 'Local settings updated.' : '本地设置与起始时间已更新。');
    } catch (err) {
      showToast(err?.message || '时间格式有误');
    }
  });

  // 导出 JSON 备份
  els.exportBackupBtn.addEventListener('click', () => {
    const json = exportBackupPayload(state, Date.now());
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weiguang-backup-${computeMetrics(state, Date.now()).todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(state.lang === 'en' ? 'JSON backup exported.' : '本地恢复备份已导出。');
  });

  // 导入恢复 JSON 备份
  els.importBackupBtn.addEventListener('click', () => els.importFileInput.click());
  els.importFileInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = importBackupPayload(text, Date.now());
      persistState(restored);
      renderAll();
      showToast(state.lang === 'en' ? 'Backup restored cleanly.' : '历史数据已无损恢复。');
    } catch (err) {
      showToast(err?.message || '备份文件校验失败');
    } finally {
      els.importFileInput.value = '';
    }
  });

  // 一键清缓存更新版本
  els.forceUpdateBtn.addEventListener('click', async () => {
    showToast(state.lang === 'en' ? 'Clearing cache and refreshing...' : '正在清理缓存并刷新至最新版本…');
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // 忽略清理异常，直接强刷
    }
    const url = new URL(window.location.href);
    url.searchParams.set('v', String(Date.now()));
    window.location.replace(url.toString());
  });

  // 防窥屏番茄钟启停与重置
  els.camoToggleBtn.addEventListener('click', () => {
    if (camoRunning) {
      clearInterval(camoTimerId);
      camoTimerId = null;
      camoRunning = false;
      els.camoToggleBtn.textContent = t('camoStart');
      els.camoStatus.textContent = t('camoIdle');
      return;
    }
    camoRunning = true;
    els.camoToggleBtn.textContent = t('camoPause');
    els.camoStatus.textContent = t('camoRunning');
    camoTimerId = setInterval(() => {
      camoRemainingSec = Math.max(0, camoRemainingSec - 1);
      renderCamoClock();
      if (camoRemainingSec === 0) {
        clearInterval(camoTimerId);
        camoTimerId = null;
        camoRunning = false;
        els.camoToggleBtn.textContent = t('camoStart');
        els.camoStatus.textContent = t('camoIdle');
      }
    }, 1000);
  });

  els.camoResetBtn.addEventListener('click', () => resetCamoTimer(true));
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // 忽略不支持环境
    });
  }
}

// 启动初始化（先完成 state 加载，再绑定事件并渲染）
state = loadState();
bindEvents();
renderAll();
registerServiceWorker();
setInterval(tickClock, 1000);
