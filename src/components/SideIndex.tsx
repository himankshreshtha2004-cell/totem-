'use client';
// Always-visible chapter index on the right, as in the portfolio: numbers and dashes, the name slides out on
// hover and for the chapter you're in. A click plays the film to that chapter. It steps aside on the film's own
// index, where the bubbles are the chapters.
import { SCENES } from '@/lib/timeline';
import { useStore } from '@/lib/store';
import { goTo } from '@/lib/nav';

export default function SideIndex() {
  const active = useStore(s => s.active), explored = useStore(s => s.explored), atIndex = useStore(s => s.atIndex);
  const light = SCENES[active]?.light;
  return (
    <nav className="side-index" aria-label="Chapters" data-show={explored && !atIndex ? '' : undefined} data-away={atIndex ? '' : undefined} data-light={light ? '' : undefined}>
      <ol>
        {SCENES.map((s, i) => (
          <li key={s.id} className={i === active ? 'is-current' : undefined}>
            <a href={`#${s.id}`} aria-current={i === active ? 'true' : undefined} onClick={e => { e.preventDefault(); goTo(s.id, 'side-index'); }}>
              <span className="side-index__n">{String(i + 1).padStart(2, '0')}</span>
              <span className="side-index__l">{s.id === 'hero' ? 'Intro' : s.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
