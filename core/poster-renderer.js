// 微光 · 3:4 脱敏晒图战报海报渲染器（1080 × 1440 PNG，全面联动 6 套高定女性向主题）
// 设计红线：绝不渲染前任备注、红旗隐私或私密正文；内置中文避头点折行与底部 >105px 呼吸净空。
import { getThemeById } from './themes.js';

export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1440;

export const POSTER_STYLES = [
  {
    id: 'moonlight',
    zhLabel: '治愈独白',
    enLabel: 'Soft Note',
    enQuote: (days) =>
      days >= 30
        ? 'In the quiet without replies, I built a life that feels like home.'
        : days >= 7
          ? 'My nights belong back to rest, not to waiting by a glowing screen.'
          : 'Leave 2 AM impulses behind. By sunrise, clarity returns.'
  },
  {
    id: 'clear',
    zhLabel: '人间清醒',
    enLabel: 'Clear Mind',
    enQuote: (days) =>
      days >= 14
        ? 'I miss the warmth I gave, not the silence that drained me.'
        : 'Ten seconds of impulse is never worth another night of waiting.'
  },
  {
    id: 'minimal',
    zhLabel: '极简留白',
    enLabel: 'Minimal',
    enQuote: () => 'Quietly returning to myself.'
  }
];

const NO_LINE_START_PUNCT = new Set(['。', '，', '、', '！', '？', '；', '：', '）', '」', '』', '”', '.', ',', '!', '?', ';', ':']);

/**
 * 将长文本按最大像素宽度精确折行（兼容中英文混排 + 中文避头点，绝不出现孤立句号行）
 */
function wrapTextLines(ctx, text, maxWidth, maxLines = 3) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  if (ctx.measureText(clean).width <= maxWidth) return [clean];

  const commaIdx = clean.indexOf('，');
  if (commaIdx > 3 && commaIdx < clean.length - 3) {
    const partA = clean.slice(0, commaIdx + 1);
    const partB = clean.slice(commaIdx + 1).trim();
    if (ctx.measureText(partA).width <= maxWidth && ctx.measureText(partB).width <= maxWidth) {
      return [partA, partB];
    }
  }

  const chars = Array.from(clean);
  const lines = [];
  let current = '';
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const test = current + ch;
    if (ctx.measureText(test).width <= maxWidth || (NO_LINE_START_PUNCT.has(ch) && current.length > 0)) {
      current = test;
    } else {
      if (current) lines.push(current.trim());
      current = ch;
      if (lines.length >= maxLines - 1) {
        let rest = current + chars.slice(i + 1).join('');
        while (rest.length > 1 && ctx.measureText(`${rest}…`).width > maxWidth) {
          rest = rest.slice(0, -1);
        }
        lines.push(rest.length < (current + chars.slice(i + 1).join('')).length ? `${rest}…` : rest);
        return lines;
      }
    }
  }
  if (current) lines.push(current.trim());
  return lines;
}

/**
 * 按主题绘制 6 套截然不同的高定中央几何图腾
 */
