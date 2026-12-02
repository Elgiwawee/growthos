/** Small Canvas 2D toolkit for the illustrative product panels. */

export const PANEL_WIDTH = 1024;
export const PANEL_HEIGHT = 640;

export const palette = {
  bg: '#081e1c',
  panel: '#0c2926',
  panelRaised: '#10332f',
  line: 'rgba(180, 237, 231, 0.14)',
  lineStrong: 'rgba(180, 237, 231, 0.26)',
  text: '#eaf8f6',
  muted: '#9fc4bf',
  faint: '#6f9994',
  primary: '#14b5a5',
  mist: '#b4ede7',
  deep: '#1b7068',
  amber: '#f4c15d',
  danger: '#f28b82',
};

export const font = (weight: number, size: number) =>
  `${weight} ${size}px Inter, "Segoe UI", system-ui, -apple-system, sans-serif`;

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function progress(time: number, start: number, duration: number): number {
  return clamp01((time - start) / duration);
}

export function easeOut(value: number): number {
  const clamped = clamp01(value);
  return 1 - (1 - clamped) ** 3;
}

export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

export function fillRound(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  fill: string,
  stroke?: string,
  lineWidth = 1,
): void {
  roundRect(ctx, x, y, width, height, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function text(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  options: {
    size?: number;
    weight?: number;
    color?: string;
    align?: CanvasTextAlign;
    family?: string;
  } = {},
): void {
  const { size = 18, weight = 400, color = palette.text, align = 'left', family } = options;
  ctx.font = family ?? font(weight, size);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

export function pill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  options: { tone?: 'primary' | 'mist' | 'amber' | 'muted' | 'danger'; size?: number } = {},
): number {
  const { tone = 'primary', size = 14 } = options;
  const colors = {
    primary: { fg: '#14b5a5', bg: 'rgba(20,181,165,0.14)', border: 'rgba(20,181,165,0.45)' },
    mist: { fg: '#b4ede7', bg: 'rgba(180,237,231,0.10)', border: 'rgba(180,237,231,0.35)' },
    amber: { fg: '#f4c15d', bg: 'rgba(244,193,93,0.12)', border: 'rgba(244,193,93,0.4)' },
    muted: { fg: '#9fc4bf', bg: 'rgba(180,237,231,0.06)', border: 'rgba(180,237,231,0.2)' },
    danger: { fg: '#f28b82', bg: 'rgba(242,139,130,0.12)', border: 'rgba(242,139,130,0.4)' },
  }[tone];
  ctx.font = font(600, size);
  const width = ctx.measureText(label).width + 26;
  fillRound(ctx, x, y - size - 4, width, size + 14, 20, colors.bg, colors.border);
  text(ctx, label, x + 13, y + 3, { size, weight: 600, color: colors.fg, family: font(600, size) });
  return width;
}

export function drawShell(
  ctx: CanvasRenderingContext2D,
  options: { title: string; subtitle: string; badge?: string; badgeTone?: 'primary' | 'mist' },
): void {
  ctx.clearRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
  fillRound(ctx, 0, 0, PANEL_WIDTH, PANEL_HEIGHT, 28, palette.bg, palette.line, 1.5);
  fillRound(ctx, 0, 0, PANEL_WIDTH, 108, 28, 'rgba(16,51,47,0.9)');
  ctx.fillStyle = 'rgba(16,51,47,0.9)';
  ctx.fillRect(0, 80, PANEL_WIDTH, 28);
  ctx.strokeStyle = palette.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 108);
  ctx.lineTo(PANEL_WIDTH, 108);
  ctx.stroke();

  ['#f28b82', '#f4c15d', '#14b5a5'].forEach((color, index) => {
    ctx.beginPath();
    ctx.arc(38 + index * 20, 34, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.75;
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  text(ctx, options.title, 48, 74, { size: 27, weight: 600 });
  text(ctx, options.subtitle, 48, 100, { size: 15, color: palette.muted });

  pill(ctx, PANEL_WIDTH - 220, 66, options.badge ?? 'Illustrative', {
    tone: options.badgeTone ?? 'mist',
    size: 13,
  });
}

export function drawBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  ratio: number,
  color = palette.primary,
  track = 'rgba(180,237,231,0.10)',
): void {
  fillRound(ctx, x, y, width, height, height / 2, track);
  fillRound(ctx, x, y, Math.max(height, width * clamp01(ratio)), height, height / 2, color);
}

export function drawCheck(ctx: CanvasRenderingContext2D, x: number, y: number, radius = 12): void {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20,181,165,0.16)';
  ctx.fill();
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - radius * 0.42, y + 0.5);
  ctx.lineTo(x - radius * 0.1, y + radius * 0.36);
  ctx.lineTo(x + radius * 0.46, y - radius * 0.34);
  ctx.strokeStyle = palette.mist;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function drawSparkline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  values: number[],
  reveal = 1,
  color = palette.primary,
): void {
  const points = values.map((value, index) => ({
    x: x + (index / Math.max(1, values.length - 1)) * width,
    y: y + height - value * height,
  }));
  const count = Math.max(2, Math.floor(points.length * clamp01(reveal)));
  ctx.beginPath();
  points.slice(0, count).forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  const last = points[count - 1];
  ctx.beginPath();
  ctx.arc(last.x, last.y, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = palette.mist;
  ctx.fill();
}
