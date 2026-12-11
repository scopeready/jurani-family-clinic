import { practice } from '@/lib/practice';
import { ghlConfigured, ghlAppointmentRequest } from '@/lib/ghl';

export type RequestInput = {
  visit: string; patientStatus: 'new' | 'returning'; forWhom?: 'adult' | 'child'; provider?: string; insurance?: string;
  days?: string[]; time?: 'morning' | 'afternoon' | 'any'; asap?: boolean;
  name: string; phone: string; email?: string; contactBy?: 'call' | 'text'; smsConsent?: boolean; lang?: 'en' | 'es';
};
export type RequestResult = { ok: true; reference: string; demo: boolean; message: string } | { ok: false; error: string };

const visits = new Set(practice.visitTypes.map((v) => v.name));
const provNames: Record<string, string> = Object.fromEntries(practice.providers.map((p) => [p.key, p.name]));
const clean = (s: unknown, n: number) => String(s ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, n);

/** An appointment request (not a booking). The front office calls or texts to confirm the time. */
export async function submitRequest(input: RequestInput): Promise<RequestResult> {
  const name = clean(input.name, 80);
  const phone = clean(input.phone, 30).replace(/[^\d+()\- ]/g, '');
  const sp = input.lang === 'es';
  if (name.length < 2) return { ok: false, error: sp ? 'Por favor, escriba su nombre completo.' : 'Please enter your full name.' };
  if (phone.replace(/\D/g, '').length < 10) return { ok: false, error: sp ? 'Por favor, escriba un número de teléfono de 10 dígitos.' : 'Please enter a 10-digit phone number.' };
  const visit = visits.has(input.visit) ? input.visit : 'Something else';
  const status = input.patientStatus === 'returning' ? 'returning' : 'new';
  const contactBy = input.contactBy === 'text' ? 'text' : 'call';
  const days = (input.days || []).map((d) => clean(d, 40)).filter(Boolean).slice(0, 5);
  const when = input.asap ? 'As soon as possible' : `${days.length ? days.join(', ') : 'Any day'}${input.time && input.time !== 'any' ? `, ${input.time}` : ''}`;
  const es = input.lang === 'es';
  const message = es
    ? `¡Gracias! ${practice.frontOffice.join(' o ')}, de nuestra recepción, le ${contactBy === 'text' ? 'escribirá' : 'llamará'} en horario de oficina para confirmar la hora.`
    : `Thanks! ${practice.frontOffice.join(' or ')} from our front office will ${contactBy === 'text' ? 'text' : 'call'} you during office hours to confirm your time.`;

  // No symptoms or medical details are collected: only what the front office needs to call back.
  const note = [
    `Website appointment request`,
    `Visit type: ${visit}`,
    `Patient: ${status}${input.forWhom ? `, ${input.forWhom === 'child' ? 'child/teen' : 'adult'}` : ''}`,
    `Preferred provider: ${input.provider && provNames[input.provider] ? provNames[input.provider] : 'First available'}`,
    `Preferred time: ${when}`,
    `Insurance: ${clean(input.insurance, 60) || 'Not given'}`,
    `Contact by: ${contactBy}${input.smsConsent ? ' (SMS consent given)' : ''}`,
    `Preferred language: ${es ? 'Spanish' : 'English'}`,
  ].join('\n');

  if (ghlConfigured()) {
    try {
      const [firstName, ...rest] = name.split(/\s+/);
      const r = await ghlAppointmentRequest({
        firstName, lastName: rest.join(' '), phone, email: clean(input.email, 120) || undefined, note,
        tags: ['appointment-request', status === 'new' ? 'new-patient' : 'returning-patient', `contact-by-${contactBy}`, ...(input.smsConsent ? ['sms-consent'] : []), ...(es ? ['prefers-spanish'] : [])],
      });
      return { ok: true, reference: `JC-${r.id.slice(-6).toUpperCase()}`, demo: false, message };
    } catch (e) {
      console.error('GHL request failed', (e as Error).message);
      return { ok: false, error: es ? `Lo sentimos, no pudimos enviar su solicitud. Por favor, llame al ${practice.phone} o mande un texto al ${practice.textPhone}.` : `Sorry, we couldn't send your request. Please call ${practice.phone} or text ${practice.textPhone}.` };
    }
  }
  let h = 0; for (const c of name + phone + when) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { ok: true, reference: `JC-${(h % 90000) + 10000}`, demo: true, message };
}
