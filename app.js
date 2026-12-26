// 微光 nocnt · 类小程序前端主控制器（纯原生 ESM，零第三方依赖，XSS 免疫）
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
  detectCrisisRisk,
  exportBackupPayload,
  importBackupPayload,
  generateShareCopy
} from './core/nocnt-engine.js';
import { POSTER_STYLES, renderPosterToCanvas } from './core/poster-renderer.js';

const STORAGE_KEY = 'nocnt_still_light_state_v1';

// 中英双语文案字典（严格零 em-dash）
const I18N = {
  zh: {
    brandTitle: '微光 · nocnt',
    reclaimingLead: '夺回自己的静谧时光',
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
    soundOff: '柔和节拍音：关',
    soundOn: '柔和节拍音：开',
    markWin: '浪头过去了，记我忍住 1 次',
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
    camoIdle: '保持专注，减少外界干扰',
    camoRunning: '专注进行中',
    camoStart: '开始专注',
    camoPause: '暂停',
    camoReset: '重置',
    defaultAlias: '那个人',
    phaseInitScience: '把今晚的静默当成第一块基石。你不需要立刻想通一切，只要今晚不发那条消息就够了。',
    inhale: '缓缓吸气',
    hold: '轻轻屏息',
    exhale: '慢慢吐气',
    breathDone: '90 秒已熬过',
    deleteBtn: '移除',
    noArchiveYet: '目前仍在同一段清醒旅程里，没有破戒归档记录。继续保持。',
    lurkSheetTitle: '记一次偷看主页',
    lurkSheetDesc: '手滑点开朋友圈或主页是人之常情，这不会清零你的断联主天数。记下来，只是帮自己看清下一次的触发点。',
    relapseSheetTitle: '归档本段旅程并重新启程',
    relapseSheetDesc: '反复不代表前功尽弃。你已经守住的清醒天数会永久计入累计清醒总天数，不会归零消失。'
  },
  en: {
    brandTitle: 'nocnt · still light',
    reclaimingLead: 'Reclaiming your quiet days',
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
    soundOff: 'Soft pulse audio: Off',
    soundOn: 'Soft pulse audio: On',
    markWin: 'Wave passed, log +1 win',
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
    camoIdle: 'Stay present and minimize distractions',
    camoRunning: 'Focus session active',
    camoStart: 'Start focus',
    camoPause: 'Pause',
    camoReset: 'Reset',
    defaultAlias: 'Them',
    phaseInitScience: 'Treat tonight as your first quiet foundation. You do not have to solve everything tonight; simply keep the boundary.',
    inhale: 'Inhale slowly',
    hold: 'Hold gently',
    exhale: 'Exhale long',
    breathDone: '90s wave survived',
    deleteBtn: 'Remove',
    noArchiveYet: 'You are still on your current clear run with zero archived resets. Keep going.',
    lurkSheetTitle: 'Log a profile peek (Lurk)',
    lurkSheetDesc: 'Checking their profile happens. It will not reset your primary no-contact streak; logging it simply builds awareness.',
    relapseSheetTitle: 'Archive run and restart gently',
    relapseSheetDesc: 'A relapse never erases the days you earned. Your previous sober days stay permanently inside your lifetime total.'
  }
};

// 状态与运行时句柄（严禁在 let state 完成初始化前写入，避免 TDZ 崩溃）
let state = null;
let activeTab = 'home';
let activePosterStyle = 'moonlight';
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
  langToggleBtn: document.getElementById('langToggleBtn'),
  camouflageBtn: document.getElementById('camouflageBtn'),
  quickSettingsBtn: document.getElementById('quickSettingsBtn'),
  crisisBanner: document.getElementById('crisisBanner'),
  crisisTitle: document.getElementById('crisisTitle'),
  crisisBody: document.getElementById('crisisBody'),
  crisisHotlines: document.getElementById('crisisHotlines'),
  closeCrisisBtn: document.getElementById('closeCrisisBtn'),

  panels: document.querySelectorAll('.tab-panel'),
  tabButtons: document.querySelectorAll('.tab-item'),

  moonProgressArc: document.getElementById('moonProgressArc'),
  moonShadowDisc: document.getElementById('moonShadowDisc'),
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
  startDateInput: document.getElementById('startDateInput'),
  aliasInput: document.getElementById('aliasInput'),
  saveSettingsBtn: document.getElementById('saveSettingsBtn'),
  exportBackupBtn: document.getElementById('exportBackupBtn'),
  importBackupBtn: document.getElementById('importBackupBtn'),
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

  posterModalBackdrop: document.getElementById('posterModalBackdrop'),
  closePosterModalBtn: document.getElementById('closePosterModalBtn'),
  posterSavedImg: document.getElementById('posterSavedImg'),
  posterDirectDownloadLink: document.getElementById('posterDirectDownloadLink'),

  mainViewport: document.querySelector('.main-viewport'),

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

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Number.isFinite(parsed.currentStreakStartMs)) {
        return parsed;
      }
    }
  } catch {
    // 本地存储异常时安全回退全新状态
  }
  const initial = createInitialState({ nowMs: Date.now(), lang: 'zh' });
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
 * 同步界面全部静态双语标签
 */
