import type { Metadata } from 'next';
import { practice, services } from '@/lib/practice';
import { JsonLd, PageHero, BookCard } from '@/components/Chrome';
import { FaqList } from '@/components/Sections';
import { breadcrumbs, faqSchema, graph } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description: 'Answers about appointments, same-day visits, insurance, Medicare, children’s care, languages and what to bring to Jurani Clinic in Las Vegas.',
  alternates: { canonical: '/faq' },
};

const serviceFaqs = services.flatMap((s) => s.faqs);

export default function Faq() {
  return (
    <>
      <JsonLd data={graph(breadcrumbs([['FAQ', '/faq']]), faqSchema([...practice.faqs, ...serviceFaqs]))} />
      <PageHero crumbs={[['FAQ', '/faq']]} kick="Questions" title="Frequently asked questions" lede="Can't find your answer? Ask our assistant, call the front desk or send us a text." />
      <section className="band"><div className="wrap two-col">
        <div className="prose">
          <h2 style={{ marginTop: 0 }}>Visiting the clinic</h2>
          <FaqList faqs={practice.faqs} />
          <h2>Services</h2>
          <FaqList faqs={serviceFaqs} />
          <p style={{ marginTop: 24 }}><button className="btn btn-t" data-chat="">Ask the assistant</button></p>
        </div>
        <BookCard />
      </div></section>
    </>
  );
}
