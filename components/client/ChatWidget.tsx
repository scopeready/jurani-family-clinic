'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { nextClinicDays, openRequest } from './events';

type Props = {
  name: string; phone: string; textPhone: string; textE164: string; address: string; insurance: string[];
  aliases: Record<string, string | null>; visitTypes: string[]; frontOffice: string[]; bring: string; arrive: string; selfPay: string; maText: string; maPcpNote: string;
};
type Msg =
  | { id: number; kind: 'text'; role: 'u' | 'b'; text: string; warn?: boolean; typing?: boolean }
  | { id: number; kind: 'chips'; options: string[]; handler: string }
  | { id: number; kind: 'conf'; reference: string; visit: string; when: string; message: string; demo?: boolean };
type Flow = { step?: string; visit?: string; pt?: 'new' | 'returning'; forWhom?: 'adult' | 'child'; days?: string[]; asap?: boolean; time?: 'morning' | 'afternoon' | 'any'; name?: string; phone?: string; contactBy?: 'call' | 'text'; dayMap?: Record<string, string> };

const EMERG = /(chest pain|can'?t breathe|cannot breathe|trouble breathing|short of breath|stroke|face droop|unconscious|passed out|overdose|severe bleeding|bleeding a lot|heart attack|suicid|kill myself|end my life|hurt myself)/i;
const MAIN = ['Request an appointment', 'Do you take my insurance?', 'Hours & location', 'Medicare wellness visit', 'New patient info'];
let uid = 0;

export default function ChatWidget(p: Props) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [voice, setVoice] = useState(false);
  const [listening, setListening] = useState(false);
  const [canMic, setCanMic] = useState(false);
  const [tease, setTease] = useState(false);
  const ai = useRef<boolean | null>(null);
  const hist = useRef<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const flow = useRef<Flow>({});
  const busy = useRef(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const rec = useRef<any>(null);
  const voiceRef = useRef(false);
  voiceRef.current = voice;
  const team = p.frontOffice.join(' or ');

  const push = useCallback((m: Omit<Msg, 'id'> & Record<string, unknown>) => { const id = ++uid; setMsgs((x) => [...x, { ...(m as any), id }]); return id; }, []);
  const speak = useCallback((t: string) => {
    if (!voiceRef.current || !t || typeof speechSynthesis === 'undefined') return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.slice(0, 1500)); u.rate = 0.97; speechSynthesis.speak(u); } catch { /* no speech */ }
  }, []);
  const bot = useCallback((text: string, chips?: string[], handler = 'main') => { push({ kind: 'text', role: 'b', text }); speak(text); if (chips) push({ kind: 'chips', options: chips, handler }); }, [push, speak]);

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' }); }, [msgs]);
  useEffect(() => {
    const o = () => setOpen(true);
    window.addEventListener('jc:chat', o);
    fetch('/api/chat', { cache: 'no-store' }).then((r) => r.json()).then((j) => { ai.current = !!j.ai; }).catch(() => { ai.current = false; });
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setCanMic(!!SR);
    let seen = false; try { seen = !!sessionStorage.getItem('jc_tease'); } catch { /* */ }
    const show = () => { if (seen) return; seen = true; setTease(true); try { sessionStorage.setItem('jc_tease', '1'); } catch { /* */ } };
    const t = setTimeout(show, 22000);
    const onScroll = () => { if (scrollY > document.body.scrollHeight * 0.42) show(); };
    addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('jc:chat', o); clearTimeout(t); removeEventListener('scroll', onScroll); };
  }, []);
  useEffect(() => {
    if (!open) return;
    setTease(false);
    if (!msgs.length) bot(`Hi! I'm the ${p.name} assistant. I can send a visit request to our front office, check your insurance, or answer questions about the clinic. Same-day visits are usually available. How can I help?`, MAIN);
    setTimeout(() => inputRef.current?.focus(), 60);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  /* ---------- guided appointment request (works with or without AI) ---------- */
  const startFlow = useCallback((visit?: string) => {
    flow.current = { visit };
    if (visit) { flow.current.step = 'pt'; bot('Has the patient been to the clinic before?', ['New patient', 'Returning patient'], 'pt'); return; }
    flow.current.step = 'visit'; bot("Happy to help. What's the visit for? Our front office will call or text you to confirm the time.", p.visitTypes, 'visit');
  }, [bot, p.visitTypes]);
  const askWhen = useCallback(() => {
    const ds = nextClinicDays(4);
    flow.current.dayMap = Object.fromEntries(ds.map((d) => [d.short, d.label]));
    flow.current.step = 'when';
    bot('When would you like to come in?', ['As soon as possible', ...ds.map((d) => d.short), 'Any weekday'], 'when');
  }, [bot]);
  const whenText = (F: Flow) => (F.asap ? 'As soon as possible' : `${F.days?.length ? F.days.join(', ') : 'Any weekday'}${F.time && F.time !== 'any' ? `, ${F.time}` : ''}`);
  const finishRequest = useCallback(async () => {
    const F = flow.current;
    try {
      const r = await fetch('/api/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ visit: F.visit, patientStatus: F.pt, forWhom: F.forWhom, days: F.days, time: F.time, asap: F.asap, name: F.name, phone: F.phone, contactBy: F.contactBy }) });
      const j = await r.json();
      if (!j.ok) { bot(j.error || `Sorry, that didn't go through. Please call ${p.phone}.`); return; }
      push({ kind: 'conf', reference: j.reference, visit: F.visit!, when: whenText(F), message: j.message, demo: j.demo });
      bot(`${j.message} Please bring ${p.bring}, and arrive ${p.arrive}.`, ['Hours & location', 'Something else']);
      flow.current = {};
    } catch { bot(`I couldn't send that. Please call ${p.phone} or text ${p.textPhone}.`); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bot, p, push]);

  const matchIns = (q: string) => {
    const s = q.toLowerCase().trim(); if (!s) return undefined;
    const exact = p.insurance.find((i) => i.toLowerCase() === s); if (exact) return exact;
    for (const [k, v] of Object.entries(p.aliases)) if (s.includes(k)) return v;
    return p.insurance.find((i) => i.toLowerCase().includes(s) || s.includes(i.toLowerCase().split(' ')[0])) || null;
  };
  const has = (t: string, ...w: string[]) => w.some((x) => t.includes(x));

  const ruleReply = useCallback((raw: string) => {
    const t = raw.toLowerCase();
    if (has(t, 'book', 'appointment', 'schedule', 'appt', 'see a doctor', 'see the doctor', 'opening', 'available', 'request a visit', 'cita')) {
      const v = p.visitTypes.find((x) => t.includes(x.toLowerCase().split(' ')[0]) && x !== 'Something else');
      return startFlow(/medicare|well-child|weight|vaccine|virtual/.test(t) ? v : undefined);
    }
    if (has(t, 'walk in', 'walk-in', 'same day', 'same-day', 'today')) return bot(`We can usually see patients the same day, and walk-ins are welcome when a provider is free. Calling ${p.phone} first is the fastest way to be seen.`, ['Request an appointment', 'Hours & location']);
    if (has(t, 'new patient', 'first visit', 'bring', 'new here')) return bot(`Welcome! We're accepting new patients of all ages, from newborns to seniors. For your first visit, bring ${p.bring}, and arrive ${p.arrive}.`, ['Request an appointment', 'Do you take my insurance?']);
    const carrier = has(t, 'healthspring', 'health spring', 'cigna', 'wellcare', 'devoted', 'champion', 'aetna', 'prominence', 'humana', 'scan', 'alignment', 'select health', 'aarp', 'anthem', 'united', 'uhc', 'kaiser');
    if (!carrier && has(t, 'medicare', 'wellness', 'turning 65')) return bot(`Yes, we accept Original Medicare. ${p.maText} Medicare covers a yearly Wellness visit once every 12 months, and you pay nothing if your provider accepts assignment. It's a prevention-planning visit, not a full physical (source: Medicare.gov).`, ['Request a Medicare wellness visit', 'Do you take my insurance?']);
    if (has(t, 'cost', 'price', 'how much', 'self pay', 'self-pay', 'cash', 'no insurance', "don't have insurance", 'uninsured')) return bot(`${p.selfPay} If you have insurance, your cost depends on your plan. You can also ask us for a Good Faith Estimate.`, ['Request an appointment', 'Do you take my insurance?']);
    if (has(t, 'insurance', 'take my', 'do you take', 'do you accept', 'medicaid', 'aetna', 'cigna', 'united', 'uhc', 'humana', 'molina', 'anthem', 'blue cross', 'ambetter', 'geha', 'trustmark', 'ufcw', 'phcs', 'prominence', 'silversummit', 'intermountain', 'wellcare', 'culinary', 'caresource', 'scan', 'alignment', 'select health', 'aarp', 'healthspring', 'health spring', 'devoted', 'champion')) {
      const m = matchIns(raw.replace(/do you (take|accept)|insurance|my|\?/gi, ''));
      if (m) return bot(`Yes, we accept ${m}. ${/advantage|^select health/i.test(m) ? p.maPcpNote : 'Our front office confirms your exact plan when they call.'} Would you like to request a visit?`, ['Request an appointment', 'Something else']);
      if (m === null) return bot(`I don't see that plan on our list. ${/medicare|advantage|healthspring|health spring|wellcare|devoted|champion|aetna/i.test(t) ? p.maText + ' ' : ''}Please call ${p.phone}; we may still be able to help, and self-pay visits are $100.`, MAIN);
      flow.current = { step: 'ins' }; return bot("Which insurance plan do you have? Type its name and I'll check.");
    }
    if (has(t, 'hour', 'open', 'close', 'weekend', 'saturday', 'sunday', 'after hours')) return bot(`We're open Monday through Friday, 8:00 AM to 5:00 PM, and closed on weekends. After hours, our answering service takes your call at ${p.phone}. We're at ${p.address}.`, ['Request an appointment', 'Something else']);
    if (has(t, 'where', 'address', 'location', 'direction', 'parking', 'located', 'wheelchair')) return bot(`We're at ${p.address}, and the clinic is wheelchair accessible. The Contact page has a map and directions.`, ['Request an appointment', 'Something else']);
    if (has(t, 'child', 'kid', 'baby', 'infant', 'newborn', 'pediatric', 'son', 'daughter', 'well-child', 'well child', 'teen')) return bot('Yes! Dr. Rosalita Jurani, our pediatrician, sees newborns, children and teens up to age 18. Nurse practitioner Dayco also sees children from age 5, and Ferrer sees teens from age 12. We take part in the Vaccines for Children program.', ['Request a well-child exam', 'Something else']);
    if (has(t, 'virtual', 'video', 'telehealth', 'telemedicine', 'phone visit')) return bot('Yes, we offer virtual visits by video through eClinicalWorks, or by phone. Our front office explains how to join when they confirm your time.', ['Request a virtual visit', 'Something else']);
    if (has(t, 'weight')) return bot('We offer medical weight loss: a provider-guided plan built around your health and goals. Whether a prescription is part of your plan depends on your insurance. The first step is a consultation.', ['Request a weight loss consult', 'Something else']);
    if (has(t, 'covid', 'shingles', 'pneumonia')) return bot("We don't currently offer COVID-19, shingles or pneumonia vaccines. We do offer flu shots, Tdap and childhood vaccines.", ['Request a vaccine visit', 'Something else']);
    if (has(t, 'vaccine', 'shot', 'flu', 'immuniz', 'tdap')) return bot('We offer flu shots, Tdap and recommended childhood vaccines, and we take part in the Vaccines for Children (VFC) program.', ['Request a vaccine visit', 'Something else']);
    if (has(t, 'allerg')) return bot("We offer allergy evaluations and a treatment plan. We don't give allergy shots.", ['Request an appointment', 'Something else']);
    if (has(t, 'pap', 'women', 'gyn')) return bot("Yes, we offer women's health screenings, including Pap smears.", ['Request an appointment', 'Something else']);
    if (has(t, 'lab', 'blood', 'ekg', 'ecg')) return bot('We do lab draws and EKGs right in the office. When results come in, we call you to schedule a follow-up visit.', ['Request an appointment', 'Something else']);
    if (has(t, 'doctor', 'provider', 'jurani', 'dayco', 'ferrer', 'nurse practitioner')) return bot('Our team is Dr. Rosalita Jurani, MD, our pediatrician for newborns to age 18, plus family nurse practitioners Niberonofer Dayco, APRN (adults and children 5+), and Gerianne Ferrer, FNP-C (adults and teens 12+).', ['Request an appointment', 'Something else']);
    if (has(t, 'cancel', 'reschedule', 'change my')) return bot(`To cancel or reschedule, please call ${p.phone} or text ${p.textPhone} during office hours, Monday to Friday 8 to 5.`);
    if (has(t, 'refill', 'prescription', 'result')) return bot(`For refills or questions about your care, please call ${p.phone}. When test results come in, we call you to schedule a follow-up visit. I can't see medical records from here.`);
    if (has(t, 'language', 'spanish', 'tagalog', 'filipino', 'español', 'espanol')) return bot('Yes. Our front office staff speak English and Spanish, and nurse practitioner Dayco speaks English and Tagalog. Free language help is available.');
    if (has(t, 'text', 'sms')) return bot(`You can text us at ${p.textPhone}. Our front office replies during office hours.`, ['Request an appointment', 'Something else']);
    if (/\b(hi|hello|hey|hola|good (morning|afternoon|evening))\b/.test(t)) return bot('Hello! How can I help you today?', MAIN);
    if (has(t, 'thank', 'gracias', 'salamat')) return bot("You're very welcome! Anything else I can help with?", MAIN);
    if (has(t, 'something else')) return bot('Sure. Ask me anything about the clinic, or pick one of these.', MAIN);
    bot(`I'm not sure about that one, but the front desk can help at ${p.phone}. I can also send a visit request or check your insurance.`, MAIN);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bot, p, startFlow]);

  const flowText = useCallback((text: string) => {
    const F = flow.current;
    if (F.step === 'ins') { flow.current = {}; const m = matchIns(text); return m ? bot(`Good news: we accept ${m}. Would you like to request a visit?`, ['Request an appointment', 'Something else']) : bot(`I don't see "${text}" on our list. Please call ${p.phone}; we may still be able to help, and self-pay visits are $100.`, MAIN); }
    if (F.step === 'name') { if (text.length < 2) return bot('Please type your full name.'); F.name = text; F.step = 'phone'; return bot(`Thanks, ${text.split(' ')[0]}. What's the best mobile number to reach you?`); }
    if (F.step === 'phone') {
      if (text.replace(/\D/g, '').length < 10) return bot('Please enter a 10-digit phone number, like 702-555-0123.');
      F.phone = text; F.step = 'contactBy';
      return bot('Should our front office call you or text you?', ['Call me', 'Text me'], 'contactBy');
    }
    return false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bot, p.phone]);

  const send = useCallback(async (raw: string) => {
    const text = raw.trim(); if (!text || busy.current) return;
    setInput('');
    push({ kind: 'text', role: 'u', text });
    if (EMERG.test(text)) { push({ kind: 'text', role: 'b', text: "If this is an emergency, please call 911 right now or go to the nearest emergency room. For a mental health crisis, call or text 988. I can't give medical advice, but I can help you request a visit when you're safe.", warn: true }); return; }
    if (flow.current.step && ['ins', 'name', 'phone'].includes(flow.current.step) && flowText(text) !== false) return;
    if (ai.current) {
      busy.current = true;
      hist.current.push({ role: 'user', content: text });
      const tid = push({ kind: 'text', role: 'b', text: 'Thinking…', typing: true });
      try {
        const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: hist.current }) });
        if (!r.ok) throw new Error('ai');
        const j = await r.json();
        setMsgs((x) => x.filter((m) => m.id !== tid));
        hist.current.push({ role: 'assistant', content: j.reply });
        for (const a of j.actions || []) {
          if (a.type === 'requested') push({ kind: 'conf', reference: a.reference, visit: a.visit, when: 'We will call or text to confirm', message: a.message });
          if (a.type === 'open_request') openRequest({ visit: p.visitTypes.find((v) => a.visit && v.toLowerCase().startsWith(String(a.visit).toLowerCase().split(' ')[0])) });
        }
        bot(j.reply);
      } catch {
        setMsgs((x) => x.filter((m) => m.id !== tid)); hist.current.pop(); ai.current = false; ruleReply(text);
      } finally { busy.current = false; }
      return;
    }
    ruleReply(text);
  }, [bot, flowText, p.visitTypes, push, ruleReply]);

  const pick = useCallback((m: Extract<Msg, { kind: 'chips' }>, v: string) => {
    setMsgs((x) => x.filter((y) => y.id !== m.id));
    const F = flow.current;
    if (m.handler === 'main') {
      const map: Record<string, string> = { 'Request a Medicare wellness visit': 'Medicare wellness visit', 'Request a well-child exam': 'Well-child exam', 'Request a weight loss consult': 'Medical weight loss', 'Request a vaccine visit': 'Vaccines', 'Request a virtual visit': 'Virtual visit' };
      if (!ai.current && (v === 'Request an appointment' || map[v])) { push({ kind: 'text', role: 'u', text: v }); startFlow(map[v]); return; }
      send(v); return;
    }
    push({ kind: 'text', role: 'u', text: v });
    if (m.handler === 'visit') { F.visit = v; F.step = 'pt'; bot('Has the patient been to the clinic before?', ['New patient', 'Returning patient'], 'pt'); }
    else if (m.handler === 'pt') {
      F.pt = /new/i.test(v) ? 'new' : 'returning';
      if (F.visit === 'Well-child exam') { F.forWhom = 'child'; askWhen(); return; }
      if (F.visit === 'Medicare wellness visit') { F.forWhom = 'adult'; askWhen(); return; }
      F.step = 'forWhom'; bot('Is the visit for an adult or a child?', ['An adult (18+)', 'A child or teen'], 'forWhom');
    }
    else if (m.handler === 'forWhom') { F.forWhom = /child/i.test(v) ? 'child' : 'adult'; askWhen(); }
    else if (m.handler === 'when') {
      if (v === 'As soon as possible') { F.asap = true; F.days = []; F.time = 'any'; F.step = 'name'; bot("Got it, we'll offer the first opening. What's the patient's full name?"); return; }
      F.asap = false; F.days = v === 'Any weekday' ? [] : [F.dayMap?.[v] || v];
      F.step = 'time'; bot('Morning or afternoon?', ['Morning', 'Afternoon', 'Either is fine'], 'time');
    }
    else if (m.handler === 'time') { F.time = /morning/i.test(v) ? 'morning' : /afternoon/i.test(v) ? 'afternoon' : 'any'; F.step = 'name'; bot("Thanks. What's the patient's full name?"); }
    else if (m.handler === 'contactBy') {
      F.contactBy = /text/i.test(v) ? 'text' : 'call'; F.step = 'confirm';
      bot(`Let me check: ${F.visit} for ${F.name}, ${F.pt} patient, ${whenText(F).toLowerCase()}. ${team} will ${F.contactBy} you at ${F.phone} to confirm the time. Shall I send it?`, ['Yes, send it', 'Start over'], 'confirm');
    }
    else if (m.handler === 'confirm') { if (/start over/i.test(v)) return startFlow(); finishRequest(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [askWhen, bot, finishRequest, push, send, startFlow, team]);

  const toggleMic = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    if (listening) { rec.current?.stop(); return; }
    try { speechSynthesis?.cancel(); } catch { /* */ }
    setVoice(true);
    const r = new SR(); rec.current = r;
    const nl = (navigator.language || 'en-US').toLowerCase();
    r.lang = nl.startsWith('es') ? 'es-US' : nl.startsWith('tl') || nl.startsWith('fil') ? 'fil-PH' : 'en-US';
    r.interimResults = true; r.continuous = false;
    let finalText = '';
    r.onresult = (e: any) => { let interim = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const tr = e.results[i][0].transcript; if (e.results[i].isFinal) finalText += tr; else interim += tr; } setInput(finalText + interim); };
    r.onend = () => { setListening(false); if (finalText.trim()) send(finalText); };
    r.onerror = () => setListening(false);
    setListening(true); r.start();
  };

  return (
    <>
      <div className={`tease${tease && !open ? ' on' : ''}`} role="status">
        <button aria-label="Dismiss" onClick={() => setTease(false)}>×</button>
        <b>Hi there!</b> I can request a visit for you, check your insurance or answer questions. <span className="lnk" style={{ display: 'inline', cursor: 'pointer' }} onClick={() => setOpen(true)}>Ask me →</span>
      </div>
      {!open && (
        <button className="launch" onClick={() => setOpen(true)} aria-label="Open the clinic assistant">
          <span className="face"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#c4461f" strokeWidth="2" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z" /><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" strokeWidth="3" strokeLinecap="round" /></svg></span>
          <span className="lbl">Questions? Ask us</span>
        </button>
      )}
      <section className="chat" hidden={!open} aria-label="Clinic assistant" role="dialog">
        <div className="chd">
          <span className="face"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#c4461f" strokeWidth="2" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z" /></svg></span>
          <div><b>{p.name} Assistant</b><small><i className="dot" /><span>English · Español · Tagalog</span></small></div>
          <div className="tools">
            <button className="ib" aria-pressed={voice} aria-label="Read answers aloud" title="Read answers aloud" onClick={() => { const v = !voice; setVoice(v); if (!v) { try { speechSynthesis.cancel(); } catch { /* */ } } }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></svg>
            </button>
            <button className="ib" aria-label="Close assistant" onClick={() => { setOpen(false); try { speechSynthesis.cancel(); } catch { /* */ } }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
        </div>
        <div className="log" ref={logRef} aria-live="polite">
          {msgs.map((m) => m.kind === 'text' ? <div key={m.id} className={`m ${m.role}${m.warn ? ' warn' : ''}${m.typing ? ' typing' : ''}`}>{m.text}</div>
            : m.kind === 'chips' ? <div key={m.id} className="cc">{m.options.map((o) => <button key={o} type="button" onClick={() => pick(m, o)}>{o}</button>)}</div>
            : <div key={m.id} className="conf"><b>✓ Request sent · {m.reference}</b><br />{m.visit}<br />{m.when}{m.demo && <><br /><i>Preview mode: not actually sent.</i></>}</div>)}
        </div>
        <form className="cin" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <input ref={inputRef} placeholder="Type a question…" autoComplete="off" aria-label="Your message" value={input} onChange={(e) => setInput(e.target.value)} />
          {canMic && <button type="button" className={`ib${listening ? ' rec' : ''}`} aria-label={listening ? 'Stop listening' : 'Speak your question'} title="Speak" onClick={toggleMic}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
          </button>}
          <button className="ib send" aria-label="Send"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M4 12 20 4l-5 16-3-7z" /></svg></button>
        </form>
        <div className="cft">Not for emergencies: call 911. Please don&apos;t share private medical details here.</div>
      </section>
    </>
  );
}
