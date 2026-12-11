'use client';
import { useEffect, useRef, useState } from 'react';
import { nextClinicDays, type ReqOpts } from './events';
import { type Lang, L } from '@/lib/i18n';

type Prov = { key: string; name: string; minAge: number; adults: boolean };
type Props = {
  lang: Lang; visitTypes: { name: string; label: string; hint: string }[]; insuranceGroups: { title: string; plans: { label: string; name: string }[] }[];
  providers: Prov[]; phone: string; textPhone: string; textE164: string; phoneE164: string; frontOffice: string[]; bring: string; arrive: string;
};
type Done = { reference: string; message: string; demo: boolean };

export default function RequestDialog(p: Props) {
  const { lang } = p;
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
      setDayOpts(nextClinicDays(8, [1, 2, 3, 4, 5], lang));
      if (!dlg.current?.open) dlg.current?.showModal();
    };
    window.addEventListener('jc:request', open);
    return () => window.removeEventListener('jc:request', open);
  }, [lang]);

  const close = () => dlg.current?.close();
  const provOpts = p.providers.filter((x) => (forWhom === 'adult' ? x.adults : true));
  const provName = (k: string) => p.providers.find((x) => x.key === k)?.name || L(lang, 'First available', 'El primero disponible');
  const visitLabel = (v: string) => p.visitTypes.find((x) => x.name === v)?.label || v;
  const dayLabel = (k: string) => dayOpts.find((d) => d.key === k)?.label || k;
  const toggleDay = (k: string) => { setAsap(false); setDays((d) => (d.includes(k) ? d.filter((x) => x !== k) : d.length < 3 ? [...d, k] : d)); };
  const timeLabel = (t: string) => (t === 'morning' ? L(lang, 'morning', 'en la mañana') : t === 'afternoon' ? L(lang, 'afternoon', 'en la tarde') : '');

  async function send() {
    if (f.name.trim().length < 2) return setErr(L(lang, 'Please enter your full name.', 'Por favor, escriba su nombre completo.'));
    if (f.phone.replace(/\D/g, '').length < 10) return setErr(L(lang, 'Please enter a 10-digit phone number.', 'Por favor, escriba un número de teléfono de 10 dígitos.'));
    if (f.contactBy === 'text' && !f.sms) return setErr(L(lang, 'Please check the box so we can text you, or choose "Call me".', 'Marque la casilla para que podamos enviarle textos, o elija "Llámenme".'));
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang, visit, patientStatus: pt, forWhom, provider: prov, insurance: ins, days, time, asap, name: f.name, phone: f.phone, email: f.email, contactBy: f.contactBy, smsConsent: f.sms }) });
      const j = await r.json();
      if (!j.ok) { setErr(j.error || L(lang, `Something went wrong. Please call ${p.phone}.`, `Algo salió mal. Por favor, llame al ${p.phone}.`)); return; }
      setDone(j); setStep(5);
    } catch { setErr(L(lang, `We couldn't send your request. Please call ${p.phone} or text ${p.textPhone}.`, `No pudimos enviar su solicitud. Por favor, llame al ${p.phone} o mande un texto al ${p.textPhone}.`)); } finally { setBusy(false); }
  }

  const first = f.name.trim().split(' ')[0];
  const whenText = asap ? L(lang, 'As soon as possible', 'Lo antes posible') : `${days.length ? days.map(dayLabel).join(', ') : L(lang, 'Any weekday', 'Cualquier día entre semana')}${time !== 'any' ? `, ${timeLabel(time)}` : ''}`;
  const steps = (n: number) => L(lang, `Step ${n} of 4`, `Paso ${n} de 4`);
  return (
    <dialog ref={dlg} aria-labelledby="rqh" lang={lang} onClick={(e) => { if (e.target === dlg.current) close(); }}>
      <div className="dh"><h2 id="rqh">{L(lang, 'Request an appointment', 'Pedir una cita')}</h2><button className="x" onClick={close} aria-label={L(lang, 'Close', 'Cerrar')}>×</button></div>
      <div className="prog"><i style={{ width: `${(step / 5) * 100}%` }} /></div>
      <div className="db">
        {step === 1 && (<>
          <h3>{L(lang, "What's the visit for?", '¿Para qué es la consulta?')}</h3><p className="sub">{steps(1)} · {L(lang, 'Pick the closest match. Our front office calls or texts you to confirm the time.', 'Elija la opción más parecida. Nuestra recepción le llama o le escribe para confirmar la hora.')}</p>
          <div className="vgrid2">{p.visitTypes.map((v) => <button key={v.name} className="vopt" aria-pressed={v.name === visit} onClick={() => { setVisit(v.name); if (v.name === 'Well-child exam') setForWhom('child'); setStep(2); }}>{v.label}<small>{v.hint}</small></button>)}</div>
          <p className="sub" style={{ marginTop: 14 }}>{L(lang, '*We accept Medicare assignment, so with Original Medicare you pay $0 for your yearly Wellness visit (Medicare.gov).', '*Aceptamos la asignación de Medicare, así que con Medicare Original usted paga $0 por su visita anual de Bienestar (Medicare.gov).')}</p>
        </>)}
        {step === 2 && (<>
          <h3>{L(lang, 'A little about the patient', 'Un poco sobre el paciente')}</h3><p className="sub">{steps(2)} · {visitLabel(visit)}</p>
          <span className="flab">{L(lang, 'Who is the visit for?', '¿Para quién es la consulta?')}</span>
          <div className="seg" role="group"><button type="button" aria-pressed={forWhom === 'adult'} onClick={() => { setForWhom('adult'); if (prov === 'jurani') setProv('any'); }}>{L(lang, 'An adult (18+)', 'Un adulto (18+)')}</button><button type="button" aria-pressed={forWhom === 'child'} onClick={() => setForWhom('child')}>{L(lang, 'A child or teen', 'Un niño o adolescente')}</button></div>
          <span className="flab">{L(lang, 'Have they been to the clinic before?', '¿Ya ha venido a la clínica?')}</span>
          <div className="seg" role="group"><button type="button" aria-pressed={pt === 'new'} onClick={() => setPt('new')}>{L(lang, 'No, new patient', 'No, paciente nuevo')}</button><button type="button" aria-pressed={pt === 'returning'} onClick={() => setPt('returning')}>{L(lang, 'Yes, returning', 'Sí, ya es paciente')}</button></div>
          <label className="flab" htmlFor="rIns">{L(lang, 'Insurance', 'Seguro')}</label>
          <select id="rIns" value={ins} onChange={(e) => setIns(e.target.value)}><option value="">{L(lang, 'Choose a plan', 'Elija un plan')}</option>{p.insuranceGroups.map((g) => <optgroup key={g.title} label={g.title}>{g.plans.map((x) => <option key={x.name} value={x.name}>{x.label}</option>)}</optgroup>)}<optgroup label={L(lang, 'Not sure', 'No estoy seguro')}><option value="Other / not listed">{L(lang, "My plan isn't listed", 'Mi plan no aparece')}</option></optgroup></select>
          <label className="flab" htmlFor="rProv">{L(lang, 'Preferred provider', 'Proveedor preferido')}</label>
          <select id="rProv" value={prov} onChange={(e) => setProv(e.target.value)}><option value="any">{L(lang, 'First available', 'El primero disponible')}</option>{provOpts.map((x) => <option key={x.key} value={x.key}>{x.name}{x.key === 'jurani' ? L(lang, ' (pediatrician, up to 18)', ' (pediatra, hasta 18 años)') : x.minAge ? L(lang, ` (adults and age ${x.minAge}+)`, ` (adultos y desde ${x.minAge} años)`) : ''}</option>)}</select>
          <div className="err">{err}</div>
        </>)}
        {step === 3 && (<>
          <h3>{L(lang, 'When would you like to come in?', '¿Cuándo le gustaría venir?')}</h3><p className="sub">{steps(3)} · {L(lang, 'Same-day visits are usually available.', 'Por lo general hay citas el mismo día.')}</p>
          <button type="button" className="vopt" aria-pressed={asap} style={{ width: '100%', marginBottom: 12 }} onClick={() => { setAsap(true); setDays([]); }}>{L(lang, 'As soon as possible', 'Lo antes posible')}<small>{L(lang, "We'll offer the first opening, often today", 'Le ofrecemos el primer espacio libre, muchas veces hoy mismo')}</small></button>
          <span className="flab">{L(lang, 'Or pick up to 3 days that work', 'O elija hasta 3 días que le convengan')}</span>
          <div className="times">{dayOpts.map((d) => <button key={d.key} type="button" className="tm" aria-pressed={days.includes(d.key)} onClick={() => toggleDay(d.key)}>{d.short}</button>)}</div>
          <span className="flab">{L(lang, 'Time of day', 'Hora del día')}</span>
          <div className="seg" role="group" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>{(['any', 'morning', 'afternoon'] as const).map((t) => <button key={t} type="button" aria-pressed={time === t} onClick={() => setTime(t)}>{t === 'any' ? L(lang, 'Any time', 'Cualquier hora') : t === 'morning' ? L(lang, 'Morning', 'En la mañana') : L(lang, 'Afternoon', 'En la tarde')}</button>)}</div>
          <div className="err">{err}</div>
        </>)}
        {step === 4 && (<>
          <h3>{L(lang, 'How should we reach you?', '¿Cómo nos comunicamos con usted?')}</h3><p className="sub">{steps(4)} · {visitLabel(visit)} · {whenText} · {provName(prov)}</p>
          <div className="two">
            <div><label className="flab" htmlFor="rN">{L(lang, 'Full name', 'Nombre completo')}</label><input id="rN" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div><label className="flab" htmlFor="rP">{L(lang, 'Mobile phone', 'Teléfono celular')}</label><input id="rP" type="tel" autoComplete="tel" inputMode="tel" placeholder="(702) 555-0123" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          </div>
          <span className="flab">{L(lang, 'Should we call or text you?', '¿Prefiere que le llamemos o que le escribamos?')}</span>
          <div className="seg" role="group"><button type="button" aria-pressed={f.contactBy === 'call'} onClick={() => setF({ ...f, contactBy: 'call' })}>{L(lang, 'Call me', 'Llámenme')}</button><button type="button" aria-pressed={f.contactBy === 'text'} onClick={() => setF({ ...f, contactBy: 'text' })}>{L(lang, 'Text me', 'Escríbanme')}</button></div>
          <label className="flab" htmlFor="rE">{L(lang, 'Email', 'Correo electrónico')} <span style={{ fontWeight: 400, color: 'var(--muted)' }}>{L(lang, '(optional)', '(opcional)')}</span></label>
          <input id="rE" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <label className="cbx"><input type="checkbox" checked={f.sms} onChange={(e) => setF({ ...f, sms: e.target.checked })} /> {L(lang, 'Text me about this request and a reminder before my visit. Msg & data rates may apply; reply STOP to opt out.', 'Envíenme textos sobre esta solicitud y un recordatorio antes de mi consulta. Pueden aplicar tarifas de mensajes y datos; responda STOP para cancelar.')}</label>
          <p className="sub" style={{ marginTop: 12 }}>{L(lang, "Please don't include symptoms or medical details. Your provider will go over everything at your visit.", 'Por favor, no incluya síntomas ni datos médicos. Su proveedor revisará todo en la consulta.')}</p>
          <div className="err">{err}</div>
        </>)}
        {step === 5 && done && (
          <div className="done">
            <div className="big"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#093a43" strokeWidth="3"><path d="m5 12 5 5 9-10" /></svg></div>
            <h3>{L(lang, 'Request sent', '¡Solicitud enviada')}{first ? `, ${first}` : ''}!</h3><p className="sub">{done.message}</p>
            <div className="sum">
              <div><span>{L(lang, 'Visit', 'Consulta')}</span><b>{visitLabel(visit)}</b></div><div><span>{L(lang, 'Preferred', 'Preferencia')}</span><b>{whenText}</b></div>
              <div><span>{L(lang, 'Provider', 'Proveedor')}</span><b>{provName(prov)}</b></div><div><span>{L(lang, 'Reference', 'Referencia')}</span><b>{done.reference}</b></div>
            </div>
            <div className="sum"><b style={{ textAlign: 'left' }}>{L(lang, 'For your visit', 'Para su consulta')}</b><span style={{ color: 'var(--ink)', textAlign: 'left' }}>{L(lang, `Bring ${p.bring}. Please arrive ${p.arrive}.`, `Traiga ${p.bring}. Por favor, llegue ${p.arrive}.`)}</span></div>
            <p className="sub">{L(lang, 'Need it sooner? Call', '¿Lo necesita antes? Llame al')} <a href={`tel:${p.phoneE164}`}>{p.phone}</a> {L(lang, 'or text', 'o mande un texto al')} <a href={`sms:${p.textE164}`}>{p.textPhone}</a>.</p>
            {done.demo && <p className="demo">{L(lang, "Preview mode: this request was not sent. Once the clinic's system is connected, requests go straight to the front office.", 'Modo de prueba: esta solicitud no se envió. Cuando se conecte el sistema de la clínica, las solicitudes llegarán directamente a la recepción.')}</p>}
          </div>
        )}
      </div>
      <div className="df">
        {step > 1 && step < 5 ? <button className="btn btn-o" onClick={() => { setErr(''); setStep(step - 1); }}>{L(lang, '← Back', '← Atrás')}</button> : <span />}
        {step === 2 && <button className="btn btn-c" onClick={() => { if (!ins) return setErr(L(lang, 'Please choose a plan (or "Self-pay").', 'Por favor, elija un plan (o "Pago propio").')); setErr(''); setStep(3); }}>{L(lang, 'Continue', 'Continuar')}</button>}
        {step === 3 && <button className="btn btn-c" onClick={() => { setErr(''); setStep(4); }}>{L(lang, 'Continue', 'Continuar')}</button>}
        {step === 4 && <button className="btn btn-c" disabled={busy} onClick={send}>{busy ? L(lang, 'Sending…', 'Enviando…') : L(lang, 'Send my request', 'Enviar mi solicitud')}</button>}
        {step === 5 && <button className="btn btn-c" onClick={close}>{L(lang, 'Done', 'Listo')}</button>}
      </div>
    </dialog>
  );
}
