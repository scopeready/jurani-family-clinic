import type { Metadata } from 'next';
import { content } from '@/lib/practice';
import { L, alternates, langOf, type LangParams } from '@/lib/i18n';
import { LegalPage, Pending } from '@/components/Legal';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  return { title: L(lang, 'Notice of Privacy Practices', 'Aviso de prácticas de privacidad'), alternates: alternates(lang, '/notice-of-privacy-practices') };
}

export default async function NPP({ params }: LangParams) {
  const lang = await langOf(params);
  const { practice } = content(lang);
  if (lang === 'es') return (
    <LegalPage lang={lang} title="Aviso de prácticas de privacidad">
      <Pending lang={lang}>Publicar aquí la versión en español del Aviso de prácticas de privacidad de HIPAA vigente de la clínica (el mismo que se entrega a los pacientes al registrarse), con su fecha de vigencia y el nombre del oficial de privacidad.</Pending>
      <p>Este aviso describe cómo se puede usar y divulgar su información médica y cómo puede usted obtener acceso a esta información. Por favor, léalo con atención.</p>
      <p>Para pedir una copia en papel o hacer una pregunta sobre sus derechos de privacidad, llame al {practice.phone}.</p>
      <p className="src">La Regla de Privacidad de HIPAA exige que los proveedores publiquen su aviso en su sitio web. Fuente: <a href="https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/privacy-practices-for-protected-health-information/index.html">HHS.gov, Notice of Privacy Practices for Protected Health Information</a> (en inglés).</p>
    </LegalPage>
  );
  return (
    <LegalPage lang={lang} title="Notice of Privacy Practices">
      <Pending lang={lang}>Post the clinic&apos;s current HIPAA Notice of Privacy Practices here (the same notice given to patients at check-in), with its effective date and the name of the privacy officer.</Pending>
      <p>This notice describes how medical information about you may be used and disclosed and how you can get access to this information. Please review it carefully.</p>
      <p>To request a paper copy or ask a question about your privacy rights, call {practice.phone}.</p>
      <p className="src">The HIPAA Privacy Rule requires covered providers to post their notice on their website. Source: <a href="https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/privacy-practices-for-protected-health-information/index.html">HHS.gov, Notice of Privacy Practices for Protected Health Information</a>.</p>
    </LegalPage>
  );
}
