// One gesture = one step. Ported from the portfolio: a trackpad glide or a burst of wheel notches
// counts once; a pause, or a fresh flick on top of a fading glide, starts a new gesture.
//
// `strict` (the service wheel and the case stack): one gesture is one step, full stop. A trackpad glide and
// its momentum tail never re-arm; the next step needs the hand to stop (a 240 ms pause) and the last step to
// have settled. `axis: 'x'` reads sideways scrolling (a two-finger swipe left or right, or Shift + wheel).
export function wheelStepper(threshold = 18, opts: { strict?: boolean; axis?: 'x' | 'y'; settle?: number } = {}) {
  const { strict = false, axis = 'y', settle = 520 } = opts;
  let last = 0, lastStep = -1e9, acc = 0, armed = true, prevAbs = 0;
  /** returns -1, 0 or 1 */
  return (e: WheelEvent): -1 | 0 | 1 => {
    const raw = axis === 'x' ? (e.deltaX || (e.shiftKey ? e.deltaY : 0)) : e.deltaY;
    const dy = raw * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
    const now = e.timeStamp || performance.now(), abs = Math.abs(dy);
    if (strict) {
      if (now - last > 240 && now - lastStep > settle) { acc = 0; armed = true; }
    } else if (now - last > 200 || (!armed && now - lastStep > 350 && abs > 15 && abs > prevAbs * 2)) { acc = 0; armed = true; }
    last = now; prevAbs = abs;
    if (!armed || abs < 1) return 0;
    acc += dy;
    if (Math.abs(acc) >= threshold) { armed = false; lastStep = now; return acc > 0 ? 1 : -1; }
    return 0;
  };
}
export const reducedMotion = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
