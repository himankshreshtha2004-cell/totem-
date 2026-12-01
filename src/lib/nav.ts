'use client';
import { SCENES, sceneIndex } from './timeline';
import { setState } from './store';
import { track } from './track';

/** the director (CinemaStage) registers how to move; everything else just asks for a chapter */
type Director = {
  go: (i: number) => void;
  jump: (i: number) => void;
  tunnel: (i: number, x: number, y: number) => Promise<void>;
  step: (dir: 1 | -1) => void;
};
let director: Director | null = null;
export const setDirector = (d: Director | null) => { director = d; };

/** travel to a chapter. With an origin (the bubble that was clicked) it goes through the tunnel; otherwise the film plays there. */
export function goTo(id: string, source = 'link', origin?: { x: number; y: number }) {
  const i = sceneIndex(id); if (i < 0) return;
  setState({ indexOpen: false });
  if (origin) void director?.tunnel(i, origin.x, origin.y); else director?.go(i);
  try { history.replaceState(null, '', i === 0 ? location.pathname : `#${id}`); } catch { /* sandboxed frames may refuse */ }
  track('navigate', { to: id, source, via: origin ? 'tunnel' : 'film' });
  return SCENES[i];
}
export const stepChapter = (dir: 1 | -1) => director?.step(dir);
export function startEnquiry(interest: 'services' | 'velocity', topic = '', source = 'cta') {
  setState({ enquiry: { interest, topic } });
  track('enquiry_start', { interest, topic, source });
  goTo('connect', source);
}
