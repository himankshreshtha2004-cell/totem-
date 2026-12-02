// The film as video you PLAY in either direction, never scrub while moving.
//  • forward pieces: the film as cut; backward pieces: the same film reversed. Moving back plays the
//    reversed film forward, so both directions are real playback and stay perfectly smooth.
//  • each direction may be cut into pieces (every file under 23 MB); playback hands over from one piece to
//    the next at the boundary, with the next piece already waiting on its first frame.
//  • only one <video> is visible at a time; a new one is shown only once it holds the right frame, so the
//    picture never flashes or jumps.
import type { Manifest, Piece, Tier } from '@/config/media';

type Dir = 'f' | 'r';
type Clip = { el: HTMLVideoElement; p: Piece; dir: Dir; k: number; src: string; loaded: boolean; url?: string };

// does the host answer byte-range requests (needed to seek in a streamed video)? asked once per page
let rangeCheck: Promise<boolean> | null = null;
const rangeOK = (src: string) =>
  (rangeCheck ??= fetch(src, { headers: { Range: 'bytes=0-1' } }).then(r => { r.body?.cancel().catch(() => {}); return r.status === 206; }).catch(() => true));

export class Reel {
  private f: Clip[]; private r: Clip[];
  private vis: Clip | null = null;
  private playing: Clip | null = null;
  // forward frame i is backward frame (frames − 1 − i): the mirror point is the last frame's time
  private D: number; private fps: number;
  private timers: number[] = [];

  constructor(host: HTMLElement, tier: Tier, m: Manifest, url: (path: string) => string, startT: number, private onShown: () => void) {
    this.D = (m.frames - 1) / m.fps; this.fps = m.fps;
    const mk = (p: Piece, dir: Dir, k: number): Clip => {
      const el = document.createElement('video');
      el.muted = true; el.defaultMuted = true; el.playsInline = true; el.disablePictureInPicture = true;
      el.setAttribute('muted', ''); el.setAttribute('playsinline', ''); el.setAttribute('aria-hidden', 'true');
      el.preload = 'auto'; el.tabIndex = -1; el.className = 'reel';
      host.appendChild(el);
      return { el, p, dir, k, src: url(p.src) + `?v=${m.version}`, loaded: false };
    };
    this.f = tier.fwd.map((p, k) => mk(p, 'f', k));
    this.r = tier.rev.map((p, k) => mk(p, 'r', k));
    // the piece the page opens on first (starting on its frame), then the rest forwards, then the film backwards
    const first = this.clipAt(this.f, startT);
    this.load(first, this.local(first, startT));
    const rest = [...this.f.filter(c => c !== first), ...this.r];
    let i = 0;
    const next = () => { if (i < rest.length) { this.load(rest[i++]); this.timers.push(window.setTimeout(next, 900)); } };
    this.timers.push(window.setTimeout(next, 1200));
  }

  private load(c: Clip, at = 0) {
    if (c.loaded) return; c.loaded = true;
    // #t= makes the browser start on that frame, so frame 0 never flashes
    const frag = at > 0 ? `#t=${at.toFixed(3)}` : '';
    rangeOK(c.src).then(ok => {
      if (ok) { c.el.src = c.src + frag; c.el.load(); return; }
      // a host without byte ranges can't seek inside a streamed video: fetch the piece whole and play it from memory
      fetch(c.src).then(r => r.blob()).then(b => { c.url = URL.createObjectURL(b); c.el.src = c.url + frag; c.el.load(); }).catch(() => {});
    });
  }
  private clipAt(list: Clip[], x: number) {
    for (const c of list) if (x < c.p.end - 1e-6) return c;
    return list[list.length - 1];
  }
  private local(c: Clip, x: number) { return Math.max(0, Math.min(x - c.p.start, c.p.end - c.p.start - 0.5 / this.fps)); }
  private ready(c: Clip, local: number) {
    const e = c.el;
    return e.readyState >= 2 && !e.seeking && Math.abs(e.currentTime - local) < 1.01 / this.fps;
  }
  private place(c: Clip, local: number) {
    const e = c.el;
    if (!c.loaded) this.load(c, local);
    if (e.readyState < 1 || e.seeking) return;
    if (Math.abs(e.currentTime - local) > 0.6 / this.fps) e.currentTime = local;
  }
  private show(c: Clip) {
    if (this.vis === c) return;
    c.el.classList.add('on'); this.vis?.el.classList.remove('on'); this.vis = c; this.onShown();
  }
  private pauseClip(c: Clip) { c.el.pause(); c.el.playbackRate = 1; }

  /** at rest (or scrubbing): put the forward film on t, and show it as soon as it holds that frame */
  seek(t: number) {
    if (this.playing) return;
    const c = this.clipAt(this.f, t), l = this.local(c, t);
    this.place(c, l);
    if (this.ready(c, l)) this.show(c);
  }
  /** get a film ready on t without showing it (the landing frame, or the way back) */
  cue(dir: Dir, t: number) {
    const list = dir === 'f' ? this.f : this.r, x = dir === 'f' ? t : this.D - t, c = this.clipAt(list, x);
    if (c !== this.playing && c !== this.vis) this.place(c, this.local(c, x));
  }
  /** play from t in a direction at a rate; false when that film isn't waiting on t yet (the caller scrubs instead) */
  play(dir: Dir, t: number, rate: number): boolean {
    const list = dir === 'f' ? this.f : this.r, x = dir === 'f' ? t : this.D - t, c = this.clipAt(list, x), l = this.local(c, x);
    if (c === this.playing) { c.el.playbackRate = rate; return true; }
    const near = c.el.readyState >= 2 && !c.el.seeking && Math.abs(c.el.currentTime - l) < 2.01 / this.fps;
    if (!near) return false;
    if (this.playing) this.pauseClip(this.playing);
    this.show(c); c.el.playbackRate = rate; this.playing = c;
    c.el.play().catch(() => { if (this.playing === c) this.playing = null; });
    return true;
  }
  setRate(rate: number) { if (this.playing && Math.abs(this.playing.el.playbackRate - rate) > 1e-3) this.playing.el.playbackRate = rate; }
  get isPlaying() { return !!this.playing; }
  /** the film time of what is playing, handing over to the next piece at a boundary */
  time(): number | null {
    let c = this.playing; if (!c) return null;
    const list = c.dir === 'f' ? this.f : this.r, next = list[c.k + 1], len = c.p.end - c.p.start;
    if (next) {
      if (len - c.el.currentTime < 1.5) this.place(next, 0);
      if ((c.el.ended || c.el.currentTime >= len - 0.5 / this.fps) && this.ready(next, 0)) {
        const rate = c.el.playbackRate;
        this.show(next); next.el.playbackRate = rate; this.playing = next;
        next.el.play().catch(() => {}); c.el.pause(); c = next;
      }
    }
    const x = c.p.start + c.el.currentTime;
    return c.dir === 'f' ? x : this.D - x;
  }
  stop() { if (this.playing) { this.pauseClip(this.playing); this.playing = null; } }
  destroy() {
    this.timers.forEach(clearTimeout);
    for (const c of [...this.f, ...this.r]) { c.el.pause(); c.el.removeAttribute('src'); c.el.load(); c.el.remove(); if (c.url) URL.revokeObjectURL(c.url); }
  }
}
