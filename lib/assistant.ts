import { practice, providers, matchInsurance, fmtTime, DAY_NAMES, insuranceGroups } from '@/lib/practice';
import { submitRequest } from '@/lib/request';

export const EMERGENCY = /(chest pain|can'?t breathe|cannot breathe|trouble breathing|short of breath|stroke|face droop|unconscious|passed out|overdose|severe bleeding|bleeding a lot|heart attack|suicid|kill myself|end my life|hurt myself|dolor de pecho|dolor en el pecho|no puedo respirar|me falta el aire|derrame cerebral|infarto|ataque al coraz[oó]n|desmay|sobredosis|sangrado (fuerte|mucho)|sangro mucho|matarme|quitarme la vida|hacerme da[nñ]o)/i;
export const EMERGENCY_REPLY = "If this is an emergency, please call 911 right now or go to the nearest emergency room. For a mental health crisis, call or text 988. I can't give medical advice, but I can help you request a visit when you're safe.";
export const EMERGENCY_REPLY_ES = 'Si es una emergencia, llame al 911 ahora mismo o vaya a la sala de emergencias más cercana. En una crisis de salud mental, llame o envíe un texto al 988 (pida ayuda en español). No puedo dar consejos médicos, pero cuando esté a salvo le ayudo a pedir una cita.';

export function aiConfigured() { return Boolean(process.env.ANTHROPIC_API_KEY); }

function lvNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: practice.timezone, weekday: 'long', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.weekday}, ${p.month} ${p.day}`, time: fmtTime(`${p.hour}:${p.minute}`) };
}

/** The Assistant Brief, built from practice.json so it never drifts from the site. */
export function brief(lang: 'en' | 'es' = 'en') {
  const n = lvNow();
  const hours = practice.hours.map((h) => `${h.days.map((d) => DAY_NAMES[d]).join(', ')} ${fmtTime(h.opens)}–${fmtTime(h.closes)}`).join('; ');
  return `You are the friendly virtual front-desk assistant on the website of ${practice.name}, a family medicine clinic in Las Vegas, Nevada. Visitors are often seniors and parents; some hear your replies read aloud. Reply in the visitor's language: English, Spanish or Tagalog.
Today is ${n.date}; the time in Las Vegas is ${n.time}.
FACTS (use only these; if something isn't here, say the front desk can confirm and give the phone number):
- Address: ${practice.address.street}, ${practice.address.city}, ${practice.address.state} ${practice.address.zip}. Wheelchair accessible. Phone: ${practice.phone}. Text: ${practice.textPhone}. Fax: ${practice.fax}.
- Hours: ${hours}. Closed weekends. ${practice.afterHours}
- The clinic does NOT do online self-scheduling. Patients request a visit (through you, the website form, or by texting ${practice.textPhone}) and the front office (${practice.frontOffice.join(' and ')}) calls or texts back during office hours to confirm the time. Same-day visits are usually available, and walk-ins are welcome when a provider is free.
- Providers: ${providers.map((p) => `${p.name}, ${p.jobTitle}; sees ${(p as any).ages}; speaks ${((p as any).languages || ['English']).join(' and ')}`).join('. ')}. Front office staff speak English and Spanish.
- Services: ${practice.services.map((s) => s.name.toLowerCase()).join(', ')}, Medicare wellness visits. Vaccines offered: flu, Tdap and childhood vaccines (Vaccines for Children program); NOT COVID-19, shingles or pneumonia. Allergy: evaluation only, no allergy shots. Women's health includes Pap smears. Virtual visits are by video through eClinicalWorks or by phone. Weight loss: whether a prescription is part of the plan depends on the patient's insurance.
- Insurance, by category: ${insuranceGroups.map((g) => `${g.title}: ${g.plans.map((x) => x.label).join(', ')}`).join('. ')}. ${practice.maText} ${practice.maPcpNote} No other Medicare Advantage plans are on the list (for example HealthSpring, formerly Cigna Medicare, Aetna Medicare, Wellcare, Devoted, Champion or Prominence Medicare); for those, say it isn't on the list and give the phone number. ${practice.selfPay.text} For any other Affordable Care Act (ACA) plan from Nevada Health Link (some people call these Obamacare plans), say it isn't on the list and give the phone number. Call them Affordable Care Act (ACA) plans, not Obamacare.
- Medicare facts from Medicare.gov: the yearly Wellness visit is covered once every 12 months and you pay nothing if your provider accepts assignment, and Jurani Clinic DOES accept Medicare assignment (${practice.assignment.text}), so with Original Medicare the Wellness visit is $0; it is a prevention planning visit, not a physical. The "Welcome to Medicare" preventive visit is covered once within the first 12 months of Part B. Original Medicare does not cover routine physicals.
- First visit: bring ${practice.bringSentence}; arrive ${practice.arrive}. Test results: when results come in, the clinic calls the patient to schedule a follow-up visit.
RULES:
1. Never diagnose, interpret symptoms, or recommend medicines or doses. For health concerns, offer to request a visit. If anything sounds urgent, tell them to go to urgent care or the ER, or call 911 now; for a mental health crisis, call or text 988.
2. Ask only for what the request needs: visit type, new or returning, adult or child, preferred day and time, full name, mobile phone, and whether they prefer a call or a text. Never ask for date of birth, Social Security number, member ID, payment details or symptoms.
3. Write 1 to 3 short sentences in plain, warm language. No markdown, no lists, no emojis.
4. Your goal is to help them send a visit request. Before calling request_appointment, read back the details and get a clear yes. Afterwards, explain that the front office will call or text to confirm the time, and what to bring. Never promise a specific appointment time.
5. If they'd rather use the form, call open_request_form. If you're unsure of something, say so and give ${practice.phone}.
6. You are an AI assistant for the clinic; say so if asked. You can't see medical records or change existing appointments; for cancellations, refills, results or reschedules, give ${practice.phone}.${lang === 'es' ? '\n7. The visitor is on the Spanish version of the website: answer in Spanish (formal "usted") unless they write in another language. Visit types and insurance names passed to tools stay exactly as listed in English.' : ''}`;
}

