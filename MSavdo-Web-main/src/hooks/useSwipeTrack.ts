import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';

type Direction = -1 | 1;

interface DragState {
  id: number;
  x: number;
  y: number;
  time: number;
  width: number;
  active: boolean;
}

const SETTLE_MS = 380;

function reducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Drives a three-slide carousel track (previous, current, next).
 * The track follows the finger or mouse, then springs to the neighbour or back.
 * Works with pointer events, so touch screens and desktop mice behave the same.
 */
export function useSwipeTrack(count: number, onStep: (direction: Direction) => void, edgeGuard = 24) {
  const [offset, setOffset] = useState(0);
  const [settling, setSettling] = useState<Direction | 0 | null>(null);
  const drag = useRef<DragState | null>(null);
  const suppressClick = useRef(false);
  const settleTimer = useRef<number | undefined>(undefined);
  const onStepRef = useRef(onStep);
  onStepRef.current = onStep;

  useEffect(() => () => window.clearTimeout(settleTimer.current), []);

  const animateTo = useCallback((direction: Direction | 0) => {
    if (direction !== 0 && reducedMotion()) {
      setOffset(0);
      onStepRef.current(direction);
      return;
    }
    setSettling(direction);
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      if (direction !== 0) onStepRef.current(direction);
      setSettling(null);
      setOffset(0);
    }, SETTLE_MS);
  }, []);

  const step = useCallback((direction: Direction) => {
    if (count < 2 || settling !== null) return;
    animateTo(direction);
  }, [animateTo, count, settling]);

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (count < 2 || settling !== null) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if ((event.target as HTMLElement).closest('button, a, iframe, video, input, select, textarea')) return;
    // Leave the screen edge free for the "swipe from the edge to close" gesture.
    if (event.pointerType === 'touch' && event.clientX <= edgeGuard) return;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
      width: event.currentTarget.clientWidth || 1,
      active: false,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    if (!state.active) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dx) <= Math.abs(dy)) {
        drag.current = null;
        return;
      }
      state.active = true;
      try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* ignore */ }
    }
    setOffset(dx);
  };

  const finish = (event: React.PointerEvent<HTMLElement>, cancelled: boolean) => {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    drag.current = null;
    if (!state.active) return;
    suppressClick.current = true;
    window.setTimeout(() => { suppressClick.current = false; }, 0);
    const dx = event.clientX - state.x;
    const velocity = dx / Math.max(1, performance.now() - state.time);
    const passed = !cancelled && (Math.abs(dx) > state.width * 0.18 || (Math.abs(velocity) > 0.45 && Math.abs(dx) > 24));
    animateTo(passed ? (dx < 0 ? 1 : -1) : 0);
  };

  const translate = settling === null
    ? `translate3d(calc(-100% + ${offset}px), 0, 0)`
    : `translate3d(${settling === 1 ? '-200%' : settling === -1 ? '0%' : '-100%'}, 0, 0)`;

  return {
    step,
    isDragging: offset !== 0 && settling === null,
    trackProps: {
      className: `photo-track${settling !== null ? ' is-settling' : ''}`,
      style: { transform: translate } as React.CSSProperties,
    },
    viewportProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (event: React.PointerEvent<HTMLElement>) => finish(event, false),
      onPointerCancel: (event: React.PointerEvent<HTMLElement>) => finish(event, true),
      onClickCapture: (event: React.MouseEvent<HTMLElement>) => {
        if (!suppressClick.current) return;
        event.preventDefault();
        event.stopPropagation();
      },
    },
  };
}
