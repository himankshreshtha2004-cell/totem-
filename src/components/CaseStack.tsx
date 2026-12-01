'use client';
// "Our work" as the portfolio's film-room stack: cards stand in an angled 3D row; the front one is on top,
// cards already seen slide off to the left like cards taken off a deck.
// Browsing is sideways: swipe left or right (touch or a two-finger trackpad swipe), Shift + wheel, the arrow
// buttons, ← / → keys, or click a card. One gesture moves one card. Up/down scrolling still moves the page,
// so the stack never traps the visitor. The front card (or "Read the case study") opens the full write-up.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { wheelStepper } from '@/lib/gesture';
import { setState, useStore } from '@/lib/store';
import { sceneIndex } from '@/lib/timeline';
import { track } from '@/lib/track';
import * as C from '@/content/site';

const CASES = C.work.cases, N = CASES.length;
const pad = (n: number) => String(n).padStart(2, '0');

/* Original line drawings, one per case, in the site's own palette (no film, game or brand artwork is reproduced). */
export function CaseArt({ id }: { id: C.CaseStudy['id'] }) {
  const L = 'var(--lime)';
  if (id === 'crakk') return (
    <svg viewBox="0 0 320 200" aria-hidden="true">
      {/* skyline band and a three-lane run into the distance */}
      <path d="M0 92h22v-18h14v10h18V58h12v34h20V70h16v22h14V46h10v46h24V64h18v28h16V76h12v16h22V52h14v40h22V70h16v22h22" fill="none" stroke={L} strokeOpacity=".45" strokeWidth="1.5" />
      <path d="M160 96 40 200M160 96l120 104M160 96 120 200M160 96l40 104" stroke={L} strokeOpacity=".7" strokeWidth="1.5" />
      {[112, 132, 158, 190].map((y, i) => <path key={y} d={`M${160 - (y - 96) * 1.15} ${y}h${(y - 96) * 2.3}`} stroke={L} strokeOpacity={0.15 + i * 0.08} />)}
      <circle cx="176" cy="150" r="9" fill={L} />
      {[0, 1, 2].map(i => <path key={i} d={`M${200 + i * 10} ${142 + i * 8}h${34 - i * 8}`} stroke={L} strokeWidth="2" strokeLinecap="round" strokeOpacity={0.8 - i * 0.2} />)}
    </svg>
  );
  if (id === 'velocity') return (
    <svg viewBox="0 0 320 200" aria-hidden="true">
      <rect x="20" y="58" width="110" height="84" rx="6" fill="none" stroke={L} strokeOpacity=".4" />
      {[78, 94, 110].map((y, i) => <rect key={y} x="34" y={y} width={[70, 44, 58][i]} height="6" rx="3" fill={L} fillOpacity=".25" />)}
      <path d="m168 74-14 30h14l-8 26 26-36h-15l10-20z" fill={L} />
      <rect x="196" y="40" width="108" height="120" rx="6" fill="none" stroke={L} strokeOpacity=".85" />
      {[58, 74, 90, 112, 128].map((y, i) => <rect key={y} x="210" y={y} width={[34, 80, 70, 34, 76][i]} height="6" rx="3" fill={L} fillOpacity={i === 0 || i === 3 ? 0.7 : 0.35} />)}
    </svg>
  );
  if (id === 'cothinker') return (
    <svg viewBox="0 0 320 200" aria-hidden="true">
      <path d="M40 56c14-22 26 22 40 0s26 22 40 0 26 22 40 0 26 22 40 0 26 22 40 0" fill="none" stroke={L} strokeWidth="2" strokeOpacity=".8" />
      {Array.from({ length: 30 }, (_, k) => {
        const r = Math.floor(k / 10), c = k % 10;
        return <rect key={k} x={30 + c * 26 + r * 8} y={96 + r * 28} width="20" height="20" rx="4" fill={k === 14 ? L : 'none'} stroke={L} strokeOpacity={k === 14 ? 1 : 0.35} />;
      })}
      <rect x="92" y="180" width="136" height="12" rx="4" fill="none" stroke={L} strokeOpacity=".35" />
    </svg>
  );
  return (
    <svg viewBox="0 0 320 200" aria-hidden="true">
      {Array.from({ length: 12 }, (_, k) => {
        const r = Math.floor(k / 4), c = k % 4, x = 46 + c * 62, y = 22 + r * 58;
        return <rect key={k} x={x} y={y} width="48" height="48" rx="10" fill={k === 5 ? L : 'none'} fillOpacity=".9" stroke={L} strokeOpacity={k === 5 ? 1 : 0.4} />;
      })}
      <path d="M128 58l20-20M140 98l10 10 10-10M222 94a10 10 0 1 0 0 .1M68 104h26M81 91v26" stroke={L} strokeWidth="2" strokeLinecap="round" fill="none" strokeOpacity=".75" />
    </svg>
  );
}

