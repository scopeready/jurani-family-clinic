import Image from 'next/image';
import { content } from '@/lib/practice';
import { L, langOf, type LangParams } from '@/lib/i18n';
import { IMG } from '@/lib/images';
import { Star } from '@/components/Icons';
import { JsonLd } from '@/components/Chrome';
import { faqSchema, graph } from '@/lib/schema';
import { QuickBook, HeroVideo } from '@/components/client/SmallBits';
import { WhyUs, ServicesGrid, MedicareBand, ProvidersGrid, InsuranceBand, ReviewsBand, NewPatientSteps, FaqList, VisitBand } from '@/components/Sections';

export default async function Home({ params }: LangParams) {
  const lang = await langOf(params);
  const { practice } = content(lang);
  const quick = practice.quickVisits.map((n) => [n, practice.visitTypes.find((v) => v.name === n)?.label || n] as [string, string]);
  return (
    <>
      <JsonLd data={graph(faqSchema(practice.faqs))} />
      <section className="hero" id="top" aria-labelledby="h1">
        <div className="hero-media" id="heroMedia">
          <Image src={IMG.hero.src} alt={L(lang, 'Smiling older couple talking with their clinician in a sunny exam room with a view of Las Vegas', 'Pareja mayor sonriente hablando con su proveedor en un consultorio soleado con vista a Las Vegas')} fill priority sizes="100vw" />
        </div>
        <HeroVideo />
        <div className="hero-in">
          <div>
            <div className="pill"><i className="dot" />{L(lang, 'Accepting new patients · newborns to seniors', 'Recibimos pacientes nuevos de todas las edades')}</div>
            <h1 id="h1">{L(lang, 'Family doctors in Las Vegas who take time to listen', 'Médicos de familia en Las Vegas que se toman el tiempo de escucharle')}</h1>
            <p className="big">{L(lang, 'From well-child exams with our pediatrician, Dr. Rosalita Jurani, to Medicare wellness visits with our family nurse practitioners, we care for your whole family on N. Decatur Blvd. Same-day visits are usually available.', 'Desde chequeos del niño sano con nuestra pediatra, la Dra. Rosalita Jurani, hasta visitas de Bienestar de Medicare con nuestros enfermeros practicantes de familia, cuidamos a toda su familia en N. Decatur Blvd. Por lo general hay citas el mismo día. Hablamos español.')}</p>
            <div className="ctas"><button className="btn btn-c" data-book="">{L(lang, 'Request an appointment', 'Pedir una cita')}</button><a className="btn btn-o" href={`tel:${practice.phoneE164}`}>{L(lang, 'Call', 'Llame al')} {practice.phone}</a></div>
            <div className="trust">
              <span><Star /><b>{practice.rating.value}</b> {L(lang, 'average patient rating', 'calificación promedio de pacientes')}</span>
              <span><b>{practice.yearsLabel}</b> {L(lang, 'caring for families', 'cuidando a familias')}</span>
              <span><b>Medicare, Medicaid</b> {L(lang, '& most major plans', 'y la mayoría de los seguros')}</span>
            </div>
          </div>
          <QuickBook visits={quick} lang={lang} />
        </div>
      </section>
      <WhyUs lang={lang} />
      <ServicesGrid lang={lang} />
      <MedicareBand lang={lang} />
      <ProvidersGrid lang={lang} />
      <InsuranceBand lang={lang} />
      <ReviewsBand lang={lang} />
      <NewPatientSteps lang={lang} />
      <section className="band" id="faq" aria-labelledby="fqh"><div className="wrap faqg">
        <div><div className="kick">{L(lang, 'Questions', 'Preguntas')}</div><h2 id="fqh">{L(lang, 'Answers to common questions', 'Respuestas a preguntas frecuentes')}</h2><p className="lede">{L(lang, 'Still wondering about something? Ask our assistant or call the front desk.', '¿Tiene otra duda? Pregúntele a nuestro asistente o llame a la recepción.')}</p><button className="btn btn-t" data-chat="">{L(lang, 'Ask the assistant', 'Preguntar al asistente')}</button></div>
        <FaqList faqs={practice.faqs} />
      </div></section>
      <VisitBand lang={lang} />
    </>
  );
}
