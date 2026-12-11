import type { Metadata } from 'next';
import Link from 'next/link';
import { content } from '@/lib/practice';
import { L, href, alternates, langOf, type LangParams } from '@/lib/i18n';
import { JsonLd, PageHero, BookCard } from '@/components/Chrome';
import { breadcrumbs, graph } from '@/lib/schema';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: L(lang, 'New Patients', 'Pacientes nuevos'),
    description: L(lang, 'New to Jurani Clinic? Request a visit online, call (702) 258-4900 or text (702) 506-4750. Bring a photo ID, your insurance card and a list of your medications, and arrive 15 to 30 minutes early.', '¿Es nuevo en Jurani Clinic? Pida una cita en línea, llame al (702) 258-4900 o mande un texto al (702) 506-4750. Traiga una identificación con foto, su tarjeta del seguro y una lista de sus medicamentos, y llegue entre 15 y 30 minutos antes.'),
    alternates: alternates(lang, '/new-patients'),
  };
}

export default async function NewPatients({ params }: LangParams) {
  const lang = await langOf(params);
  const { practice } = content(lang);
  const name = L(lang, 'New patients', 'Pacientes nuevos');
  return (
    <>
      <JsonLd data={graph(breadcrumbs([[name, '/new-patients']], lang))} />
      <PageHero lang={lang} crumbs={[[name, '/new-patients']]} kick={name} title={L(lang, "Welcome! Here's how your first visit works", '¡Bienvenido! Así funciona su primera consulta')}
        lede={L(lang, "We're accepting new patients of all ages, from newborns to seniors. Same-day visits are usually available.", 'Recibimos pacientes nuevos de todas las edades, desde recién nacidos hasta personas mayores. Por lo general hay citas el mismo día.')} />
      <section className="band"><div className="wrap two-col">
        <div className="prose">
          <h2 style={{ marginTop: 0 }}>{L(lang, '1. Request your visit', '1. Pida su cita')}</h2>
          {lang === 'es'
            ? <p>Envíe una solicitud en línea a cualquier hora, llame al <a href={`tel:${practice.phoneE164}`}>{practice.phone}</a> o mande un texto al <a href={`sms:${practice.textPhoneE164}`}>{practice.textPhone}</a>. Nuestra recepción, {practice.frontOffice.join(' y ')}, le llamará o le escribirá en horario de oficina para confirmar la hora. Recibimos pacientes sin cita cuando hay un proveedor disponible.</p>
            : <p>Send a request online any time, call <a href={`tel:${practice.phoneE164}`}>{practice.phone}</a> or text <a href={`sms:${practice.textPhoneE164}`}>{practice.textPhone}</a>. Our front office, {practice.frontOffice.join(' and ')}, will call or text you during office hours to confirm your time. Walk-ins are welcome when a provider is free.</p>}
          <h2>{L(lang, '2. Bring a few things', '2. Traiga algunas cosas')}</h2>
          <ul className="chk">{practice.bring.map((b) => <li key={b}>{b}</li>)}</ul>
          <p>{L(lang, `Please arrive ${practice.arrive} so we have time to get you checked in and complete your new patient paperwork.`, `Por favor, llegue ${practice.arrive} para tener tiempo de registrarle y completar sus formularios de paciente nuevo.`)}</p>
          <h2>{L(lang, '3. Meet your provider', '3. Conozca a su proveedor')}</h2>
          <p>{L(lang, 'Dr. Rosalita Jurani, our pediatrician, sees newborns, children and teens up to age 18. Our family nurse practitioners see adults and seniors, and older children: Dayco from age 5 and Ferrer from age 12.', 'La Dra. Rosalita Jurani, nuestra pediatra, atiende a recién nacidos, niños y adolescentes hasta los 18 años. Nuestros enfermeros practicantes de familia atienden a adultos, personas mayores y niños más grandes: Dayco desde los 5 años y Ferrer desde los 12 años.')} <Link href={href(lang, '/providers')}>{L(lang, 'Meet the team', 'Conozca al equipo')}</Link>.</p>
          <h2>{L(lang, 'After your visit', 'Después de su consulta')}</h2>
          <p>{L(lang, "If you have lab work, we call you to schedule a follow-up visit when your results come in. You'll get a reminder before your appointment.", 'Si le hacen análisis, le llamamos para programar una consulta de seguimiento cuando lleguen los resultados. Recibirá un recordatorio antes de su cita.')}</p>
          <h2>{L(lang, 'Good to know', 'Bueno saber')}</h2>
          <ul>
            <li>{L(lang, 'Our front office staff speak English and Spanish, and nurse practitioner Dayco speaks Tagalog.', 'El personal de recepción habla inglés y español, y el enfermero practicante Dayco habla tagalo.')}</li>
            <li>{L(lang, 'The clinic is wheelchair accessible.', 'La clínica tiene acceso para sillas de ruedas.')}</li>
            <li>{L(lang, 'Virtual visits are available by video through eClinicalWorks, or by phone.', 'Hay consultas virtuales por video con eClinicalWorks, o por teléfono.')}</li>
            <li>{L(lang, 'No insurance? Self-pay visits are $100.', '¿No tiene seguro? Las consultas con pago propio cuestan $100.')} <Link href={`${href(lang, '/insurance')}#good-faith-estimate`}>{L(lang, 'Your right to a Good Faith Estimate', 'Su derecho a un estimado de buena fe')}</Link>.</li>
          </ul>
        </div>
        <BookCard lang={lang} title={L(lang, 'Ready for your first visit?', '¿Listo para su primera consulta?')} />
      </div></section>
    </>
  );
}
