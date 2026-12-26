// 微光 · 7 天免费反向试用（Reverse Trial）+ 单调时钟防回拨 + ECDSA P-256 离线验签引擎
// 套餐结构：月卡（30 天 ¥12.9）/ 季卡（90 天 ¥29.9）/ 年卡（365 天 ¥69.9），零 DOM 依赖。
// 安全原则：此处仅包含公开验签公钥（SPKI），签名私钥永久隔离在本机 ~/.config/nocnt-license/。

export const TRIAL_DAYS = 7;
export const MS_PER_HOUR = 60 * 60 * 1000;
export const MS_PER_DAY = 24 * 60 * 60 * 1000;
export const TRIAL_DURATION_MS = TRIAL_DAYS * MS_PER_DAY;
export const PLAN_30D_DURATION_MS = 30 * MS_PER_DAY;
export const PLAN_90D_DURATION_MS = 90 * MS_PER_DAY;
export const PLAN_365D_DURATION_MS = 365 * MS_PER_DAY;

export const PLAN_CATALOG = {
  '30d': { id: '30d', prefix: '30D', durationMs: PLAN_30D_DURATION_MS, price: '¥12.9', zhName: '月卡 · 30 天', enName: 'Monthly · 30d' },
  '90d': { id: '90d', prefix: '90D', durationMs: PLAN_90D_DURATION_MS, price: '¥29.9', zhName: '季卡 · 90 天', enName: 'Quarterly · 90d' },
  '365d': { id: '365d', prefix: '365D', durationMs: PLAN_365D_DURATION_MS, price: '¥69.9', zhName: '年卡 · 365 天', enName: 'Annual · 365d' }
};

// 第 8 天降级为免费基础版后，仍永久免费开放的默认外观与每日焚毁额度（绝不挟持用户断联记录）
export const FREE_THEME_ID = 'midnight';
export const FREE_NAV_STYLE = 'pill';
export const FREE_DAILY_BURN_LIMIT = 1;

// ECDSA P-256 公开验签公钥（SPKI DER Base64，公开透明、无法反向伪造签名）
export const LICENSE_PUBLIC_KEY_SPKI_B64 =
  'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEEQSZcSOWkkm3EwNaAr71zD2Apk84+kv82poZsq+Ts+1wPJqR1kjUYhWl5T7a+ff3xcQcoPXPE+7JPziysd1BHQ==';

// 兼容 30D / 90D / 365D 周期卡（并平滑兼容历史测试签发的 PRO 码）
const CODE_PATTERN = /^(WG-(30D|90D|365D|PRO)-[A-F0-9]{8})\.([A-Za-z0-9_-]{80,100})$/;

function base64ToBytes(b64) {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function base64UrlToBytes(b64url) {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (b64url.length % 4)) % 4);
  return base64ToBytes(padded);
}

/**
 * 初始化 7 天免费试用状态对象
 */
export function createTrialState(nowMs = Date.now()) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  return {
    startedAtMs: safeNow,
    maxObservedMs: safeNow
  };
}

/**
 * 单调推进时间水位线（防止将手机系统时钟往回调以延长试用或会员周期）
 */
export function advanceTrialClock(trialState, nowMs = Date.now()) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  const base = trialState && Number.isFinite(trialState.startedAtMs)
    ? trialState
    : createTrialState(safeNow);
  const maxObservedMs = Math.max(
    Number.isFinite(base.maxObservedMs) ? base.maxObservedMs : base.startedAtMs,
    safeNow
  );
  return {
    startedAtMs: Math.min(base.startedAtMs, maxObservedMs),
    maxObservedMs
  };
}

/**
 * 综合计算当前用户的试用与周期会员权益状态（确定性纯函数）
 */
