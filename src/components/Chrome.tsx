'use client';
// Header and the small chapter readout. Both stay out of the way on the first screen.
import { Orbit } from 'lucide-react';
import { SCENES } from '@/lib/timeline';
import { setState, useStore } from '@/lib/store';
import { goTo, startEnquiry } from '@/lib/nav';

export function Mark({ size = 26 }: { size?: number }) {
  // simple T monolith mark: placeholder until Totem's logo file is supplied
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="mark">
      <rect x="4" y="5" width="24" height="5" rx="1" fill="currentColor" />
      <rect x="13" y="10" width="6" height="18" rx="1" fill="currentColor" />
      <rect x="14.8" y="11" width="2.4" height="15" fill="var(--lime)" />
    </svg>
  );
}

export function Header() {
  const explored = useStore(s => s.explored), active = useStore(s => s.active), atIndex = useStore(s => s.atIndex);
  const light = SCENES[active]?.light;
  return (
    <header className="hud-top" data-explored={explored ? '' : undefined} data-light={light ? '' : undefined} data-index={atIndex && active === 1 ? '' : undefined}>
      <a href="#" className="brand" onClick={e => { e.preventDefault(); goTo('hero', 'logo'); }} aria-label="Totem Tech, back to the start">
        <Mark /><span>Totem Tech</span>
      </a>
      <ChapterReadout />
      <div className="hud-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setState({ indexOpen: true })}>
          <Orbit size={17} aria-hidden /> Chapters
        </button>
        <button type="button" className="btn btn-lime btn-sm" onClick={() => startEnquiry('services', '', 'header')}>Discuss a project</button>
      </div>
    </header>
  );
}

export function ChapterReadout() {
  const active = useStore(s => s.active), explored = useStore(s => s.explored);
  const s = SCENES[active], n = active + 1, total = SCENES.length;
  return (
    <div className="readout" data-show={explored && active > 0 ? '' : undefined} data-light={s.light ? '' : undefined} aria-live="polite">
      <span className="readout-n">{String(n).padStart(2, '0')}<span>/{total}</span></span>
      <span className="readout-name">{s.label}</span>
      <span className="readout-bar" aria-hidden><i style={{ transform: `scaleX(${n / total})` }} /></span>
    </div>
  );
}
