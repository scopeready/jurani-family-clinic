'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { store, openRequest } from './events';
import { type Lang, L, href, basePath, DAY_NAMES } from '@/lib/i18n';

const TZ = 'America/Los_Angeles';
type Hours = { days: number[]; opens: string; closes: string }[];
function lvNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), mins: +p.hour * 60 + +p.minute };
}
const toMin = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3);
const label = (lang: Lang, t: string) => { const h = +t.slice(0, 2), m = t.slice(3); return `${h % 12 || 12}${m === '00' ? '' : ':' + m} ${lang === 'es' ? (h < 12 ? 'a.m.' : 'p.m.') : h < 12 ? 'AM' : 'PM'}`; };

export function OpenStatus({ hours, lang }: { hours: Hours; lang: Lang }) {
  const [txt, setTxt] = useState<{ open: boolean; text: string } | null>(null);
  useEffect(() => {
    const tick = () => {
      const { day, mins } = lvNow();
      const today = hours.find((h) => h.days.includes(day));
      if (today && mins >= toMin(today.opens) && mins < toMin(today.closes)) return setTxt({ open: true, text: L(lang, `Open now · until ${label(lang, today.closes)}`, `Abierto ahora · hasta las ${label(lang, today.closes)}`) });
      if (today && mins < toMin(today.opens)) return setTxt({ open: false, text: L(lang, `Closed now · opens today ${label(lang, today.opens)}`, `Cerrado ahora · abre hoy a las ${label(lang, today.opens)}`) });
      for (let i = 1; i <= 7; i++) {
        const d = (day + i) % 7, h = hours.find((x) => x.days.includes(d));
        if (h) return setTxt({ open: false, text: L(lang, `Closed now · opens ${i === 1 ? 'tomorrow' : DAY_NAMES.en[d]} ${label(lang, h.opens)}`, `Cerrado ahora · abre ${i === 1 ? 'mañana' : `el ${DAY_NAMES.es[d]}`} a las ${label(lang, h.opens)}`) });
      }
    };
    tick(); const id = setInterval(tick, 60000); return () => clearInterval(id);
  }, [hours, lang]);
  return <span><i className={`dot${txt && !txt.open ? ' off' : ''}`} /><b>{txt ? txt.text : L(lang, 'Mon–Fri 8 AM–5 PM', 'Lun–vie 8 a.m.–5 p.m.')}</b></span>;
}

export function TodayRow({ day, lang, children }: { day: number; lang: Lang; children: React.ReactNode[] }) {
  const [today, setToday] = useState(-1);
  useEffect(() => setToday(lvNow().day), []);
  return <tr className={today === day ? 'today' : ''}><td>{children[0]}{today === day ? L(lang, ' (today)', ' (hoy)') : ''}</td><td>{children[1]}</td></tr>;
}

/** Links to the same page in the other language. */
export function LangSwitch({ lang }: { lang: Lang }) {
  const path = usePathname() || '/';
  const base = basePath(path);
  return lang === 'es'
    ? <Link className="lang" href={base} hrefLang="en" lang="en">English</Link>
    : <Link className="lang" href={href('es', base)} hrefLang="es" lang="es">Español</Link>;
}

export function TextSize({ lang }: { lang: Lang }) {
  const [big, setBig] = useState(false);
  useEffect(() => { const b = store.get('jc_big', false); setBig(b); document.documentElement.classList.toggle('big', b); }, []);
  return (
    <button aria-pressed={big} onClick={() => { const b = !big; setBig(b); document.documentElement.classList.toggle('big', b); store.set('jc_big', b); }}>
      {big ? L(lang, 'A− Smaller text', 'A− Letra más pequeña') : L(lang, 'A+ Larger text', 'A+ Letra más grande')}
    </button>
  );
}

