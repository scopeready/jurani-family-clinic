import type { Metadata } from 'next';
import { content } from '@/lib/practice';
import { L, alternates, langOf, type LangParams } from '@/lib/i18n';
import { JsonLd, PageHero } from '@/components/Chrome';
import { breadcrumbs, graph } from '@/lib/schema';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  const { practice } = content(lang);
  return {
    title: L(lang, 'Request an Appointment', 'Pedir una cita'),
    description: L(lang, `Request a visit at Jurani Clinic in Las Vegas. Our front office calls or texts you to confirm. Same-day visits usually available. Call ${practice.phone} or text ${practice.textPhone}.`, `Pida una cita en Jurani Clinic, Las Vegas. Nuestra recepción le llama o le escribe para confirmar. Por lo general hay citas el mismo día. Llame al ${practice.phone} o mande un texto al ${practice.textPhone}.`),
    alternates: alternates(lang, '/book'),
  };
}

export default async function Book({ params }: LangParams) {
  const lang = await langOf(params);
  const { practice } = content(lang);
  const name = L(lang, 'Request an appointment', 'Pedir una cita');
  return (
    <>
      <JsonLd data={graph(breadcrumbs([[name, '/book']], lang))} />
      <PageHero lang={lang} crumbs={[[name, '/book']]} kick={L(lang, 'Appointments', 'Citas')} title={name}
        lede={L(lang, "Tell us what you need and when you're free. Our front office will call or text you during office hours to confirm your time. Same-day visits are usually available.", 'Díganos qué necesita y cuándo tiene tiempo. Nuestra recepción le llamará o le escribirá en horario de oficina para confirmar la hora. Por lo general hay citas el mismo día.')}>
        <div className="ctas">
          <button className="btn btn-c" data-book="">{L(lang, 'Start my request', 'Empezar mi solicitud')}</button>
          <a className="btn btn-o" href={`tel:${practice.phoneE164}`}>{L(lang, 'Call', 'Llamar al')} {practice.phone}</a>
          <a className="btn btn-o" href={`sms:${practice.textPhoneE164}`}>{L(lang, 'Text', 'Texto al')} {practice.textPhone}</a>
        </div>
      </PageHero>
      <section className="band"><div className="wrap prose">
        <h2 style={{ marginTop: 0 }}>{L(lang, 'How it works', 'Cómo funciona')}</h2>
        <ol className="steps-list">
          <li><span>{L(lang, 'Send a request online, by chat, or by text with the day and time you prefer.', 'Envíe una solicitud en línea, por el chat o por texto con el día y la hora que prefiera.')}</span></li>
          <li><span>{L(lang, `${practice.frontOffice.join(' or ')} from our front office calls or texts you to confirm a time.`, `${practice.frontOffice.join(' o ')}, de nuestra recepción, le llama o le escribe para confirmar la hora.`)}</span></li>
          <li><span>{L(lang, `You get a reminder before your visit. Bring ${practice.bringSentence}, and arrive ${practice.arrive}.`, `Recibe un recordatorio antes de su consulta. Traiga ${practice.bringSentence}, y llegue ${practice.arrive}.`)}</span></li>
        </ol>
        <p className="note">{L(lang, "For an emergency, call 911. Please don't include symptoms or medical details in your request.", 'En una emergencia, llame al 911. Por favor, no incluya síntomas ni datos médicos en su solicitud.')}</p>
      </div></section>
    </>
  );
}