function applyTranslations() {
  const isEn = state.lang === 'en';
  document.documentElement.lang = isEn ? 'en' : 'zh-CN';
  els.langToggleBtn.textContent = isEn ? '中文' : 'EN';
  els.appVersionText.textContent = isEn
    ? `nocnt still light · v${ENGINE_VERSION}`
    : `微光 nocnt · v${ENGINE_VERSION}`;

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (key) node.textContent = t(key);
  });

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

  // 填充破戒归档下拉选项
  els.relapseTriggerSelect.textContent = '';
  for (const item of RELAPSE_TRIGGERS) {
    const opt = document.createElement('option');
    opt.value = item.id;
    opt.textContent = isEn ? item.en : item.zh;
    els.relapseTriggerSelect.appendChild(opt);
  }
}

/**
 * 渲染主屏时钟、月相光环、双轨指标与里程碑
 */
function renderHomeMetrics(metrics) {
  const isEn = state.lang === 'en';
  els.currentDaysNum.textContent = String(metrics.currentDays);
  els.currentDaysUnit.textContent = isEn
    ? metrics.currentDays === 1
      ? 'day'
      : 'days'
    : '天';

  els.liveClock.textContent = isEn
    ? `${pad2(metrics.currentHours)}h ${pad2(metrics.currentMinutes)}m ${pad2(metrics.currentSeconds)}s`
    : `${pad2(metrics.currentHours)} 时 ${pad2(metrics.currentMinutes)} 分 ${pad2(metrics.currentSeconds)} 秒`;

  // 动态更新月相进度环与阴影偏移
  const circumference = 2 * Math.PI * 92;
  const ratio = Math.max(0.05, metrics.moonIllumination);
  els.moonProgressArc.setAttribute('stroke-dasharray', `${(circumference * ratio).toFixed(1)} ${circumference.toFixed(1)}`);

  if (metrics.moonIllumination >= 0.98) {
    els.moonShadowDisc.setAttribute('opacity', '0');
  } else {
    els.moonShadowDisc.setAttribute('opacity', '1');
    const offset = 52 * (0.28 + metrics.moonIllumination * 1.72);
    els.moonShadowDisc.setAttribute('cx', (110 - offset).toFixed(1));
  }

  // 当前阶段科学短评
  if (metrics.currentMilestone) {
    const mCopy = isEn ? metrics.currentMilestone.en : metrics.currentMilestone.zh;
    els.phaseScienceNote.textContent = `${mCopy.phase} · ${mCopy.science}`;
  } else {
    els.phaseScienceNote.textContent = t('phaseInitScience');
  }

  // 三列无套娃指标带
  els.metricTotalSober.textContent = String(metrics.totalSoberDays);
  els.metricLurkDays.textContent = String(metrics.lurkDaysCount);
  els.metricBurnCount.textContent = String(metrics.burnCount);

  // 下一里程碑进度条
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

  // 渲染 9 档里程碑列表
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

  const totalChars = burnDrafts.reduce((sum, d) => sum + d.text.length, 0);
  const messageCount = burnDrafts.length;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 先为当前气泡施加燃烧消融态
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
    launchEmberParticles(spawnBoxes);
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
 * Canvas 暖琥珀火星粒子系统（轻量自清理，不留常驻循环）
 */
function launchEmberParticles(boxes) {
  const canvas = els.emberCanvas;
  const rect = els.burnStage.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(dpr, dpr);

  const particles = [];
  const palette = ['#F6DFC2', '#E2A86B', '#D97B4A', '#C95B48'];
  for (const box of boxes) {
    const count = Math.min(85, Math.max(36, Math.floor(box.w * 0.25)));
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: box.x + Math.random() * box.w,
        y: box.y + Math.random() * box.h,
        vx: (Math.random() - 0.5) * 1.3,
        vy: -0.9 - Math.random() * 2.4,
        size: 1.4 + Math.random() * 2.6,
        alpha: 0.75 + Math.random() * 0.25,
        decay: 0.013 + Math.random() * 0.015,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  if (emberAnimId) cancelAnimationFrame(emberAnimId);

  function step() {
    ctx.clearRect(0, 0, rect.width, rect.height);
    let alive = 0;
    for (const p of particles) {
      if (p.alpha <= 0.02) continue;
      alive += 1;
      p.x += p.vx + Math.sin(p.y * 0.05) * 0.35;
      p.y += p.vy;
      p.alpha -= p.decay;

      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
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
 * 渲染档案页（3:4 脱敏海报、历史征程、设置回填）
 */
function renderArchive(metrics) {
  const isEn = state.lang === 'en';

  // 海报风格分段控件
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

  // 实时绘制 1080×1440 高清海报
  const ctx = els.posterCanvas.getContext('2d');
  if (ctx) {
    renderPosterToCanvas(ctx, metrics, {
      lang: state.lang,
      styleId: activePosterStyle
    });
  }

  els.longestStreakMeta.textContent = isEn
    ? `Longest: ${metrics.longestStreakDays}d`
    : `最长连续 ${metrics.longestStreakDays} 天`;

  // 历史征程列表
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

  // 同步设置输入框（仅在输入框未聚焦时更新，防止打断用户输入）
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
  applyTranslations();
  const metrics = computeMetrics(state, Date.now());
  renderHomeMetrics(metrics);
  renderMoodControl(metrics);
  renderRedFlags();
  renderBurnRoom();
  renderArchive(metrics);
}

/**
 * 仅刷新每秒跳动时钟，保持主屏丝滑无重绘抖动
 */
function tickClock() {
  const metrics = computeMetrics(state, Date.now());
  const isEn = state.lang === 'en';
  els.currentDaysNum.textContent = String(metrics.currentDays);
  els.liveClock.textContent = isEn
    ? `${pad2(metrics.currentHours)}h ${pad2(metrics.currentMinutes)}m ${pad2(metrics.currentSeconds)}s`
    : `${pad2(metrics.currentHours)} 时 ${pad2(metrics.currentMinutes)} 分 ${pad2(metrics.currentSeconds)} 秒`;
}

/**
 * 底部 4 Tab 切换
 */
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

  // 4-7-8 节律共 19 秒一轮：0..3 吸气，4..10 屏息，11..18 吐气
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

  if (mode === 'lurk') {
    els.sheetTitle.textContent = t('lurkSheetTitle');
    els.sheetDesc.textContent = t('lurkSheetDesc');
    els.lurkNoteInput.value = '';
  } else {
    els.sheetTitle.textContent = t('relapseSheetTitle');
    els.sheetDesc.textContent = t('relapseSheetDesc');
    els.relapseNoteInput.value = '';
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

function setCamouflageMode(enabled) {
  els.camouflageLayer.hidden = !enabled;
  if (enabled) {
    renderCamoClock();
  } else if (camoTimerId) {
    clearInterval(camoTimerId);
    camoTimerId = null;
    camoRunning = false;
    els.camoToggleBtn.textContent = t('camoStart');
    els.camoStatus.textContent = t('camoIdle');
  }
}

// ==================== 事件绑定 ====================
function bindEvents() {
  els.tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });

  els.langToggleBtn.addEventListener('click', () => {
    const nextLang = state.lang === 'en' ? 'zh' : 'en';
    persistState(switchLanguage(state, nextLang, Date.now()));
    renderAll();
  });

  els.camouflageBtn.addEventListener('click', () => setCamouflageMode(true));
  els.exitCamouflageBtn.addEventListener('click', () => setCamouflageMode(false));

  // Esc 快捷键一键切换防窥屏模式
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!els.posterModalBackdrop.hidden) {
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
    els.startDateInput.focus();
  });

  els.closeCrisisBtn.addEventListener('click', () => {
    els.crisisBanner.hidden = true;
  });

  els.goSosBtn.addEventListener('click', () => switchTab('sos'));
  els.sosToBurnBtn.addEventListener('click', () => switchTab('burn'));

  els.openLurkSheetBtn.addEventListener('click', () => openSheet('lurk'));
  els.openRelapseSheetBtn.addEventListener('click', () => openSheet('relapse'));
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
    renderAll();
    showToast(state.lang === 'en' ? 'Previous days archived safely. Fresh start begun.' : '已妥善归档过往清醒天数，轻装重新启程。');
  });

  // SOS 呼吸与冲动胜利
  els.breathToggleBtn.addEventListener('click', toggleBreathSession);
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
    const metrics = computeMetrics(state, Date.now());
    const dataUrl = els.posterCanvas.toDataURL('image/png');
    const filename = `nocnt-day-${metrics.currentDays}-${metrics.todayKey}.png`;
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

  // 保存起始时间（补录）与代号
  els.saveSettingsBtn.addEventListener('click', () => {
    try {
      let next = state;
      if (els.startDateInput.value) {
        const parsedMs = new Date(els.startDateInput.value).getTime();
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
    a.download = `nocnt-backup-${computeMetrics(state, Date.now()).todayKey}.json`;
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

  // 一键清缓存更新版本（专治微信与 iOS Safari 顽固 PWA 缓存）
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

  // 番茄钟伪装交互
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
      }
    }, 1000);
  });

  els.camoResetBtn.addEventListener('click', () => {
    if (camoTimerId) {
      clearInterval(camoTimerId);
      camoTimerId = null;
    }
    camoRunning = false;
    camoRemainingSec = 25 * 60;
    els.camoToggleBtn.textContent = t('camoStart');
    els.camoStatus.textContent = t('camoIdle');
    renderCamoClock();
  });
}

// 注册 PWA Service Worker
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
