'use client';

import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion } from '@/lib/hooks';

interface GridWaveDotsProps {
  /** Dot colour (hex). */
  color: string;
  /** Grid spacing in CSS px between dot centres. Default 32 for clear gaps. */
  spacing?: number;
  /** Dot radius in CSS px. Default 2 (4px diameter). */
  radius?: number;
  /** Base opacity 0..1. */
  opacity?: number;
  /** Rightward speed in px/sec. Positive = moves right, wraps back to left. */
  speed?: number;
  /** Extra CSS class for the wrapper (e.g. masking). */
  className?: string;
}

/**
 * Small, evenly-spaced dot grid that drifts forward to the right — matching the
 * trybounty.ai hero/CTA background pattern.
 *
 * Each row translates rightward at `speed` px/sec, wrapping around when it
 * leaves the canvas edge. Rows are staggered slightly so the grid reads as a
 * gentle travelling wave rather than a static lattice. The canvas fills its
 * host section completely on both desktop and mobile.
 */
export function GridWaveDots({
  color,
  spacing = 32,
  radius = 2,
  opacity = 0.45,
  speed = 45,
  className = '',
}: GridWaveDotsProps) {
  const { ref: hostRef, inView } = useInView<HTMLDivElement>('120px');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!host || !canvas || !context) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let running = false;
    let elapsed = 0;
    let lastTime = 0;
    let pixelRatio = 1;

    const draw = (t: number) => {
      context.clearRect(0, 0, width, height);
      if (width === 0 || height === 0) return;

      const cols = Math.ceil(width / spacing) + 2;
      const rows = Math.ceil(height / spacing) + 1;

      // Per-row phase so adjacent rows drift at slightly different positions
      // (creates the gentle travelling-wave look without any left-right oscillation)
      const rowPhase = (row: number) => (row * spacing) / 2;

      context.fillStyle = color;
      context.globalAlpha = opacity;

      for (let row = 0; row < rows; row += 1) {
        const y = row * spacing + spacing / 2;
        const offset = (t * speed + rowPhase(row)) % spacing;

        for (let col = -1; col < cols; col += 1) {
          const x = col * spacing + offset;
          if (x < -radius - 2 || x > width + radius + 2) continue;

          context.beginPath();
          context.arc(x, y, radius, 0, Math.PI * 2);
          context.fill();
        }
      }
      context.globalAlpha = 1;
    };

    const resize = () => {
      const bounds = host.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      draw(elapsed);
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
      elapsed += dt;
      draw(elapsed);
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
  }, [color, spacing, radius, opacity, speed, inView, reducedMotion, hostRef]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

export default GridWaveDots;