type Tool = { name: string; description: string; input_schema: Record<string, unknown> };
export const TOOLS: Tool[] = [
  { name: 'request_appointment', description: 'Send an appointment request to the front office after the visitor has clearly confirmed the details. The front office calls or texts to confirm the time.',
    input_schema: { type: 'object', required: ['visit_type', 'patient_status', 'full_name', 'mobile_phone', 'contact_by'], properties: {
      visit_type: { type: 'string', enum: practice.visitTypes.map((v) => v.name) }, patient_status: { type: 'string', enum: ['new', 'returning'] },
      for_whom: { type: 'string', enum: ['adult', 'child'] }, provider: { type: 'string', enum: ['any', ...providers.map((p) => p.key)] },
      preferred_days: { type: 'array', items: { type: 'string' }, description: 'e.g. ["Thursday, December 10"] or ["As soon as possible"]' },
      preferred_time: { type: 'string', enum: ['morning', 'afternoon', 'any'] }, asap: { type: 'boolean' },
      full_name: { type: 'string' }, mobile_phone: { type: 'string' }, contact_by: { type: 'string', enum: ['call', 'text'] }, insurance: { type: 'string' } } } },
  { name: 'check_insurance', description: 'Check whether an insurance plan is on the accepted list.', input_schema: { type: 'object', required: ['plan'], properties: { plan: { type: 'string' } } } },
  { name: 'open_request_form', description: 'Open the on-page appointment request form for the visitor.', input_schema: { type: 'object', properties: { visit_type: { type: 'string' } } } },
];

export type ClientAction = { type: 'open_request'; visit?: string } | { type: 'requested'; reference: string; visit: string; message: string };

async function runTool(name: string, i: any, actions: ClientAction[], lang: 'en' | 'es' = 'en') {
  if (name === 'request_appointment') {
    const r = await submitRequest({ visit: i.visit_type, patientStatus: i.patient_status, forWhom: i.for_whom, provider: i.provider, insurance: i.insurance, days: i.preferred_days, time: i.preferred_time, asap: i.asap, name: i.full_name, phone: i.mobile_phone, contactBy: i.contact_by, lang });
    if (!r.ok) return { ok: false, error: r.error };
    actions.push({ type: 'requested', reference: r.reference, visit: i.visit_type, message: r.message });
    return { ok: true, reference: r.reference, next_step: r.message, bring: practice.bringSentence };
  }
  if (name === 'check_insurance') {
    const m = matchInsurance(i.plan);
    return m ? { accepted: true, matched: m } : { accepted: false, note: `Not on the list; ask them to call ${practice.phone}` };
  }
  if (name === 'open_request_form') { actions.push({ type: 'open_request', visit: i.visit_type }); return { opened: true }; }
  return { error: 'unknown tool' };
}

/** One assistant turn with tool use. Requires ANTHROPIC_API_KEY (and a signed BAA before real patients use it). */
export async function chatTurn(history: { role: 'user' | 'assistant'; content: string }[], lang: 'en' | 'es' = 'en') {
  const actions: ClientAction[] = [];
  const messages: any[] = history.slice(-16).map((m) => ({ role: m.role, content: String(m.content).slice(0, 2000) }));
  for (let n = 0; n < 5; n++) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY!, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.AI_MODEL || 'claude-sonnet-5-5', max_tokens: 500, system: brief(lang), tools: TOOLS, messages }),
    });
    if (!res.ok) throw new Error(`AI ${res.status}`);
    const data = await res.json();
    messages.push({ role: 'assistant', content: data.content });
    const uses = (data.content || []).filter((b: any) => b.type === 'tool_use');
    if (data.stop_reason !== 'tool_use' || !uses.length) {
      const text = (data.content || []).filter((b: any) => b.type === 'text').map((b: any) => b.text).join(' ').trim();
      return { reply: text || `Sorry, could you say that another way? You can also call ${practice.phone}.`, actions };
    }
    const results = [];
    for (const u of uses) results.push({ type: 'tool_result', tool_use_id: u.id, content: JSON.stringify(await runTool(u.name, u.input || {}, actions, lang)) });
    messages.push({ role: 'user', content: results });
  }
  return { reply: `Sorry, I got stuck. Please call ${practice.phone} and the front desk will help.`, actions };
}