export function evaluateEntitlement(
  { trial = null, license = null } = {},
  nowMs = Date.now(),
  { forceExpiredPreview = false } = {}
) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  const syncedTrial = advanceTrialClock(trial, safeNow);
  const effectiveNow = syncedTrial.maxObservedMs;
  const clockTampered = safeNow + 5 * 60 * 1000 < syncedTrial.maxObservedMs;

  // 1. 优先校验已激活的正式会员（月卡 30d / 季卡 90d / 年卡 365d，及历史兼容码）
  if (license && ['30d', '90d', '365d', 'lifetime'].includes(license.plan)) {
    if (license.plan === 'lifetime') {
      return {
        status: 'pro_lifetime',
        hasProAccess: true,
        isTrial: false,
        isExpired: false,
        plan: 'lifetime',
        codeId: license.codeId || '',
        daysRemaining: Infinity,
        hoursRemaining: Infinity,
        trialProgress: 1,
        trialEndsAtMs: syncedTrial.startedAtMs + TRIAL_DURATION_MS,
        licenseExpiresAtMs: null,
        clockTampered
      };
    }
    const expMs = Number(license.expiresAtMs);
    if (Number.isFinite(expMs) && effectiveNow < expMs) {
      const remMs = expMs - effectiveNow;
      return {
        status: `pro_${license.plan}`,
        hasProAccess: true,
        isTrial: false,
        isExpired: false,
        plan: license.plan,
        codeId: license.codeId || '',
        daysRemaining: Math.ceil(remMs / MS_PER_DAY),
        hoursRemaining: Math.ceil(remMs / MS_PER_HOUR),
        trialProgress: 1,
        trialEndsAtMs: syncedTrial.startedAtMs + TRIAL_DURATION_MS,
        licenseExpiresAtMs: expMs,
        clockTampered
      };
    }
  }

  // 2. 演示预览模式：临时展示第 8 天试用结束态（不改动真实数据）
  if (forceExpiredPreview) {
    return {
      status: 'expired',
      hasProAccess: false,
      isTrial: false,
      isExpired: true,
      plan: 'free',
      codeId: '',
      daysRemaining: 0,
      hoursRemaining: 0,
      trialProgress: 1,
      trialEndsAtMs: syncedTrial.startedAtMs + TRIAL_DURATION_MS,
      licenseExpiresAtMs: null,
      clockTampered: false
    };
  }

  // 3. 校验 7 天反向免费试用期
  const trialEndsAtMs = syncedTrial.startedAtMs + TRIAL_DURATION_MS;
  const elapsedMs = Math.max(0, effectiveNow - syncedTrial.startedAtMs);
  const remainingMs = Math.max(0, trialEndsAtMs - effectiveNow);

  if (remainingMs > 0) {
    return {
      status: 'trial',
      hasProAccess: true,
      isTrial: true,
      isExpired: false,
      plan: 'trial',
      codeId: '',
      daysRemaining: Math.ceil(remainingMs / MS_PER_DAY),
      hoursRemaining: Math.ceil(remainingMs / MS_PER_HOUR),
      trialProgress: Math.min(1, Number((elapsedMs / TRIAL_DURATION_MS).toFixed(4))),
      trialEndsAtMs,
      licenseExpiresAtMs: null,
      clockTampered
    };
  }

  // 4. 第 8 天试用结束，平滑降级为基础免费版（绝不锁基础计时与导出）
  return {
    status: 'expired',
    hasProAccess: false,
    isTrial: false,
    isExpired: true,
    plan: 'free',
    codeId: '',
    daysRemaining: 0,
    hoursRemaining: 0,
    trialProgress: 1,
    trialEndsAtMs,
    licenseExpiresAtMs: null,
    clockTampered
  };
}

/**
 * 精准功能门控检查：判断某项能力在当前状态下是否允许直接使用
 */