/** the full write-up, as a modal dialog over the page (Esc or the close button returns to the stack) */
function CaseDialog({ c, onClose }: { c: C.CaseStudy | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (c && !d.open) { d.showModal(); d.querySelector<HTMLElement>('.case-x')?.focus(); }
    if (!c && d.open) d.close();
  }, [c]);
  return (
    <dialog ref={ref} className="case-dialog" aria-labelledby="case-dialog-title" onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      {c && (
        <article className="case-sheet">
          <div className="case-sheet-art"><CaseArt id={c.id} /></div>
          <div className="case-sheet-body">
            <p className="case-tag">{c.tag}</p>
            <h2 id="case-dialog-title" className="title">{c.title}</h2>
            <p className="lead">{c.summary}</p>
            <dl className="facts">{c.facts.map(([v, l]) => <div key={l}><dt>{v}</dt><dd>{l}</dd></div>)}</dl>
            {c.sections.map(s => <section key={s.title}><h3>{s.title}</h3><p>{s.text}</p></section>)}
            <h3>Sources</h3>
            <ul className="case-links">
              {c.links.map(l => <li key={l.href}><a href={l.href} target="_blank" rel="noopener">{l.label}<ArrowUpRight aria-hidden size={15} /></a></li>)}
            </ul>
          </div>
          <button type="button" className="case-x" onClick={onClose} aria-label="Close case study"><X size={22} /></button>
        </article>
      )}
    </dialog>
  );
}

