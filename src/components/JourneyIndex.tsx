'use client';
// The journey index IS the film's own bubble index (timeline.json → journeyIndex): the words written inside
// the film's bubbles are the labels. Every bubble gets an outline, so the frame reads as a directory, and an
// exactly-placed button; clicking one goes through the tunnel from that bubble into its chapter.
// The film has no "Problems" bubble, so that one is drawn here in the same glass, with its label inside.
// The header's Chapters button reopens the same index over any part of the page.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Unplug, X } from 'lucide-react';
import { SCENES, TIMELINE, sceneIndex } from '@/lib/timeline';
import { coverRect, type Rect } from '@/lib/cover';
import { setState, useStore } from '@/lib/store';
import { goTo } from '@/lib/nav';
import { track } from '@/lib/track';
import { mediaUrl } from '@/config/media';

const IDX = TIMELINE.journeyIndex;
const label = (id: string) => (id === 'hero' ? 'Intro' : SCENES[sceneIndex(id)]?.label ?? id);

function useFrameRect() {
  const [r, setR] = useState<Rect | null>(null);
  useEffect(() => {
    // the same fit the stage uses while it holds on the index: whole width, centred, no crop
    const on = () => setR(coverRect(window.innerWidth, window.innerHeight, 16, 9, 0, 0.5, 0.5));
    on(); window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return r;
}

function Spots({ from, onPick }: { from: 'index' | 'overlay'; onPick?: (done: () => void) => void }) {
  const r = useFrameRect(), active = useStore(s => s.active);
  if (!r) return null;
  return (
    <ul className="spots">
      {IDX.spots.map((s, i) => {
        const size = s.d * r.width, n = sceneIndex(s.id) + 1;
        const style = { left: r.left + s.x * r.width - size / 2, top: r.top + s.y * r.height - size / 2, width: size, height: size, '--delay': `${i * 40}ms` } as CSSProperties;
        const current = from === 'overlay' && active === sceneIndex(s.id);
        return (
          <li key={s.id} className="spot" style={style} data-draw={s.draw ? '' : undefined}>
            <button type="button" aria-label={`${String(n).padStart(2, '0')} ${label(s.id)}`} aria-current={current ? 'location' : undefined}
              onClick={e => {
                track('bubble_click', { to: s.id, from });
                const b = e.currentTarget.getBoundingClientRect(), origin = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
                const go = () => goTo(s.id, 'bubble', origin);
                if (onPick) onPick(go); else go();
              }}>
              {s.draw && <span className="sphere"><Unplug aria-hidden size={Math.round(size * 0.26)} strokeWidth={1.6} /><span className="sphere-label">Problems</span></span>}
              <span className="spot-ring" aria-hidden />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** chapter chips: the way in on narrow screens, where the frame's edges (and some bubbles) are cropped */
export function ChapterChips({ onPick }: { onPick?: () => void }) {
  return (
    <ul className="chips">
      {SCENES.slice(2).map(s => (
        <li key={s.id}><button type="button" onClick={() => { onPick?.(); track('bubble_click', { to: s.id, from: 'chips' }); goTo(s.id, 'chips'); }}>
          <span className="bubble-n">{String(sceneIndex(s.id) + 1).padStart(2, '0')}</span> {s.label}</button></li>
      ))}
    </ul>
  );
}

/** clickable bubbles while the film holds on its index frame (chapter 02) */
export function JourneyOrbit() {
  const active = useStore(s => s.active), at = useStore(s => s.atIndex), explored = useStore(s => s.explored);
  const show = explored && active === 1 && at;
  return (
    <nav className="index-layer" aria-label="Chapters" data-show={show ? '' : undefined} inert={!show}>
      <Spots from="index" />
    </nav>
  );
}

/** the same index over any part of the page, opened from the header */
export function JourneyOverlay() {
  const open = useStore(s => s.indexOpen);
  const ref = useRef<HTMLDialogElement>(null);
  const r = useFrameRect(), img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) { d.showModal(); track('index_open'); }
    if (!open && d.open) d.close();
  }, [open]);
  const close = () => setState({ indexOpen: false });
  return (
    <dialog ref={ref} className="overlay" aria-label="Chapters" onClose={close}
      onClick={e => { if (e.target === e.currentTarget) close(); }}>
      {open && r && <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={img} className="overlay-frame" src={mediaUrl('posters/journey.webp')} alt="" aria-hidden
          style={{ left: r.left, top: r.top, width: r.width, height: r.height }} />
        <Spots from="overlay" onPick={go => {
          // dive into the picked bubble on the still, then the tunnel carries on from the same point
          const el = img.current, b = document.activeElement?.getBoundingClientRect();
          if (el && b && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            el.style.transformOrigin = `${b.left + b.width / 2 - el.offsetLeft}px ${b.top + b.height / 2 - el.offsetTop}px`;
            el.animate([{ transform: 'scale(1)', filter: 'blur(0)' }, { transform: 'scale(1.6)', filter: 'blur(4px) brightness(.7)' }], { duration: 320, easing: 'ease-in', fill: 'forwards' })
              .finished.then(() => { close(); go(); }).catch(() => { close(); go(); });
          } else { close(); go(); }
        }} />
        <div className="overlay-chips"><ChapterChips onPick={close} /></div>
      </>}
      <button type="button" className="overlay-x" onClick={close} aria-label="Close chapters"><X size={22} /></button>
    </dialog>
  );
}
