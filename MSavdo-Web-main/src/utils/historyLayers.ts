// Phone "Back" closes the window on top (cart, chat, menu, sheet...) instead of leaving the site.
// Every open window owns one browser-history entry. The entry lists the ids of the windows open at that
// point, so on Back each window that is not in the restored entry closes; a window closed by its own button
// takes its entry away again. Closing one window and opening another in the same click reuses the entry,
// so the history never fills with empty steps and a pending "go back" never closes the new window.
import { useEffect, useRef } from 'react';

type Layer = { id: number; close: () => void; closedByBack: boolean };

const LAYERS_KEY = 'msavdoLayers';
const layers: Layer[] = [];
let nextLayerId = 1;
let pendingBacks = 0;
let flushScheduled = false;
let listening = false;

function stateObject(): Record<string, unknown> {
  const state = typeof window !== 'undefined' ? window.history.state : null;
  return state && typeof state === 'object' ? { ...state } : {};
}

function layerIdsIn(state: unknown): number[] {
  const ids = state && typeof state === 'object' ? (state as Record<string, unknown>)[LAYERS_KEY] : undefined;
  return Array.isArray(ids) ? ids.filter((id): id is number => typeof id === 'number') : [];
}

function onPopState(event: PopStateEvent) {
  const open = new Set(layerIdsIn(event.state));
  for (let index = layers.length - 1; index >= 0; index -= 1) {
    const layer = layers[index];
    if (open.has(layer.id)) continue;
    layers.splice(index, 1);
    layer.closedByBack = true;
    layer.close();
  }
}

function listen() {
  if (listening || typeof window === 'undefined') return;
  listening = true;
  window.addEventListener('popstate', onPopState);
}

/** Adds a history entry for something opened over the page (or reuses the one a window closed in the same click left). */
export function pushHistoryEntry(state: Record<string, unknown>, href = window.location.href) {
  if (pendingBacks > 0) {
    pendingBacks -= 1;
    window.history.replaceState(state, '', href);
  } else {
    window.history.pushState(state, '', href);
  }
}

/** Takes away the top history entry of something closed by its own button; several closes in one click go back together. */
export function dropHistoryEntry() {
  pendingBacks += 1;
  if (flushScheduled) return;
  flushScheduled = true;
  window.setTimeout(() => {
    flushScheduled = false;
    const steps = pendingBacks;
    pendingBacks = 0;
    if (steps > 0) window.history.go(-steps);
  }, 0);
}

/** The current history state with extra keys, for code that adds its own flagged entries. */
export function historyStateWith(extra: Record<string, unknown>): Record<string, unknown> {
  return { ...stateObject(), ...extra };
}

/**
 * While `active`, the phone's Back button calls `onClose` instead of leaving the page.
 * `baseHref`: the address the page goes back to (a page opened by its own address, like /terms, returns to the shop).
 */
export function useBackButtonClose(active: boolean, onClose: () => void, options: { baseHref?: string } = {}) {
  const baseHrefRef = useRef(options.baseHref);
  baseHrefRef.current = options.baseHref;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    listen();
    const layer: Layer = { id: nextLayerId++, close: () => onCloseRef.current(), closedByBack: false };
    layers.push(layer);
    const href = window.location.href;
    const baseHref = baseHrefRef.current;
    if (baseHref && pendingBacks === 0) window.history.replaceState(window.history.state, '', baseHref);
    pushHistoryEntry({ ...stateObject(), [LAYERS_KEY]: layers.map((item) => item.id) }, href);
    return () => {
      if (layer.closedByBack) return;
      const index = layers.indexOf(layer);
      if (index < 0) return;
      layers.splice(index, 1);
      // Closed from the top: its entry goes. A window closed under another keeps its entry until the top one goes.
      if (index === layers.length) dropHistoryEntry();
    };
  }, [active]);
}
