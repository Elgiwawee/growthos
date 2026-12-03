import {
  clamp01,
  fillRound,
  PANEL_HEIGHT,
  PANEL_WIDTH,
  roundRect,
  text as drawText,
} from './panels';

export type StepDemoKind = 'step1' | 'step2' | 'step3' | 'step4';

/**
 * The complete interaction holds briefly before easing back to its ready state.
 */
export const STEP_SEQUENCE_SECONDS = 14;
export const STEP_COMPLETE_HOLD_SECONDS = 2.4;
export const STEP_RESET_SECONDS = 0.9;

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
  border: 'rgba(15, 35, 34, 0.12)',
  borderStrong: 'rgba(20, 181, 165, 0.42)',
  borderSlate: 'rgba(140, 184, 191, 0.7)',
  ink: '#0f2322',
  muted: '#3d5f5b',
  faint: '#6b8b87',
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
): number {
  const colors = TONES[tone];
  setFont(ctx, 13, 700);
  const width = ctx.measureText(label).width + 22;
  fillRound(ctx, x, y, width, 26, 13, colors.bg, colors.border, 1.2);
  drawText(ctx, label, x + width / 2, y + 18, {
    size: 13,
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
) {
  fillRound(ctx, x, y, width, height, 16, UI.card, UI.border, 1.5);
}

function drawProgressBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  ratio: number,
) {
  fillRound(ctx, x, y, width, height, height / 2, 'rgba(15, 35, 34, 0.09)');
  fillRound(ctx, x, y, Math.max(height, width * clamp01(ratio)), height, height / 2, UI.primary);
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
  ctx.strokeStyle = done ? UI.primary : 'rgba(15, 35, 34, 0.22)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  if (done) {
    ctx.beginPath();
    ctx.moveTo(x - radius * 0.42, y + 0.4);
    ctx.lineTo(x - radius * 0.1, y + radius * 0.35);
    ctx.lineTo(x + radius * 0.46, y - radius * 0.34);
    ctx.strokeStyle = UI.deep;
    ctx.lineWidth = 2;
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

/** Shared GrowthOS application chrome used by all four product views. */
function drawAppChrome(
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

  // Product top bar
  ctx.fillStyle = UI.card;
  ctx.fillRect(16, 16, PANEL_WIDTH - 32, 76);
  ctx.strokeStyle = UI.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(16, 92);
  ctx.lineTo(PANEL_WIDTH - 16, 92);
  ctx.stroke();

  // Wordmark is set as plain product text, not a recreated logo asset.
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

  // Content surface
  ctx.fillStyle = UI.canvas;
  ctx.fillRect(16, 92, PANEL_WIDTH - 32, PANEL_HEIGHT - 108);

  drawText(ctx, title, 56, 152, { size: 29, weight: 700, color: UI.ink });
  drawText(ctx, subtitle, 56, 181, { size: 16, weight: 500, color: UI.muted });
}

function drawFileChip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  width: number,
) {
  fillRound(ctx, x, y, width, 38, 11, UI.soft, UI.border, 1.2);
  drawDocumentIcon(ctx, x + 8, y + 5, 28);
  drawText(ctx, label, x + 44, y + 24, { size: 13, weight: 600, color: UI.ink });
}

function revealAmount(progress: number, start: number, end: number): number {
  const amount = clamp01((progress - start) / (end - start));
  return amount * amount * (3 - 2 * amount);
}

function drawWithReveal(
  ctx: CanvasRenderingContext2D,
  progress: number,
  start: number,
  end: number,
  paint: () => void,
) {
  const alpha = revealAmount(progress, start, end);
  if (alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha *= alpha;
  paint();
  ctx.restore();
}

/** Step 1 — Ask */
function drawStep1(ctx: CanvasRenderingContext2D, progress = 1) {
  drawAppChrome(
    ctx,
    'ask',
    'New request',
    'Tell GrowthOS what you want to achieve.',
  );

  drawCard(ctx, 56, 208, 912, 192);
  drawText(ctx, 'YOUR GOAL', 82, 240, { size: 13, weight: 700, color: UI.deep });

  const prompt =
    'Find 20 qualified prospects and identify why trial users drop off before day 7.';
  setFont(ctx, 22, 600);
  const typedCharacters = Math.floor(
    prompt.length * revealAmount(progress, 0.04, 0.4),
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
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cursorX, cursorY);
    ctx.lineTo(cursorX, cursorY + 22);
    ctx.stroke();
  }

  drawWithReveal(ctx, progress, 0.42, 0.49, () =>
    drawFileChip(ctx, 82, 344, 'Q3_Pipeline_Export.csv', 196),
  );
  drawWithReveal(ctx, progress, 0.5, 0.57, () =>
    drawFileChip(ctx, 288, 344, 'Onboarding_Notes.pdf', 184),
  );
  drawWithReveal(ctx, progress, 0.42, 0.49, () => {
    fillRound(ctx, 482, 344, 138, 38, 11, UI.card, UI.borderSlate, 1.2);
    drawText(ctx, '+ Add context', 551, 368, {
      size: 13,
      weight: 600,
      color: UI.deep,
      align: 'center',
    });
  });

  drawWithReveal(ctx, progress, 0.59, 0.63, () => {
    const pressed = progress >= 0.64 && progress < 0.68;
    fillRound(
      ctx,
      842,
      pressed ? 340 : 338,
      100,
      46,
      23,
      pressed ? UI.deep : UI.primary,
    );
    drawText(ctx, 'Send  →', 892, pressed ? 368 : 366, {
      size: 15,
      weight: 700,
      color: pressed ? UI.light : UI.ink,
      align: 'center',
    });
  });

  drawCard(ctx, 56, 420, 912, 176);

  drawWithReveal(ctx, progress, 0.68, 0.74, () => {
    ctx.beginPath();
    ctx.arc(82, 450, 5, 0, Math.PI * 2);
    ctx.fillStyle = UI.primary;
    ctx.fill();
    drawText(ctx, 'GrowthOS', 94, 455, { size: 17, weight: 700, color: UI.ink });
    drawPill(ctx, 'Starting point', 178, 438, 'opportunity');
  });

  const response =
    'Goal and 2 attachments received. Preparing your workspace:';
  const responseCharacters = Math.floor(
    response.length * revealAmount(progress, 0.7, 0.84),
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
    const start = 0.84 + index * 0.045;
    drawWithReveal(ctx, progress, start, start + 0.045, () => {
      ctx.beginPath();
      ctx.arc(88, 520 + index * 26, 3, 0, Math.PI * 2);
      ctx.fillStyle = UI.deep;
      ctx.fill();
      drawText(ctx, row, 102, 525 + index * 26, {
        size: 15.5,
        weight: 500,
        color: UI.ink,
      });
    });
  });

  ctx.restore();
}

