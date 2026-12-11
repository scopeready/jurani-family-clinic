import type { Metadata } from 'next';
import { JsonLd, PageHero } from '@/components/Chrome';
import { ServicesGrid, MedicareBand } from '@/components/Sections';
import { breadcrumbs, graph } from '@/lib/schema';
import { L, alternates, langOf, type LangParams } from '@/lib/i18n';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: L(lang, 'Family Medicine Services in Las Vegas', 'Servicios de medicina familiar en Las Vegas'),
    description: L(lang, 'Primary care, well-child exams, vaccines, virtual visits, lab draws and EKG, Medicare wellness visits, physicals, women’s health, allergy evaluation and medical weight loss at Jurani Clinic in Las Vegas.', 'Atención primaria, chequeos del niño sano, vacunas, consultas virtuales, análisis y electrocardiogramas, visitas de Bienestar de Medicare, exámenes físicos, salud de la mujer, alergias y pérdida de peso médica en Jurani Clinic, Las Vegas.'),
    alternates: alternates(lang, '/services'),
  };
}

export default async function Services({ params }: LangParams) {
  const lang = await langOf(params);
  const name = L(lang, 'Services', 'Servicios');
  return (
    <>
      <JsonLd data={graph(breadcrumbs([[name, '/services']], lang))} />
      <PageHero lang={lang} crumbs={[[name, '/services']]} kick={L(lang, 'Our services', 'Nuestros servicios')} title={L(lang, 'Care for every age, all in one clinic', 'Atención para todas las edades en una sola clínica')}
        lede={L(lang, 'Sick visits, checkups, vaccines and long-term care for newborns, children, adults and seniors. Lab draws and EKGs are done right in the office, and same-day visits are usually available.', 'Consultas por enfermedad, chequeos, vacunas y atención continua para recién nacidos, niños, adultos y personas mayores. Hacemos análisis de sangre y electrocardiogramas en la clínica, y por lo general hay citas el mismo día.')} />
      <ServicesGrid lang={lang} heading={false} />
      <MedicareBand lang={lang} />
    </>
  );
}
