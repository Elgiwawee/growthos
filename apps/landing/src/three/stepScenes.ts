import {
  clamp01,
  fillRound,
  PANEL_HEIGHT,
  PANEL_WIDTH,
  roundRect,
  text as drawText,
} from './panels';

export type StepDemoKind = 'step1' | 'step2' | 'step3' | 'step4';
export type StepDemoLayout = 'desktop' | 'mobile';

export const MOBILE_PANEL_WIDTH = 520;
export const MOBILE_PANEL_HEIGHT = 608;

/**
 * Crisp, energetic walkthrough pacing with a short hold before smooth reset.
 */
export const STEP_SEQUENCE_SECONDS = 5.4;
export const STEP_COMPLETE_HOLD_SECONDS = 1.6;
export const STEP_RESET_SECONDS = 0.45;

export function getStepLoopProgress(elapsed: number): number {
  const cycle =
    STEP_SEQUENCE_SECONDS + STEP_COMPLETE_HOLD_SECONDS + STEP_RESET_SECONDS;
  const cycleTime = ((elapsed % cycle) + cycle) % cycle;

  if (cycleTime < STEP_SEQUENCE_SECONDS) {
    return cycleTime / STEP_SEQUENCE_SECONDS;
  }
  if (cycleTime < STEP_SEQUENCE_SECONDS + STEP_COMPLETE_HOLD_SECONDS) {
    return 1;
  }

  const reset = clamp01(
    (cycleTime - STEP_SEQUENCE_SECONDS - STEP_COMPLETE_HOLD_SECONDS) /
      STEP_RESET_SECONDS,
  );
  const easedReset = reset * reset * (3 - 2 * reset);
  return 1 - easedReset;
}

const FONT = 'Inter, "Segoe UI", system-ui, -apple-system, sans-serif';

const UI = {
  card: '#ffffff',
  canvas: '#f5faf9',
  soft: '#f2faf9',
  mint: '#e4f7f4',
  slateSoft: '#eaf4f5',
  border: 'rgba(15, 35, 34, 0.14)',
  borderStrong: 'rgba(20, 181, 165, 0.48)',
  borderSlate: 'rgba(140, 184, 191, 0.78)',
  ink: '#0f2322',
  muted: '#1e423e',
  faint: '#355c57',
  primary: '#14b5a5',
  deep: '#1b7068',
  mist: '#b4ede7',
  slate: '#8cb8bf',
  light: '#f4fbfa',
};

type NavId = 'ask' | 'context' | 'intelligence' | 'execution';
type Tone = 'done' | 'progress' | 'review' | 'muted' | 'gap' | 'opportunity';

const NAV: Array<{ id: NavId; label: string }> = [
  { id: 'ask', label: 'Ask' },
  { id: 'context', label: 'Context' },
  { id: 'intelligence', label: 'Intelligence' },
  { id: 'execution', label: 'Execution' },
];

const TONES: Record<Tone, { bg: string; border: string; text: string }> = {
  done: { bg: UI.mint, border: UI.borderStrong, text: UI.deep },
  progress: { bg: UI.slateSoft, border: UI.borderSlate, text: UI.deep },
  review: { bg: UI.card, border: UI.borderSlate, text: UI.deep },
  muted: { bg: UI.soft, border: UI.border, text: UI.faint },
  gap: { bg: UI.deep, border: UI.deep, text: UI.light },
  opportunity: { bg: UI.mint, border: UI.borderStrong, text: UI.deep },
};

function setFont(ctx: CanvasRenderingContext2D, size: number, weight = 500) {
  ctx.font = `${weight} ${size}px ${FONT}`;
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  tone: Tone = 'muted',
  fontSize = 13,
  height = 26,
): number {
  const colors = TONES[tone];
  setFont(ctx, fontSize, 700);
  const padX = Math.round(fontSize * 0.9);
  const width = ctx.measureText(label).width + padX * 2;
  fillRound(ctx, x, y, width, height, height / 2, colors.bg, colors.border, 1.3);
  drawText(ctx, label, x + width / 2, y + height / 2 + fontSize * 0.35, {
    size: fontSize,
    weight: 700,
    color: colors.text,
    align: 'center',
  });
  return width;
}

function drawCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  stroke = UI.border,
) {
  fillRound(ctx, x, y, width, height, 16, UI.card, stroke, 1.5);
}

function drawProgressBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  ratio: number,
) {
  fillRound(ctx, x, y, width, height, height / 2, 'rgba(15, 35, 34, 0.1)');
  fillRound(
    ctx,
    x,
    y,
    Math.max(height, width * clamp01(ratio)),
    height,
    height / 2,
    UI.primary,
  );
}

function drawCheckCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  done: boolean,
) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = done ? UI.mint : UI.card;
  ctx.fill();
  ctx.strokeStyle = done ? UI.primary : 'rgba(15, 35, 34, 0.25)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  if (done) {
    ctx.beginPath();
    ctx.moveTo(x - radius * 0.42, y + 0.4);
    ctx.lineTo(x - radius * 0.1, y + radius * 0.35);
    ctx.lineTo(x + radius * 0.46, y - radius * 0.34);
    ctx.strokeStyle = UI.deep;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawDocumentIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size = 30,
) {
  fillRound(ctx, x, y, size, size, 8, UI.soft, UI.border, 1.2);
  ctx.strokeStyle = UI.deep;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + size * 0.3, y + size * 0.36);
  ctx.lineTo(x + size * 0.68, y + size * 0.36);
  ctx.moveTo(x + size * 0.3, y + size * 0.54);
  ctx.lineTo(x + size * 0.62, y + size * 0.54);
  ctx.moveTo(x + size * 0.3, y + size * 0.72);
  ctx.lineTo(x + size * 0.52, y + size * 0.72);
  ctx.stroke();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  value: string,
  maxWidth: number,
): string[] {
  const words = value.split(' ');
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const candidate = (line + ' ' + word).trim();
    if (!line || ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function revealAmount(progress: number, start: number, end: number): number {
  const amount = clamp01((progress - start) / Math.max(0.001, end - start));
  return 1 - (1 - amount) ** 3;
}

function drawWithSlide(
  ctx: CanvasRenderingContext2D,
  progress: number,
  start: number,
  end: number,
  offsetY: number,
  paint: () => void,
) {
  const t = revealAmount(progress, start, end);
  if (t <= 0) return;

  ctx.save();
  ctx.globalAlpha *= t;
  ctx.translate(0, (1 - t) * offsetY);
  paint();
  ctx.restore();
}

function drawFileChip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  width: number,
  height = 38,
  fontSize = 13,
) {
  fillRound(ctx, x, y, width, height, 11, UI.soft, UI.border, 1.2);
  drawDocumentIcon(ctx, x + 7, y + Math.round((height - 26) / 2), 26);
  drawText(ctx, label, x + 40, y + Math.round(height / 2 + fontSize * 0.36), {
    size: fontSize,
    weight: 600,
    color: UI.ink,
  });
}

/** Shared GrowthOS desktop chrome (1024x640). */
function drawDesktopChrome(
  ctx: CanvasRenderingContext2D,
  active: NavId,
  title: string,
  subtitle: string,
) {
  ctx.clearRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
  fillRound(ctx, 16, 16, PANEL_WIDTH - 32, PANEL_HEIGHT - 32, 26, UI.card, UI.border, 2);

  ctx.save();
  roundRect(ctx, 16, 16, PANEL_WIDTH - 32, PANEL_HEIGHT - 32, 26);
  ctx.clip();

  ctx.fillStyle = UI.card;
  ctx.fillRect(16, 16, PANEL_WIDTH - 32, 76);
  ctx.strokeStyle = UI.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(16, 92);
  ctx.lineTo(PANEL_WIDTH - 16, 92);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(46, 54, 6, 0, Math.PI * 2);
  ctx.fillStyle = UI.primary;
  ctx.fill();
  drawText(ctx, 'GrowthOS', 62, 61, { size: 23, weight: 700, color: UI.ink });

  let navX = 256;
  for (const item of NAV) {
    setFont(ctx, 17, 600);
    const textWidth = ctx.measureText(item.label).width;
    const pillWidth = textWidth + 28;
    const isActive = item.id === active;

    if (isActive) {
      fillRound(ctx, navX, 36, pillWidth, 34, 17, UI.mint, UI.borderStrong, 1.2);
    }
    drawText(ctx, item.label, navX + 14, 58, {
      size: 17,
      weight: 600,
      color: isActive ? UI.deep : UI.muted,
    });
    navX += pillWidth + 10;
  }

  ctx.beginPath();
  ctx.arc(972, 54, 15, 0, Math.PI * 2);
  ctx.fillStyle = UI.slateSoft;
  ctx.fill();
  ctx.strokeStyle = UI.borderSlate;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(972, 50, 4, 0, Math.PI * 2);
  ctx.fillStyle = UI.deep;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(972, 64, 7, Math.PI, 0);
  ctx.fillStyle = UI.deep;
  ctx.fill();

  ctx.fillStyle = UI.canvas;
  ctx.fillRect(16, 92, PANEL_WIDTH - 32, PANEL_HEIGHT - 108);

  drawText(ctx, title, 56, 152, { size: 29, weight: 700, color: UI.ink });
  drawText(ctx, subtitle, 56, 181, { size: 16, weight: 500, color: UI.muted });
}

/** Shared GrowthOS mobile chrome (520x608) with large legible typography. */
function drawMobileChrome(
  ctx: CanvasRenderingContext2D,
  active: NavId,
  title: string,
  subtitle: string,
) {
  ctx.clearRect(0, 0, MOBILE_PANEL_WIDTH, MOBILE_PANEL_HEIGHT);
  fillRound(
    ctx,
    8,
    8,
    MOBILE_PANEL_WIDTH - 16,
    MOBILE_PANEL_HEIGHT - 16,
    24,
    UI.card,
    UI.border,
    2,
  );

  ctx.save();
  roundRect(ctx, 8, 8, MOBILE_PANEL_WIDTH - 16, MOBILE_PANEL_HEIGHT - 16, 24);
  ctx.clip();

  // Top bar
  ctx.fillStyle = UI.card;
  ctx.fillRect(8, 8, MOBILE_PANEL_WIDTH - 16, 58);
  ctx.strokeStyle = UI.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(8, 66);
  ctx.lineTo(MOBILE_PANEL_WIDTH - 8, 66);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(32, 37, 6, 0, Math.PI * 2);
  ctx.fillStyle = UI.primary;
  ctx.fill();
  drawText(ctx, 'GrowthOS', 48, 44, { size: 21, weight: 700, color: UI.ink });

  const activeNav = NAV.find((item) => item.id === active);
  if (activeNav) {
    drawPill(ctx, activeNav.label, MOBILE_PANEL_WIDTH - 168, 22, 'done', 15, 30);
  }

  // Content area
  ctx.fillStyle = UI.canvas;
  ctx.fillRect(8, 66, MOBILE_PANEL_WIDTH - 16, MOBILE_PANEL_HEIGHT - 74);

  drawText(ctx, title, 28, 108, { size: 26, weight: 700, color: UI.ink });
  drawText(ctx, subtitle, 28, 134, { size: 17, weight: 500, color: UI.muted });
}

/** Step 1 — Ask (Desktop) */
function drawStep1Desktop(ctx: CanvasRenderingContext2D, progress = 1) {
  drawDesktopChrome(
    ctx,
    'ask',
    'New request',
    'Tell GrowthOS what you want to achieve.',
  );

  drawCard(ctx, 56, 208, 912, 192);
  drawText(ctx, 'YOUR GOAL', 82, 240, { size: 13.5, weight: 700, color: UI.deep });

  const prompt =
    'Find 20 qualified prospects and identify why trial users drop off before day 7.';
  setFont(ctx, 22, 600);
  const typedCharacters = Math.floor(
    prompt.length * revealAmount(progress, 0.0, 0.34),
  );
  const typedPrompt = prompt.slice(0, typedCharacters);
  const promptLines = wrapLines(ctx, typedPrompt, 780);
  promptLines.slice(0, 2).forEach((line, index) => {
    drawText(ctx, line, 82, 282 + index * 31, { size: 22, weight: 600, color: UI.ink });
  });

  if (typedCharacters > 0 && typedCharacters < prompt.length) {
    const lastLine = promptLines[promptLines.length - 1] ?? '';
    const cursorX = 82 + ctx.measureText(lastLine).width + 2;
    const cursorY = 266 + (promptLines.length - 1) * 31;
    ctx.strokeStyle = UI.primary;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cursorX, cursorY);
    ctx.lineTo(cursorX, cursorY + 22);
    ctx.stroke();
  }

  drawWithSlide(ctx, progress, 0.24, 0.38, 10, () =>
    drawFileChip(ctx, 82, 344, 'Q3_Pipeline_Export.csv', 198),
  );
  drawWithSlide(ctx, progress, 0.3, 0.44, 10, () =>
    drawFileChip(ctx, 290, 344, 'Onboarding_Notes.pdf', 188),
  );
  drawWithSlide(ctx, progress, 0.34, 0.46, 10, () => {
    fillRound(ctx, 488, 344, 138, 38, 11, UI.card, UI.borderSlate, 1.2);
    drawText(ctx, '+ Add context', 557, 368, {
      size: 13,
      weight: 600,
      color: UI.deep,
      align: 'center',
    });
  });

  drawWithSlide(ctx, progress, 0.38, 0.48, 8, () => {
    const pressed = progress >= 0.49 && progress < 0.56;
    fillRound(
      ctx,
      838,
      pressed ? 340 : 338,
      104,
      46,
      23,
      pressed ? UI.deep : UI.primary,
    );
    drawText(ctx, pressed ? 'Sent  ✓' : 'Send  →', 890, pressed ? 368 : 366, {
      size: 15,
      weight: 700,
      color: pressed ? UI.light : UI.ink,
      align: 'center',
    });
  });

  drawCard(
    ctx,
    56,
    420,
    912,
    176,
    progress >= 0.52 ? UI.borderStrong : UI.border,
  );

  drawWithSlide(ctx, progress, 0.5, 0.62, 8, () => {
    ctx.beginPath();
    ctx.arc(82, 450, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = UI.primary;
    ctx.fill();
    drawText(ctx, 'GrowthOS', 95, 455, { size: 17, weight: 700, color: UI.ink });
    drawPill(ctx, 'Starting point', 182, 437, 'opportunity');
  });

  const response = 'Goal and 2 attachments received. Preparing your workspace:';
  const responseCharacters = Math.floor(
    response.length * revealAmount(progress, 0.54, 0.68),
  );
  drawText(ctx, response.slice(0, responseCharacters), 82, 489, {
    size: 16,
    weight: 500,
    color: UI.muted,
  });

  const rows = [
    'Structure the pipeline export against your target criteria',
    'Map onboarding drop-off signals from the notes',
    'Prepare opportunities and growth gaps for your review',
  ];
  rows.forEach((row, index) => {
    const start = 0.66 + index * 0.08;
    drawWithSlide(ctx, progress, start, start + 0.09, 10, () => {
      ctx.beginPath();
      ctx.arc(88, 520 + index * 26, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = UI.deep;
      ctx.fill();
      drawText(ctx, row, 104, 525 + index * 26, {
        size: 15.5,
        weight: 600,
        color: UI.ink,
      });
    });
  });

  ctx.restore();
}

/** Step 1 — Ask (Mobile 520x608) */
function drawStep1Mobile(ctx: CanvasRenderingContext2D, progress = 1) {
  drawMobileChrome(ctx, 'ask', 'New request', 'Tell GrowthOS what you want to achieve.');

  drawCard(ctx, 28, 154, 464, 224);
  drawText(ctx, 'YOUR GOAL', 48, 186, { size: 16, weight: 700, color: UI.deep });

  const prompt =
    'Find 20 prospects & spot why trial users drop off before day 7.';
  setFont(ctx, 23, 600);
  const typedChars = Math.floor(prompt.length * revealAmount(progress, 0.0, 0.34));
  const promptLines = wrapLines(ctx, prompt.slice(0, typedChars), 424);
  promptLines.slice(0, 3).forEach((line, index) => {
    drawText(ctx, line, 48, 222 + index * 32, { size: 23, weight: 600, color: UI.ink });
  });

  if (typedChars > 0 && typedChars < prompt.length) {
    const lastIdx = Math.max(0, promptLines.length - 1);
    const lastLine = promptLines[lastIdx] ?? '';
    const cursorX = 48 + ctx.measureText(lastLine).width + 3;
    const cursorY = 202 + lastIdx * 32;
    ctx.strokeStyle = UI.primary;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cursorX, cursorY);
    ctx.lineTo(cursorX, cursorY + 24);
    ctx.stroke();
  }

  drawWithSlide(ctx, progress, 0.24, 0.38, 10, () => {
    drawFileChip(ctx, 48, 322, 'Pipeline.csv', 152, 40, 15);
    drawFileChip(ctx, 210, 322, 'Notes.pdf', 136, 40, 15);
  });

  drawWithSlide(ctx, progress, 0.38, 0.48, 8, () => {
    const pressed = progress >= 0.49 && progress < 0.56;
    fillRound(ctx, 362, 320, 112, 44, 22, pressed ? UI.deep : UI.primary);
    drawText(ctx, pressed ? 'Sent ✓' : 'Send →', 418, 348, {
      size: 16.5,
      weight: 700,
      color: pressed ? UI.light : UI.ink,
      align: 'center',
    });
  });

  drawCard(ctx, 28, 394, 464, 186, progress >= 0.52 ? UI.borderStrong : UI.border);
  drawWithSlide(ctx, progress, 0.5, 0.62, 10, () => {
    ctx.beginPath();
    ctx.arc(52, 424, 6, 0, Math.PI * 2);
    ctx.fillStyle = UI.primary;
    ctx.fill();
    drawText(ctx, 'GrowthOS', 68, 431, { size: 19, weight: 700, color: UI.ink });
    drawPill(ctx, 'Starting point', 172, 410, 'opportunity', 14, 28);
  });

  const rows = [
    'Structure pipeline vs. target criteria',
    'Map onboarding drop-off signals',
    'Prepare findings for your approval',
  ];
  rows.forEach((row, index) => {
    const start = 0.62 + index * 0.09;
    drawWithSlide(ctx, progress, start, start + 0.1, 10, () => {
      drawCheckCircle(ctx, 56, 466 + index * 36, 9, true);
      drawText(ctx, row, 76, 472 + index * 36, {
        size: 18,
        weight: 600,
        color: UI.ink,
      });
    });
  });

  ctx.restore();
}

/** Step 2 — Understand (Desktop) */
function drawStep2Desktop(ctx: CanvasRenderingContext2D, progress = 1) {
  drawDesktopChrome(
    ctx,
    'context',
    'Business context',
    'GrowthOS is organising what you shared into one workspace.',
  );

  drawCard(ctx, 56, 208, 356, 388);
  drawText(ctx, 'Sources', 80, 244, { size: 18.5, weight: 700, color: UI.ink });
  drawText(ctx, 'Two files and a workspace profile', 80, 268, {
    size: 13.5,
    weight: 500,
    color: UI.muted,
  });

  const sources = [
    { name: 'Q3_Pipeline_Export.csv', meta: 'Structured · indexed' },
    { name: 'Onboarding_Notes.pdf', meta: 'Indexed · 4 pages' },
    { name: 'Workspace profile', meta: 'Saved · business context' },
  ];

  sources.forEach((source, index) => {
    const y = 292 + index * 58;
    const start = 0.04 + index * 0.09;
    drawWithSlide(ctx, progress, start, start + 0.1, 10, () => {
      drawDocumentIcon(ctx, 80, y, 30);
      drawText(ctx, source.name, 122, y + 17, { size: 15, weight: 600, color: UI.ink });
      drawText(ctx, source.meta, 122, y + 35, {
        size: 12.5,
        weight: 500,
        color: UI.muted,
      });
    });
    drawWithSlide(ctx, progress, start + 0.06, start + 0.16, 4, () =>
      drawCheckCircle(ctx, 386, y + 15, 8.5, true),
    );
  });

  const readiness = 0.88 * revealAmount(progress, 0.16, 0.56);
  drawText(ctx, 'Context readiness', 80, 500, {
    size: 13,
    weight: 600,
    color: UI.muted,
  });
  drawProgressBar(ctx, 80, 514, 300, 9, readiness);
  drawWithSlide(ctx, progress, 0.52, 0.65, 6, () =>
    drawText(ctx, 'Ready for analysis', 80, 550, {
      size: 13.5,
      weight: 700,
      color: UI.deep,
    }),
  );

  drawCard(ctx, 436, 208, 532, 388, progress >= 0.72 ? UI.borderStrong : UI.border);
  drawText(ctx, 'What GrowthOS understands', 460, 244, {
    size: 18.5,
    weight: 700,
    color: UI.ink,
  });
  drawText(ctx, 'Extracted from your request and sources', 460, 268, {
    size: 13.5,
    weight: 500,
    color: UI.muted,
  });

  const context = [
    ['GOAL', 'Qualified prospects and earlier trial activation'],
    ['AUDIENCE', 'B2B teams evaluating onboarding'],
    ['SIGNALS', 'Day-7 drop-off · unowned day-3 handoff'],
    ['OPEN QUESTION', 'Who should own the day-3 handoff?'],
  ];

  context.forEach(([label, value], index) => {
    const y = 306 + index * 64;
    const start = 0.24 + index * 0.12;
    drawWithSlide(ctx, progress, start, start + 0.12, 12, () => {
      drawText(ctx, label, 460, y, { size: 12, weight: 700, color: UI.deep });
      drawText(ctx, value, 460, y + 25, { size: 17, weight: 600, color: UI.ink });
    });
  });

  drawWithSlide(ctx, progress, 0.74, 0.86, 8, () =>
    drawPill(ctx, 'Saved to workspace', 460, 548, 'done'),
  );
  drawWithSlide(ctx, progress, 0.8, 0.9, 8, () =>
    drawText(ctx, 'Ready when you are', 626, 566, {
      size: 13.5,
      weight: 600,
      color: UI.muted,
    }),
  );

  ctx.restore();
}

/** Step 2 — Understand (Mobile 520x608) */
function drawStep2Mobile(ctx: CanvasRenderingContext2D, progress = 1) {
  drawMobileChrome(ctx, 'context', 'Business context', 'Sources organised into your workspace.');

  drawCard(ctx, 28, 154, 464, 184);
  drawText(ctx, 'Sources linked', 48, 186, { size: 19, weight: 700, color: UI.ink });

  const sources = ['Q3_Pipeline_Export.csv', 'Onboarding_Notes.pdf', 'Workspace profile'];
  sources.forEach((name, index) => {
    const y = 204 + index * 36;
    const start = 0.04 + index * 0.09;
    drawWithSlide(ctx, progress, start, start + 0.1, 8, () => {
      drawCheckCircle(ctx, 58, y + 10, 9, true);
      drawText(ctx, name, 78, y + 16, { size: 18, weight: 600, color: UI.ink });
    });
  });

  const readiness = 0.9 * revealAmount(progress, 0.18, 0.55);
  drawProgressBar(ctx, 48, 314, 424, 9, readiness);

  drawCard(ctx, 28, 352, 464, 228, progress >= 0.72 ? UI.borderStrong : UI.border);
  drawText(ctx, 'What GrowthOS understands', 48, 384, { size: 19, weight: 700, color: UI.ink });

  const items = [
    ['GOAL', 'Qualified prospects & earlier activation'],
    ['SIGNALS', 'Day-7 drop-off · unowned day-3 handoff'],
    ['NEXT QUESTION', 'Who owns the day-3 handoff?'],
  ];
  items.forEach(([label, value], index) => {
    const y = 416 + index * 46;
    const start = 0.28 + index * 0.13;
    drawWithSlide(ctx, progress, start, start + 0.12, 10, () => {
      drawText(ctx, label, 48, y, { size: 13.5, weight: 700, color: UI.deep });
      drawText(ctx, value, 48, y + 22, { size: 17.5, weight: 600, color: UI.ink });
    });
  });

  drawWithSlide(ctx, progress, 0.72, 0.86, 8, () =>
    drawPill(ctx, 'Saved to workspace ✓', 48, 540, 'done', 14, 28),
  );

  ctx.restore();
}

/** Step 3 — Intelligence (Desktop) */
function drawStep3Desktop(ctx: CanvasRenderingContext2D, progress = 1) {
  drawDesktopChrome(
    ctx,
    'intelligence',
    'Intelligence',
    'Business overview, opportunities and growth gaps.',
  );

  drawCard(ctx, 56, 208, 430, 176);
  drawText(ctx, 'Performance indicators', 80, 242, {
    size: 18,
    weight: 700,
    color: UI.ink,
  });

  const indicators: Array<{ label: string; status: string; tone: Tone; level: number }> = [
    { label: 'Pipeline coverage', status: 'Needs focus', tone: 'progress', level: 2 },
    { label: 'Trial activation', status: 'Gap', tone: 'gap', level: 1 },
    { label: 'Follow-through', status: 'Steady', tone: 'done', level: 3 },
  ];

  indicators.forEach((indicator, index) => {
    const y = 284 + index * 42;
    const start = 0.04 + index * 0.1;
    const rowProgress = revealAmount(progress, start, start + 0.16);
    drawWithSlide(ctx, progress, start, start + 0.14, 8, () => {
      const rowAlpha = ctx.globalAlpha;
      drawText(ctx, indicator.label, 80, y, {
        size: 15.5,
        weight: 600,
        color: UI.ink,
      });

      for (let dot = 0; dot < 5; dot += 1) {
        const fill = clamp01(rowProgress * indicator.level - dot);
        ctx.beginPath();
        ctx.arc(250 + dot * 16, y - 5, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = fill > 0 ? UI.deep : 'rgba(15, 35, 34, 0.14)';
        ctx.globalAlpha = rowAlpha * (fill > 0 ? fill : 1);
        ctx.fill();
        ctx.globalAlpha = rowAlpha;
      }

      drawPill(ctx, indicator.status, 360, y - 19, indicator.tone);
    });
  });

  drawCard(ctx, 510, 208, 458, 176, progress >= 0.42 ? UI.borderStrong : UI.border);
  drawText(ctx, 'Primary growth gap', 534, 242, {
    size: 18,
    weight: 700,
    color: UI.ink,
  });
  drawWithSlide(ctx, progress, 0.28, 0.42, 10, () =>
    drawText(ctx, 'Day-3 onboarding handoff', 534, 282, {
      size: 21,
      weight: 700,
      color: UI.ink,
    }),
  );
  drawWithSlide(ctx, progress, 0.36, 0.5, 8, () => {
    drawText(ctx, 'No owner is assigned, so new trials', 534, 308, {
      size: 15.5,
      weight: 500,
      color: UI.muted,
    });
    drawText(ctx, 'stall before activation.', 534, 330, {
      size: 15.5,
      weight: 500,
      color: UI.muted,
    });
  });
  drawWithSlide(ctx, progress, 0.46, 0.58, 6, () =>
    drawPill(ctx, 'Needs review', 534, 348, 'review'),
  );

  drawCard(ctx, 56, 404, 596, 192);
  drawText(ctx, 'Findings & opportunities', 80, 438, {
    size: 18,
    weight: 700,
    color: UI.ink,
  });

  const findings: Array<{ type: string; tone: Tone; title: string; status: string }> = [
    {
      type: 'Gap',
      tone: 'gap',
      title: 'Onboarding handoff has no owner',
      status: 'Review',
    },
    {
      type: 'Gap',
      tone: 'gap',
      title: 'Day-2 trial check-in is not scheduled',
      status: 'Review',
    },
    {
      type: 'Opportunity',
      tone: 'opportunity',
      title: 'Re-engage the stalled trial cohort',
      status: 'Prepared',
    },
  ];

  findings.forEach((finding, index) => {
    const y = 458 + index * 46;
    const start = 0.52 + index * 0.11;
    drawWithSlide(ctx, progress, start, start + 0.12, 10, () => {
      const pillWidth = drawPill(ctx, finding.type, 80, y, finding.tone);
      drawText(ctx, finding.title, 80 + pillWidth + 16, y + 18, {
        size: 15.5,
        weight: 600,
        color: UI.ink,
      });
      drawText(ctx, finding.status, 628, y + 18, {
        size: 13,
        weight: 700,
        color: UI.deep,
        align: 'right',
      });
    });
  });

  drawCard(ctx, 672, 404, 296, 192);
  drawText(ctx, 'Business overview', 696, 438, {
    size: 18,
    weight: 700,
    color: UI.ink,
  });

  const signals = [
    ['Sources linked', '2'],
    ['Findings open', '3'],
    ['Awaiting review', '1'],
  ];
  signals.forEach(([label, value], index) => {
    const y = 478 + index * 35;
    drawText(ctx, label, 696, y, { size: 14.5, weight: 500, color: UI.muted });
    const count = Math.round(
      Number(value) * revealAmount(progress, 0.16 + index * 0.14, 0.42 + index * 0.14),
    );
    drawText(ctx, String(count), 936, y, {
      size: 17,
      weight: 700,
      color: UI.deep,
      align: 'right',
    });
  });

  ctx.restore();
}

/** Step 3 — Intelligence (Mobile 520x608) */
function drawStep3Mobile(ctx: CanvasRenderingContext2D, progress = 1) {
  drawMobileChrome(
    ctx,
    'intelligence',
    'Intelligence',
    'Opportunities & growth gaps diagnosed.',
  );

  drawCard(ctx, 28, 154, 464, 146);
  drawText(ctx, 'Performance indicators', 48, 184, { size: 18.5, weight: 700, color: UI.ink });

  const indicators: Array<{ label: string; status: string; tone: Tone }> = [
    { label: 'Pipeline coverage', status: 'Needs focus', tone: 'progress' },
    { label: 'Trial activation', status: 'Gap', tone: 'gap' },
    { label: 'Follow-through', status: 'Steady', tone: 'done' },
  ];
  indicators.forEach((item, index) => {
    const y = 216 + index * 32;
    const start = 0.04 + index * 0.1;
    drawWithSlide(ctx, progress, start, start + 0.12, 8, () => {
      drawText(ctx, item.label, 48, y, { size: 17.5, weight: 600, color: UI.ink });
      drawPill(ctx, item.status, 344, y - 18, item.tone, 13.5, 25);
    });
  });

  drawCard(ctx, 28, 314, 464, 130, progress >= 0.4 ? UI.borderStrong : UI.border);
  drawText(ctx, 'PRIMARY GROWTH GAP', 48, 344, { size: 14, weight: 700, color: UI.deep });
  drawWithSlide(ctx, progress, 0.28, 0.42, 10, () => {
    drawText(ctx, 'Day-3 onboarding handoff', 48, 376, { size: 22, weight: 700, color: UI.ink });
    drawText(ctx, 'No owner assigned — new trials stall early.', 48, 404, {
      size: 16.5,
      weight: 500,
      color: UI.muted,
    });
    drawPill(ctx, 'Needs review', 48, 414, 'review', 13, 24);
  });

  drawCard(ctx, 28, 458, 464, 122);
  drawText(ctx, 'Top findings', 48, 488, { size: 18.5, weight: 700, color: UI.ink });
  drawWithSlide(ctx, progress, 0.56, 0.72, 10, () => {
    const w1 = drawPill(ctx, 'Gap', 48, 500, 'gap', 13.5, 26);
    drawText(ctx, 'Unowned onboarding handoff', 48 + w1 + 12, 518, {
      size: 17,
      weight: 600,
      color: UI.ink,
    });
  });
  drawWithSlide(ctx, progress, 0.68, 0.84, 10, () => {
    const w2 = drawPill(ctx, 'Opportunity', 48, 536, 'opportunity', 13.5, 26);
    drawText(ctx, 'Re-engage stalled trial cohort', 48 + w2 + 12, 554, {
      size: 17,
      weight: 600,
      color: UI.ink,
    });
  });

  ctx.restore();
}

/** Step 4 — Execute (Desktop) */
function drawStep4Desktop(ctx: CanvasRenderingContext2D, progress = 1) {
  drawDesktopChrome(
    ctx,
    'execution',
    'Execution plan',
    'Move reviewed findings into tracked, approved work.',
  );

  drawCard(ctx, 56, 208, 912, 64);
  drawText(ctx, 'Plan progress', 80, 234, { size: 13, weight: 600, color: UI.muted });
  const completedSteps = Math.round(2 * revealAmount(progress, 0.08, 0.45));
  drawText(ctx, `${completedSteps} of 4 steps complete`, 80, 256, {
    size: 17,
    weight: 700,
    color: UI.ink,
  });
  drawProgressBar(ctx, 280, 236, 300, 9, 0.5 * revealAmount(progress, 0.08, 0.45));
  drawText(ctx, 'Next review · this week', 944, 244, {
    size: 13.5,
    weight: 600,
    color: UI.muted,
    align: 'right',
  });

  drawCard(ctx, 56, 288, 600, 236);
  drawText(ctx, 'Prioritised tasks', 80, 320, {
    size: 18,
    weight: 700,
    color: UI.ink,
  });

  const tasks: Array<{
    title: string;
    meta: string;
    status: string;
    tone: Tone;
    done: boolean;
  }> = [
    {
      title: 'Assign onboarding owner',
      meta: 'Due today · internal task',
      status: 'Done',
      tone: 'done',
      done: true,
    },
    {
      title: 'Draft day-2 trial check-in',
      meta: 'Due tomorrow · internal draft',
      status: 'In progress',
      tone: 'progress',
      done: false,
    },
    {
      title: 'Send prospect outreach',
      meta: 'Consequential · external',
      status: 'Approval',
      tone: 'review',
      done: false,
    },
    {
      title: 'Update CRM sequence',
      meta: 'Blocked until approval',
      status: 'Paused',
      tone: 'muted',
      done: false,
    },
  ];

  tasks.forEach((task, index) => {
    const y = 344 + index * 44;
    const start = 0.06 + index * 0.1;
    const statusProgress = revealAmount(progress, start + 0.06, start + 0.18);
    const status = statusProgress >= 1 ? task.status : 'Queued';
    const tone = statusProgress >= 1 ? task.tone : 'muted';
    drawWithSlide(ctx, progress, start, start + 0.1, 8, () => {
      drawCheckCircle(ctx, 86, y + 16, 8.5, task.done && statusProgress >= 1);
      drawText(ctx, task.title, 106, y + 14, {
        size: 15.5,
        weight: 600,
        color: UI.ink,
      });
      drawText(ctx, task.meta, 106, y + 32, {
        size: 12.5,
        weight: 500,
        color: UI.muted,
      });
      drawPill(ctx, status, 544, y + 4, tone);
    });
  });

  drawWithSlide(ctx, progress, 0.72, 0.86, 10, () => {
    drawCard(ctx, 56, 536, 600, 60);
    drawText(ctx, 'Outcome tracking', 80, 560, {
      size: 13,
      weight: 700,
      color: UI.deep,
    });
    drawText(ctx, 'Baseline captured · measurement starts after approval', 80, 580, {
      size: 14.5,
      weight: 500,
      color: UI.muted,
    });
    drawText(ctx, 'Open report  →', 636, 568, {
      size: 13,
      weight: 700,
      color: UI.deep,
      align: 'right',
    });
  });

  drawCard(ctx, 680, 288, 288, 308, progress >= 0.25 ? UI.borderStrong : UI.border);
  drawWithSlide(ctx, progress, 0.16, 0.3, 8, () =>
    drawText(ctx, 'Approval required', 704, 320, {
      size: 18,
      weight: 700,
      color: UI.ink,
    }),
  );
  drawWithSlide(ctx, progress, 0.22, 0.36, 8, () =>
    drawPill(ctx, 'Human review', 704, 334, 'review'),
  );
  drawWithSlide(ctx, progress, 0.28, 0.42, 8, () =>
    drawText(ctx, 'RECOMMENDED NEXT STEP', 704, 378, {
      size: 11.5,
      weight: 700,
      color: UI.deep,
    }),
  );
  drawWithSlide(ctx, progress, 0.34, 0.48, 8, () =>
    drawText(ctx, 'Send prospect outreach', 704, 402, {
      size: 19,
      weight: 700,
      color: UI.ink,
    }),
  );
  drawWithSlide(ctx, progress, 0.4, 0.54, 8, () => {
    drawText(ctx, 'This will contact prospects.', 704, 424, {
      size: 14.5,
      weight: 500,
      color: UI.muted,
    });
    drawText(ctx, 'GrowthOS will not send until', 704, 444, {
      size: 14.5,
      weight: 500,
      color: UI.muted,
    });
    drawText(ctx, 'you approve it.', 704, 464, {
      size: 14.5,
      weight: 500,
      color: UI.muted,
    });
  });
  drawWithSlide(ctx, progress, 0.48, 0.62, 8, () => {
    ctx.strokeStyle = UI.border;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(704, 482);
    ctx.lineTo(944, 482);
    ctx.stroke();

    drawText(ctx, 'Recorded in the audit trail', 704, 506, {
      size: 12.5,
      weight: 500,
      color: UI.faint,
    });
  });
  drawWithSlide(ctx, progress, 0.54, 0.7, 8, () => {
    fillRound(ctx, 704, 524, 110, 42, 21, UI.primary);
    drawText(ctx, 'Approve', 759, 551, {
      size: 14,
      weight: 700,
      color: UI.ink,
      align: 'center',
    });
    fillRound(ctx, 826, 524, 110, 42, 21, UI.card, UI.borderSlate, 1.4);
    drawText(ctx, 'Review', 881, 551, {
      size: 14,
      weight: 700,
      color: UI.deep,
      align: 'center',
    });
  });
  drawWithSlide(ctx, progress, 0.78, 0.9, 6, () =>
    drawText(ctx, 'No external action has run.', 704, 586, {
      size: 11.5,
      weight: 500,
      color: UI.faint,
    }),
  );

  ctx.restore();
}

/** Step 4 — Execute (Mobile 520x608) */
function drawStep4Mobile(ctx: CanvasRenderingContext2D, progress = 1) {
  drawMobileChrome(ctx, 'execution', 'Execution plan', 'Tracked tasks & human approval.');

  drawCard(ctx, 28, 154, 464, 72);
  const completedSteps = Math.round(2 * revealAmount(progress, 0.08, 0.45));
  drawText(ctx, `Plan progress · ${completedSteps} of 4 complete`, 48, 184, {
    size: 17.5,
    weight: 700,
    color: UI.ink,
  });
  drawProgressBar(ctx, 48, 198, 424, 9, 0.5 * revealAmount(progress, 0.08, 0.45));

  drawCard(ctx, 28, 240, 464, 156);
  drawText(ctx, 'Prioritised tasks', 48, 270, { size: 18.5, weight: 700, color: UI.ink });

  const tasks: Array<{ title: string; status: string; tone: Tone; done: boolean }> = [
    { title: 'Assign onboarding owner', status: 'Done', tone: 'done', done: true },
    { title: 'Draft day-2 check-in', status: 'In progress', tone: 'progress', done: false },
    { title: 'Send prospect outreach', status: 'Approval', tone: 'review', done: false },
  ];
  tasks.forEach((task, index) => {
    const y = 300 + index * 34;
    const start = 0.08 + index * 0.1;
    const statusDone = revealAmount(progress, start + 0.06, start + 0.18) >= 1;
    drawWithSlide(ctx, progress, start, start + 0.1, 8, () => {
      drawCheckCircle(ctx, 58, y - 4, 8.5, task.done && statusDone);
      drawText(ctx, task.title, 76, y + 2, { size: 17, weight: 600, color: UI.ink });
      drawPill(
        ctx,
        statusDone ? task.status : 'Queued',
        366,
        y - 16,
        statusDone ? task.tone : 'muted',
        13,
        25,
      );
    });
  });

  drawCard(ctx, 28, 410, 464, 170, progress >= 0.25 ? UI.borderStrong : UI.border);
  drawWithSlide(ctx, progress, 0.18, 0.34, 10, () => {
    drawText(ctx, 'APPROVAL REQUIRED', 48, 440, { size: 14, weight: 700, color: UI.deep });
    drawPill(ctx, 'Human review', 340, 422, 'review', 13, 25);
    drawText(ctx, 'Send prospect outreach', 48, 474, {
      size: 21.5,
      weight: 700,
      color: UI.ink,
    });
    drawText(ctx, 'Paused until you confirm external outreach.', 48, 502, {
      size: 16.5,
      weight: 500,
      color: UI.muted,
    });
  });
  drawWithSlide(ctx, progress, 0.36, 0.56, 8, () => {
    fillRound(ctx, 48, 520, 148, 42, 21, UI.primary);
    drawText(ctx, 'Approve', 122, 547, {
      size: 16,
      weight: 700,
      color: UI.ink,
      align: 'center',
    });
    fillRound(ctx, 210, 520, 132, 42, 21, UI.card, UI.borderSlate, 1.5);
    drawText(ctx, 'Review', 276, 547, {
      size: 16,
      weight: 700,
      color: UI.deep,
      align: 'center',
    });
  });

  ctx.restore();
}

function drawStep(
  kind: StepDemoKind,
  ctx: CanvasRenderingContext2D,
  progress = 1,
  layout: StepDemoLayout = 'desktop',
) {
  if (layout === 'mobile') {
    if (kind === 'step1') drawStep1Mobile(ctx, progress);
    else if (kind === 'step2') drawStep2Mobile(ctx, progress);
    else if (kind === 'step3') drawStep3Mobile(ctx, progress);
    else drawStep4Mobile(ctx, progress);
    return;
  }

  if (kind === 'step1') drawStep1Desktop(ctx, progress);
  else if (kind === 'step2') drawStep2Desktop(ctx, progress);
  else if (kind === 'step3') drawStep3Desktop(ctx, progress);
  else drawStep4Desktop(ctx, progress);
}

export const stepDrawers: Record<
  StepDemoKind,
  {
    draw: (ctx: CanvasRenderingContext2D) => void;
    drawAtProgress: (
      ctx: CanvasRenderingContext2D,
      progress: number,
      layout?: StepDemoLayout,
    ) => void;
    cardBg: string;
  }
> = {
  step1: {
    draw: (ctx) => drawStep('step1', ctx, 1, 'desktop'),
    drawAtProgress: (ctx, p, layout = 'desktop') => drawStep('step1', ctx, p, layout),
    cardBg: '#14b5a5',
  },
  step2: {
    draw: (ctx) => drawStep('step2', ctx, 1, 'desktop'),
    drawAtProgress: (ctx, p, layout = 'desktop') => drawStep('step2', ctx, p, layout),
    cardBg: '#b4ede7',
  },
  step3: {
    draw: (ctx) => drawStep('step3', ctx, 1, 'desktop'),
    drawAtProgress: (ctx, p, layout = 'desktop') => drawStep('step3', ctx, p, layout),
    cardBg: '#1b7068',
  },
  step4: {
    draw: (ctx) => drawStep('step4', ctx, 1, 'desktop'),
    drawAtProgress: (ctx, p, layout = 'desktop') => drawStep('step4', ctx, p, layout),
    cardBg: '#8cb8bf',
  },
};

export { PANEL_WIDTH, PANEL_HEIGHT };
