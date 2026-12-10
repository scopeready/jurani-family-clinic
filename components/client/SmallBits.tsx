'use client';
import { useEffect, useState } from 'react';
import { store, openRequest } from './events';

const TZ = 'America/Los_Angeles';
type Hours = { days: number[]; opens: string; closes: string }[];
function lvNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), mins: +p.hour * 60 + +p.minute };
}
const toMin = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3);
const label = (t: string) => { const h = +t.slice(0, 2), m = t.slice(3); return `${h % 12 || 12}${m === '00' ? '' : ':' + m} ${h < 12 ? 'AM' : 'PM'}`; };

export function OpenStatus({ hours }: { hours: Hours }) {
  const [txt, setTxt] = useState<{ open: boolean; text: string } | null>(null);
  useEffect(() => {
    const tick = () => {
      const { day, mins } = lvNow();
      const today = hours.find((h) => h.days.includes(day));
      if (today && mins >= toMin(today.opens) && mins < toMin(today.closes)) return setTxt({ open: true, text: `Open now · until ${label(today.closes)}` });
      if (today && mins < toMin(today.opens)) return setTxt({ open: false, text: `Closed now · opens today ${label(today.opens)}` });
      for (let i = 1; i <= 7; i++) {
        const d = (day + i) % 7, h = hours.find((x) => x.days.includes(d));
        if (h) return setTxt({ open: false, text: `Closed now · opens ${i === 1 ? 'tomorrow' : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]} ${label(h.opens)}` });
      }
    };
    tick(); const id = setInterval(tick, 60000); return () => clearInterval(id);
  }, [hours]);
  return <span><i className={`dot${txt && !txt.open ? ' off' : ''}`} /><b>{txt ? txt.text : 'Mon–Fri 8 AM–5 PM'}</b></span>;
}

export function TodayRow({ day, children }: { day: number; children: React.ReactNode[] }) {
  const [today, setToday] = useState(-1);
  useEffect(() => setToday(lvNow().day), []);
  return <tr className={today === day ? 'today' : ''}><td>{children[0]}{today === day ? ' (today)' : ''}</td><td>{children[1]}</td></tr>;
}

export function TextSize() {
  const [big, setBig] = useState(false);
  useEffect(() => { const b = store.get('jc_big', false); setBig(b); document.documentElement.classList.toggle('big', b); }, []);
  return (
    <button aria-pressed={big} onClick={() => { const b = !big; setBig(b); document.documentElement.classList.toggle('big', b); store.set('jc_big', b); }}>
      {big ? 'A− Smaller text' : 'A+ Larger text'}
    </button>
  );
}

export function MenuButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const nav = document.getElementById('mainNav'); nav?.classList.toggle('open', open);
    const close = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('#mainNav a')) setOpen(false); };
    document.addEventListener('click', close); return () => document.removeEventListener('click', close);
  }, [open]);
  return (
    <button className="menu" aria-label="Menu" aria-expanded={open} aria-controls="mainNav" onClick={() => setOpen(!open)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
    </button>
  );
}

export function QuickBook({ visits }: { visits: string[] }) {
  const [visit, setVisit] = useState(visits[0]);
  const [pt, setPt] = useState<'new' | 'returning'>('new');
  return (
    <form className="quick" aria-labelledby="qh" onSubmit={(e) => { e.preventDefault(); openRequest({ visit, patientStatus: pt, step: 2 }); }}>
      <h2 id="qh">Request a visit in under a minute</h2><p>What do you need help with?</p>
      <div className="opts">{visits.map((v) => <button type="button" key={v} className="opt" aria-pressed={v === visit} onClick={() => setVisit(v)}>{v}</button>)}</div>
      <div className="seg" role="group" aria-label="Patient type">
        <button type="button" aria-pressed={pt === 'new'} onClick={() => setPt('new')}>New patient</button>
        <button type="button" aria-pressed={pt === 'returning'} onClick={() => setPt('returning')}>Returning</button>
      </div>
      <button className="btn btn-c" type="submit">Continue →</button>
      <div className="soon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg><span><b>Same-day visits usually available.</b> We call or text to confirm your time.</span></div>
    </form>
  );
}

