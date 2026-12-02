'use client';

import { useEffect, useRef, useState } from 'react';

/** True when the visitor has asked the operating system to reduce motion. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const listener = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', listener);
    return () => query.removeEventListener('change', listener);
  }, []);

  return reduced;
}

/** True while the element is within (or near) the viewport. */
export function useInView<T extends Element>(rootMargin = '220px') {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setInView(entry.isIntersecting);
      },
      { rootMargin, threshold: 0.01 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin]);

  return { ref, inView };
}

/** True once the viewport is at least the given width. Starts false for SSR. */
export function useMinWidth(px: number): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const query = window.matchMedia(`(min-width: ${px}px)`);
    setMatches(query.matches);
    const listener = (event: MediaQueryListEvent) => setMatches(event.matches);
    query.addEventListener('change', listener);
    return () => query.removeEventListener('change', listener);
  }, [px]);

  return matches;
}

let cachedWebGLSupport: boolean | null = null;

export function useWebGLSupport(): boolean {
  const [supported, setSupported] = useState(cachedWebGLSupport ?? false);

  useEffect(() => {
    if (cachedWebGLSupport !== null) {
      setSupported(cachedWebGLSupport);
      return;
    }

    let result = false;
    try {
      const canvas = document.createElement('canvas');
      const context = (canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
      result = Boolean(context);
      // Release the probe context immediately; the result is cached for later mounts.
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      result = false;
    }

    cachedWebGLSupport = result;
    setSupported(result);
  }, []);

  return supported;
}

export type QualityTier = 'low' | 'medium' | 'high';

function readQualityTier(): QualityTier {
  const width = window.innerWidth;
  const cores = navigator.hardwareConcurrency ?? 4;
  const dpr = window.devicePixelRatio ?? 1;
  if (width < 640 || cores <= 4) return dpr > 2.5 ? 'low' : 'medium';
  if (width < 1280 || cores <= 8) return 'medium';
  return 'high';
}

/** Cheap, deterministic quality tier from viewport, pixel ratio and core count. */
export function useQualityTier(): QualityTier {
  const [tier, setTier] = useState<QualityTier>('medium');

  useEffect(() => {
    let frame = 0;

    const update = () => {
      setTier(readQualityTier());
    };

    const onResize = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };

    update();
    window.addEventListener('resize', onResize);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return tier;
}
