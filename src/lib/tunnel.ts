// The tunnel from the portfolio's rooms, re-aimed: it starts at the bubble you clicked.
// In: the film pushes into that point, rings rush past, streaks fly out, the walls close in.
// Then the film is already on the new chapter, and the chapter's panel grows out of the light.
import { reducedMotion } from './gesture';

export const RINGS = 11;
const cancel = (el: Element) => el.getAnimations().forEach(a => a.cancel());
const done = (a?: Animation | null) => (a ? a.finished.then(() => undefined).catch(() => undefined) : Promise.resolve());

function parts() {
  const t = document.querySelector<HTMLElement>('.tunnel')!;
  return {
    t, media: document.querySelector<HTMLElement>('.stage-media'),
    rings: Array.from(t.querySelectorAll<HTMLElement>('.tunnel__ring')),
    streaks: t.querySelector<HTMLElement>('.tunnel__streaks')!,
    vignette: t.querySelector<HTMLElement>('.tunnel__vignette')!,
    light: t.querySelector<HTMLElement>('.tunnel__light')!,
  };
}

/** push into (ox, oy). Resolves when the screen is at its darkest, ready for the cut. */
export async function tunnelIn(ox: number, oy: number) {
  const { t, media, rings, streaks, vignette, light } = parts();
  if (reducedMotion()) return;
  t.style.setProperty('--ox', `${ox}px`); t.style.setProperty('--oy', `${oy}px`);
  [...rings, streaks, vignette, light].forEach(cancel);
  let m: Animation | null = null;
  if (media) {
    cancel(media); media.style.transformOrigin = `${ox}px ${oy}px`;
    m = media.animate([
      { transform: 'scale(1)', filter: 'blur(0px) brightness(1)' },
      { transform: 'scale(1.35)', filter: 'blur(1px) brightness(.92)', offset: 0.35 },
      { transform: 'scale(3.4)', filter: 'blur(14px) brightness(.3)' },
    ], { duration: 1250, easing: 'cubic-bezier(0.42, 0, 0.25, 1)', fill: 'forwards' });
  }
  rings.forEach((r, i) => r.animate([
    { transform: 'translate(-50%, -50%) scale(0.05)', opacity: 0 },
    { opacity: 1, offset: 0.3 },
    { transform: 'translate(-50%, -50%) scale(2.6)', opacity: 0 },
  ], { duration: 1000, delay: 120 + i * 70, easing: 'cubic-bezier(0.6, 0.04, 0.9, 0.4)', fill: 'both' }));
  streaks.animate([
    { transform: 'scale(0.5) rotate(0deg)', opacity: 0 }, { opacity: 0.9, offset: 0.4 }, { transform: 'scale(2.2) rotate(8deg)', opacity: 0 },
  ], { duration: 1300, delay: 150, easing: 'cubic-bezier(0.5, 0, 0.75, 0.3)', fill: 'both' });
  vignette.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1250, easing: 'ease-in', fill: 'forwards' });
  await done(m);
}

/** come out of the tunnel on the new chapter: the film settles from the zoom, the panel grows out of the light */
export async function tunnelOut(panel: HTMLElement | null) {
  const { media, vignette, light } = parts();
  if (reducedMotion()) { if (media) { cancel(media); media.style.transformOrigin = ''; } return; }
  let back: Animation | null = null;
  if (media) {
    cancel(media); media.style.transformOrigin = '50% 48%';
    back = media.animate([
      { transform: 'scale(2.6)', filter: 'blur(14px) brightness(.35)' },
      { transform: 'scale(1.3)', filter: 'blur(1px) brightness(.9)', offset: 0.7 },
      { transform: 'scale(1)', filter: 'blur(0px) brightness(1)' },
    ], { duration: 1300, easing: 'cubic-bezier(0.2, 0, 0.2, 1)', fill: 'both' });
  }
  cancel(light);
  light.animate([
    { transform: 'translate(-50%, -50%) scale(0.1)', opacity: 0 },
    { transform: 'translate(-50%, -50%) scale(0.7)', opacity: 1, offset: 0.35 },
    { transform: 'translate(-50%, -50%) scale(1.8)', opacity: 0 },
  ], { duration: 1100, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'both' });
  cancel(vignette);
  vignette.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1200, easing: 'ease-out', fill: 'forwards' });
  let grow: Animation | null = null;
  if (panel) {
    cancel(panel);
    grow = panel.animate([
      { transform: 'scale(0.08)', opacity: 0, filter: 'brightness(1.7)' },
      { transform: 'scale(0.12)', opacity: 1, filter: 'brightness(1.6)', offset: 0.12 },
      { transform: 'scale(1)', opacity: 1, filter: 'brightness(1)' },
    ], { duration: 1050, delay: 220, easing: 'cubic-bezier(0.37, 0, 0.1, 1)', fill: 'backwards' });
  }
  await Promise.all([done(back), done(grow)]);
  if (media) { cancel(media); media.style.transformOrigin = ''; }
}
