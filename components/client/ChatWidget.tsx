'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { nextClinicDays, openRequest } from './events';
import { type Lang, L } from '@/lib/i18n';

type Props = {
  lang: Lang; name: string; phone: string; textPhone: string; textE164: string; address: string; insurance: string[];
  aliases: Record<string, string | null>; visitTypes: { name: string; label: string }[]; frontOffice: string[]; bring: string; arrive: string; selfPay: string; maText: string; maPcpNote: string; assignment: string;
  planLabels: Record<string, string>;
};
type Msg =
  | { id: number; kind: 'text'; role: 'u' | 'b'; text: string; warn?: boolean; typing?: boolean }
  | { id: number; kind: 'chips'; options: string[]; handler: string }
  | { id: number; kind: 'conf'; reference: string; visit: string; when: string; message: string; demo?: boolean };
type Flow = { step?: string; visit?: string; pt?: 'new' | 'returning'; forWhom?: 'adult' | 'child'; days?: string[]; asap?: boolean; time?: 'morning' | 'afternoon' | 'any'; name?: string; phone?: string; contactBy?: 'call' | 'text'; dayMap?: Record<string, { key: string; label: string }> };

const EMERG = /(chest pain|can'?t breathe|cannot breathe|trouble breathing|short of breath|stroke|face droop|unconscious|passed out|overdose|severe bleeding|bleeding a lot|heart attack|suicid|kill myself|end my life|hurt myself|dolor de pecho|dolor en el pecho|no puedo respirar|me falta el aire|derrame cerebral|infarto|ataque al coraz[oó]n|desmay|sobredosis|sangrado (fuerte|mucho)|sangro mucho|matarme|quitarme la vida|hacerme da[nñ]o)/i;
let uid = 0;

export default function ChatWidget(p: Props) {
  const { lang } = p;
  const T = (en: string, es: string) => L(lang, en, es);
  const C = {
    req: T('Request an appointment', 'Pedir una cita'), ins: T('Do you take my insurance?', '¿Aceptan mi seguro?'), hours: T('Hours & location', 'Horario y ubicación'),
    mwv: T('Medicare wellness visit', 'Visita de Bienestar de Medicare'), newp: T('New patient info', 'Información para pacientes nuevos'), else: T('Something else', 'Otra cosa'),
    reqMwv: T('Request a Medicare wellness visit', 'Pedir visita de Bienestar de Medicare'), reqWell: T('Request a well-child exam', 'Pedir chequeo del niño sano'),
    reqWeight: T('Request a weight loss consult', 'Pedir consulta de pérdida de peso'), reqVax: T('Request a vaccine visit', 'Pedir cita para vacunas'), reqVirt: T('Request a virtual visit', 'Pedir consulta virtual'),
    newPt: T('New patient', 'Paciente nuevo'), retPt: T('Returning patient', 'Ya soy paciente'), adult: T('An adult (18+)', 'Un adulto (18+)'), child: T('A child or teen', 'Un niño o adolescente'),
    asap: T('As soon as possible', 'Lo antes posible'), anyDay: T('Any weekday', 'Cualquier día entre semana'), morning: T('Morning', 'En la mañana'), afternoon: T('Afternoon', 'En la tarde'), either: T('Either is fine', 'Cualquiera'),
    call: T('Call me', 'Llámenme'), text: T('Text me', 'Escríbanme'), yes: T('Yes, send it', 'Sí, envíela'), restart: T('Start over', 'Empezar de nuevo'),
  };
  const MAIN = [C.req, C.ins, C.hours, C.mwv, C.newp];
  const QUICK: Record<string, string> = { [C.reqMwv]: 'Medicare wellness visit', [C.reqWell]: 'Well-child exam', [C.reqWeight]: 'Medical weight loss', [C.reqVax]: 'Vaccines', [C.reqVirt]: 'Virtual visit' };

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
  const team = p.frontOffice.join(T(' or ', ' o '));
  const vLabel = (name?: string) => p.visitTypes.find((v) => v.name === name)?.label || name || '';
  const plan = (name: string) => p.planLabels[name] || name;

  const push = useCallback((m: Omit<Msg, 'id'> & Record<string, unknown>) => { const id = ++uid; setMsgs((x) => [...x, { ...(m as any), id }]); return id; }, []);
  const speak = useCallback((t: string) => {
    if (!voiceRef.current || !t || typeof speechSynthesis === 'undefined') return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.slice(0, 1500)); u.lang = lang === 'es' ? 'es-US' : 'en-US'; u.rate = 0.97; speechSynthesis.speak(u); } catch { /* no speech */ }
  }, [lang]);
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
    if (!msgs.length) bot(T(`Hi! I'm the ${p.name} assistant. I can send a visit request to our front office, check your insurance, or answer questions about the clinic. Same-day visits are usually available. How can I help?`, `¡Hola! Soy el asistente de ${p.name}. Puedo enviar una solicitud de cita a nuestra recepción, verificar su seguro o responder preguntas sobre la clínica. Por lo general hay citas el mismo día. ¿En qué le puedo ayudar?`), MAIN);
    setTimeout(() => inputRef.current?.focus(), 60);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  /* ---------- guided appointment request (works with or without AI) ---------- */
  const startFlow = useCallback((visit?: string) => {
    flow.current = { visit };
    if (visit) { flow.current.step = 'pt'; bot(T('Has the patient been to the clinic before?', '¿El paciente ya ha venido a la clínica?'), [C.newPt, C.retPt], 'pt'); return; }
    flow.current.step = 'visit'; bot(T("Happy to help. What's the visit for? Our front office will call or text you to confirm the time.", 'Con gusto. ¿Para qué es la consulta? Nuestra recepción le llamará o le escribirá para confirmar la hora.'), p.visitTypes.map((v) => v.label), 'visit');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bot, p.visitTypes, lang]);
  const askWhen = useCallback(() => {
    const ds = nextClinicDays(4, [1, 2, 3, 4, 5], lang);
    flow.current.dayMap = Object.fromEntries(ds.map((d) => [d.short, { key: d.key, label: d.label }]));
    flow.current.step = 'when';
    bot(T('When would you like to come in?', '¿Cuándo le gustaría venir?'), [C.asap, ...ds.map((d) => d.short), C.anyDay], 'when');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bot, lang]);
  const whenText = (F: Flow) => {
    if (F.asap) return C.asap;
    const days = (F.days || []).map((k) => Object.values(F.dayMap || {}).find((d) => d.key === k)?.label || k);
    const t = F.time === 'morning' ? T('morning', 'en la mañana') : F.time === 'afternoon' ? T('afternoon', 'en la tarde') : '';
    return `${days.length ? days.join(', ') : C.anyDay}${t ? `, ${t}` : ''}`;
  };
  const finishRequest = useCallback(async () => {
    const F = flow.current;
    try {
      const r = await fetch('/api/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang, visit: F.visit, patientStatus: F.pt, forWhom: F.forWhom, days: F.days, time: F.time, asap: F.asap, name: F.name, phone: F.phone, contactBy: F.contactBy }) });
      const j = await r.json();
      if (!j.ok) { bot(j.error || T(`Sorry, that didn't go through. Please call ${p.phone}.`, `Lo siento, no se pudo enviar. Por favor, llame al ${p.phone}.`)); return; }
      push({ kind: 'conf', reference: j.reference, visit: vLabel(F.visit), when: whenText(F), message: j.message, demo: j.demo });
      bot(`${j.message} ${T(`Please bring ${p.bring}, and arrive ${p.arrive}.`, `Por favor, traiga ${p.bring}, y llegue ${p.arrive}.`)}`, [C.hours, C.else]);
      flow.current = {};
    } catch { bot(T(`I couldn't send that. Please call ${p.phone} or text ${p.textPhone}.`, `No pude enviarla. Por favor, llame al ${p.phone} o mande un texto al ${p.textPhone}.`)); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bot, p, push, lang]);

  const matchIns = (q: string) => {
    const s = q.toLowerCase().trim(); if (!s) return undefined;
    const byLabel = Object.entries(p.planLabels).find(([, lbl]) => lbl.toLowerCase() === s)?.[0]; if (byLabel) return byLabel;
    const exact = p.insurance.find((i) => i.toLowerCase() === s); if (exact) return exact;
    for (const [k, v] of Object.entries(p.aliases)) if (s.includes(k)) return v;
    return p.insurance.find((i) => i.toLowerCase().includes(s) || s.includes(i.toLowerCase().split(' ')[0])) || null;
  };
  const has = (t: string, ...w: string[]) => w.some((x) => t.includes(x));

  const ruleReply = useCallback((raw: string) => {
    const t = raw.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (has(t, 'book', 'appointment', 'schedule', 'appt', 'see a doctor', 'see the doctor', 'opening', 'available', 'request a visit', 'cita', 'agendar', 'programar', 'consulta', 'ver al doctor', 'ver a un doctor')) {
      const pickV = /medicare|bienestar|wellness/.test(t) ? 'Medicare wellness visit' : /well-child|nino sano/.test(t) ? 'Well-child exam' : /weight|peso/.test(t) ? 'Medical weight loss' : /vaccine|vacuna/.test(t) ? 'Vaccines' : /virtual|video/.test(t) ? 'Virtual visit' : undefined;
      return startFlow(pickV);
    }
    if (has(t, 'walk in', 'walk-in', 'same day', 'same-day', 'today', 'sin cita', 'mismo dia', 'hoy')) return bot(T(`We can usually see patients the same day, and walk-ins are welcome when a provider is free. Calling ${p.phone} first is the fastest way to be seen.`, `Por lo general podemos atenderle el mismo día, y recibimos pacientes sin cita cuando hay un proveedor disponible. Llamar primero al ${p.phone} es la forma más rápida de que le atiendan.`), [C.req, C.hours]);
    if (has(t, 'new patient', 'first visit', 'bring', 'new here', 'paciente nuevo', 'primera consulta', 'primera vez', 'traer', 'que llevo')) return bot(T(`Welcome! We're accepting new patients of all ages, from newborns to seniors. For your first visit, bring ${p.bring}, and arrive ${p.arrive}.`, `¡Bienvenido! Recibimos pacientes nuevos de todas las edades, desde recién nacidos hasta personas mayores. Para su primera consulta, traiga ${p.bring}, y llegue ${p.arrive}.`), [C.req, C.ins]);
    const carrier = has(t, 'healthspring', 'health spring', 'cigna', 'wellcare', 'devoted', 'champion', 'aetna', 'prominence', 'humana', 'scan', 'alignment', 'select health', 'aarp', 'anthem', 'united', 'uhc', 'kaiser');
    if (has(t, 'assignment', 'asignacion', 'approved amount', 'cantidad aprobada', 'payment in full', 'pago total')) return bot(T(`Yes, we accept Medicare assignment. ${p.assignment}`, `Sí, aceptamos la asignación de Medicare. ${p.assignment}`), [C.reqMwv, C.ins]);
    if (!carrier && has(t, 'medicare', 'wellness', 'turning 65', 'bienestar', 'cumplo 65', 'cumplir 65')) return bot(T(`Yes, we accept Original Medicare, and we accept Medicare assignment. ${p.maText} Medicare covers a yearly Wellness visit once every 12 months, and with Original Medicare you pay nothing for it because we accept assignment. It's a prevention-planning visit, not a full physical (source: Medicare.gov).`, `Sí, aceptamos Medicare Original y la asignación de Medicare. ${p.maText} Medicare cubre una visita anual de Bienestar una vez cada 12 meses, y con Medicare Original usted no paga nada por ella porque aceptamos la asignación. Es una consulta para planear su prevención, no un examen físico completo (fuente: Medicare.gov).`), [C.reqMwv, C.ins]);
    if (has(t, 'cost', 'price', 'how much', 'self pay', 'self-pay', 'cash', 'no insurance', "don't have insurance", 'uninsured', 'cuesta', 'cuanto', 'precio', 'pago propio', 'efectivo', 'sin seguro', 'no tengo seguro')) return bot(T(`${p.selfPay} If you have insurance, your cost depends on your plan. You can also ask us for a Good Faith Estimate.`, `${p.selfPay} Si tiene seguro, lo que paga depende de su plan. También puede pedirnos un estimado de buena fe.`), [C.req, C.ins]);
    if (!carrier && !has(t, 'ambetter') && has(t, 'obamacare', 'affordable care', 'nevada health link', 'aca plan', 'bajo precio', 'cuidado de salud a bajo')) return bot(T(`For Affordable Care Act (ACA) plans from Nevada Health Link, we accept Ambetter from SilverSummit. Have a different ACA plan? Please call ${p.phone} and we'll check. Self-pay visits are $100.`, `De los planes de la Ley del Cuidado de Salud a Bajo Precio (ACA) de Nevada Health Link, aceptamos Ambetter from SilverSummit. ¿Tiene otro plan de ACA? Llame al ${p.phone} y lo verificamos. Las consultas con pago propio cuestan $100.`), [C.req, C.ins]);
    if (carrier || has(t, 'insurance', 'take my', 'do you take', 'do you accept', 'medicaid', 'molina', 'blue cross', 'ambetter', 'geha', 'trustmark', 'ufcw', 'phcs', 'silversummit', 'intermountain', 'culinary', 'caresource', 'seguro', 'aceptan', 'obamacare', 'aseguranza')) {
      const m = matchIns(raw.replace(/\b(do you (take|accept)|insurance|my|aceptan|acepta|mi|el|su|seguro|aseguranza|de|tengo)\b|[?¿]/gi, ' ').replace(/\s+/g, ' '));
      if (m) return bot(T(`Yes, we accept ${plan(m)}. ${/advantage|^select health/i.test(m) ? p.maPcpNote : 'Our front office confirms your exact plan when they call.'} Would you like to request a visit?`, `Sí, aceptamos ${plan(m)}. ${/advantage|^select health/i.test(m) ? p.maPcpNote : 'Nuestra recepción confirma su plan cuando le llame.'} ¿Quiere pedir una cita?`), [C.req, C.else]);
      if (m === null) return bot(T(`I don't see that plan on our list. ${/medicare|advantage|healthspring|health spring|wellcare|devoted|champion|aetna/i.test(t) ? p.maText + ' ' : ''}Please call ${p.phone}; we may still be able to help, and self-pay visits are $100.`, `No veo ese plan en nuestra lista. ${/medicare|advantage|healthspring|health spring|wellcare|devoted|champion|aetna/i.test(t) ? p.maText + ' ' : ''}Por favor, llame al ${p.phone}; quizás podamos ayudarle, y las consultas con pago propio cuestan $100.`), MAIN);
      flow.current = { step: 'ins' }; return bot(T("Which insurance plan do you have? Type its name and I'll check.", '¿Qué plan de seguro tiene? Escriba el nombre y lo verifico.'));
    }
    if (has(t, 'hour', 'open', 'close', 'weekend', 'saturday', 'sunday', 'after hours', 'horario', 'abren', 'cierran', 'abierto', 'sabado', 'domingo', 'fin de semana')) return bot(T(`We're open Monday through Friday, 8:00 AM to 5:00 PM, and closed on weekends. After hours, our answering service takes your call at ${p.phone}. We're at ${p.address}.`, `Abrimos de lunes a viernes, de 8:00 a.m. a 5:00 p.m., y cerramos los fines de semana. Fuera de horario, nuestro servicio de contestación atiende su llamada al ${p.phone}. Estamos en ${p.address}.`), [C.req, C.else]);
    if (has(t, 'where', 'address', 'location', 'direction', 'parking', 'located', 'wheelchair', 'donde', 'direccion', 'ubicacion', 'como llego', 'estacionamiento', 'silla de ruedas')) return bot(T(`We're at ${p.address}, and the clinic is wheelchair accessible. The Contact page has a map and directions.`, `Estamos en ${p.address}, y la clínica tiene acceso para sillas de ruedas. En la página de contacto hay un mapa con indicaciones.`), [C.req, C.else]);
    if (has(t, 'child', 'kid', 'baby', 'infant', 'newborn', 'pediatric', 'son', 'daughter', 'well-child', 'well child', 'teen', 'nino', 'nina', 'hijo', 'hija', 'bebe', 'recien nacido', 'pediatra', 'adolescente')) return bot(T('Yes! Dr. Rosalita Jurani, our pediatrician, sees newborns, children and teens up to age 18. Nurse practitioner Dayco also sees children from age 5, and Ferrer sees teens from age 12. We take part in the Vaccines for Children program.', '¡Sí! La Dra. Rosalita Jurani, nuestra pediatra, atiende a recién nacidos, niños y adolescentes hasta los 18 años. El enfermero practicante Dayco también atiende a niños desde los 5 años, y Ferrer a adolescentes desde los 12. Participamos en el programa Vacunas para Niños.'), [C.reqWell, C.else]);
    if (has(t, 'virtual', 'video', 'telehealth', 'telemedicine', 'phone visit', 'telemedicina', 'por telefono')) return bot(T('Yes, we offer virtual visits by video through eClinicalWorks, or by phone. Our front office explains how to join when they confirm your time.', 'Sí, ofrecemos consultas virtuales por video con eClinicalWorks, o por teléfono. Nuestra recepción le explica cómo conectarse cuando confirme la hora.'), [C.reqVirt, C.else]);
    if (has(t, 'weight', 'peso', 'bajar de peso', 'adelgazar')) return bot(T('We offer medical weight loss: a provider-guided plan built around your health and goals. Whether a prescription is part of your plan depends on your insurance. The first step is a consultation.', 'Ofrecemos pérdida de peso médica: un plan guiado por su proveedor y hecho a la medida de su salud y sus metas. Que el plan incluya una receta depende de su seguro. El primer paso es una consulta.'), [C.reqWeight, C.else]);
    if (has(t, 'covid', 'shingles', 'pneumonia', 'herpes', 'culebrilla', 'neumonia')) return bot(T("We don't currently offer COVID-19, shingles or pneumonia vaccines. We do offer flu shots, Tdap and childhood vaccines.", 'Por ahora no ofrecemos vacunas contra el COVID-19, el herpes zóster (culebrilla) ni la neumonía. Sí ofrecemos vacunas contra la gripe, Tdap y vacunas infantiles.'), [C.reqVax, C.else]);
    if (has(t, 'vaccine', 'shot', 'flu', 'immuniz', 'tdap', 'vacuna', 'gripe', 'influenza', 'inyeccion')) return bot(T('We offer flu shots, Tdap and recommended childhood vaccines, and we take part in the Vaccines for Children (VFC) program.', 'Ofrecemos vacunas contra la gripe, Tdap y las vacunas infantiles recomendadas, y participamos en el programa Vacunas para Niños (VFC).'), [C.reqVax, C.else]);
    if (has(t, 'allerg', 'alergia')) return bot(T("We offer allergy evaluations and a treatment plan. We don't give allergy shots.", 'Ofrecemos evaluaciones de alergias y un plan de tratamiento. No ponemos vacunas para alergias.'), [C.req, C.else]);
    if (has(t, 'pap', 'women', 'gyn', 'mujer', 'ginecolog')) return bot(T("Yes, we offer women's health screenings, including Pap smears.", 'Sí, ofrecemos exámenes de salud de la mujer, incluido el Papanicolaou.'), [C.req, C.else]);
    if (has(t, 'lab', 'blood', 'ekg', 'ecg', 'analisis', 'sangre', 'electrocardiograma')) return bot(T('We do lab draws and EKGs right in the office. When results come in, we call you to schedule a follow-up visit.', 'Hacemos extracción de sangre y electrocardiogramas en la clínica. Cuando llegan los resultados, le llamamos para programar una consulta de seguimiento.'), [C.req, C.else]);
    if (has(t, 'doctor', 'provider', 'jurani', 'dayco', 'ferrer', 'nurse practitioner', 'doctora', 'medico', 'proveedor', 'enfermer')) return bot(T('Our team is Dr. Rosalita Jurani, MD, our pediatrician for newborns to age 18, plus family nurse practitioners Niberonofer Dayco, APRN (adults and children 5+), and Gerianne Ferrer, FNP-C (adults and teens 12+).', 'Nuestro equipo: la Dra. Rosalita Jurani, MD, nuestra pediatra para recién nacidos hasta los 18 años, y los enfermeros practicantes de familia Niberonofer Dayco, APRN (adultos y niños desde 5 años), y Gerianne Ferrer, FNP-C (adultos y adolescentes desde 12 años).'), [C.req, C.else]);
    if (has(t, 'cancel', 'reschedule', 'change my', 'cambiar mi cita', 'reprogramar')) return bot(T(`To cancel or reschedule, please call ${p.phone} or text ${p.textPhone} during office hours, Monday to Friday 8 to 5.`, `Para cancelar o cambiar su cita, llame al ${p.phone} o mande un texto al ${p.textPhone} en horario de oficina, de lunes a viernes de 8 a 5.`));
    if (has(t, 'refill', 'prescription', 'result', 'receta', 'resultado', 'medicina')) return bot(T(`For refills or questions about your care, please call ${p.phone}. When test results come in, we call you to schedule a follow-up visit. I can't see medical records from here.`, `Para resurtir recetas o preguntas sobre su atención, llame al ${p.phone}. Cuando llegan los resultados de sus pruebas, le llamamos para programar una consulta de seguimiento. Desde aquí no puedo ver expedientes médicos.`));
    if (has(t, 'language', 'spanish', 'tagalog', 'filipino', 'espanol', 'idioma', 'hablan')) return bot(T('Yes. Our front office staff speak English and Spanish, and nurse practitioner Dayco speaks English and Tagalog. Free language help is available.', 'Sí. El personal de recepción habla inglés y español, y el enfermero practicante Dayco habla inglés y tagalo. Ofrecemos ayuda con el idioma sin costo.'));
    if (has(t, 'text', 'sms', 'mensaje', 'texto')) return bot(T(`You can text us at ${p.textPhone}. Our front office replies during office hours.`, `Puede enviarnos un texto al ${p.textPhone}. Nuestra recepción responde en horario de oficina.`), [C.req, C.else]);
    if (/\b(hi|hello|hey|hola|buenos dias|buenas tardes|buenas noches|good (morning|afternoon|evening))\b/.test(t)) return bot(T('Hello! How can I help you today?', '¡Hola! ¿En qué le puedo ayudar hoy?'), MAIN);
    if (has(t, 'thank', 'gracias', 'salamat')) return bot(T("You're very welcome! Anything else I can help with?", '¡Con mucho gusto! ¿Le ayudo con algo más?'), MAIN);
    if (has(t, 'something else', 'otra cosa')) return bot(T('Sure. Ask me anything about the clinic, or pick one of these.', 'Claro. Pregúnteme lo que quiera sobre la clínica, o elija una de estas opciones.'), MAIN);
    bot(T(`I'm not sure about that one, but the front desk can help at ${p.phone}. I can also send a visit request or check your insurance.`, `No estoy seguro de eso, pero la recepción le puede ayudar al ${p.phone}. También puedo enviar una solicitud de cita o verificar su seguro.`), MAIN);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bot, p, startFlow, lang]);

  const flowText = useCallback((text: string) => {
    const F = flow.current;
    if (F.step === 'ins') { flow.current = {}; const m = matchIns(text); return m ? bot(T(`Good news: we accept ${plan(m)}. Would you like to request a visit?`, `Buenas noticias: aceptamos ${plan(m)}. ¿Quiere pedir una cita?`), [C.req, C.else]) : bot(T(`I don't see "${text}" on our list. Please call ${p.phone}; we may still be able to help, and self-pay visits are $100.`, `No veo "${text}" en nuestra lista. Por favor, llame al ${p.phone}; quizás podamos ayudarle, y las consultas con pago propio cuestan $100.`), MAIN); }
    if (F.step === 'name') { if (text.length < 2) return bot(T('Please type your full name.', 'Por favor, escriba su nombre completo.')); F.name = text; F.step = 'phone'; return bot(T(`Thanks, ${text.split(' ')[0]}. What's the best mobile number to reach you?`, `Gracias, ${text.split(' ')[0]}. ¿A qué número de celular le podemos contactar?`)); }
    if (F.step === 'phone') {
      if (text.replace(/\D/g, '').length < 10) return bot(T('Please enter a 10-digit phone number, like 702-555-0123.', 'Por favor, escriba un número de 10 dígitos, por ejemplo 702-555-0123.'));
      F.phone = text; F.step = 'contactBy';
      return bot(T('Should our front office call you or text you?', '¿Prefiere que la recepción le llame o le escriba?'), [C.call, C.text], 'contactBy');
    }
    return false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bot, p.phone, lang]);

  const send = useCallback(async (raw: string) => {
    const text = raw.trim(); if (!text || busy.current) return;
    setInput('');
    push({ kind: 'text', role: 'u', text });
    if (EMERG.test(text)) { push({ kind: 'text', role: 'b', text: T("If this is an emergency, please call 911 right now or go to the nearest emergency room. For a mental health crisis, call or text 988. I can't give medical advice, but I can help you request a visit when you're safe.", 'Si es una emergencia, llame al 911 ahora mismo o vaya a la sala de emergencias más cercana. En una crisis de salud mental, llame o envíe un texto al 988. No puedo dar consejos médicos, pero cuando esté a salvo le ayudo a pedir una cita.'), warn: true }); return; }
    if (flow.current.step && ['ins', 'name', 'phone'].includes(flow.current.step) && flowText(text) !== false) return;
    if (ai.current) {
      busy.current = true;
      hist.current.push({ role: 'user', content: text });
      const tid = push({ kind: 'text', role: 'b', text: T('Thinking…', 'Pensando…'), typing: true });
      try {
        const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang, messages: hist.current }) });
        if (!r.ok) throw new Error('ai');
        const j = await r.json();
        setMsgs((x) => x.filter((m) => m.id !== tid));
        hist.current.push({ role: 'assistant', content: j.reply });
        for (const a of j.actions || []) {
          if (a.type === 'requested') push({ kind: 'conf', reference: a.reference, visit: vLabel(a.visit), when: T('We will call or text to confirm', 'Le llamaremos o escribiremos para confirmar'), message: a.message });
          if (a.type === 'open_request') openRequest({ visit: p.visitTypes.find((v) => a.visit && v.name.toLowerCase().startsWith(String(a.visit).toLowerCase().split(' ')[0]))?.name });
        }
        bot(j.reply);
      } catch {
        setMsgs((x) => x.filter((m) => m.id !== tid)); hist.current.pop(); ai.current = false; ruleReply(text);
      } finally { busy.current = false; }
      return;
    }
    ruleReply(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bot, flowText, p.visitTypes, push, ruleReply, lang]);

  const pick = useCallback((m: Extract<Msg, { kind: 'chips' }>, v: string) => {
    setMsgs((x) => x.filter((y) => y.id !== m.id));
    const F = flow.current;
    if (m.handler === 'main') {
      if (!ai.current && (v === C.req || QUICK[v])) { push({ kind: 'text', role: 'u', text: v }); startFlow(QUICK[v]); return; }
      send(v); return;
    }
    push({ kind: 'text', role: 'u', text: v });
    if (m.handler === 'visit') { F.visit = p.visitTypes.find((x) => x.label === v)?.name || v; F.step = 'pt'; bot(T('Has the patient been to the clinic before?', '¿El paciente ya ha venido a la clínica?'), [C.newPt, C.retPt], 'pt'); }
    else if (m.handler === 'pt') {
      F.pt = v === C.newPt ? 'new' : 'returning';
      if (F.visit === 'Well-child exam') { F.forWhom = 'child'; askWhen(); return; }
      if (F.visit === 'Medicare wellness visit') { F.forWhom = 'adult'; askWhen(); return; }
      F.step = 'forWhom'; bot(T('Is the visit for an adult or a child?', '¿La consulta es para un adulto o para un niño?'), [C.adult, C.child], 'forWhom');
    }
    else if (m.handler === 'forWhom') { F.forWhom = v === C.child ? 'child' : 'adult'; askWhen(); }
    else if (m.handler === 'when') {
      if (v === C.asap) { F.asap = true; F.days = []; F.time = 'any'; F.step = 'name'; bot(T("Got it, we'll offer the first opening. What's the patient's full name?", 'Entendido, le ofrecemos el primer espacio libre. ¿Cuál es el nombre completo del paciente?')); return; }
      F.asap = false; F.days = v === C.anyDay ? [] : [F.dayMap?.[v]?.key || v];
      F.step = 'time'; bot(T('Morning or afternoon?', '¿En la mañana o en la tarde?'), [C.morning, C.afternoon, C.either], 'time');
    }
    else if (m.handler === 'time') { F.time = v === C.morning ? 'morning' : v === C.afternoon ? 'afternoon' : 'any'; F.step = 'name'; bot(T("Thanks. What's the patient's full name?", 'Gracias. ¿Cuál es el nombre completo del paciente?')); }
    else if (m.handler === 'contactBy') {
      F.contactBy = v === C.text ? 'text' : 'call'; F.step = 'confirm';
      bot(T(`Let me check: ${vLabel(F.visit)} for ${F.name}, ${F.pt} patient, ${whenText(F).toLowerCase()}. ${team} will ${F.contactBy} you at ${F.phone} to confirm the time. Shall I send it?`,
        `Reviso: ${vLabel(F.visit)} para ${F.name}, ${F.pt === 'new' ? 'paciente nuevo' : 'ya es paciente'}, ${whenText(F).toLowerCase()}. ${team} le ${F.contactBy === 'text' ? 'escribirá' : 'llamará'} al ${F.phone} para confirmar la hora. ¿La envío?`), [C.yes, C.restart], 'confirm');
    }
    else if (m.handler === 'confirm') { if (v === C.restart) return startFlow(); finishRequest(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [askWhen, bot, finishRequest, push, send, startFlow, team, lang]);

  const toggleMic = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    if (listening) { rec.current?.stop(); return; }
    try { speechSynthesis?.cancel(); } catch { /* */ }
    setVoice(true);
    const r = new SR(); rec.current = r;
    const nl = (navigator.language || 'en-US').toLowerCase();
    r.lang = lang === 'es' || nl.startsWith('es') ? 'es-US' : nl.startsWith('tl') || nl.startsWith('fil') ? 'fil-PH' : 'en-US';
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
        <button aria-label={T('Dismiss', 'Cerrar')} onClick={() => setTease(false)}>×</button>
        <b>{T('Hi there!', '¡Hola!')}</b> {T('I can request a visit for you, check your insurance or answer questions.', 'Puedo pedir una cita por usted, verificar su seguro o responder sus preguntas.')} <span className="lnk" style={{ display: 'inline', cursor: 'pointer' }} onClick={() => setOpen(true)}>{T('Ask me →', 'Pregúnteme →')}</span>
      </div>
      {!open && (
        <button className="launch" onClick={() => setOpen(true)} aria-label={T('Open the clinic assistant', 'Abrir el asistente de la clínica')}>
          <span className="face"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#c4461f" strokeWidth="2" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z" /><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" strokeWidth="3" strokeLinecap="round" /></svg></span>
          <span className="lbl">{T('Questions? Ask us', '¿Preguntas? Escríbanos')}</span>
        </button>
      )}
      <section className="chat" hidden={!open} aria-label={T('Clinic assistant', 'Asistente de la clínica')} role="dialog" lang={lang}>
        <div className="chd">
          <span className="face"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#c4461f" strokeWidth="2" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z" /></svg></span>
          <div><b>{T(`${p.name} Assistant`, `Asistente de ${p.name}`)}</b><small><i className="dot" /><span>English · Español · Tagalog</span></small></div>
          <div className="tools">
            <button className="ib" aria-pressed={voice} aria-label={T('Read answers aloud', 'Leer respuestas en voz alta')} title={T('Read answers aloud', 'Leer respuestas en voz alta')} onClick={() => { const v = !voice; setVoice(v); if (!v) { try { speechSynthesis.cancel(); } catch { /* */ } } }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></svg>
            </button>
            <button className="ib" aria-label={T('Close assistant', 'Cerrar el asistente')} onClick={() => { setOpen(false); try { speechSynthesis.cancel(); } catch { /* */ } }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
        </div>
        <div className="log" ref={logRef} aria-live="polite">
          {msgs.map((m) => m.kind === 'text' ? <div key={m.id} className={`m ${m.role}${m.warn ? ' warn' : ''}${m.typing ? ' typing' : ''}`}>{m.text}</div>
            : m.kind === 'chips' ? <div key={m.id} className="cc">{m.options.map((o) => <button key={o} type="button" onClick={() => pick(m, o)}>{o}</button>)}</div>
            : <div key={m.id} className="conf"><b>✓ {T('Request sent', 'Solicitud enviada')} · {m.reference}</b><br />{m.visit}<br />{m.when}{m.demo && <><br /><i>{T('Preview mode: not actually sent.', 'Modo de prueba: no se envió.')}</i></>}</div>)}
        </div>
        <form className="cin" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <input ref={inputRef} placeholder={T('Type a question…', 'Escriba su pregunta…')} autoComplete="off" aria-label={T('Your message', 'Su mensaje')} value={input} onChange={(e) => setInput(e.target.value)} />
          {canMic && <button type="button" className={`ib${listening ? ' rec' : ''}`} aria-label={listening ? T('Stop listening', 'Dejar de escuchar') : T('Speak your question', 'Diga su pregunta')} title={T('Speak', 'Hablar')} onClick={toggleMic}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
          </button>}
          <button className="ib send" aria-label={T('Send', 'Enviar')}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M4 12 20 4l-5 16-3-7z" /></svg></button>
        </form>
        <div className="cft">{T("Not for emergencies: call 911. Please don't share private medical details here.", 'No es para emergencias: llame al 911. Por favor, no comparta datos médicos privados aquí.')}</div>
      </section>
    </>
  );
}
