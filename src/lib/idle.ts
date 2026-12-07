/** Run fn when the browser is idle (or after `timeout` ms), returning a cancel function. */
export function onIdle(fn: () => void, timeout = 2500): () => void {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(fn, { timeout });
    return () => w.cancelIdleCallback?.(id);
  }
  const t = window.setTimeout(fn, 200);
  return () => window.clearTimeout(t);
}

/**
 * Run fn once, on the first sign the user wants to scroll (wheel, touch, key, scrollbar drag),
 * so scroll libraries don't measure the whole page during load.
 */
export function onFirstScrollIntent(fn: () => void): () => void {
  let fired = false;
  const evs = ["wheel", "touchstart", "keydown", "scroll", "pointerdown"] as const;
  const fire = () => {
    if (fired) return;
    fired = true;
    off();
    fn();
  };
  const off = () => evs.forEach((e) => window.removeEventListener(e, fire));
  evs.forEach((e) => window.addEventListener(e, fire, { passive: true, once: true }));
  return off;
}

/**
 * Run fn once on the first sign of a real visitor (pointer move or press, key, touch, wheel, scroll).
 * Used to load heavy visual extras (three.js) after first paint without blocking it.
 */
export function onUserIntent(fn: () => void): () => void {
  let fired = false;
  const evs = ["pointermove", "pointerdown", "keydown", "touchstart", "wheel", "scroll"] as const;
  const fire = () => {
    if (fired) return;
    fired = true;
    off();
    fn();
  };
  const off = () => evs.forEach((e) => window.removeEventListener(e, fire));
  evs.forEach((e) => window.addEventListener(e, fire, { passive: true, once: true }));
  return off;
}
