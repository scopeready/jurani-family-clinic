import type { Metadata } from 'next';
import { content } from '@/lib/practice';
import { L, href, alternates, langOf, type LangParams } from '@/lib/i18n';
import { LegalPage } from '@/components/Legal';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  return { title: L(lang, 'Website Privacy Policy', 'Política de privacidad del sitio web'), alternates: alternates(lang, '/privacy') };
}

export default async function Privacy({ params }: LangParams) {
  const lang = await langOf(params);
  const { practice } = content(lang);
  const addr = `${practice.name}, ${practice.address.street}, ${practice.address.city}, ${practice.address.state} ${practice.address.zip}`;
  if (lang === 'es') return (
    <LegalPage lang={lang} title="Política de privacidad del sitio web">
      <p>Esta política se aplica a este sitio web. La forma en que protegemos su información de salud como paciente se describe en nuestro <a href={href(lang, '/notice-of-privacy-practices')}>Aviso de prácticas de privacidad</a>.</p>
      <h2>Qué información recopilamos</h2>
      <p>Cuando pide una cita, recopilamos solo lo que nuestra recepción necesita para llamarle o escribirle: su nombre, su número de teléfono, su correo electrónico (opcional), el tipo de consulta, la hora que prefiere y el nombre de su plan de seguro. Le pedimos que no incluya síntomas ni datos médicos.</p>
      <h2>Cómo la usamos</h2>
      <p>Usamos esta información solo para comunicarnos con usted sobre su solicitud y su consulta, incluido un recordatorio antes de la cita. Si acepta recibir textos, le escribiremos sobre su solicitud y sus recordatorios; responda STOP para cancelarlos.</p>
      <h2>Publicidad y seguimiento</h2>
      <p>Este sitio web no usa píxeles de publicidad ni cookies de seguimiento, y nunca vendemos su información.</p>
      <h2>Asistente del chat</h2>
      <p>El asistente del sitio responde preguntas generales y puede enviar una solicitud de cita por usted. Por favor, no comparta datos médicos privados en el chat. En una emergencia, llame al 911.</p>
      <h2>Preguntas</h2>
      <p>Llame al {practice.phone} o escriba a {addr}.</p>
    </LegalPage>
  );
  return (
    <LegalPage lang={lang} title="Website privacy policy">
      <p>This policy covers this website. How we protect your health information as a patient is described in our <a href="/notice-of-privacy-practices">Notice of Privacy Practices</a>.</p>
      <h2>What we collect</h2>
      <p>When you request an appointment, we collect only what our front office needs to call or text you back: your name, phone number, optional email, the type of visit, your preferred time and your insurance plan name. We ask you not to include symptoms or medical details.</p>
      <h2>How we use it</h2>
      <p>We use this information only to contact you about your request and your visit, including a reminder before your appointment. If you agree to texts, we text you about your request and reminders; reply STOP to opt out.</p>
      <h2>Advertising and tracking</h2>
      <p>This website does not use advertising pixels or tracking cookies, and we never sell your information.</p>
      <h2>Chat assistant</h2>
      <p>Our website assistant answers general questions and can send a visit request for you. Please don&apos;t share private medical details in chat. For emergencies, call 911.</p>
      <h2>Questions</h2>
      <p>Call {practice.phone} or write to {addr}.</p>
    </LegalPage>
  );
}
