import type { Metadata } from 'next';
import { content } from '@/lib/practice';
import { L, alternates, langOf, type LangParams } from '@/lib/i18n';
import { JsonLd, PageHero, BookCard } from '@/components/Chrome';
import { FaqList, MedicareCards, MedicareSource, Assignment } from '@/components/Sections';
import { breadcrumbs, faqSchema, graph } from '@/lib/schema';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: L(lang, 'Medicare Wellness Visits in Las Vegas', 'Visitas de Bienestar de Medicare en Las Vegas'),
    description: L(lang, 'Jurani Clinic accepts Original Medicare and Medicare Advantage plans from Alignment, Anthem, Humana, SCAN, Select Health and UnitedHealthcare through the Intermountain Health network.', 'Jurani Clinic acepta Medicare Original y planes Medicare Advantage de Alignment, Anthem, Humana, SCAN, Select Health y UnitedHealthcare a través de la red de Intermountain Health. Hablamos español.'),
    alternates: alternates(lang, '/medicare'),
  };
}

export default async function Medicare({ params }: LangParams) {
  const lang = await langOf(params);
  const { practice } = content(lang);
  const faqs = lang === 'es' ? [
    { q: '¿Aceptan Medicare?', a: `Sí. Aceptamos Medicare Original y la asignación de Medicare. ${practice.maText} Si tiene otro plan Medicare Advantage, llámenos y lo verificamos.` },
    { q: 'Tengo un plan Medicare Advantage HMO. ¿Cómo me pueden atender?', a: practice.maPcpNote },
    { q: '¿Aceptan la asignación de Medicare?', a: `Sí. ${practice.assignment.text}` },
    { q: '¿Cuánto cuesta la visita anual de Bienestar?', a: 'Con Medicare Original, nada. Medicare cubre la visita anual de Bienestar una vez cada 12 meses, y usted no paga nada porque aceptamos la asignación de Medicare. Si su proveedor hace pruebas o servicios adicionales en la misma consulta, es posible que tenga que pagar un coseguro o deducible por esos servicios. (Fuente: Medicare.gov)' },
    { q: '¿La visita de Bienestar es un examen físico?', a: 'No. Es una consulta para crear o actualizar su plan de prevención personalizado. Medicare Original no cubre los exámenes físicos de rutina. (Fuente: Medicare.gov)' },
    { q: '¿Cuándo puedo tener la consulta preventiva "Bienvenido a Medicare"?', a: 'Medicare cubre una consulta preventiva "Bienvenido a Medicare" dentro de los primeros 12 meses que tenga la Parte B. (Fuente: Medicare.gov)' },
    { q: '¿Qué debo traer?', a: `Traiga una identificación con foto vigente, su tarjeta de Medicare o de su plan, y una lista de sus medicamentos. Por favor, llegue ${practice.arrive}.` },
  ] : [
    { q: 'Do you accept Medicare?', a: `Yes. We accept Original Medicare and Medicare assignment. ${practice.maText} If you have a different Medicare Advantage plan, call us and we will check.` },
    { q: 'I have a Medicare Advantage HMO. How do I see you?', a: practice.maPcpNote },
    { q: 'Do you accept Medicare assignment?', a: `Yes. ${practice.assignment.text}` },
    { q: 'What does the yearly Wellness visit cost?', a: 'With Original Medicare, nothing. Medicare covers the yearly Wellness visit once every 12 months, and you pay nothing for it because we accept Medicare assignment. If your provider does extra tests or services during the same visit, you may owe a coinsurance or deductible for those. (Source: Medicare.gov)' },
    { q: 'Is the Wellness visit a physical exam?', a: 'No. It is a visit to build or update your personalized prevention plan. Original Medicare does not cover routine physical exams. (Source: Medicare.gov)' },
    { q: 'When can I get the "Welcome to Medicare" visit?', a: 'Medicare covers one "Welcome to Medicare" preventive visit within the first 12 months you have Part B. (Source: Medicare.gov)' },
    { q: 'What should I bring?', a: `Bring a valid photo ID, your Medicare card or plan card, and a list of your medications. Please arrive ${practice.arrive}.` },
  ];
  return (
    <>
      <JsonLd data={graph(breadcrumbs([['Medicare', '/medicare']], lang), faqSchema(faqs))} />
      <PageHero lang={lang} crumbs={[['Medicare', '/medicare']]} kick={L(lang, 'Medicare patients welcome', 'Bienvenidos los pacientes con Medicare')} title={L(lang, 'Medicare made simple at your neighborhood clinic', 'Medicare fácil en su clínica de barrio')}
        lede={L(lang, 'We accept Original Medicare and Medicare assignment, plus Medicare Advantage plans from Alignment, Anthem, Humana, SCAN, Select Health and UnitedHealthcare through the Intermountain Health network.', 'Aceptamos Medicare Original y la asignación de Medicare, más planes Medicare Advantage de Alignment, Anthem, Humana, SCAN, Select Health y UnitedHealthcare a través de la red de Intermountain Health.')} />
      <section className="band"><div className="wrap two-col">
        <div className="prose">
          <Assignment lang={lang} />
          <h2>{L(lang, 'Your two Medicare preventive visits', 'Sus dos consultas preventivas de Medicare')}</h2>
          <MedicareCards lang={lang} />
          <MedicareSource lang={lang} />
          <h2>{L(lang, 'Questions about Medicare visits', 'Preguntas sobre las consultas de Medicare')}</h2>
          <FaqList faqs={faqs} />
          {lang === 'es'
            ? <p className="src">La información sobre la cobertura de Medicare en esta página viene de Medicare.gov. ¿Preguntas sobre su cobertura? Llame al 1-800-MEDICARE (1-800-633-4227) o visite <a href="https://es.medicare.gov">es.Medicare.gov</a>.</p>
            : <p className="src">Medicare coverage facts on this page come from Medicare.gov. Questions about your own coverage? Call 1-800-MEDICARE (1-800-633-4227) or visit <a href="https://www.medicare.gov">Medicare.gov</a>.</p>}
        </div>
        <BookCard lang={lang} title={L(lang, 'Request your Medicare visit', 'Pida su consulta de Medicare')} visit="Medicare wellness visit" />
      </div></section>
    </>
  );
}