export default function CaseStack() {
  const [active, setActive] = useState(0);
  const [dealt, setDealt] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const here = useStore(s => s.active === sceneIndex('work') && !s.moving);
  const root = useRef<HTMLDivElement>(null), cur = useRef(0);
  cur.current = active;
  const go = (i: number, via: string) => {
    const n = Math.max(0, Math.min(N - 1, i));
    if (n !== cur.current) { setActive(n); track('case_view', { case: CASES[n].id, via }); }
  };
  const goRef = useRef(go); goRef.current = go;
  const show = (i: number) => { setOpen(i); setState({ caseOpen: true }); track('case_open', { case: CASES[i].id }); };
  const hide = () => { setOpen(null); setState({ caseOpen: false }); };

  // a tile on "Who we are" can pick which case is in front when you arrive
  const wanted = useStore(s => s.workCase);
  useEffect(() => { setActive(Math.max(0, Math.min(N - 1, wanted))); }, [wanted]);

  // the cards deal in the first time the camera arrives
  useEffect(() => { if (here && !dealt) { const t = setTimeout(() => setDealt(true), 120); return () => clearTimeout(t); } }, [here, dealt]);

  // sideways input only: up/down is left to the page, so scrolling over the stack still changes chapter
  useEffect(() => {
    const el = root.current!, stepper = wheelStepper(18, { strict: true, axis: 'x', settle: 520 });
    const onWheel = (e: WheelEvent) => {
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY) || (e.shiftKey && e.deltaY !== 0);
      if (!sideways) return;
      e.preventDefault(); e.stopPropagation();
      const d = stepper(e); if (d) goRef.current(cur.current + d, 'wheel');
    };
    let x0 = 0, y0 = 0, xl = 0, yl = 0;
    const ts = (e: TouchEvent) => { x0 = xl = e.touches[0].clientX; y0 = yl = e.touches[0].clientY; };
    const tm = (e: TouchEvent) => { xl = e.touches[0].clientX; yl = e.touches[0].clientY; };
    const te = (e: TouchEvent) => {
      const dx = x0 - xl, dy = y0 - yl;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      e.stopPropagation(); goRef.current(cur.current + (dx > 0 ? 1 : -1), 'swipe'); // swipe left = next
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', ts, { passive: true }); el.addEventListener('touchmove', tm, { passive: true }); el.addEventListener('touchend', te);
    return () => { el.removeEventListener('wheel', onWheel); el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm); el.removeEventListener('touchend', te); };
  }, []);

  const c = CASES[active];
  return (
    <>
      <div className="panel panel-work" data-grow>
        <h2 id="work-title" tabIndex={-1} className="title">{C.work.title}</h2>
        <p className="body">{C.work.body}</p>
        <div className="case-caption" key={active} aria-live="polite">
          <div className="case-nav">
            <p className="case-count"><b>{pad(active + 1)}</b> / {pad(N)}</p>
            <button type="button" className="case-arrow" onClick={() => go(active - 1, 'button')} disabled={active === 0} aria-label="Previous case study"><ArrowLeft size={18} /></button>
            <button type="button" className="case-arrow" onClick={() => go(active + 1, 'button')} disabled={active === N - 1} aria-label="Next case study"><ArrowRight size={18} /></button>
          </div>
          <p className="case-tag">{c.tag}</p>
          <h3>{c.title}</h3>
          <p className="case-summary">{c.summary}</p>
          <dl className="case-facts">{c.facts.map(([v, l]) => <div key={l}><dt>{v}</dt><dd>{l}</dd></div>)}</dl>
          <button type="button" className="btn btn-lime btn-sm" onClick={() => show(active)}>{C.work.open}</button>
        </div>
      </div>
      <div className="stack-wrap" ref={root}>
        <div className="stack" data-dealt={dealt ? '' : undefined}
          onKeyDown={e => {
            const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
            if (!d) return; e.preventDefault(); e.stopPropagation(); go(active + d, 'key');
            requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('.scard[aria-current]')?.focus({ preventScroll: true }));
          }}>
          {CASES.map((k, i) => {
            const d = i - active;
            return (
              <button key={k.id} type="button" className="scard" data-case={k.id} data-state={d < 0 ? 'past' : 'on'}
                aria-current={d === 0 ? 'true' : undefined} tabIndex={d === 0 ? 0 : -1}
                aria-label={d === 0 ? `${k.title}: open the case study` : `${k.title}: show this case study`}
                style={{ '--d': d, '--i': i, zIndex: d < 0 ? 300 + d : 200 - d } as CSSProperties}
                onClick={() => (d === 0 ? show(i) : go(i, 'click'))}>
                <span className="scard-art"><CaseArt id={k.id} /></span>
                <span className="scard-n">{pad(i + 1)}</span>
                <span className="scard-tag">{k.tag}</span>
                <span className="scard-t">{k.title}</span>
                <span className="scard-s">{k.facts[0][0]} {k.facts[0][1]}</span>
              </button>
            );
          })}
        </div>
        <p className="svc-hint stack-hint" aria-hidden="true"><ArrowLeft size={14} /> {C.work.hint} <ArrowRight size={14} /></p>
      </div>
      <CaseDialog c={open === null ? null : CASES[open]} onClose={hide} />
    </>
  );
}
