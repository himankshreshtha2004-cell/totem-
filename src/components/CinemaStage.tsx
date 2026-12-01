'use client';
// The director: one loop owns the film, the chapter layers and every input, ported from the portfolio.
//  • Every chapter is a fixed layer over the film. Its content fades and rises in (--v 0→1) only as the
//    camera arrives, and fades out as the camera leaves. Nothing scrolls up the page.
//  • One wheel gesture, one swipe or one key press = one chapter. The film plays to the next chapter's
//    frame at a steady speed and the content follows it.
//  • Bubble clicks go through the tunnel (src/lib/tunnel.ts) straight into their chapter.
//  • Long panels scroll inside themselves first; the page moves on at their edge.
// Desktop scrubs a short-GOP <video>; touch devices draw a still-frame sequence; reduced motion shows stills.
import { useEffect, useRef, useState } from 'react';
import { MEDIA, mediaUrl, type Manifest } from '@/config/media';
import { SCENES, TIMELINE, sceneTime, framingAt, buildTimeline, readAt, smooth } from '@/lib/timeline';
import { coverRect } from '@/lib/cover';
import { getState, setState, useStore } from '@/lib/store';
import { setDirector } from '@/lib/nav';
import { wheelStepper, reducedMotion } from '@/lib/gesture';
import { tunnelIn, tunnelOut } from '@/lib/tunnel';

type Mode = 'video' | 'frames' | 'still';
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const FILM_RATE = 1.25; // seconds of film per second while travelling between chapters (the portfolio's 30/24)

function pickMode(): Mode {
  if (reducedMotion()) return 'still';
  if (MEDIA.mode !== 'auto') return MEDIA.mode;
  const touch = matchMedia('(pointer: coarse)').matches;
  const ios = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return touch || ios ? 'frames' : 'video';
}

/** true when the gesture belongs to a box that scrolls on its own (a long panel, the form) */
function scrollBox(el: EventTarget | null) {
  for (let n = el as HTMLElement | null; n && n !== document.body; n = n.parentElement) {
    if (n.classList?.contains('layer')) return null;
    const oy = getComputedStyle(n).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1) return n;
  }
  return null;
}
const canScroll = (n: HTMLElement | null, dir: number) => !!n && (dir > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0);

