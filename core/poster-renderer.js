// 微光 nocnt · 3:4 脱敏晒图战报海报渲染器（1080 × 1440 PNG）
// 设计红线：绝不渲染前任备注、红旗隐私或私密日记正文；严格动态折行与底部 >110px 净空防重叠。

export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1440;

export const POSTER_STYLES = [
  {
    id: 'moonlight',
    zhLabel: '深夜月光',
    enLabel: 'Moonlight',
    zhQuote: (days) =>
      days >= 30
        ? '没有回音的日子里，我把自己安顿得很好。'
        : days >= 7
          ? '指尖不再急着点开对话框，夜晚终于重新属于睡眠。'
          : '把深夜两点的冲动交给月光，天亮后再看，一切都会变轻。',
    enQuote: (days) =>
      days >= 30
        ? 'In the quiet without replies, I built a life that feels like home.'
        : days >= 7
          ? 'My nights belong back to rest, not to waiting by a glowing screen.'
          : 'Leave 2 AM impulses to the moonlight. By sunrise, clarity returns.'
  },
  {
    id: 'clear',
    zhLabel: '人间清醒',
    enLabel: 'Clear Mind',
    zhQuote: (days) =>
      days >= 14
        ? '怀念的是那个认真爱过的自己，不是让你反复内耗的关系。'
        : '发出去的那一秒很痛快，但等回复的每一分钟都在透支尊严。',
    enQuote: (days) =>
      days >= 14
        ? 'I miss the warmth I gave, not the silence that drained me.'
        : 'Ten seconds of impulse is never worth another night of waiting.'
  },
  {
    id: 'minimal',
    zhLabel: '极简留白',
    enLabel: 'Minimal',
    zhQuote: () => '安静地走远，体面地归位。',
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

  // 若单行可直接放下则直接居中呈现
  if (ctx.measureText(clean).width <= maxWidth) {
    return [clean];
  }

  // 若包含自然中文逗号且恰好可分成均衡两行，优先在逗号处优雅换行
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
 * 绘制深夜微光月相圆环（根据 illumination 0.04..1.0 动态表现新月到满月）
 */
function drawMoonEmblem(ctx, cx, cy, radius, illumination) {
  ctx.save();

  // 柔和月晕光环
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 2.2);
  halo.addColorStop(0, 'rgba(226, 168, 107, 0.24)');
  halo.addColorStop(0.55, 'rgba(226, 168, 107, 0.07)');
  halo.addColorStop(1, 'rgba(11, 13, 17, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 2.2, 0, Math.PI * 2);
  ctx.fill();

  // 外层星轨细环
  ctx.strokeStyle = 'rgba(242, 239, 233, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.38, 0, Math.PI * 2);
  ctx.stroke();

  // 进度弧光（代表本阶段重建进度）
  ctx.strokeStyle = 'rgba(226, 168, 107, 0.72)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.06, illumination));
  ctx.stroke();

  // 月盘亮面
  const discGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  discGrad.addColorStop(0, '#F6DFC2');
  discGrad.addColorStop(0.55, '#E2A86B');
  discGrad.addColorStop(1, '#B87E48');
  ctx.fillStyle = discGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // 暗部遮罩，模拟月相由蛾眉月走向满月
  if (illumination < 0.98) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 1, 0, Math.PI * 2);
    ctx.clip();

    const offset = radius * (0.28 + illumination * 1.72);
    ctx.fillStyle = '#0D1016';
    ctx.beginPath();
    ctx.arc(cx - offset, cy - radius * 0.06, radius * 1.02, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * 在指定 Canvas 2D Context 上渲染 1080×1440 深夜微光 3:4 脱敏战报海报
 * 返回结构化几何布局指标，方便自动化像素验收核验零重叠
 */
export function renderPosterToCanvas(ctx, metrics, { lang = 'zh', styleId = 'moonlight', dateLabel = '' } = {}) {
  const W = POSTER_WIDTH;
  const H = POSTER_HEIGHT;
  const isEn = lang === 'en';
  const style = POSTER_STYLES.find((s) => s.id === styleId) || POSTER_STYLES[0];

  const serifFont = isEn
    ? '"Cormorant Garamond", Georgia, "Times New Roman", serif'
    : '"Noto Serif SC", "Songti SC", "STSong", Georgia, serif';
  const sansFont = isEn
    ? '"Inter", -apple-system, BlinkMacSystemFont, sans-serif'
    : '"Noto Sans SC", "PingFang SC", -apple-system, sans-serif';

  ctx.save();

  // 1. 深曜石夜空渐变背景
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#090B0F');
  bg.addColorStop(0.52, '#0E121A');
  bg.addColorStop(1, '#090B10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 顶部柔和月光弥散
  const topGlow = ctx.createRadialGradient(W * 0.5, 340, 20, W * 0.5, 340, 560);
  topGlow.addColorStop(0, 'rgba(226, 168, 107, 0.14)');
  topGlow.addColorStop(0.55, 'rgba(123, 156, 196, 0.05)');
  topGlow.addColorStop(1, 'rgba(9, 11, 15, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, W, H);

  // 精细外框线（高定画册感）
  ctx.strokeStyle = 'rgba(242, 239, 233, 0.10)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  // 2. 顶部极简眉标行（左品牌，右日期）
  const displayDate = dateLabel || metrics.todayKey || '';
  ctx.fillStyle = 'rgba(242, 239, 233, 0.86)';
  ctx.font = `600 28px ${sansFont}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(isEn ? 'nocnt · still light' : '微光 · nocnt', 96, 98);

  ctx.fillStyle = 'rgba(154, 163, 178, 0.85)';
  ctx.font = `400 24px ${sansFont}`;
  ctx.textAlign = 'right';
  ctx.fillText(displayDate, W - 96, 101);

  // 3. 中上部月相视觉锚点
  const moonY = 340;
  drawMoonEmblem(ctx, W / 2, moonY, 84, metrics.moonIllumination || 0.12);

  // 4. 巨大天数数字（视觉核心）
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  const subtitleText = isEn ? 'RECLAIMING MYSELF' : '夺回自己的静谧时光';
  ctx.fillStyle = 'rgba(226, 168, 107, 0.90)';
  ctx.font = `500 26px ${sansFont}`;
  ctx.fillText(subtitleText, W / 2, 540);

  const dayStr = String(metrics.currentDays ?? 0);
  ctx.fillStyle = '#F6F2EB';
  ctx.font = `600 228px ${serifFont}`;
  ctx.fillText(dayStr, W / 2, 762);

  const unitLabel = isEn
    ? metrics.currentDays === 1
      ? 'DAY OF NO CONTACT'
      : 'DAYS OF NO CONTACT'
    : '天 · 安静断联';
  ctx.fillStyle = 'rgba(242, 239, 233, 0.74)';
  ctx.font = `400 32px ${sansFont}`;
  ctx.fillText(unitLabel, W / 2, 824);

  // 阶段名称（纯文字无胶囊边框）
  const phaseName = metrics.currentMilestone
    ? isEn
      ? metrics.currentMilestone.en.phase
      : metrics.currentMilestone.zh.phase
    : isEn
      ? 'First Quiet Night'
      : '守夜初启';
  ctx.fillStyle = 'rgba(154, 163, 178, 0.90)';
  ctx.font = `400 26px ${sansFont}`;
  ctx.fillText(phaseName, W / 2, 878);

  // 细分隔线
  ctx.strokeStyle = 'rgba(242, 239, 233, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(210, 932);
  ctx.lineTo(W - 210, 932);
  ctx.stroke();

  // 5. 氛围金句（动态折行，绝不溢出）
  const quoteText = isEn ? style.enQuote(metrics.currentDays) : style.zhQuote(metrics.currentDays);
  ctx.fillStyle = '#EAE5DC';
  ctx.font = `400 38px ${serifFont}`;
  const quoteLines = wrapTextLines(ctx, quoteText, W - 220, 3);
  const quoteStartY = 1004;
  const lineHeight = 56;
  quoteLines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, quoteStartY + idx * lineHeight);
  });
  const quoteBottomY = quoteStartY + (Math.max(1, quoteLines.length) - 1) * lineHeight;

  // 6. 底部 3 列脱敏数据带（无外框，克制排版，确保与上方金句净空 >= 50px）
  const statsY = Math.max(1188, quoteBottomY + 72);
  const colPositions = [250, W / 2, W - 250];
  const statItems = [
    {
      val: `${metrics.totalSoberDays ?? 0}`,
      label: isEn ? 'Total sober days' : '累计清醒天数'
    },
    {
      val: `${(metrics.urgeWinCount ?? 0) + (metrics.burnCount ?? 0)}`,
      label: isEn ? 'Urges survived' : '扛过冲动次数'
    },
    {
      val: `${metrics.burnCount ?? 0}`,
      label: isEn ? 'Letters burned' : '已焚未寄信件'
    }
  ];

  statItems.forEach((item, idx) => {
    const x = colPositions[idx];
    ctx.fillStyle = '#F2EFE9';
    ctx.font = `600 44px ${serifFont}`;
    ctx.fillText(item.val, x, statsY);

    ctx.fillStyle = 'rgba(154, 163, 178, 0.84)';
    ctx.font = `400 22px ${sansFont}`;
    ctx.fillText(item.label, x, statsY + 38);
  });

  // 7. 底部极简落款（留足底部 > 110px 视觉呼吸净空）
  const footerY = 1332;
  ctx.fillStyle = 'rgba(154, 163, 178, 0.56)';
  ctx.font = `400 22px ${sansFont}`;
  ctx.fillText(
    isEn ? 'Privacy-first · Local only · Zero names stored here' : '本地私密记录 · 已隐藏全部敏感细节',
    W / 2,
    footerY
  );

  ctx.restore();

  return {
    width: W,
    height: H,
    quoteLinesCount: quoteLines.length,
    quoteBottomY,
    statsY,
    footerY,
    bottomMarginPx: H - footerY
  };
}
