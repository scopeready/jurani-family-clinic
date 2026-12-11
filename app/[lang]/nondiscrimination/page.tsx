import type { Metadata } from 'next';
import { content } from '@/lib/practice';
import { L, alternates, langOf, type LangParams } from '@/lib/i18n';
import { LegalPage, Pending } from '@/components/Legal';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  return { title: L(lang, 'Notice of Nondiscrimination', 'Aviso de no discriminación'), alternates: alternates(lang, '/nondiscrimination') };
}

export default async function Nondiscrimination({ params }: LangParams) {
  const lang = await langOf(params);
  const { practice } = content(lang);
  if (lang === 'es') return (
    <LegalPage lang={lang} title="Aviso de no discriminación y ayuda con el idioma">
      <p>{practice.name} cumple con las leyes federales de derechos civiles aplicables y no discrimina por motivos de raza, color, origen nacional, edad, discapacidad o sexo.</p>
      <h2>Ayuda sin costo</h2>
      <ul>
        <li>Apoyos sin costo para personas con discapacidades, como letra grande y otros formatos.</li>
        <li>Ayuda con el idioma sin costo, incluidos intérpretes. Nuestro personal habla inglés, español y tagalo.</li>
      </ul>
      <p>Para pedir ayuda, llame al {practice.phone}.</p>
      <p lang="en"><b>English:</b> Free language help is available. Call {practice.phone}.</p>
      <p lang="tl"><b>Tagalog:</b> Kung nagsasalita ka ng Tagalog, maaari kang gumamit ng mga serbisyo ng tulong sa wika nang walang bayad. Tumawag sa {practice.phone}.</p>
      <h2>Quejas</h2>
      <Pending lang={lang}>Nombre, teléfono y dirección del coordinador de la Sección 1557 de la clínica, para recibir quejas.</Pending>
      <p>También puede presentar una queja de derechos civiles ante la Oficina de Derechos Civiles del Departamento de Salud y Servicios Humanos de EE. UU., en línea en <a href="https://ocrportal.hhs.gov/ocr/portal/lobby.jsf">ocrportal.hhs.gov</a>, o por teléfono al 1-800-368-1019 (TDD 1-800-537-7697).</p>
      <p className="src">Fuente: <a href="https://www.hhs.gov/civil-rights/for-individuals/section-1557/index.html">HHS.gov, Sección 1557 de la Ley de Cuidado de Salud a Bajo Precio</a> (en inglés).</p>
    </LegalPage>
  );
  return (
    <LegalPage lang={lang} title="Notice of nondiscrimination and language help">
      <p>{practice.name} complies with applicable federal civil rights laws and does not discriminate on the basis of race, color, national origin, age, disability or sex.</p>
      <h2>Free help</h2>
      <ul>
        <li>Free aids for people with disabilities, such as large print and other formats.</li>
        <li>Free language help, including interpreters. Our staff speak English, Spanish and Tagalog.</li>
      </ul>
      <p>To ask for help, call {practice.phone}.</p>
      <p lang="es"><b>Español:</b> Si habla español, tiene a su disposición servicios gratuitos de asistencia lingüística. Llame al {practice.phone}.</p>
      <p lang="tl"><b>Tagalog:</b> Kung nagsasalita ka ng Tagalog, maaari kang gumamit ng mga serbisyo ng tulong sa wika nang walang bayad. Tumawag sa {practice.phone}.</p>
      <h2>Complaints</h2>
      <Pending lang={lang}>Name the clinic&apos;s Section 1557 coordinator (name, phone and address) for grievances.</Pending>
      <p>You can also file a civil rights complaint with the U.S. Department of Health and Human Services, Office for Civil Rights, online at <a href="https://ocrportal.hhs.gov/ocr/portal/lobby.jsf">ocrportal.hhs.gov</a>, or by phone at 1-800-368-1019 (TDD 1-800-537-7697).</p>
      <p className="src">Source: <a href="https://www.hhs.gov/civil-rights/for-individuals/section-1557/index.html">HHS.gov, Section 1557 of the Affordable Care Act</a>.</p>
    </LegalPage>
  );
}