export default function CinemaStage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [painted, setPainted] = useState(false);
  const active = useStore(s => s.active);
  const scene = SCENES[active];

  useEffect(() => {
    setMode(pickMode());
    fetch(mediaUrl('manifest.json')).then(r => r.json()).then(setManifest).catch(() => setMode('still'));
  }, []);

  useEffect(() => {
    if (!manifest || !mode) return;
    const m = manifest, tl = buildTimeline(), n = SCENES.length;
    const video = videoRef.current, canvas = canvasRef.current, ctx = canvas?.getContext('2d') ?? null;
    const layers = SCENES.map(s => document.getElementById(s.id));
    const vhPx = () => window.innerHeight / 100;
    const cleanups: (() => void)[] = [];
    let vw = window.innerWidth, vh = window.innerHeight, lastFrameKey = '', dirty = true;

    /* ---------- picture ---------- */
    const frames: (HTMLImageElement | null)[] = new Array(m.frames.count).fill(null);
    if (mode === 'frames') {
      const src = (i: number) => mediaUrl(m.frames.pattern.replace('{n}', String(i + 1).padStart(m.frames.pad, '0'))) + `?v=${m.version}`;
      const order: number[] = [], seen = new Set<number>();
      const add = (i: number) => { i = clamp(i, 0, m.frames.count - 1); if (!seen.has(i)) { seen.add(i); order.push(i); } };
      SCENES.forEach((_, i) => add(Math.round(sceneTime(i) * m.frames.fps)));
      for (const step of [8, 4, 2, 1]) for (let i = 0; i < m.frames.count; i += step) add(i);
      let next = 0, inflight = 0, stopped = false;
      const pump = () => {
        while (!stopped && inflight < 6 && next < order.length) {
          const i = order[next++], img = new Image(); inflight++;
          img.decoding = 'async'; img.src = src(i);
          img.onload = () => { frames[i] = img; inflight--; dirty = true; pump(); };
          img.onerror = () => { inflight--; pump(); };
        }
      };
      pump(); cleanups.push(() => { stopped = true; });
    }
    const sizeCanvas = () => {
      if (!canvas) return;
      const d = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(vw * d); canvas.height = Math.round(vh * d);
      canvas.style.width = vw + 'px'; canvas.style.height = vh + 'px';
      ctx?.setTransform(d, 0, 0, d, 0, 0); dirty = true;
    };
    const placeVideo = (t: number) => {
      if (!video) return;
      const f = framingAt(t), key = `${vw}x${vh}:${f.cropTop.toFixed(4)}:${f.fx.toFixed(4)}:${f.fy.toFixed(4)}`;
      if (key === lastFrameKey) return; lastFrameKey = key;
      const r = coverRect(vw, vh, m.width, m.height, f.cropTop, f.fx, f.fy);
      Object.assign(video.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    };
    const drawFrame = (t: number) => {
      if (!ctx) return;
      const want = Math.round(t * m.frames.fps);
      let img: HTMLImageElement | null = null;
      for (let d = 0; d < m.frames.count && !img; d++) img = frames[want - d] || frames[want + d] || null;
      if (!img) return;
      const f = framingAt(t), r = coverRect(vw, vh, img.naturalWidth, img.naturalHeight, f.cropTop, f.fx, f.fy);
      ctx.clearRect(0, 0, vw, vh); ctx.drawImage(img, r.left, r.top, r.width, r.height);
      setPainted(true);
    };
    const seekVideo = (t: number) => {
      if (!video || video.readyState < 1) return;
      if (!video.seeking && Math.abs(video.currentTime - t) > 0.5 / m.fps) video.currentTime = Math.min(t, m.duration - 0.04);
    };
    let lastDrawn = -1;
    const render = (t: number) => {
      if (mode === 'video') { seekVideo(t); placeVideo(t); }
      else if (mode === 'frames' && (dirty || Math.abs(t - lastDrawn) > 1e-4)) { drawFrame(t); lastDrawn = t; dirty = false; }
    };

    /* ---------- moving between chapters ---------- */
    type Anim = { y0: number; y1: number; t0: number; t1: number; start: number; dur: number; to: number; y: number; t: number };
    let anim: Anim | null = null, tunneling = false, diving = false, setPx = -1, restY = 0;
    let shown = readAt(tl, window.scrollY / vhPx()).time;
    const visShown: number[] = SCENES.map((_, i) => (i === 0 ? 1 : 0)), vStr: string[] = SCENES.map(() => "");
    let prevT = performance.now(), raf = 0, focusAfter = -1;

    const jump = (i: number) => {
      anim = null; restY = tl.anchors[i];
      setPx = -1; window.scrollTo(0, Math.round(restY * vhPx()));
      shown = sceneTime(i); visShown.forEach((_, k) => (visShown[k] = k === i ? 1 : 0)); render(shown);
    };
    const go = (i: number) => {
      i = clamp(i, 0, n - 1);
      if (reducedMotion()) { jump(i); focusAfter = i; return; }
      const y0 = anim ? anim.y : window.scrollY / vhPx(), t0 = anim ? anim.t : shown, t1 = sceneTime(i);
      // the long designed shots (tower → index, index → the glass panels) play at nearly their own pace;
      // other moves are capped so the page never feels slow
      // (the dive through the tower into the panels runs about twice its real speed, about 2.6 s)
      const span = Math.abs(t1 - t0), shot = span > 3 && span < 7;
      // a chapter can ask for a quicker move between it and the chapter before it (timeline.json → moveIn)
      const later = t1 >= t0 ? i : SCENES.reduce((b, _, k) => (Math.abs(sceneTime(k) - t0) < Math.abs(sceneTime(b) - t0) ? k : b), 0);
      const cap = Math.min(shot ? (i === 1 ? 4.8 : 2.6) : 2.4, SCENES[later].moveIn ?? Infinity);
      const dur = 1000 * clamp(span / FILM_RATE, Math.min(0.6, cap), cap);
      anim = { y0, y1: tl.anchors[i], t0, t1, start: performance.now(), dur, to: i, y: y0, t: t0 };
      focusAfter = i;
    };
    const tunnel = async (i: number, x: number, y: number) => {
      if (reducedMotion() || tunneling) { go(i); return; }
      tunneling = true; diving = true; anim = null;
      await tunnelIn(x, y);
      diving = false;
      jump(i);
      const layer = layers[i];
      const panel = layer?.querySelector<HTMLElement>('[data-grow]') ?? layer?.firstElementChild as HTMLElement | null;
      await tunnelOut(panel);
      tunneling = false; focusAfter = i;
    };
    const nearest = () => {
      const y = window.scrollY / vhPx();
      return tl.anchors.findIndex(a => Math.abs(a - y) < 2);
    };
    const step = (dir: 1 | -1) => {
      if (tunneling) return;
      let from = anim ? anim.to : nearest();
      if (from < 0) {
        // between chapters (after dragging the scrollbar): go to the next one that way
        const y = window.scrollY / vhPx();
        const ahead = tl.anchors.map((a, i) => ({ a, i })).filter(({ a }) => (dir > 0 ? a > y : a < y));
        if (ahead.length) go(dir > 0 ? ahead[0].i : ahead[ahead.length - 1].i);
        return;
      }
      from += dir;
      if (from >= 0 && from < n) go(from);
    };
    setDirector({ go, jump, tunnel, step });

    /* ---------- the loop ---------- */
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(100, now - prevT); prevT = now;
      if (anim && setPx >= 0 && Math.abs(window.scrollY - setPx) > 3) anim = null; // the visitor grabbed the scrollbar

      let y: number, vis: number[], cur = -1;
      if (anim) {
        const k = clamp((now - anim.start) / anim.dur);
        // steady film speed, eased only slightly at both ends
        const e = 0.72 * k + 0.28 * (0.5 - 0.5 * Math.cos(Math.PI * k));
        anim.t = anim.t0 + (anim.t1 - anim.t0) * e;
        anim.y = anim.y0 + (anim.y1 - anim.y0) * e;
        setPx = Math.round(anim.y * vhPx()); window.scrollTo(0, setPx);
        y = anim.y; shown = anim.t; cur = anim.to;
        const to = anim.to;
        // only the chapter we're heading for appears, and only as the camera arrives
        vis = SCENES.map((_, i) => (i === to ? smooth(clamp((k - 0.6) / 0.4)) : 0));
        if (k >= 1) { anim = null; setPx = -1; vis = readAt(tl, y).vis; }
      } else {
        y = window.scrollY / vhPx();
        const r = readAt(tl, y);
        // diving into the tunnel: the chapter we're leaving fades away with the picture
        vis = diving ? r.vis.map(() => 0) : r.vis;
        const target = mode === 'still' ? sceneTime(vis.indexOf(Math.max(...vis))) : r.time;
        shown += (target - shown) * (Math.abs(target - shown) > 1 ? 0.35 : 0.22);
        if (Math.abs(target - shown) < 0.002) shown = target;
      }
      restY = y;
      render(shown);

      // content fades over time, not over scroll distance, so it never flashes past
      const a = tunneling && !diving ? 1 : 1 - Math.exp(-dt / (diving ? 70 : 110));
      vis.forEach((v, i) => {
        let s = visShown[i] + (v - visShown[i]) * a;
        if (Math.abs(v - s) < 0.003) s = v;
        visShown[i] = s;
        const el = layers[i]; if (!el) return;
        const str = s.toFixed(3);
        if (vStr[i] !== str) { vStr[i] = str; el.style.setProperty('--v', str); }
        const on = s > 0.02;
        if (el.dataset.on !== String(on)) { el.dataset.on = String(on); el.toggleAttribute('inert', !on); }
      });
      if (cur < 0) cur = visShown.indexOf(Math.max(...visShown));
      const atIndex = !anim && !tunneling && Math.abs(shown - TIMELINE.journeyIndex.time) < 0.08;
      setState({ active: cur, explored: y > 2 || !!anim || tunneling, atIndex, moving: !!anim || tunneling });
      if (focusAfter >= 0 && !anim && !tunneling) {
        const h = layers[focusAfter]?.querySelector<HTMLElement>('h1,h2');
        focusAfter = -1; h?.focus({ preventScroll: true });
      }
    };

    /* ---------- input: wheel, swipe, keys ---------- */
    const wheelStep = wheelStepper();
    let lastBoxWheel = -1e9;
    const onWheel = (e: WheelEvent) => {
      if (getState().indexOpen || getState().caseOpen || e.ctrlKey) return;
      const dy = e.deltaY;
      if (Math.abs(e.deltaX) > Math.abs(dy)) return; // sideways scrolling belongs to whatever is under it (the case stack)
      const sb = scrollBox(e.target);
      if (canScroll(sb, Math.sign(dy))) { lastBoxWheel = e.timeStamp || performance.now(); return; }
      e.preventDefault();
      // a long panel was just being scrolled: its end (or the glide after it) must not carry on to another chapter
      if (sb) { const t = e.timeStamp || performance.now(); if (t - lastBoxWheel < 700) { lastBoxWheel = t; return; } }
      const d = wheelStep(e); if (d) step(d);
    };
    let ty0 = 0, tyLast = 0, tx0 = 0, txLast = 0, touching = false, box: HTMLElement | null = null, boxTop = false, boxBottom = false;
    const onTouchStart = (e: TouchEvent) => {
      if (getState().indexOpen || getState().caseOpen) { touching = false; return; }
      touching = e.touches.length === 1; if (!touching) return;
      ty0 = tyLast = e.touches[0].clientY; tx0 = txLast = e.touches[0].clientX;
      box = scrollBox(e.target);
      boxTop = !box || box.scrollTop <= 0;
      boxBottom = !box || box.scrollTop + box.clientHeight >= box.scrollHeight - 1;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!touching || e.touches.length !== 1) return;
      tyLast = e.touches[0].clientY; txLast = e.touches[0].clientX;
      if (!box && e.cancelable) e.preventDefault(); // the film moves by steps, not by dragging the page
    };
    const onTouchEnd = () => {
      if (!touching) return; touching = false;
      const dy = ty0 - tyLast; if (Math.abs(dy) < 40 || Math.abs(tx0 - txLast) > Math.abs(dy)) return; // sideways swipes aren't chapter moves
      const dir = dy > 0 ? 1 : -1;
      if (box && !(dir > 0 ? boxBottom : boxTop)) return; // the panel scrolled; the next swipe at its edge moves on
      step(dir);
    };
    const onKey = (e: KeyboardEvent) => {
      if (getState().indexOpen || getState().caseOpen || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement;
      if (t.closest?.('input, textarea, select, [contenteditable], [role=listbox], [role=tablist], [role=radiogroup]')) return;
      let dir = 0;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') dir = 1;
      else if (e.key === 'ArrowUp' || e.key === 'PageUp') dir = -1;
      else if (e.key === ' ' && !t.closest?.('a, button, [role=button]')) dir = e.shiftKey ? -1 : 1;
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); go(e.key === 'Home' ? 0 : n - 1); return; }
      if (!dir) return;
      const sb = scrollBox(t); if (canScroll(sb, dir)) return;
      e.preventDefault(); step(dir as 1 | -1);
    };
    const onResize = () => {
      vw = window.innerWidth; vh = window.innerHeight; sizeCanvas(); lastFrameKey = ''; dirty = true;
      if (!anim) window.scrollTo(0, restY * vhPx()); // stay on the same frame
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    // an in-page #chapter link (or editing the address) travels there
    const onHash = () => { const i = SCENES.findIndex(s => s.id === location.hash.slice(1)); if (i >= 0) go(i); };
    window.addEventListener('hashchange', onHash);
    history.scrollRestoration = 'manual';

    // start: a #chapter link lands straight on it, otherwise the top
    const deep = SCENES.findIndex(s => s.id === location.hash.slice(1));
    sizeCanvas();
    if (deep > 0) jump(deep); else { window.scrollTo(0, 0); shown = sceneTime(0); }
    render(shown);
    raf = requestAnimationFrame(tick);

    let onVideoReady: (() => void) | null = null;
    if (video && mode === 'video') {
      onVideoReady = () => { if (Math.abs(video.currentTime - shown) < 0.15) { setPainted(true); setState({ ready: true }); } };
      video.addEventListener('seeked', onVideoReady);
      // #t= starts decoding at the current frame, so frame 0 never flashes
      video.src = mediaUrl(m.video) + `?v=${m.version}#t=${shown.toFixed(2)}`;
      video.load();
    } else setState({ ready: true });

    return () => {
      cancelAnimationFrame(raf); setDirector(null);
      window.removeEventListener('wheel', onWheel); window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove); window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); window.removeEventListener('hashchange', onHash);
      if (video && onVideoReady) video.removeEventListener('seeked', onVideoReady);
      cleanups.forEach(f => f());
    };
  }, [manifest, mode]);

  const posterId = mode === 'still' ? scene.id : 'hero';
  const blur = mode === 'still' ? 0 : scene.blur ?? 0;

  return (
    <>
      <div className="stage" aria-hidden="true">
        <div className="stage-media" style={{ filter: blur ? `blur(${blur}px)` : undefined }}>
          {SCENES.map(s => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={s.id} className="stage-still" src={mediaUrl(`posters/${s.id}.webp`)} alt=""
              style={s.id === 'journey' ? { height: '100%', objectPosition: '50% 50%' } : { height: `${100 / (1 - TIMELINE.tempMasks.cropTop)}%`, objectPosition: `${TIMELINE.focus.x * 100}% 100%` }}
              data-on={(mode === 'still' ? s.id === posterId : !painted && s.id === scene.id) ? '' : undefined}
              loading={s.id === 'hero' ? 'eager' : 'lazy'} fetchPriority={s.id === 'hero' ? 'high' : 'low'} />
          ))}
          {mode === 'video' && <video ref={videoRef} className="stage-video" muted playsInline preload="auto" disablePictureInPicture tabIndex={-1} />}
          {mode === 'frames' && <canvas ref={canvasRef} className="stage-canvas" />}
        </div>
        <div className="stage-dim" style={{ opacity: scene.dim }} />
        <div className="stage-vignette" />
        <div className="stage-grain" />
      </div>
      <div className="tunnel" aria-hidden="true">
        <span className="tunnel__vignette" />
        <span className="tunnel__streaks" />
        {Array.from({ length: 11 }, (_, i) => <span key={i} className="tunnel__ring" />)}
        <span className="tunnel__light" />
      </div>
    </>
  );
}

/** the scroll track: the page's height is only the timeline's length (the content itself is pinned) */
export function Track() {
  const { total } = buildTimeline();
  return <div className="track" style={{ height: `calc(${total}vh + 100vh)` }} aria-hidden="true" />;
}
