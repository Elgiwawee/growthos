'use client';

import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion } from '@/lib/hooks';

interface FlowStream {
  /** Initial normalised progress along the forward flow axis (0..1) */
  u0: number;
  /** Initial perpendicular lane coordinate (0..1) */
  v0: number;
  /** Forward travel speed in px/sec (always strictly positive) */
  speed: number;
  /** Secondary cross-current wave amplitude */
  waveAmp: number;
  /** Spatial frequency along travel path */
  waveFreq: number;
  /** Phase offset for organic harmonic variation */
  phase: number;
  /** Leader dot radius */
  radius: number;
  /** Base opacity */
  alpha: number;
  /** Trailing follower count along the exact same flow trajectory */
  trailCount: number;
  /** Spacing between trailing follower dots */
  trailGap: number;
}

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createStreams(count: number, variant: 'hero' | 'cta'): FlowStream[] {
  const streams: FlowStream[] = [];
  for (let i = 0; i < count; i += 1) {
    const r1 = seededUnit(i * 5 + 1);
    const r2 = seededUnit(i * 5 + 2);
    const r3 = seededUnit(i * 5 + 3);
    const r4 = seededUnit(i * 7 + 4);
    const tier = i % 3; // 0 = foreground express stream, 1 = mid stream, 2 = ambient current
    const speedBoost = variant === 'cta' ? 1.15 : 1;

    streams.push({
      u0: r1,
      v0: (i + r2 * 0.85) / count,
      speed:
        (tier === 0 ? 58 + r3 * 28 : tier === 1 ? 38 + r3 * 18 : 22 + r3 * 12) * speedBoost,
      waveAmp: tier === 0 ? 14 + r4 * 12 : tier === 1 ? 10 + r4 * 10 : 6 + r4 * 8,
      waveFreq: 0.0042 + r3 * 0.0028,
      phase: r4 * Math.PI * 2,
      radius:
        (tier === 0 ? 2.65 : tier === 1 ? 2.05 : 1.5) * (variant === 'cta' ? 1.18 : 1),
      alpha: tier === 0 ? 0.92 : tier === 1 ? 0.68 : 0.45,
      trailCount: tier === 0 ? 3 : tier === 1 ? 2 : 1,
      trailGap: tier === 0 ? 15 : tier === 1 ? 13 : 11,
    });
  }
  return streams;
}

/**
 * Evaluates a smooth continuous-flow position along a forward diagonal current.
 * Every dot and its trailing followers share the same spatial curve, ensuring
 * zero reversal, zero oscillation back-and-forth, and seamless edge wrapping.
 */
function sampleFlowPosition(
  dist: number,
  laneOffset: number,
  wrapW: number,
  wrapH: number,
  margin: number,
  stream: FlowStream,
  dirX: number,
  dirY: number,
  perpX: number,
  perpY: number,
) {
  // Smooth spatially-coherent current wave + subtle per-stream harmonic
  const macroWave = Math.sin(dist * 0.0026 + laneOffset * 0.012) * 14;
  const localWave = Math.sin(dist * stream.waveFreq + stream.phase) * stream.waveAmp;
  const offset = macroWave + localWave;

  const rawX = dist * dirX + laneOffset * perpX + offset * perpX;
  const rawY = dist * dirY + laneOffset * perpY + offset * perpY;

  const x = (((rawX % wrapW) + wrapW) % wrapW) - margin;
  const y = (((rawY % wrapH) + wrapH) % wrapH) - margin;
  return { x, y };
}

export function AnimatedDotPattern({
  color,
  variant = 'hero',
}: {
  color: string;
  variant?: 'hero' | 'cta';
}) {
  const { ref: patternRef, inView } = useInView<HTMLDivElement>('120px');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const host = patternRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!host || !canvas || !context) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let lastTime = 0;
    let running = false;
    let pixelRatio = 1;
    let elapsedSeconds = 0;
    let streams: FlowStream[] = [];

    // Consistent forward diagonal direction (~21 deg downward-right current)
    const angle = variant === 'cta' ? 0.32 : 0.36;
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    const perpX = -dirY;
    const perpY = dirX;

    const draw = (seconds: number) => {
      context.clearRect(0, 0, width, height);
      if (width === 0 || height === 0) return;

      const margin = 56;
      const wrapW = width + margin * 2;
      const wrapH = height + margin * 2;
      const span = Math.hypot(wrapW, wrapH);
      const edgeFade = 36;

      context.fillStyle = color;

      for (let i = 0; i < streams.length; i += 1) {
        const s = streams[i];
        const headDist = s.u0 * span + seconds * s.speed;
        const laneOffset = s.v0 * span;

        for (let tIdx = 0; tIdx <= s.trailCount; tIdx += 1) {
          const dist = headDist - tIdx * s.trailGap;
          const { x, y } = sampleFlowPosition(
            dist,
            laneOffset,
            wrapW,
            wrapH,
            margin,
            s,
            dirX,
            dirY,
            perpX,
            perpY,
          );

          if (x < -8 || x > width + 8 || y < -8 || y > height + 8) continue;

          // Gentle fade near canvas edges so wrapped dots enter and exit seamlessly
          const edgeAlpha = Math.min(
            1,
            Math.max(0, Math.min(x + 8, width + 8 - x, y + 8, height + 8 - y) / edgeFade),
          );
          const trailDecay = tIdx === 0 ? 1 : Math.max(0.24, 1 - tIdx * 0.27);
          const shimmer = 0.9 + 0.1 * Math.sin(seconds * 1.6 + s.phase - tIdx * 0.45);
          context.globalAlpha = s.alpha * trailDecay * shimmer * edgeAlpha;

          const r = s.radius * (tIdx === 0 ? 1 : Math.max(0.5, 1 - tIdx * 0.17));
          context.beginPath();
          context.arc(x, y, r, 0, Math.PI * 2);
          context.fill();
        }
      }
      context.globalAlpha = 1;
    };

    const resize = () => {
      const bounds = host.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const count =
        variant === 'cta'
          ? width < 640
            ? 64
            : 112
          : width < 640
            ? 62
            : width < 1024
              ? 96
              : 132;
      streams = createStreams(count, variant);
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      draw(elapsedSeconds);
    };

    const animate = (now: number) => {
      if (!running) return;
      frame = window.requestAnimationFrame(animate);
      if (!lastTime) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsedSeconds += dt;
      draw(elapsedSeconds);
    };

    const start = () => {
      if (running || !inView || reducedMotion || document.hidden) return;
      running = true;
      lastTime = 0;
      frame = window.requestAnimationFrame(animate);
    };

    const stop = () => {
      running = false;
      window.cancelAnimationFrame(frame);
    };

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    document.addEventListener('visibilitychange', onVisibilityChange);
    start();

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.width = 0;
      canvas.height = 0;
    };
  }, [color, inView, patternRef, reducedMotion, variant]);

  return (
    <div
      ref={patternRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        variant === 'cta' ? 'cta-dots-mask' : ''
      }`}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        style={{ opacity: variant === 'cta' ? 0.88 : 0.82 }}
      />
    </div>
  );
}
