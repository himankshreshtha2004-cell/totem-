'use client';
// "What we build" as the portfolio's UI/UX wheel: service cards ride a tall wheel whose hub sits off to the
// right; the front card is big and upright, the others tilt away along the rim and fade. A dial behind turns
// with it. One scroll or swipe over the wheel turns it one card; arrow keys or a click work too. Scrolling
// anywhere else on the screen moves the page on.
import { useEffect, useRef } from 'react';
import { Workflow, Archive, MousePointerClick, Bot, AppWindow, ShoppingBag, Rocket, type LucideIcon } from 'lucide-react';
import { setState, useStore } from '@/lib/store';
import { wheelStepper, reducedMotion } from '@/lib/gesture';
import { track } from '@/lib/track';
import ServiceArt from './ServiceArt';
import * as C from '@/content/site';

const S = C.build.services, N = S.length, STEP = 21; // degrees between neighbouring cards on the rim
const ICON: Record<string, LucideIcon> = { automation: Workflow, legacy: Archive, websites: MousePointerClick, autonomous: Bot, custom: AppWindow, ecommerce: ShoppingBag, partners: Rocket };
const pad = (n: number) => String(n).padStart(2, '0');

export default function ServiceWheel() {
  const current = useStore(s => s.service);
  const idx = Math.max(0, S.findIndex(s => s.id === current));
  const target = useRef(idx);
  const root = useRef<HTMLDivElement>(null), dial = useRef<SVGGElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]), nums = useRef<(SVGTextElement | null)[]>([]);
  target.current = idx;
  const turn = (i: number) => { i = Math.max(0, Math.min(N - 1, i)); if (S[i].id !== current) { setState({ service: S[i].id }); track('service_view', { service: S[i].id, via: 'wheel' }); } };

  /* the wheel: one smooth position, drawn every frame (only while this chapter is on screen) */
  useEffect(() => {
    const el = root.current!, layer = el.closest<HTMLElement>('.layer')!;
    let pos = target.current, last = performance.now(), raf = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (layer.dataset.on !== 'true') { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      pos += (target.current - pos) * (reducedMotion() ? 1 : 1 - Math.exp(-dt * 8));
      if (Math.abs(target.current - pos) < 0.0005) pos = target.current;
      const W = el.clientWidth, H = el.clientHeight, phone = W < 760;
      const ch = phone ? Math.min(H * 0.28, W * 0.6) : Math.min(H * 0.5, W * 0.27, 440), cw = ch * 0.8;
      const R = phone ? H * 0.62 : H * 0.98;
      const x0 = phone ? W * 0.5 : W * 0.62, cx = x0 + R, cy = phone ? H * 0.3 : H * 0.53;
      for (let i = 0; i < N; i++) {
        const c = cards.current[i]; if (!c) continue;
        const d = i - pos, a = (d * STEP * Math.PI) / 180, ad = Math.abs(d);
        const x = cx - R * Math.cos(a), y = cy + R * Math.sin(a);
        const op = Math.max(0, ad < 1 ? 1 - ad * 0.5 : ad < 2 ? 0.5 - (ad - 1) * 0.32 : 0.18 - (ad - 2) * 0.18);
        const sc = Math.max(0.6, 1 - ad * 0.07);
        c.style.width = `${cw}px`; c.style.height = `${ch}px`; c.style.opacity = String(op);
        c.style.visibility = op < 0.01 ? 'hidden' : 'visible'; c.style.zIndex = String(100 - Math.round(ad * 10));
        c.style.transform = `translate3d(${x - cw / 2}px, ${y - ch / 2}px, 0) rotate(${-d * STEP * 0.8}deg) scale(${sc})`;
        c.tabIndex = Math.round(pos) === i ? 0 : -1;
      }
      const g = dial.current;
      if (g) {
        g.setAttribute('transform', `translate(${cx} ${cy})`);
        g.querySelectorAll<SVGCircleElement>('circle[data-r]').forEach(c => c.setAttribute('r', String(R * parseFloat(c.dataset.r!))));
        g.querySelector('.dial-ticks')?.setAttribute('transform', `rotate(${pos * STEP}) scale(${R / 1000})`);
        const rn = R * (phone ? 0.6 : 0.72); // the numbers ride between the cards and the side index
        for (let i = 0; i < N; i++) {
          const t = nums.current[i]; if (!t) continue;
          const an = ((i - pos) * STEP * Math.PI) / 180;
          t.setAttribute('transform', `translate(${-rn * Math.cos(an)} ${rn * Math.sin(an)}) rotate(${-(i - pos) * STEP})`);
          t.style.opacity = String(Math.abs(i - pos) > 3.2 ? 0 : Math.max(0.1, 1 - Math.abs(i - pos) * 0.45));
        }
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  /* input over the wheel: one scroll gesture or one swipe turns it by exactly one card. Over the cards the
     wheel owns the gesture (even at its ends); scrolling anywhere else on the screen moves the page on. */
  const turnRef = useRef(turn); turnRef.current = turn;
  useEffect(() => {
    const el = root.current!, stepper = wheelStepper(18, { strict: true, settle: 560 });
    const can = (dir: number) => (dir > 0 ? target.current < N - 1 : target.current > 0);
    // only where the cards are (right side on desktop, top on phones)
    const over = (x: number, y: number) => { const r = el.getBoundingClientRect(); return r.width < 760 ? y - r.top < r.height * 0.55 : x - r.left > r.width * 0.45; };
    const onWheel = (e: WheelEvent) => {
      if (!over(e.clientX, e.clientY) || e.ctrlKey) return;
      e.preventDefault(); e.stopPropagation();
      const d = stepper(e); if (d && can(d)) turnRef.current(target.current + d);
    };
    let y0 = 0, x0 = 0, yl = 0, xl = 0, mine = false;
    const ts = (e: TouchEvent) => { y0 = yl = e.touches[0].clientY; x0 = xl = e.touches[0].clientX; mine = over(x0, y0); };
    const tm = (e: TouchEvent) => { yl = e.touches[0].clientY; xl = e.touches[0].clientX; };
    const te = (e: TouchEvent) => {
      if (!mine) return;
      e.stopPropagation();
      const dy = y0 - yl, dx = x0 - xl, big = Math.abs(dy) > Math.abs(dx) ? dy : dx;
      if (Math.abs(big) < 40) return;
      const dir = big > 0 ? 1 : -1; if (can(dir)) turnRef.current(target.current + dir);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', ts, { passive: true }); el.addEventListener('touchmove', tm, { passive: true }); el.addEventListener('touchend', te);
    return () => { el.removeEventListener('wheel', onWheel); el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm); el.removeEventListener('touchend', te); };
  }, []);

  return (
    <div className="svc" ref={root}>
      <svg className="dial" aria-hidden="true" focusable="false">
        <g ref={dial}>
          <circle data-r="1" fill="none" stroke="var(--lime)" strokeOpacity=".3" strokeWidth="1.5" strokeDasharray="2 7" />
          <circle data-r="0.84" fill="none" stroke="var(--lime)" strokeOpacity=".18" strokeWidth="1" />
          <circle data-r="0.52" fill="var(--lime)" fillOpacity=".04" stroke="var(--lime)" strokeOpacity=".18" strokeWidth="1" />
          <g className="dial-ticks">
            {Array.from({ length: 144 }, (_, i) => {
              const long = i % 12 === 0, a = (i * 2.5 * Math.PI) / 180, r1 = 700, r2 = long ? 668 : 684;
              return <line key={i} x1={-Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={-Math.cos(a) * r2} y2={Math.sin(a) * r2}
                stroke="var(--lime)" strokeOpacity={long ? 0.5 : 0.22} strokeWidth={long ? 2 : 1} vectorEffect="non-scaling-stroke" />;
            })}
          </g>
          {S.map((s, i) => <text key={s.id} ref={el => { nums.current[i] = el; }} className="dial-num" textAnchor="middle" dominantBaseline="middle">{pad(i + 1)}</text>)}
        </g>
      </svg>
      <div className="svc-cards" role="listbox" aria-label="Services" aria-orientation="vertical"
        onKeyDown={e => {
          const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
          if (!d) return; e.preventDefault(); e.stopPropagation(); turn(idx + d);
          requestAnimationFrame(() => cards.current[Math.max(0, Math.min(N - 1, idx + d))]?.focus({ preventScroll: true }));
        }}>
        {S.map((s, i) => {
          const Icon = ICON[s.id];
          return (
            <button key={s.id} ref={el => { cards.current[i] = el; }} type="button" role="option" aria-selected={i === idx}
              className="svc-card" onClick={() => turn(i)}>
              <span className="svc-n">{pad(i + 1)}</span>
              <span className="svc-pic"><ServiceArt id={s.id} /></span>
              <Icon aria-hidden size={24} strokeWidth={1.6} />
              <span className="svc-name">{s.name}</span>
              <span className="svc-short">{s.short}</span>
            </button>
          );
        })}
      </div>
      <p className="svc-hint" aria-hidden="true">Scroll or swipe to turn the wheel</p>
    </div>
  );
}
