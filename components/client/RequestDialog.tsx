'use client';
import { useEffect, useRef, useState } from 'react';
import { nextClinicDays, type ReqOpts } from './events';

type Prov = { key: string; name: string; minAge: number; adults: boolean };
type Props = { visitTypes: { name: string; hint: string }[]; insuranceGroups: { title: string; plans: { label: string; name: string }[] }[]; providers: Prov[]; phone: string; textPhone: string; textE164: string; phoneE164: string; frontOffice: string[]; bring: string; arrive: string };
type Done = { reference: string; message: string; demo: boolean };

export default function RequestDialog(p: Props) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(1);
  const [visit, setVisit] = useState('');
  const [pt, setPt] = useState<'new' | 'returning'>('new');
  const [forWhom, setForWhom] = useState<'adult' | 'child'>('adult');
  const [ins, setIns] = useState('');
  const [prov, setProv] = useState('any');
  const [asap, setAsap] = useState(true);
  const [days, setDays] = useState<string[]>([]);
  const [time, setTime] = useState<'any' | 'morning' | 'afternoon'>('any');
  const [f, setF] = useState({ name: '', phone: '', email: '', contactBy: 'call' as 'call' | 'text', sms: false });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const [dayOpts, setDayOpts] = useState<{ key: string; short: string; label: string }[]>([]);

  useEffect(() => {
    const open = (e: Event) => {
      const o = (e as CustomEvent<ReqOpts>).detail || {};
      const v = o.visit || '';
      setVisit(v); setPt(o.patientStatus || 'new'); setProv(o.provider || 'any');
      setForWhom(v === 'Well-child exam' || o.provider === 'jurani' ? 'child' : 'adult');
      setIns(''); setAsap(true); setDays([]); setTime('any'); setErr(''); setDone(null); setStep(v ? 2 : 1);
      setDayOpts(nextClinicDays(8));
      if (!dlg.current?.open) dlg.current?.showModal();
    };
    window.addEventListener('jc:request', open);
    return () => window.removeEventListener('jc:request', open);
  }, []);

  const close = () => dlg.current?.close();
  const provOpts = p.providers.filter((x) => (forWhom === 'adult' ? x.adults : true));
  const provName = (k: string) => p.providers.find((x) => x.key === k)?.name || 'First available';
  const toggleDay = (k: string) => { setAsap(false); setDays((d) => (d.includes(k) ? d.filter((x) => x !== k) : d.length < 3 ? [...d, k] : d)); };

  async function send() {
    if (f.name.trim().length < 2) return setErr('Please enter your full name.');
    if (f.phone.replace(/\D/g, '').length < 10) return setErr('Please enter a 10-digit phone number.');
    if (f.contactBy === 'text' && !f.sms) return setErr('Please check the box so we can text you, or choose "Call me".');
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ visit, patientStatus: pt, forWhom, provider: prov, insurance: ins, days, time, asap, name: f.name, phone: f.phone, email: f.email, contactBy: f.contactBy, smsConsent: f.sms }) });
      const j = await r.json();
      if (!j.ok) { setErr(j.error || `Something went wrong. Please call ${p.phone}.`); return; }
      setDone(j); setStep(5);
    } catch { setErr(`We couldn't send your request. Please call ${p.phone} or text ${p.textPhone}.`); } finally { setBusy(false); }
  }

  const first = f.name.trim().split(' ')[0];
  const whenText = asap ? 'As soon as possible' : `${days.length ? days.join(', ') : 'Any weekday'}${time !== 'any' ? `, ${time}` : ''}`;
  return (
    <dialog ref={dlg} aria-labelledby="rqh" onClick={(e) => { if (e.target === dlg.current) close(); }}>
      <div className="dh"><h2 id="rqh">Request an appointment</h2><button className="x" onClick={close} aria-label="Close">×</button></div>
      <div className="prog"><i style={{ width: `${(step / 5) * 100}%` }} /></div>
      <div className="db">
        {step === 1 && (<>
          <h3>What&apos;s the visit for?</h3><p className="sub">Step 1 of 4 · Pick the closest match. Our front office calls or texts you to confirm the time.</p>
          <div className="vgrid2">{p.visitTypes.map((v) => <button key={v.name} className="vopt" aria-pressed={v.name === visit} onClick={() => { setVisit(v.name); if (v.name === 'Well-child exam') setForWhom('child'); setStep(2); }}>{v.name}<small>{v.hint}</small></button>)}</div>
          <p className="sub" style={{ marginTop: 14 }}>*You pay nothing for the Medicare yearly Wellness visit if your provider accepts assignment (Medicare.gov).</p>
        </>)}
        {step === 2 && (<>
          <h3>A little about the patient</h3><p className="sub">Step 2 of 4 · {visit}</p>
          <span className="flab">Who is the visit for?</span>
          <div className="seg" role="group"><button type="button" aria-pressed={forWhom === 'adult'} onClick={() => { setForWhom('adult'); if (prov === 'jurani') setProv('any'); }}>An adult (18+)</button><button type="button" aria-pressed={forWhom === 'child'} onClick={() => setForWhom('child')}>A child or teen</button></div>
          <span className="flab">Have they been to the clinic before?</span>
          <div className="seg" role="group"><button type="button" aria-pressed={pt === 'new'} onClick={() => setPt('new')}>No, new patient</button><button type="button" aria-pressed={pt === 'returning'} onClick={() => setPt('returning')}>Yes, returning</button></div>
          <label className="flab" htmlFor="rIns">Insurance</label>
          <select id="rIns" value={ins} onChange={(e) => setIns(e.target.value)}><option value="">Choose a plan</option>{p.insuranceGroups.map((g) => <optgroup key={g.title} label={g.title}>{g.plans.map((x) => <option key={x.name} value={x.name}>{x.label}</option>)}{g.title === 'Other' && <option value="Other / not listed">My plan isn&apos;t listed</option>}</optgroup>)}</select>
          <label className="flab" htmlFor="rProv">Preferred provider</label>
          <select id="rProv" value={prov} onChange={(e) => setProv(e.target.value)}><option value="any">First available</option>{provOpts.map((x) => <option key={x.key} value={x.key}>{x.name}{x.key === 'jurani' ? ' (pediatrician, up to 18)' : x.minAge ? ` (adults and age ${x.minAge}+)` : ''}</option>)}</select>
          <div className="err">{err}</div>
        </>)}
        {step === 3 && (<>
          <h3>When would you like to come in?</h3><p className="sub">Step 3 of 4 · Same-day visits are usually available.</p>
          <button type="button" className="vopt" aria-pressed={asap} style={{ width: '100%', marginBottom: 12 }} onClick={() => { setAsap(true); setDays([]); }}>As soon as possible<small>We&apos;ll offer the first opening, often today</small></button>
          <span className="flab">Or pick up to 3 days that work</span>
          <div className="times">{dayOpts.map((d) => <button key={d.key} type="button" className="tm" aria-pressed={days.includes(d.key)} onClick={() => toggleDay(d.key)}>{d.short}</button>)}</div>
          <span className="flab">Time of day</span>
          <div className="seg" role="group" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>{(['any', 'morning', 'afternoon'] as const).map((t) => <button key={t} type="button" aria-pressed={time === t} onClick={() => setTime(t)}>{t === 'any' ? 'Any time' : t === 'morning' ? 'Morning' : 'Afternoon'}</button>)}</div>
          <div className="err">{err}</div>
        </>)}
        {step === 4 && (<>
          <h3>How should we reach you?</h3><p className="sub">Step 4 of 4 · {visit} · {whenText} · {provName(prov)}</p>
          <div className="two">
            <div><label className="flab" htmlFor="rN">Full name</label><input id="rN" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div><label className="flab" htmlFor="rP">Mobile phone</label><input id="rP" type="tel" autoComplete="tel" inputMode="tel" placeholder="(702) 555-0123" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          </div>
          <span className="flab">Should we call or text you?</span>
          <div className="seg" role="group"><button type="button" aria-pressed={f.contactBy === 'call'} onClick={() => setF({ ...f, contactBy: 'call' })}>Call me</button><button type="button" aria-pressed={f.contactBy === 'text'} onClick={() => setF({ ...f, contactBy: 'text' })}>Text me</button></div>
          <label className="flab" htmlFor="rE">Email <span style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</span></label>
          <input id="rE" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <label className="cbx"><input type="checkbox" checked={f.sms} onChange={(e) => setF({ ...f, sms: e.target.checked })} /> Text me about this request and a reminder before my visit. Msg &amp; data rates may apply; reply STOP to opt out.</label>
          <p className="sub" style={{ marginTop: 12 }}>Please don&apos;t include symptoms or medical details. Your provider will go over everything at your visit.</p>
          <div className="err">{err}</div>
        </>)}
        {step === 5 && done && (
          <div className="done">
            <div className="big"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#093a43" strokeWidth="3"><path d="m5 12 5 5 9-10" /></svg></div>
            <h3>Request sent{first ? `, ${first}` : ''}!</h3><p className="sub">{done.message}</p>
            <div className="sum">
              <div><span>Visit</span><b>{visit}</b></div><div><span>Preferred</span><b>{whenText}</b></div>
              <div><span>Provider</span><b>{provName(prov)}</b></div><div><span>Reference</span><b>{done.reference}</b></div>
            </div>
            <div className="sum"><b style={{ textAlign: 'left' }}>For your visit</b><span style={{ color: 'var(--ink)', textAlign: 'left' }}>Bring {p.bring}. Please arrive {p.arrive}.</span></div>
            <p className="sub">Need it sooner? Call <a href={`tel:${p.phoneE164}`}>{p.phone}</a> or text <a href={`sms:${p.textE164}`}>{p.textPhone}</a>.</p>
            {done.demo && <p className="demo">Preview mode: this request was not sent. Once the clinic&apos;s system is connected, requests go straight to the front office.</p>}
          </div>
        )}
      </div>
      <div className="df">
        {step > 1 && step < 5 ? <button className="btn btn-o" onClick={() => { setErr(''); setStep(step - 1); }}>← Back</button> : <span />}
        {step === 2 && <button className="btn btn-c" onClick={() => { if (!ins) return setErr('Please choose a plan (or "Self-pay").'); setErr(''); setStep(3); }}>Continue</button>}
        {step === 3 && <button className="btn btn-c" onClick={() => { setErr(''); setStep(4); }}>Continue</button>}
        {step === 4 && <button className="btn btn-c" disabled={busy} onClick={send}>{busy ? 'Sending…' : 'Send my request'}</button>}
        {step === 5 && <button className="btn btn-c" onClick={close}>Done</button>}
      </div>
    </dialog>
  );
}
