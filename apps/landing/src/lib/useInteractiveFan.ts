'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEventHandler,
  type PointerEventHandler,
  type WheelEventHandler,
} from 'react';

interface UseInteractiveFanOptions {
  count: number;
  initialIndex: number;
  active: boolean;
  reduced: boolean;
  intervalMs?: number;
}

function wrapIndex(index: number, count: number): number {
  return ((index % count) + count) % count;
}

export function useInteractiveFan({
  count,
  initialIndex,
  active,
  reduced,
  intervalMs = 6500,
}: UseInteractiveFanOptions) {
  const [selectedIndex, setSelectedIndex] = useState(() => wrapIndex(initialIndex, count));
  const [dragging, setDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const dragOffsetRef = useRef(0);
  const interactionRef = useRef(false);
  const pointerRef = useRef<{ id: number; startX: number; moved: boolean } | null>(null);
  const wheelDeltaRef = useRef(0);
  const interactionTimerRef = useRef<number | null>(null);
  const wheelTimerRef = useRef<number | null>(null);

  const pauseAfterInteraction = useCallback((delay = 1000) => {
    interactionRef.current = true;
    setInteractionPaused(true);
    if (interactionTimerRef.current !== null) {
      window.clearTimeout(interactionTimerRef.current);
    }
    interactionTimerRef.current = window.setTimeout(() => {
      interactionRef.current = false;
      setInteractionPaused(false);
      interactionTimerRef.current = null;
    }, delay);
  }, []);

  const stopInteractionTimer = useCallback(() => {
    if (interactionTimerRef.current !== null) {
      window.clearTimeout(interactionTimerRef.current);
      interactionTimerRef.current = null;
    }
  }, []);

  const selectIndex = useCallback(
    (index: number) => {
      setSelectedIndex(wrapIndex(index, count));
      pauseAfterInteraction();
    },
    [count, pauseAfterInteraction],
  );

  const stepBy = useCallback(
    (steps: number) => {
      setSelectedIndex((previous) => wrapIndex(previous + steps, count));
      pauseAfterInteraction();
    },
    [count, pauseAfterInteraction],
  );

  const onPointerDown: PointerEventHandler<HTMLElement> = useCallback(
    (event) => {
      if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;

      stopInteractionTimer();
      interactionRef.current = true;
      setInteractionPaused(true);
      pointerRef.current = { id: event.pointerId, startX: event.clientX, moved: false };
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [stopInteractionTimer],
  );

  const onPointerMove: PointerEventHandler<HTMLElement> = useCallback((event) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.id !== event.pointerId) return;

    const delta = event.clientX - pointer.startX;
    if (Math.abs(delta) > 8) pointer.moved = true;

    const boundedDelta = Math.max(
      -event.currentTarget.clientWidth * 0.3,
      Math.min(event.currentTarget.clientWidth * 0.3, delta),
    );
    setDragOffset(boundedDelta);
    dragOffsetRef.current = boundedDelta / 220;
  }, []);

  const onPointerUp: PointerEventHandler<HTMLElement> = useCallback(
    (event) => {
      const pointer = pointerRef.current;
      if (!pointer || pointer.id !== event.pointerId) return;

      const delta = event.clientX - pointer.startX;
      pointerRef.current = null;
      setDragging(false);
      setDragOffset(0);
      dragOffsetRef.current = 0;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }

      const threshold = Math.max(40, event.currentTarget.clientWidth * 0.12);
      if (pointer.moved && Math.abs(delta) >= threshold) {
        const steps = Math.min(count - 1, Math.max(1, Math.round(Math.abs(delta) / threshold)));
        setSelectedIndex((previous) => wrapIndex(previous + (delta < 0 ? steps : -steps), count));
      }
      pauseAfterInteraction();
    },
    [count, pauseAfterInteraction],
  );

  const onPointerCancel: PointerEventHandler<HTMLElement> = useCallback(
    (event) => {
      const pointer = pointerRef.current;
      if (!pointer || pointer.id !== event.pointerId) return;

      pointerRef.current = null;
      setDragging(false);
      setDragOffset(0);
      dragOffsetRef.current = 0;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      pauseAfterInteraction(700);
    },
    [pauseAfterInteraction],
  );

  const onWheel: WheelEventHandler<HTMLElement> = useCallback(
    (event) => {
      const delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY) * 0.6
          ? event.deltaX
          : event.shiftKey
            ? event.deltaY
            : 0;
      if (!delta) return;

      event.preventDefault();
      wheelDeltaRef.current += delta;
      const threshold = Math.max(44, event.currentTarget.clientWidth * 0.12);
      const steps = Math.trunc(wheelDeltaRef.current / threshold);
      if (steps !== 0) {
        wheelDeltaRef.current -= steps * threshold;
        stepBy(steps);
      }

      if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = window.setTimeout(() => {
        wheelDeltaRef.current = 0;
        wheelTimerRef.current = null;
      }, 180);
    },
    [stepBy],
  );

  const onKeyDown: KeyboardEventHandler<HTMLElement> = useCallback(
    (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepBy(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepBy(1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        selectIndex(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        selectIndex(count - 1);
      }
    },
    [count, selectIndex, stepBy],
  );

  useEffect(() => {
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener('visibilitychange', updateVisibility);
    return () => document.removeEventListener('visibilitychange', updateVisibility);
  }, []);

  useEffect(() => {
    if (reduced || !active || !pageVisible || dragging || interactionPaused) return;

    const timer = window.setTimeout(() => {
      if (!interactionRef.current) {
        setSelectedIndex((previous) => wrapIndex(previous + 1, count));
      }
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [active, count, dragging, interactionPaused, intervalMs, pageVisible, reduced, selectedIndex]);

  useEffect(() => {
    return () => {
      stopInteractionTimer();
      if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
    };
  }, [stopInteractionTimer]);

  return {
    selectedIndex,
    dragging,
    dragOffset,
    dragOffsetRef,
    selectIndex,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    onWheel,
    onKeyDown,
  };
}