export function HeroVideo() {
  // Swaps the hero photo for /img/hero.mp4 when that file exists (and the visitor hasn't asked for reduced motion).
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, autoplay: true, preload: 'auto' });
    v.setAttribute('aria-hidden', 'true');
    v.addEventListener('loadeddata', () => { const m = document.getElementById('heroMedia'); if (!m) return; v.poster = (m.querySelector('img') as HTMLImageElement | null)?.currentSrc || ''; m.replaceChildren(v); v.play().catch(() => {}); }, { once: true });
    v.src = '/img/hero.mp4';
  }, []);
  return null;
}

type Group = { key: string; title: string; short?: string; blurb: string; plans: { label: string; name: string }[] };

export function InsuranceChecker({ groups, plans, aliases, phone, maText, maPcpNote }: { groups: Group[]; plans: string[]; aliases: Record<string, string | null>; phone: string; maText: string; maPcpNote: string }) {
  const [q, setQ] = useState('');
  const [tab, setTab] = useState(groups[0]?.key);
  const [res, setRes] = useState<{ ok: boolean; text: string; adv: boolean } | null>(null);
  const check = (v: string) => {
    const s = v.toLowerCase().trim(); if (!s) return setRes(null);
    let m: string | null | undefined = plans.find((i) => i.toLowerCase() === s);
    if (m === undefined) for (const [k, val] of Object.entries(aliases)) if (s.includes(k)) { m = val; break; }
    if (m === undefined) m = plans.find((i) => i.toLowerCase().includes(s) || s.includes(i.toLowerCase().split(' ')[0])) || null;
    const adv = /advantage|ppo|hmo|dual|d-snp|scan|humana|wellcare|devoted|champion|alignment|select health|selecthealth|aarp|healthspring|health spring|cigna medicare|intermountain|medicare /i.test(v) || /advantage|^select health/i.test(m || '');
    setRes(m ? { ok: true, text: m, adv } : { ok: false, text: v, adv });
  };
  const g = groups.find((x) => x.key === tab) || groups[0];
  const pick = (name: string, label: string) => { setQ(label); check(name); };
  return (
    <div className="insg">
      <div>
        <div className="kick">Insurance</div><h2 id="insh">Check your insurance in seconds</h2>
        <p className="lede">We accept Medicare, Medicaid and most major plans. Pick your type of coverage, then tap your plan or type its name.</p>
        <div className="itabs" role="tablist" aria-label="Type of coverage">
          {groups.map((x) => <button key={x.key} type="button" role="tab" id={`itab-${x.key}`} aria-selected={x.key === g.key} aria-controls="ipanel" onClick={() => setTab(x.key)}>{x.short || x.title}</button>)}
        </div>
        <div className="ipanel" id="ipanel" role="tabpanel" aria-labelledby={`itab-${g.key}`}>
          <p className="iblurb"><b>{g.title}.</b> {g.blurb}</p>
          <div className="chips">{g.plans.map((x) => <button key={x.name} className="chip" type="button" onClick={() => pick(x.name, x.label)}>{x.label}</button>)}</div>
        </div>
      </div>
      <div className="checker">
        <label htmlFor="insIn">Your insurance plan</label>
        <div className="field">
          <input id="insIn" list="insList" placeholder="e.g. Aetna, Medicare, UnitedHealthcare" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); check(q); } }} />
          <button className="btn btn-t" type="button" onClick={() => check(q)}>Check</button>
        </div>
        <datalist id="insList">{groups.flatMap((x) => x.plans).map((x) => <option key={x.name} value={x.label} />)}</datalist>
        <div className={`res${res ? (res.ok ? ' ok' : ' no') : ''}`} role="status" aria-live="polite">
          {res && res.ok && res.text.startsWith('Self-pay') && <><b>Self-pay visits are $100</b> for new and established patients. You can ask us for a Good Faith Estimate. <button className="lnk" type="button" onClick={() => openRequest({})}>Request a visit →</button></>}
          {res && res.ok && !res.text.startsWith('Self-pay') && <><b>Yes, we accept {res.text}.</b> {res.adv ? `${maPcpNote} ` : 'Our front office confirms your exact plan when they call. '}<button className="lnk" type="button" onClick={() => openRequest({})}>Request a visit →</button></>}
          {res && !res.ok && <><b>&quot;{res.text}&quot; isn&apos;t on our list.</b> {res.adv ? `${maText} ` : ''}Please call {phone}; self-pay visits are $100, and we can help you find an option.</>}
        </div>
        <p className="src">Medicare: we accept Original Medicare. {maText} Employer plans each have their own networks, so we confirm your exact plan before your visit.</p>
      </div>
    </div>
  );
}
