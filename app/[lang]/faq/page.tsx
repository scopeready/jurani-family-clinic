import type { Metadata } from 'next';
import { content } from '@/lib/practice';
import { L, alternates, langOf, type LangParams } from '@/lib/i18n';
import { JsonLd, PageHero, BookCard } from '@/components/Chrome';
import { FaqList } from '@/components/Sections';
import { breadcrumbs, faqSchema, graph } from '@/lib/schema';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: L(lang, 'Frequently Asked Questions', 'Preguntas frecuentes'),
    description: L(lang, 'Answers about appointments, same-day visits, insurance, Medicare, children’s care, languages and what to bring to Jurani Clinic in Las Vegas.', 'Respuestas sobre citas, consultas el mismo día, seguros, Medicare, atención para niños, idiomas y qué traer a Jurani Clinic en Las Vegas.'),
    alternates: alternates(lang, '/faq'),
  };
}

export default async function Faq({ params }: LangParams) {
  const lang = await langOf(params);
  const { practice, services } = content(lang);
  const serviceFaqs = services.flatMap((s) => s.faqs);
  return (
    <>
      <JsonLd data={graph(breadcrumbs([[L(lang, 'FAQ', 'Preguntas'), '/faq']], lang), faqSchema([...practice.faqs, ...serviceFaqs]))} />
      <PageHero lang={lang} crumbs={[[L(lang, 'FAQ', 'Preguntas'), '/faq']]} kick={L(lang, 'Questions', 'Preguntas')} title={L(lang, 'Frequently asked questions', 'Preguntas frecuentes')} lede={L(lang, "Can't find your answer? Ask our assistant, call the front desk or send us a text.", '¿No encuentra su respuesta? Pregúntele a nuestro asistente, llame a la recepción o envíenos un texto.')} />
      <section className="band"><div className="wrap two-col">
        <div className="prose">
          <h2 style={{ marginTop: 0 }}>{L(lang, 'Visiting the clinic', 'Su visita a la clínica')}</h2>
          <FaqList faqs={practice.faqs} />
          <h2>{L(lang, 'Services', 'Servicios')}</h2>
          <FaqList faqs={serviceFaqs} />
          <p style={{ marginTop: 24 }}><button className="btn btn-t" data-chat="">{L(lang, 'Ask the assistant', 'Preguntar al asistente')}</button></p>
        </div>
        <BookCard lang={lang} />
      </div></section>
    </>
  );
}
