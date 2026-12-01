import raw from '@/config/timeline.json';

export type SceneConfig = {
  id: string; label: string; time: number; align: 'left' | 'right' | 'center';
  dim: number; blur?: number; light?: boolean;
  /** optional: the most seconds the move between this chapter and the one before it may take (either way) */
  moveIn?: number;
};
export type IndexSpot = { id: string; x: number; y: number; d: number; draw?: boolean };
export const TIMELINE = raw as unknown as {
  tempMasks: { cropTop: number; heroTime: number | null };
  journeyIndex: { time: number; easeIn: [number, number]; easeOut: [number, number]; spots: IndexSpot[] };
  focus: { x: number; y: number };
  travelVhPerSecond: number; minTravelVh: number;
  sections: SceneConfig[];
};
export const SCENES = TIMELINE.sections;
export const sceneIndex = (id: string) => SCENES.findIndex(s => s.id === id);

/** the video time a section freezes on (applies the temporary hero mask) */
export function sceneTime(i: number) {
  const s = SCENES[i];
  const hero = TIMELINE.tempMasks.heroTime;
  return i === 0 && hero != null ? Math.max(s.time, hero) : s.time;
}
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (x: number) => x * x * (3 - 2 * x);
const ease = smooth;

/* ---------- the timeline, in the portfolio's model ----------
   Each chapter is a HOLD (the film rests on its frame while the chapter is read)
   followed by a MOVE (the film plays to the next chapter's frame). Units: vh of scrolling.
   One wheel notch, swipe or key press moves exactly one chapter; the scroll position
   is only the state, so the scrollbar still works. */
export type Seg =
  | { kind: 'hold'; i: number; start: number; end: number; t0: number; t1: number }
  | { kind: 'move'; i: number; start: number; end: number; t0: number; t1: number };

const DWELL = 100;            // vh spent in each chapter
const PER_SECOND = 57.6;      // vh of camera move per second of film (2.4 % of the screen per frame at 24 fps)

export function buildTimeline() {
  const segs: Seg[] = [];
  let y = 0;
  SCENES.forEach((_, i) => {
    const t = sceneTime(i), dwell = i === 0 ? 60 : DWELL;
    segs.push({ kind: 'hold', i, start: y, end: y + dwell, t0: t, t1: t });
    y += dwell;
    if (i < SCENES.length - 1) {
      const tn = sceneTime(i + 1), len = clamp((tn - t) * PER_SECOND, 50, 220);
      segs.push({ kind: 'move', i, start: y, end: y + len, t0: t, t1: tn });
      y += len;
    }
  });
  const holds = segs.filter(s => s.kind === 'hold');
  // where each chapter rests: the middle of its hold (the film is still there, so any point works)
  const anchors = holds.map((h, i) => (i === 0 ? 0 : h.start + (h.end - h.start) * 0.5));
  return { segs, holds, anchors, total: y };
}
export type Timeline = ReturnType<typeof buildTimeline>;

/** scroll (vh) → film time and how visible each chapter's layer is */
export function readAt(tl: Timeline, y: number) {
  const seg = tl.segs.find(s => y < s.end) ?? tl.segs[tl.segs.length - 1];
  const k = clamp((y - seg.start) / (seg.end - seg.start || 1));
  const time = seg.t0 + (seg.t1 - seg.t0) * (seg.kind === 'move' ? ease(k) : k);
  const fade = 14, n = SCENES.length;
  const vis = tl.holds.map((h, i) => {
    const a = i === 0 ? 1 : clamp((y - (h.start - fade)) / fade);
    const b = i === n - 1 ? 1 : clamp((h.end + fade * 0.4 - y) / fade);
    return smooth(Math.min(a, b));
  });
  return { time, vis };
}

/** How the frame is fitted at video time t. Normally the logo band is cropped and the monolith kept in view;
 *  around the journey index the whole frame width is shown so none of the video's bubbles are cut off. */
export function framingAt(t: number) {
  const { easeIn: [a, b], easeOut: [c, d] } = TIMELINE.journeyIndex;
  const w = t <= a || t >= d ? 0 : t < b ? ease((t - a) / (b - a)) : t <= c ? 1 : 1 - ease((t - c) / (d - c));
  const base = TIMELINE.tempMasks.cropTop, { x, y } = TIMELINE.focus;
  return { cropTop: base * (1 - w), fx: x + (0.5 - x) * w, fy: y + (0.5 - y) * w, index: w };
}
