import Image from 'next/image';
import { practice } from '@/lib/practice';
import { IMG } from '@/lib/images';
import { Star } from '@/components/Icons';
import { JsonLd } from '@/components/Chrome';
import { faqSchema, graph } from '@/lib/schema';
import { QuickBook, HeroVideo } from '@/components/client/SmallBits';
import { WhyUs, ServicesGrid, MedicareBand, ProvidersGrid, InsuranceBand, ReviewsBand, NewPatientSteps, FaqList, VisitBand } from '@/components/Sections';

export default function Home() {
  return (
    <>
      <JsonLd data={graph(faqSchema(practice.faqs))} />
      <section className="hero" id="top" aria-labelledby="h1">
        <div className="hero-media" id="heroMedia">
          <Image src={IMG.hero.src} alt="Smiling older couple talking with their clinician in a sunny exam room with a view of Las Vegas" fill priority sizes="100vw" />
        </div>
        <HeroVideo />
        <div className="hero-in">
          <div>
            <div className="pill"><i className="dot" />Accepting new patients · newborns to seniors</div>
            <h1 id="h1">Family doctors in Las Vegas who take time to listen</h1>
            <p className="big">From well-child exams with our pediatrician, Dr. Rosalita Jurani, to Medicare wellness visits with our family nurse practitioners, we care for your whole family on N. Decatur Blvd. Same-day visits are usually available.</p>
            <div className="ctas"><button className="btn btn-c" data-book="">Request an appointment</button><a className="btn btn-o" href={`tel:${practice.phoneE164}`}>Call {practice.phone}</a></div>
            <div className="trust">
              <span><Star /><b>{practice.rating.value}</b> average patient rating</span>
              <span><b>{practice.yearsLabel}</b> caring for families</span>
              <span><b>Medicare, Medicaid</b> &amp; most major plans</span>
            </div>
          </div>
          <QuickBook visits={practice.quickVisits} />
        </div>
      </section>
      <WhyUs />
      <ServicesGrid />
      <MedicareBand />
      <ProvidersGrid />
      <InsuranceBand />
      <ReviewsBand />
      <NewPatientSteps />
      <section className="band" id="faq" aria-labelledby="fqh"><div className="wrap faqg">
        <div><div className="kick">Questions</div><h2 id="fqh">Answers to common questions</h2><p className="lede">Still wondering about something? Ask our assistant or call the front desk.</p><button className="btn btn-t" data-chat="">Ask the assistant</button></div>
        <FaqList faqs={practice.faqs} />
      </div></section>
      <VisitBand />
    </>
  );
}
