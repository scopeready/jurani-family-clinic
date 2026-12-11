import type { Metadata } from 'next';
import { content, fullAddress } from '@/lib/practice';
import { L, alternates, langOf, type LangParams } from '@/lib/i18n';
import { JsonLd, PageHero } from '@/components/Chrome';
import { HoursTable } from '@/components/Sections';
import { breadcrumbs, graph } from '@/lib/schema';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  const { practice } = content(lang);
  return {
    title: L(lang, 'Location, Hours & Contact', 'Ubicación, horario y contacto'),
    description: L(lang, `Jurani Clinic, ${fullAddress}. Open Monday to Friday, 8 AM to 5 PM. Call ${practice.phone}, text ${practice.textPhone} or fax ${practice.fax}.`, `Jurani Clinic, ${fullAddress}. Abierto de lunes a viernes, de 8 a.m. a 5 p.m. Llame al ${practice.phone}, mande un texto al ${practice.textPhone} o un fax al ${practice.fax}.`),
    alternates: alternates(lang, '/contact'),
  };
}

export default async function Contact({ params }: LangParams) {
  const lang = await langOf(params);
  const { practice } = content(lang);
  const q = encodeURIComponent(`${practice.name}, ${fullAddress}`);
  const name = L(lang, 'Contact', 'Contacto');
  return (
    <>
      <JsonLd data={graph(breadcrumbs([[name, '/contact']], lang))} />
      <PageHero lang={lang} crumbs={[[name, '/contact']]} kick={L(lang, 'Visit us', 'Visítenos')} title={L(lang, 'Location, hours and contact', 'Ubicación, horario y contacto')} lede={fullAddress} />
      <section className="band"><div className="wrap two-col">
        <div className="prose">
          <iframe className="map" title={L(lang, `Map to ${practice.name}`, `Mapa para llegar a ${practice.name}`)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${q}&output=embed&hl=${lang}`} />
          <p><a className="btn btn-c" href={practice.address.mapsUrl}>{L(lang, 'Get directions', 'Cómo llegar')}</a></p>
          <h2>{L(lang, 'Hours', 'Horario')}</h2>
          <HoursTable lang={lang} />
          <p>{practice.afterHours} {L(lang, 'If this is an emergency, call 911.', 'Si es una emergencia, llame al 911.')}</p>
          <h2>{L(lang, 'Getting here', 'Cómo llegar')}</h2>
          <p>{L(lang, "We're on N. Decatur Blvd in Suite A, and the clinic is wheelchair accessible.", 'Estamos en N. Decatur Blvd, Suite A, y la clínica tiene acceso para sillas de ruedas.')}</p>
        </div>
        <aside className="side">
          <h2>{L(lang, 'Contact us', 'Comuníquese con nosotros')}</h2>
          <p style={{ margin: 0 }}><b>{L(lang, 'Phone', 'Teléfono')}:</b> <a href={`tel:${practice.phoneE164}`}>{practice.phone}</a><br /><b>{L(lang, 'Text', 'Texto')}:</b> <a href={`sms:${practice.textPhoneE164}`}>{practice.textPhone}</a><br /><b>Fax:</b> {practice.fax}</p>
          <button className="btn btn-c" data-book="">{L(lang, 'Request an appointment', 'Pedir una cita')}</button>
          <a className="btn btn-o" href={`tel:${practice.phoneE164}`}>{L(lang, 'Call', 'Llamar al')} {practice.phone}</a>
          <p className="src">{L(lang, "Please don't send private medical details by text. Our front office replies during office hours. Hablamos español.", 'Por favor, no envíe datos médicos privados por texto. Nuestra recepción responde en horario de oficina.')}</p>
        </aside>
      </div></section>
    </>
  );
}
