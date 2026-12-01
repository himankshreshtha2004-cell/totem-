'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { useStore, type Interest } from '@/lib/store';
import { track } from '@/lib/track';
import { SITE } from '@/config/site';
import * as C from '@/content/site';

type Fields = { name: string; email: string; company: string; problem: string; interest: Interest; timeline: string };
type Errors = Partial<Record<keyof Fields, string>>;
const FREE_MAIL = /@(gmail|yahoo|hotmail|outlook|icloud|proton|rediffmail)\./i;

function validate(f: Fields, topic: string): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = 'Enter your name.';
  if (!f.email.trim()) e.email = 'Enter your work email.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Enter an email like name@company.com.';
  if (!f.company.trim()) e.company = 'Enter your company name, or “Independent”.';
  // the pre-filled topic ("Ecommerce: ") doesn't count as describing the problem
  const own = topic && f.problem.startsWith(`${topic}:`) ? f.problem.slice(topic.length + 1) : f.problem;
  if (own.trim().length < 10) e.problem = 'Tell us a little more: one or two sentences is enough.';
  return e;
}

export default function ContactForm() {
  const enquiry = useStore(s => s.enquiry);
  const [f, setF] = useState<Fields>({ name: '', email: '', company: '', problem: '', interest: 'services', timeline: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'mail' | 'error' | 'unconnected'>('idle');
  const [started, setStarted] = useState(false);

  // a CTA elsewhere on the page can pre-select the interest and topic
  useEffect(() => {
    setF(x => ({ ...x, interest: enquiry.interest, problem: x.problem || (enquiry.topic ? `${enquiry.topic}: ` : '') }));
  }, [enquiry]);

  const set = <K extends keyof Fields>(k: K, v: Fields[K]) => {
    if (!started) { setStarted(true); track('form_start', { interest: f.interest }); }
    setF(x => ({ ...x, [k]: v }));
    if (errors[k]) setErrors(e => ({ ...e, [k]: undefined }));
  };

  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const e = validate(f, enquiry.topic); setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      (ev.currentTarget.querySelector(`[name=${first}]`) as HTMLElement)?.focus();
      track('form_invalid', { fields: Object.keys(e).join(',') });
      return;
    }
    const payload = { ...f, source: 'totem-site', page: location.href };
    if (SITE.formEndpoint) {
      setStatus('sending');
      try {
        const r = await fetch(SITE.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
        if (!r.ok) throw new Error(String(r.status));
        setStatus('sent'); track('form_submit', { interest: f.interest, timeline: f.timeline || 'unset' });
      } catch { setStatus('error'); track('form_error'); }
      return;
    }
    if (SITE.contactEmail) {
      const body = `Name: ${f.name}\nCompany: ${f.company}\nEmail: ${f.email}\nInterested in: ${f.interest === 'velocity' ? 'Velocity' : 'Services'}\nTimeline: ${f.timeline || 'Not given'}\n\n${f.problem}`;
      location.href = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(`Project enquiry from ${f.company}`)}&body=${encodeURIComponent(body)}`;
      setStatus('mail'); track('form_submit', { interest: f.interest, via: 'mailto' });
      return;
    }
    setStatus('unconnected'); track('form_submit', { interest: f.interest, via: 'unconnected' });
  }

  if (status === 'sent') return (
    <div className="form-done" role="status">
      <h3>Message sent.</h3>
      <p>Thanks, {f.name.split(' ')[0]}. We’ll reply to {f.email} to plan a first conversation.</p>
    </div>
  );

  const err = (k: keyof Fields) => errors[k] ? <span className="field-error" id={`${k}-err`}>{errors[k]}</span> : null;
  const aria = (k: keyof Fields) => ({ 'aria-invalid': !!errors[k] || undefined, 'aria-describedby': errors[k] ? `${k}-err` : undefined });

  return (
    <form className="form" noValidate onSubmit={submit}>
      <fieldset className="field">
        <legend>I’m interested in</legend>
        <div className="seg seg-form">
          {([['services', 'Services'], ['velocity', 'Velocity']] as const).map(([v, l]) => (
            <label key={v}><input type="radio" name="interest" value={v} checked={f.interest === v} onChange={() => set('interest', v)} /><span>{l}</span></label>
          ))}
        </div>
      </fieldset>
      <div className="row2">
        <label className="field"><span>Name</span><input name="name" autoComplete="name" value={f.name} onChange={e => set('name', e.target.value)} {...aria('name')} />{err('name')}</label>
        <label className="field"><span>Work email</span><input name="email" type="email" autoComplete="email" inputMode="email" value={f.email} onChange={e => set('email', e.target.value)} {...aria('email')} />{err('email')}
          {!errors.email && FREE_MAIL.test(f.email) && <span className="field-hint">A company address helps us reply faster, but this is fine too.</span>}</label>
      </div>
      <div className="row2">
      <label className="field"><span>Company</span><input name="company" autoComplete="organization" value={f.company} onChange={e => set('company', e.target.value)} {...aria('company')} />{err('company')}</label>
      <label className="field"><span>Timeline <em>(optional)</em></span>
        <select name="timeline" value={f.timeline} onChange={e => set('timeline', e.target.value)}>
          <option value="">Choose one</option>
          {C.connect.timelines.map(t => <option key={t}>{t}</option>)}
        </select></label>
      </div>
      <label className="field"><span>What do you want to solve?</span>
        <textarea name="problem" rows={2} value={f.problem} onChange={e => set('problem', e.target.value)} {...aria('problem')}
          placeholder={f.interest === 'velocity' ? 'For example: our team of 40 uses ChatGPT daily and results are inconsistent.' : 'For example: our orders are re-typed into three systems every day.'} />{err('problem')}</label>
      <button type="submit" className="btn btn-lime btn-block" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : C.connect.submit}</button>
      <p className="form-status" role="status">
        {status === 'error' && 'Your message didn’t send. Check your connection and press Start a conversation again.'}
        {status === 'mail' && 'Your email app should open with the message ready to send.'}
        {status === 'unconnected' && 'Message not sent: this preview isn’t connected to an inbox yet. Set NEXT_PUBLIC_FORM_ENDPOINT or NEXT_PUBLIC_CONTACT_EMAIL (see README).'}
      </p>
    </form>
  );
}