/** Step 2 — Understand */
function drawStep2(ctx: CanvasRenderingContext2D, progress = 1) {
  drawAppChrome(
    ctx,
    'context',
    'Business context',
    'GrowthOS is organising what you shared into one workspace.',
  );

  drawCard(ctx, 56, 208, 356, 388);
  drawText(ctx, 'Sources', 80, 244, { size: 18, weight: 700, color: UI.ink });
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
    const start = 0.1 + index * 0.12;
    drawWithReveal(ctx, progress, start, start + 0.1, () => {
      drawDocumentIcon(ctx, 80, y, 30);
      drawText(ctx, source.name, 122, y + 17, { size: 15, weight: 600, color: UI.ink });
      drawText(ctx, source.meta, 122, y + 35, {
        size: 12.5,
        weight: 500,
        color: UI.muted,
      });
    });
    drawWithReveal(ctx, progress, start + 0.06, start + 0.14, () =>
      drawCheckCircle(ctx, 386, y + 15, 8, true),
    );
  });

  const readiness = 0.85 * revealAmount(progress, 0.42, 0.7);
  drawText(ctx, 'Context readiness', 80, 500, {
    size: 13,
    weight: 600,
    color: UI.muted,
  });
  drawProgressBar(ctx, 80, 514, 300, 8, readiness);
  drawWithReveal(ctx, progress, 0.72, 0.84, () =>
    drawText(ctx, 'Ready for analysis', 80, 548, {
      size: 13,
      weight: 600,
      color: UI.deep,
    }),
  );

  drawCard(ctx, 436, 208, 532, 388);
  drawText(ctx, 'What GrowthOS understands', 460, 244, {
    size: 18,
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
    const start = 0.34 + index * 0.13;
    drawWithReveal(ctx, progress, start, start + 0.1, () => {
      drawText(ctx, label, 460, y, { size: 12, weight: 700, color: UI.deep });
      drawText(ctx, value, 460, y + 25, { size: 17, weight: 500, color: UI.ink });
    });
  });

  drawWithReveal(ctx, progress, 0.87, 0.95, () =>
    drawPill(ctx, 'Saved to workspace', 460, 548, 'done'),
  );
  drawWithReveal(ctx, progress, 0.9, 0.98, () =>
    drawText(ctx, 'Ready when you are', 620, 566, {
      size: 13,
      weight: 500,
      color: UI.muted,
    }),
  );

  ctx.restore();
}