export function checkFeatureAccess(
  entitlement,
  featureKey,
  { themeId = FREE_THEME_ID, navStyle = FREE_NAV_STYLE, todayBurnCount = 0 } = {}
) {
  if (entitlement?.hasProAccess) {
    return { allowed: true, reason: null };
  }
  switch (featureKey) {
    case 'theme':
      return themeId === FREE_THEME_ID
        ? { allowed: true, reason: null }
        : { allowed: false, reason: 'pro_theme' };
    case 'nav':
      return navStyle === FREE_NAV_STYLE
        ? { allowed: true, reason: null }
        : { allowed: false, reason: 'pro_nav' };
    case 'poster':
      return { allowed: false, reason: 'pro_poster' };
    case 'camouflage':
      return { allowed: false, reason: 'pro_camouflage' };
    case 'burn':
      return todayBurnCount < FREE_DAILY_BURN_LIMIT
        ? { allowed: true, reason: null }
        : { allowed: false, reason: 'pro_burn_unlimited' };
    default:
      return { allowed: true, reason: null };
  }
}

/**
 * 离线密码学验签激活码（ECDSA P-256 + SHA-256，原生 Web Crypto 通用浏览器与 Node 22）
 */
export async function verifyActivationCode(
  rawInput,
  {
    publicKeySpkiB64 = LICENSE_PUBLIC_KEY_SPKI_B64,
    cryptoSubtle = globalThis.crypto?.subtle
  } = {}
) {
  const cleaned = String(rawInput || '').replace(/\s+/g, '').trim();
  const match = cleaned.match(CODE_PATTERN);
  if (!match) {
    return { valid: false, error: '激活码格式不对，请检查是否完整粘贴（以 WG-30D / WG-90D / WG-365D 开头）' };
  }
  if (!cryptoSubtle) {
    return { valid: false, error: '当前浏览器环境不支持本地验签，请换用系统自带浏览器或 Safari 打开' };
  }

  const payload = match[1];
  const planCode = match[2];
  const sigB64Url = match[3];

  try {
    const keyBytes = base64ToBytes(publicKeySpkiB64);
    const cryptoKey = await cryptoSubtle.importKey(
      'spki',
      keyBytes,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );
    const dataBytes = new TextEncoder().encode(payload);
    const sigBytes = base64UrlToBytes(sigB64Url);
    const ok = await cryptoSubtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      cryptoKey,
      sigBytes,
      dataBytes
    );
    if (!ok) {
      return { valid: false, error: '激活码签名校验未通过，请确认来源并重新粘贴' };
    }
    const planMap = { '30D': '30d', '90D': '90d', '365D': '365d', PRO: 'lifetime' };
    return {
      valid: true,
      plan: planMap[planCode] || '30d',
      codeId: payload
    };
  } catch {
    return { valid: false, error: '激活码验签异常，请检查是否多粘贴了无关字符' };
  }
}

/**
 * 构造校验通过后的会员授权记录（支持月卡/季卡/年卡精确时长；若原有同周期或未过期会员则自动顺延叠加天数）
 */
export function buildLicenseRecord(verifiedResult, nowMs = Date.now(), existingLicense = null) {
  const safeNow = Number.isFinite(nowMs) ? Math.floor(nowMs) : Date.now();
  const plan = verifiedResult.plan;
  if (plan === 'lifetime') {
    return {
      plan: 'lifetime',
      codeId: verifiedResult.codeId,
      activatedAtMs: safeNow,
      expiresAtMs: null
    };
  }
  const durationMap = {
    '30d': PLAN_30D_DURATION_MS,
    '90d': PLAN_90D_DURATION_MS,
    '365d': PLAN_365D_DURATION_MS
  };
  const addMs = durationMap[plan] || PLAN_30D_DURATION_MS;
  // 若已有未到期周期卡，续费时从原到期日顺延，绝不吞掉用户剩余天数（防重复输同一张码无限叠加）
  const sameCode = existingLicense && existingLicense.codeId === verifiedResult.codeId;
  const baseStart = !sameCode && existingLicense && Number.isFinite(existingLicense.expiresAtMs) && existingLicense.expiresAtMs > safeNow
    ? existingLicense.expiresAtMs
    : safeNow;

  return {
    plan,
    codeId: verifiedResult.codeId,
    activatedAtMs: safeNow,
    expiresAtMs: baseStart + addMs
  };
}