export function MenuButton({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const nav = document.getElementById('mainNav'); nav?.classList.toggle('open', open);
    const close = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('#mainNav a')) setOpen(false); };
    document.addEventListener('click', close); return () => document.removeEventListener('click', close);
  }, [open]);
  return (
    <button className="menu" aria-label={L(lang, 'Menu', 'Menú')} aria-expanded={open} aria-controls="mainNav" onClick={() => setOpen(!open)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
    </button>
  );
}

/** visits: [canonical name, label] pairs. The canonical (English) name is what the request form sends. */
export function QuickBook({ visits, lang }: { visits: [string, string][]; lang: Lang }) {
  const [visit, setVisit] = useState(visits[0][0]);
  const [pt, setPt] = useState<'new' | 'returning'>('new');
  return (
    <form className="quick" aria-labelledby="qh" onSubmit={(e) => { e.preventDefault(); openRequest({ visit, patientStatus: pt, step: 2 }); }}>
      <h2 id="qh">{L(lang, 'Request a visit in under a minute', 'Pida una cita en menos de un minuto')}</h2><p>{L(lang, 'What do you need help with?', '¿En qué le podemos ayudar?')}</p>
      <div className="opts">{visits.map(([v, lbl]) => <button type="button" key={v} className="opt" aria-pressed={v === visit} onClick={() => setVisit(v)}>{lbl}</button>)}</div>
      <div className="seg" role="group" aria-label={L(lang, 'Patient type', 'Tipo de paciente')}>
        <button type="button" aria-pressed={pt === 'new'} onClick={() => setPt('new')}>{L(lang, 'New patient', 'Paciente nuevo')}</button>
        <button type="button" aria-pressed={pt === 'returning'} onClick={() => setPt('returning')}>{L(lang, 'Returning', 'Ya soy paciente')}</button>
      </div>
      <button className="btn btn-c" type="submit">{L(lang, 'Continue →', 'Continuar →')}</button>
      <div className="soon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg><span><b>{L(lang, 'Same-day visits usually available.', 'Por lo general hay citas el mismo día.')}</b> {L(lang, 'We call or text to confirm your time.', 'Le llamamos o le escribimos para confirmar la hora.')}</span></div>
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

export function InsuranceChecker({ lang, groups, plans, aliases, phone, maText, maPcpNote }: { lang: Lang; groups: Group[]; plans: string[]; aliases: Record<string, string | null>; phone: string; maText: string; maPcpNote: string }) {
  const [q, setQ] = useState('');
  const [tab, setTab] = useState(groups[0]?.key);
  const [res, setRes] = useState<{ ok: boolean; text: string; adv: boolean } | null>(null);
  const labelOf = (name: string) => groups.flatMap((g) => g.plans).find((x) => x.name === name)?.label || name;
  const check = (v: string) => {
    const s = v.toLowerCase().trim(); if (!s) return setRes(null);
    const all = groups.flatMap((g) => g.plans);
    let m: string | null | undefined = all.find((x) => x.label.toLowerCase() === s)?.name ?? plans.find((i) => i.toLowerCase() === s);
    if (m === undefined) for (const [k, val] of Object.entries(aliases)) if (s.includes(k)) { m = val; break; }
    if (m === undefined) m = plans.find((i) => i.toLowerCase().includes(s) || s.includes(i.toLowerCase().split(' ')[0])) || null;
    const adv = /advantage|ppo|hmo|dual|d-snp|scan|humana|wellcare|devoted|champion|alignment|select health|selecthealth|aarp|healthspring|health spring|cigna medicare|intermountain|medicare /i.test(v) || /advantage|^select health/i.test(m || '');
    setRes(m ? { ok: true, text: m, adv } : { ok: false, text: v, adv });
  };
  const g = groups.find((x) => x.key === tab) || groups[0];
  const pick = (name: string, lbl: string) => { setQ(lbl); check(name); };
  return (
    <div className="insg">
      <div>
        <div className="kick">{L(lang, 'Insurance', 'Seguros')}</div><h2 id="insh">{L(lang, 'Check your insurance in seconds', 'Verifique su seguro en segundos')}</h2>
        <p className="lede">{L(lang, 'We accept Medicare, Medicaid and most major plans. Pick your type of coverage, then tap your plan or type its name.', 'Aceptamos Medicare, Medicaid y la mayoría de los seguros principales. Elija su tipo de cobertura y toque su plan o escriba su nombre.')}</p>
        <div className="itabs" role="tablist" aria-label={L(lang, 'Type of coverage', 'Tipo de cobertura')}>
          {groups.map((x) => <button key={x.key} type="button" role="tab" id={`itab-${x.key}`} aria-selected={x.key === g.key} aria-controls="ipanel" onClick={() => setTab(x.key)}>{x.short || x.title}</button>)}
        </div>
        <div className="ipanel" id="ipanel" role="tabpanel" aria-labelledby={`itab-${g.key}`}>
          <p className="iblurb"><b>{g.title}.</b> {g.blurb}</p>
          <div className="chips">{g.plans.map((x) => <button key={x.name} className="chip" type="button" onClick={() => pick(x.name, x.label)}>{x.label}</button>)}</div>
        </div>
      </div>
      <div className="checker">
        <label htmlFor="insIn">{L(lang, 'Your insurance plan', 'Su plan de seguro')}</label>
        <div className="field">
          <input id="insIn" list="insList" placeholder={L(lang, 'e.g. Aetna, Medicare, UnitedHealthcare', 'p. ej. Aetna, Medicare, UnitedHealthcare')} autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); check(q); } }} />
          <button className="btn btn-t" type="button" onClick={() => check(q)}>{L(lang, 'Check', 'Verificar')}</button>
        </div>
        <datalist id="insList">{groups.flatMap((x) => x.plans).map((x) => <option key={x.name} value={x.label} />)}</datalist>
        <div className={`res${res ? (res.ok ? ' ok' : ' no') : ''}`} role="status" aria-live="polite">
          {res && res.ok && res.text.startsWith('Self-pay') && <><b>{L(lang, 'Self-pay visits are $100', 'Las consultas con pago propio cuestan $100')}</b> {L(lang, 'for new and established patients. You can ask us for a Good Faith Estimate.', 'para pacientes nuevos y establecidos. Puede pedirnos un estimado de buena fe.')} <button className="lnk" type="button" onClick={() => openRequest({})}>{L(lang, 'Request a visit →', 'Pedir una cita →')}</button></>}
          {res && res.ok && !res.text.startsWith('Self-pay') && <><b>{L(lang, `Yes, we accept ${labelOf(res.text)}.`, `Sí, aceptamos ${labelOf(res.text)}.`)}</b> {res.adv ? `${maPcpNote} ` : L(lang, 'Our front office confirms your exact plan when they call. ', 'Nuestra recepción confirma su plan cuando le llame. ')}<button className="lnk" type="button" onClick={() => openRequest({})}>{L(lang, 'Request a visit →', 'Pedir una cita →')}</button></>}
          {res && !res.ok && <><b>{L(lang, `"${res.text}" isn't on our list.`, `"${res.text}" no está en nuestra lista.`)}</b> {res.adv ? `${maText} ` : ''}{L(lang, `Please call ${phone}; self-pay visits are $100, and we can help you find an option.`, `Por favor, llame al ${phone}. Las consultas con pago propio cuestan $100, y le ayudamos a encontrar una opción.`)}</>}
        </div>
        <p className="src">{L(lang, 'Medicare: we accept Original Medicare.', 'Medicare: aceptamos Medicare Original.')} {maText} {L(lang, 'Employer plans each have their own networks, so we confirm your exact plan before your visit.', 'Cada plan de empleador tiene su propia red, así que confirmamos su plan antes de la consulta.')}</p>
      </div>
    </div>
  );
}
