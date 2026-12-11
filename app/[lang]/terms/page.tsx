import type { Metadata } from 'next';
import { content } from '@/lib/practice';
import { L, alternates, langOf, type LangParams } from '@/lib/i18n';
import { LegalPage } from '@/components/Legal';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  return { title: L(lang, 'Terms of Use', 'Términos de uso'), alternates: alternates(lang, '/terms') };
}

export default async function Terms({ params }: LangParams) {
  const lang = await langOf(params);
  const { practice } = content(lang);
  if (lang === 'es') return (
    <LegalPage lang={lang} title="Términos de uso">
      <p>Este sitio web ofrece información general sobre {practice.name} y le permite pedir una cita. No es un consejo médico y no crea una relación de paciente. Una solicitud no es una cita confirmada hasta que nuestra recepción la confirme con usted.</p>
      <p>No use este sitio web ni su asistente del chat para emergencias. Llame al 911, o llame o envíe un texto al 988 en una crisis de salud mental.</p>
      <p>La información sobre Medicare en este sitio viene de Medicare.gov y puede cambiar. Verifique su propia cobertura con su plan o en es.Medicare.gov.</p>
    </LegalPage>
  );
  return (
    <LegalPage lang={lang} title="Terms of use">
      <p>This website gives general information about {practice.name} and lets you request an appointment. It is not medical advice and does not create a patient relationship. A request is not a confirmed appointment until our front office confirms it with you.</p>
      <p>Do not use this website or its chat assistant for emergencies. Call 911, or call or text 988 in a mental health crisis.</p>
      <p>Medicare facts on this site come from Medicare.gov and may change. Check your own coverage with your plan or at Medicare.gov.</p>
    </LegalPage>
  );
}
