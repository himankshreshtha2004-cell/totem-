'use client';
// The 12 chapters. Each is a fixed layer over the film (see CinemaStage): it fades and rises in only as the
// camera arrives on its frame, and fades out as the camera leaves. The element marked data-grow is the one
// that grows out of the light when you arrive through the tunnel.
import { useState, type ReactNode } from 'react';
import { Zap, ExternalLink } from 'lucide-react';
import { SCENES, sceneIndex } from '@/lib/timeline';
import { setState, useStore } from '@/lib/store';
import { goTo, startEnquiry, stepChapter } from '@/lib/nav';
import { track } from '@/lib/track';
import { SITE } from '@/config/site';
import * as C from '@/content/site';
import ContactForm from './ContactForm';
import ServiceWheel from './ServiceWheel';
import CaseStack, { CaseArt } from './CaseStack';
import { Mark } from './Chrome';
import { ChapterChips } from './JourneyIndex';

function Layer({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  const i = sceneIndex(id), s = SCENES[i];
  return (
    <section id={id} className={`layer layer--${id} ${className}`} data-i={i} data-align={s.align} data-light={s.light ? '' : undefined}
      data-on={i === 0 ? 'true' : 'false'} inert={i !== 0} aria-labelledby={`${id}-title`}
      style={{ ['--v' as string]: i === 0 ? 1 : 0 }}>
      {children}
    </section>
  );
}
const Title = ({ id, children, as: H = 'h2' }: { id: string; children: ReactNode; as?: 'h1' | 'h2' }) =>
  <H id={`${id}-title`} tabIndex={-1} className={H === 'h1' ? 'display' : 'title'}>{children}</H>;

export function Hero() {
  return (
    <Layer id="hero">
      <div className="hero-copy" data-grow>
        <Title id="hero" as="h1">{C.hero.title}</Title>
        <p className="lead">{C.hero.lead}</p>
        <div className="actions">
          <button type="button" className="btn btn-lime" onClick={() => startEnquiry('services', '', 'hero')}>{C.hero.primary}</button>
          <button type="button" className="btn btn-glass" onClick={() => { track('velocity_explore', { source: 'hero' }); goTo('velocity', 'hero'); }}>{C.hero.secondary}</button>
        </div>
      </div>
      <button type="button" className="cue" onClick={() => stepChapter(1)}><span aria-hidden="true" />{C.hero.cue}</button>
    </Layer>
  );
}

export function Journey() {
  return (
    <Layer id="journey">
      <div className="journey-copy" data-grow>
        <Title id="journey">{C.journey.title}</Title>
        <p>{C.journey.body}</p>
        {/* every chapter as a list: visible on phones (where the frame's edges are cropped), for screen readers elsewhere */}
        <div className="journey-chips"><ChapterChips /></div>
      </div>
    </Layer>
  );
}

export function Who() {
  return (
    <Layer id="who">
      <div className="panel" data-grow>
        <Title id="who">{C.who.title}</Title>
        {C.who.body.map((p, i) => <p key={i} className="body">{p}</p>)}
        <dl className="facts">
          {C.who.facts.map(f => <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>)}
        </dl>
      </div>
      <aside className="who-shelf" aria-labelledby="who-shelf-title">
        <h3 id="who-shelf-title">{C.whoShelf.title}</h3>
        <ul>
          {C.work.cases.map((k, i) => (
            <li key={k.id} style={{ ['--i' as string]: i }}>
              <button type="button" onClick={() => { setState({ workCase: i }); track('shelf_case', { case: k.id }); goTo('work', 'who-shelf'); }}
                aria-label={`${k.title}: ${C.whoShelf.hint.toLowerCase()}`}>
                <span className="shelf-art"><CaseArt id={k.id} /></span>
                <span className="shelf-tag">{k.tag}</span>
                <span className="shelf-t">{k.title}</span>
                <span className="shelf-f"><b>{k.facts[0][0]}</b> {k.facts[0][1]}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </Layer>
  );
}

export function Problems() {
  return (
    <Layer id="problems">
      <div className="panel panel-wide" data-grow>
        <Title id="problems">{C.problems.title}</Title>
        <p className="body">{C.problems.body}</p>
        <ul className="problem-list">
          {C.problems.items.map(p => (
            <li key={p.title}>
              <button type="button" onClick={() => { setState({ service: p.service }); track('problem_select', { problem: p.title, service: p.service }); goTo('build', 'problem'); }}>
                <strong>{p.title}</strong><span>{p.text}</span>
                <em>How we fix it</em>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Layer>
  );
}

export function Serve() {
  return (
    <Layer id="serve">
      <div className="panel panel-wide" data-grow>
        <Title id="serve">{C.serve.title}</Title>
        <p className="body">{C.serve.body}</p>
        <div className="paths">
          {C.serve.paths.map(p => (
            <article key={p.id} className="path">
              <p className="path-who">{p.who}</p>
              <h3>{p.title}</h3>
              <p>{p.need}</p>
              <p className="path-offer">{p.offer}</p>
              <button type="button" className="btn btn-glass btn-sm" onClick={() => {
                track('segment_select', { segment: p.id });
                if (p.target === 'connect') startEnquiry('services', 'Product partnership', 'segment'); else goTo(p.target, 'segment');
              }}>{p.cta}</button>
            </article>
          ))}
        </div>
      </div>
    </Layer>
  );
}

export function Build() {
  const current = useStore(s => s.service);
  const svc = C.build.services.find(s => s.id === current) ?? C.build.services[0];
  const n = C.build.services.indexOf(svc) + 1;
  return (
    <Layer id="build">
      <ServiceWheel />
      <div className="panel panel-build" data-grow>
        <Title id="build">{C.build.title}</Title>
        <div className="service-detail" key={svc.id} aria-live="polite">
          <p className="case-count"><b>{String(n).padStart(2, '0')}</b> / {String(C.build.services.length).padStart(2, '0')}</p>
          <h3>{svc.name}</h3>
          <p>{svc.text}</p>
          <ul>{svc.covers.map(c => <li key={c}>{c}</li>)}</ul>
          <button type="button" className="btn btn-lime" onClick={() => startEnquiry('services', svc.name, 'service')}>Discuss {svc.name.toLowerCase()}</button>
        </div>
      </div>
    </Layer>
  );
}

export function Work() {
  return <Layer id="work"><CaseStack /></Layer>;
}

export function Velocity() {
  return (
    <Layer id="velocity">
      <div className="panel panel-light panel-wide panel-velocity" data-grow>
        <div className="v-main">
          <p className="v-name"><Zap aria-hidden size={18} /> {C.velocity.name}</p>
          <Title id="velocity">{C.velocity.title}</Title>
          <p className="body">{C.velocity.body}</p>
          <dl className="facts facts-light">
            {C.velocity.stats.map(f => <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>)}
          </dl>
          <div className="actions">
            <a className="btn btn-ink" href={SITE.velocityUrl} target="_blank" rel="noopener" onClick={() => track('velocity_try', { source: 'velocity' })}>{C.velocity.primary} <ExternalLink size={15} aria-hidden /></a>
            <a className="btn btn-outline-ink" href={SITE.chromeStoreUrl} target="_blank" rel="noopener" onClick={() => track('velocity_install', { source: 'velocity' })}>{C.velocity.chrome} <ExternalLink size={15} aria-hidden /></a>
            <button type="button" className="btn btn-text-ink" onClick={() => startEnquiry('velocity', 'Velocity Enterprise', 'velocity')}>{C.velocity.team}</button>
          </div>
        </div>
        <div className="v-side">
          {/* wordless diagram of the idea, so no product UI is invented */}
          <div className="v-demo" role="img" aria-label="Diagram: a rough idea goes in, Velocity enhances it in one click, and a clear prompt with context comes out.">
            <div className="v-card"><span className="v-cap">{C.velocity.demo.rough}</span><i style={{ width: '72%' }} /><i style={{ width: '40%' }} /><i style={{ width: '58%' }} /></div>
            <div className="v-go"><Zap aria-hidden size={16} />{C.velocity.demo.action}</div>
            <div className="v-card v-card-out"><span className="v-cap">{C.velocity.demo.clear}</span>
              <b /><i style={{ width: '92%' }} /><i style={{ width: '84%' }} /><b /><i style={{ width: '88%' }} /><span className="v-chips"><u /><u /><u /></span></div>
          </div>
          <ul className="v-plans" aria-label="Plans">
            {C.velocity.plans.map(p => <li key={p.name}><b>{p.name}</b><span>{p.text}</span></li>)}
          </ul>
        </div>
        <ul className="v-features">
          {C.velocity.features.map(f => <li key={f.id}><h3>{f.name}</h3><p>{f.text}</p></li>)}
        </ul>
      </div>
    </Layer>
  );
}

export function Process() {
  return (
    <Layer id="process">
      <div className="panel panel-wide" data-grow>
        <Title id="process">{C.process.title}</Title>
        <p className="body">{C.process.body}</p>
        <ol className="steps">
          {C.process.steps.map((s, i) => (
            <li key={s.title} style={{ ['--i' as string]: i }}><span className="step-n" aria-hidden>{i + 1}</span><h3>{s.title}</h3><p>{s.text}</p></li>
          ))}
        </ol>
      </div>
    </Layer>
  );
}

export function Why() {
  return (
    <Layer id="why">
      <div className="panel panel-wide" data-grow>
        <Title id="why">{C.why.title}</Title>
        <p className="body">{C.why.body}</p>
        <div className="why-groups">
          {C.why.groups.map(g => (
            <section key={g.name} aria-label={g.name}>
              <h3>{g.name}</h3><p>{g.text}</p>
              <ul className="chips">{g.items.map(it => <li key={it}>{it}</li>)}</ul>
            </section>
          ))}
        </div>
      </div>
    </Layer>
  );
}

export function Funnel() {
  const [which, setWhich] = useState<'services' | 'velocity'>('services');
  const f = C.funnel[which];
  return (
    <Layer id="funnel">
      <div className="panel panel-wide" data-grow>
        <Title id="funnel">{C.funnel.title}</Title>
        <p className="body">{C.funnel.body}</p>
        <div className="seg" role="radiogroup" aria-label="Choose a path">
          {(['services', 'velocity'] as const).map(k => (
            <button key={k} type="button" role="radio" aria-checked={which === k} tabIndex={which === k ? 0 : -1}
              onClick={() => { setWhich(k); track('funnel_view', { funnel: k }); }}
              onKeyDown={e => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) { e.preventDefault(); const n = k === 'services' ? 'velocity' : 'services'; setWhich(n); (e.currentTarget.parentElement?.querySelector(`[data-k=${n}]`) as HTMLElement)?.focus(); } }}
              data-k={k}>{C.funnel[k].name}</button>
          ))}
        </div>
        <ol className="flow" key={which}>
          {f.steps.map((s, i) => {
            const go = () => {
              track('funnel_step', { funnel: which, step: i + 1 });
              if ('interest' in s && s.interest) startEnquiry(s.interest, s.interest === 'velocity' ? 'Velocity Enterprise' : '', 'funnel');
              else if ('target' in s && s.target) goTo(s.target, 'funnel');
            };
            const actionable = 'target' in s || 'href' in s;
            return (
              <li key={s.label}>
                <span className="flow-n" aria-hidden>{i + 1}</span>
                {'href' in s ? <a className="flow-link" href={SITE.velocityUrl} target="_blank" rel="noopener" onClick={go}>{s.label}</a>
                  : actionable ? <button type="button" onClick={go}>{s.label}</button> : <span className="flow-end">{s.label}</span>}
                {'note' in s && s.note && <small>{s.note}</small>}
              </li>
            );
          })}
        </ol>
      </div>
    </Layer>
  );
}

export function Connect() {
  return (
    <Layer id="connect">
      <div className="connect-wrap" data-grow>
        <div className="connect-grid">
          <div className="connect-copy">
            <Title id="connect">{C.connect.title}</Title>
            <p className="lead">{C.connect.body}</p>
          </div>
          <div className="panel panel-form"><ContactForm /></div>
        </div>
        <footer className="footer">
          <div className="brand"><Mark /><span>Totem Tech</span></div>
          <p className="footer-line">{C.footer.line}</p>
          <address><span>{C.footer.address}</span><a href={`mailto:${C.footer.email}`}>{C.footer.email}</a></address>
          <ul className="footer-social">
            {C.footer.social.map(l => <li key={l.href}><a href={l.href} target="_blank" rel="noopener">{l.label}</a></li>)}
            <li><a href={SITE.velocityUrl} target="_blank" rel="noopener">thinkvelocity.ai</a></li>
          </ul>
        </footer>
      </div>
    </Layer>
  );
}
