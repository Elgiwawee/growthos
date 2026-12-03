'use client';

import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion } from '@/lib/hooks';

const DOT_FLOW_SPEED = 1.55;

export function AnimatedDotPattern({ color }: { color: string }) {
  const { ref: patternRef, inView } = useInView<HTMLDivElement>('100px');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const host = patternRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!host || !canvas || !context) return;

    let width = 0;
    let height = 0;
    let spacing = 24;
    let frame = 0;
    let lastDraw = 0;
    let running = false;
    let pixelRatio = 1;

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      const seconds = (time / 1000) * DOT_FLOW_SPEED;
      const columns = Math.ceil(width / spacing) + 2;
      const rows = Math.ceil(height / spacing) + 2;

      context.fillStyle = color;
      for (let row = 0; row < rows; row += 1) {
        const rowPhase = row * 0.28;
        const baseY = row * spacing - spacing;
        for (let column = 0; column < columns; column += 1) {
          const columnPhase = column * 0.13;
          const x =
            column * spacing -
            spacing +
            Math.sin(seconds * 0.72 + rowPhase + columnPhase) * 3.4;
          const y =
            baseY +
            Math.sin(seconds * 0.55 + rowPhase * 0.7 + columnPhase) * 1.6;
          const opacity =
            0.66 + (Math.sin(seconds * 0.48 + rowPhase + columnPhase * 1.5) + 1) * 0.12;

          context.globalAlpha = opacity;
          context.beginPath();
          context.arc(x, y, 2.25, 0, Math.PI * 2);
          context.fill();
        }
      }
      context.globalAlpha = 1;
    };

    const resize = () => {
      const bounds = host.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      spacing = width < 640 ? 18 : width < 1024 ? 21 : 24;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      draw(performance.now());
    };

    const animate = (time: number) => {
      if (!running) return;
      frame = window.requestAnimationFrame(animate);
      if (time - lastDraw < 40) return;
      lastDraw = time;
      draw(time);
    };

    const start = () => {
      if (running || !inView || reducedMotion || document.hidden) return;
      running = true;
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
  }, [color, inView, patternRef, reducedMotion]);

  return (
    <div
      ref={patternRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        style={{ opacity: 0.72 }}
      />
    </div>
  );
}