/** Step 3 — Intelligence */
function drawStep3(ctx: CanvasRenderingContext2D, progress = 1) {
  drawAppChrome(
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
    const start = 0.1 + index * 0.13;
    const rowProgress = revealAmount(progress, start, start + 0.15);
    drawWithReveal(ctx, progress, start, start + 0.15, () => {
      const rowAlpha = ctx.globalAlpha;
      drawText(ctx, indicator.label, 80, y, {
        size: 15.5,
        weight: 600,
        color: UI.ink,
      });

      for (let dot = 0; dot < 5; dot += 1) {
        const fill = clamp01(rowProgress * indicator.level - dot);
        ctx.beginPath();
        ctx.arc(250 + dot * 16, y - 5, 4, 0, Math.PI * 2);
        ctx.fillStyle = fill > 0 ? UI.deep : 'rgba(15, 35, 34, 0.12)';
        ctx.globalAlpha = rowAlpha * (fill > 0 ? fill : 1);
        ctx.fill();
        ctx.globalAlpha = rowAlpha;
      }

      drawPill(ctx, indicator.status, 360, y - 19, indicator.tone);
    });
  });

  drawCard(ctx, 510, 208, 458, 176);
  drawText(ctx, 'Primary growth gap', 534, 242, {
    size: 18,
    weight: 700,
    color: UI.ink,
  });
  drawWithReveal(ctx, progress, 0.48, 0.59, () =>
    drawText(ctx, 'Day-3 onboarding handoff', 534, 282, {
      size: 21,
      weight: 700,
      color: UI.ink,
    }),
  );
  drawWithReveal(ctx, progress, 0.58, 0.68, () =>
    drawText(ctx, 'No owner is assigned, so new trials', 534, 308, {
      size: 15.5,
      weight: 500,
      color: UI.muted,
    }),
  );
  drawWithReveal(ctx, progress, 0.62, 0.72, () =>
    drawText(ctx, 'stall before activation.', 534, 330, {
      size: 15.5,
      weight: 500,
      color: UI.muted,
    }),
  );
  drawWithReveal(ctx, progress, 0.69, 0.78, () =>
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
    const start = 0.73 + index * 0.08;
    drawWithReveal(ctx, progress, start, start + 0.1, () => {
      const pillWidth = drawPill(ctx, finding.type, 80, y, finding.tone);
      drawText(ctx, finding.title, 80 + pillWidth + 16, y + 18, {
        size: 15.5,
        weight: 600,
        color: UI.ink,
      });
      drawText(ctx, finding.status, 628, y + 18, {
        size: 12.5,
        weight: 600,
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
    const y = 476 + index * 34;
    drawText(ctx, label, 696, y, { size: 14, weight: 500, color: UI.muted });
    const count = Math.floor(
      Number(value) *
        revealAmount(progress, 0.32 + index * 0.18, 0.5 + index * 0.18),
    );
    drawText(ctx, String(count), 936, y, {
      size: 16,
      weight: 700,
      color: UI.deep,
      align: 'right',
    });
  });

  ctx.restore();
}

/** Step 4 — Execute */
function drawStep4(ctx: CanvasRenderingContext2D, progress = 1) {
  drawAppChrome(
    ctx,
    'execution',
    'Execution plan',
    'Move reviewed findings into tracked, approved work.',
  );

  drawCard(ctx, 56, 208, 912, 64);
  drawText(ctx, 'Plan progress', 80, 234, { size: 13, weight: 600, color: UI.muted });
  const completedSteps = Math.floor(2 * revealAmount(progress, 0.12, 0.58));
  drawText(ctx, `${completedSteps} of 4 steps complete`, 80, 256, {
    size: 17,
    weight: 700,
    color: UI.ink,
  });
  drawProgressBar(
    ctx,
    280,
    236,
    300,
    8,
    0.5 * revealAmount(progress, 0.12, 0.58),
  );
  drawText(ctx, 'Next review · this week', 944, 244, {
    size: 13,
    weight: 500,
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
    const start = 0.14 + index * 0.12;
    const statusProgress = revealAmount(progress, start + 0.07, start + 0.19);
    const status = statusProgress >= 1 ? task.status : 'Queued';
    const tone = statusProgress >= 1 ? task.tone : 'muted';
    drawWithReveal(ctx, progress, start, start + 0.1, () => {
      drawCheckCircle(ctx, 86, y + 16, 8, task.done && statusProgress >= 1);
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

  drawWithReveal(ctx, progress, 0.86, 0.96, () => {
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

  drawCard(ctx, 680, 288, 288, 308);
  drawWithReveal(ctx, progress, 0.56, 0.66, () =>
    drawText(ctx, 'Approval required', 704, 320, {
      size: 18,
      weight: 700,
      color: UI.ink,
    }),
  );
  drawWithReveal(ctx, progress, 0.62, 0.7, () =>
    drawPill(ctx, 'Human review', 704, 334, 'review'),
  );
  drawWithReveal(ctx, progress, 0.68, 0.75, () =>
    drawText(ctx, 'RECOMMENDED NEXT STEP', 704, 378, {
      size: 11.5,
      weight: 700,
      color: UI.deep,
    }),
  );
  drawWithReveal(ctx, progress, 0.73, 0.8, () =>
    drawText(ctx, 'Send prospect outreach', 704, 402, {
      size: 19,
      weight: 700,
      color: UI.ink,
    }),
  );
  drawWithReveal(ctx, progress, 0.77, 0.84, () => {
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
  drawWithReveal(ctx, progress, 0.82, 0.89, () => {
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
  drawWithReveal(ctx, progress, 0.86, 0.94, () => {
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
  drawWithReveal(ctx, progress, 0.92, 0.98, () =>
    drawText(ctx, 'No external action has run.', 704, 586, {
      size: 11.5,
      weight: 500,
      color: UI.faint,
    }),
  );

  ctx.restore();
}

export const stepDrawers: Record<
  StepDemoKind,
  {
    draw: (ctx: CanvasRenderingContext2D) => void;
    drawAtProgress: (ctx: CanvasRenderingContext2D, progress: number) => void;
    cardBg: string;
  }
> = {
  step1: { draw: drawStep1, drawAtProgress: drawStep1, cardBg: '#14b5a5' },
  step2: { draw: drawStep2, drawAtProgress: drawStep2, cardBg: '#b4ede7' },
  step3: { draw: drawStep3, drawAtProgress: drawStep3, cardBg: '#1b7068' },
  step4: { draw: drawStep4, drawAtProgress: drawStep4, cardBg: '#8cb8bf' },
};

export { PANEL_WIDTH, PANEL_HEIGHT };