function drawThemeEmblem(ctx, theme, cx, cy, radius, illumination) {
  const p = theme.poster;
  const ratio = Math.max(0.08, Math.min(1, illumination || 0.14));
  ctx.save();

  // 柔和氛围晕染
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.18, cx, cy, radius * 2.2);
  halo.addColorStop(0, p.glowPrimary);
  halo.addColorStop(0.6, p.glowSecondary);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 2.2, 0, Math.PI * 2);
  ctx.fill();

  // 外层细轨道 + 进度弧
  ctx.strokeStyle = p.dividerColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = p.accentColor;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
  ctx.stroke();

  if (theme.emblem === 'camellia') {
    // 晨露山茶：6 瓣对称柔雾几何山茶花 + 暖金花蕊
    const petalCount = 6;
    for (let i = 0; i < petalCount; i += 1) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i * Math.PI * 2) / petalCount - Math.PI / 2);
      const grad = ctx.createLinearGradient(0, -radius * 0.95, 0, 0);
      grad.addColorStop(0, p.accentLight);
      grad.addColorStop(1, p.accentColor);
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.84;
      ctx.beginPath();
      ctx.ellipse(0, -radius * 0.44, radius * 0.34, radius * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = p.bgTop;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.accentDeep;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (theme.emblem === 'ripple') {
    // 盐系海雾：冰川同心潮汐涟漪 + 水平海平线
    [0.92, 0.66, 0.40].forEach((scale, idx) => {
      ctx.strokeStyle = p.accentColor;
      ctx.globalAlpha = 0.28 + idx * 0.24;
      ctx.lineWidth = 2.5 + idx * 0.7;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * scale, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = p.accentColor;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (theme.emblem === 'leaf') {
    // 森林抹茶：植物新叶双弧对称舒展
    ctx.save();
    ctx.translate(cx, cy);
    const leafGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
    leafGrad.addColorStop(0, p.accentLight);
    leafGrad.addColorStop(1, p.accentColor);
    ctx.fillStyle = leafGrad;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.9);
    ctx.quadraticCurveTo(radius * 0.88, -radius * 0.25, 0, radius * 0.9);
    ctx.quadraticCurveTo(-radius * 0.88, -radius * 0.25, 0, -radius * 0.9);
    ctx.fill();
    ctx.strokeStyle = p.bgTop;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.65);
    ctx.lineTo(0, radius * 0.65);
    ctx.stroke();
    ctx.restore();
  } else if (theme.emblem === 'vinyl') {
    // 玫瑰黑胶：丝绒唱片同心音轨 + 香槟金中心标
    const discGrad = ctx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, radius);
    discGrad.addColorStop(0, p.accentDeep);
    discGrad.addColorStop(0.42, '#1A0D13');
    discGrad.addColorStop(1, '#0F070B');
    ctx.fillStyle = discGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.98, 0, Math.PI * 2);
    ctx.fill();

    [0.82, 0.68, 0.54].forEach((scale) => {
      ctx.strokeStyle = 'rgba(232, 207, 168, 0.22)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * scale, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.fillStyle = p.accentColor;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.30, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.bgTop;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (theme.emblem === 'dial') {
    // 杂志清醒：法式极简双线表盘刻度 + 朱砂红圆点
    ctx.strokeStyle = p.numberColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.92, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i += 1) {
      const ang = (i * Math.PI * 2) / 12;
      const inner = i % 3 === 0 ? radius * 0.70 : radius * 0.80;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
      ctx.lineTo(cx + Math.cos(ang) * radius * 0.92, cy + Math.sin(ang) * radius * 0.92);
      ctx.stroke();
    }
    ctx.fillStyle = p.accentColor;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.24, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 默认深夜微光：暖琥珀月相圆盘
    const discGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    discGrad.addColorStop(0, p.accentLight);
    discGrad.addColorStop(0.55, p.accentColor);
    discGrad.addColorStop(1, p.accentDeep);
    ctx.fillStyle = discGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    if (ratio < 0.98) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 1, 0, Math.PI * 2);
      ctx.clip();
      const offset = radius * (0.28 + ratio * 1.72);
      ctx.fillStyle = p.maskCutColor;
      ctx.beginPath();
      ctx.arc(cx - offset, cy - radius * 0.06, radius * 1.02, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * 在指定 Canvas 2D Context 上渲染 1080×1440 3:4 脱敏战报海报（自动匹配当前高定主题）
 */
export function renderPosterToCanvas(
  ctx,
  metrics,
  { lang = 'zh', styleId = 'moonlight', themeId = 'midnight', dateLabel = '' } = {}
) {
  const W = POSTER_WIDTH;
  const H = POSTER_HEIGHT;
  const isEn = lang === 'en';
  const theme = getThemeById(themeId);
  const p = theme.poster;
  const style = POSTER_STYLES.find((s) => s.id === styleId) || POSTER_STYLES[0];

  const serifFont = isEn
    ? 'Georgia, "Times New Roman", serif'
    : '"Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';
  const sansFont = isEn
    ? '-apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif'
    : '"PingFang SC", "Hiragino Sans GB", -apple-system, sans-serif';

  ctx.save();

  // 1. 主题底色渐变
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, p.bgTop);
  bg.addColorStop(0.52, p.bgMid);
  bg.addColorStop(1, p.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 柔和氛围顶光
  const topGlow = ctx.createRadialGradient(W * 0.5, 340, 20, W * 0.5, 340, 560);
  topGlow.addColorStop(0, p.glowPrimary);
  topGlow.addColorStop(0.55, p.glowSecondary);
  topGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, W, H);

  // 高定画册外框线
  ctx.strokeStyle = p.frameBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  // 2. 顶部眉标行（左主题品牌名，右日期）
  const displayDate = dateLabel || metrics.todayKey || '';
  ctx.fillStyle = p.brandColor;
  ctx.font = `600 28px ${sansFont}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(isEn ? theme.enBrand : theme.zhBrand, 96, 98);

  ctx.fillStyle = p.mutedColor;
  ctx.font = `400 24px ${sansFont}`;
  ctx.textAlign = 'right';
  ctx.fillText(displayDate, W - 96, 101);

  // 3. 中央高定主题图腾
  drawThemeEmblem(ctx, theme, W / 2, 340, 82, metrics.moonIllumination || 0.12);

  // 4. 核心展示天数
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = p.accentColor;
  ctx.font = `500 26px ${sansFont}`;
  ctx.fillText(isEn ? theme.enLead.toUpperCase() : theme.zhLead, W / 2, 540);

  ctx.fillStyle = p.numberColor;
  ctx.font = `600 228px ${serifFont}`;
  ctx.fillText(String(metrics.currentDays ?? 0), W / 2, 762);

  const unitLabel = isEn
    ? metrics.currentDays === 1
      ? 'DAY OF NO CONTACT'
      : 'DAYS OF NO CONTACT'
    : '天 · 安静断联';
  ctx.fillStyle = p.brandColor;
  ctx.font = `400 32px ${sansFont}`;
  ctx.fillText(unitLabel, W / 2, 824);

  const phaseName = metrics.currentMilestone
    ? isEn
      ? metrics.currentMilestone.en.phase
      : metrics.currentMilestone.zh.phase
    : isEn
      ? 'First Quiet Night'
      : '守夜初启';
  ctx.fillStyle = p.mutedColor;
  ctx.font = `400 26px ${sansFont}`;
  ctx.fillText(phaseName, W / 2, 878);

  ctx.strokeStyle = p.dividerColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(210, 932);
  ctx.lineTo(W - 210, 932);
  ctx.stroke();

  // 5. 主题专属脱敏金句（动态避头点折行）
  const zhQuoteFn = theme.zhPosterQuotes?.[style.id] || theme.zhPosterQuotes?.moonlight;
  const quoteText = isEn ? style.enQuote(metrics.currentDays) : zhQuoteFn(metrics.currentDays);
  ctx.fillStyle = p.textColor;
  ctx.font = `400 38px ${serifFont}`;
  const quoteLines = wrapTextLines(ctx, quoteText, W - 220, 3);
  const quoteStartY = 1004;
  const lineHeight = 56;
  quoteLines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, quoteStartY + idx * lineHeight);
  });
  const quoteBottomY = quoteStartY + (Math.max(1, quoteLines.length) - 1) * lineHeight;

  // 6. 底部 3 列脱敏数据带
  const statsY = Math.max(1188, quoteBottomY + 72);
  const colPositions = [250, W / 2, W - 250];
  const statItems = [
    { val: `${metrics.totalSoberDays ?? 0}`, label: isEn ? 'Total sober days' : '累计清醒天数' },
    { val: `${(metrics.urgeWinCount ?? 0) + (metrics.burnCount ?? 0)}`, label: isEn ? 'Urges survived' : '扛过冲动次数' },
    { val: `${metrics.burnCount ?? 0}`, label: isEn ? 'Letters burned' : '已焚未寄信件' }
  ];

  statItems.forEach((item, idx) => {
    const x = colPositions[idx];
    ctx.fillStyle = p.numberColor;
    ctx.font = `600 44px ${serifFont}`;
    ctx.fillText(item.val, x, statsY);

    ctx.fillStyle = p.mutedColor;
    ctx.font = `400 22px ${sansFont}`;
    ctx.fillText(item.label, x, statsY + 38);
  });

  // 7. 底部极简落款（留足 > 105px 呼吸净空）
  const footerY = 1332;
  ctx.fillStyle = p.footerColor;
  ctx.font = `400 22px ${sansFont}`;
  ctx.fillText(
    isEn ? 'Privacy-first · Local only · Zero names stored here' : `${theme.zhName}版 · 本地私密记录 · 已隐藏全部敏感细节`,
    W / 2,
    footerY
  );

  ctx.restore();

  return {
    width: W,
    height: H,
    themeId: theme.id,
    quoteLinesCount: quoteLines.length,
    quoteBottomY,
    statsY,
    footerY,
    bottomMarginPx: H - footerY
  };
}
