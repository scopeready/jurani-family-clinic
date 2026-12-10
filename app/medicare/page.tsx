import type { Metadata } from 'next';
import { practice } from '@/lib/practice';
import { JsonLd, PageHero, BookCard } from '@/components/Chrome';
import { FaqList, MedicareCards, MedicareSource } from '@/components/Sections';
import { breadcrumbs, faqSchema, graph } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Medicare Wellness Visits in Las Vegas',
  description: 'Jurani Clinic accepts Original Medicare and Medicare Advantage plans from Alignment, Anthem, Humana, SCAN, Select Health and UnitedHealthcare through the Intermountain Health network.',
  alternates: { canonical: '/medicare' },
};

const faqs = [
  { q: 'Do you accept Medicare?', a: `Yes. We accept Original Medicare. ${practice.maText} If you have a different Medicare Advantage plan, call us and we will check.` },
  { q: 'I have a Medicare Advantage HMO. How do I see you?', a: practice.maPcpNote },
  { q: 'What does the yearly Wellness visit cost?', a: 'Medicare covers the yearly Wellness visit once every 12 months, and you pay nothing for it if your provider accepts assignment. If your provider does extra tests or services during the same visit, you may owe a coinsurance or deductible for those. (Source: Medicare.gov)' },
  { q: 'Is the Wellness visit a physical exam?', a: 'No. It is a visit to build or update your personalized prevention plan. Original Medicare does not cover routine physical exams. (Source: Medicare.gov)' },
  { q: 'When can I get the "Welcome to Medicare" visit?', a: 'Medicare covers one "Welcome to Medicare" preventive visit within the first 12 months you have Part B. (Source: Medicare.gov)' },
  { q: 'What should I bring?', a: 'Bring a valid photo ID, your Medicare card or plan card, and a list of your medications. Please arrive 15 to 30 minutes early.' },
];

export default function Medicare() {
  return (
    <>
      <JsonLd data={graph(breadcrumbs([['Medicare', '/medicare']]), faqSchema(faqs))} />
      <PageHero crumbs={[['Medicare', '/medicare']]} kick="Medicare patients welcome" title="Medicare made simple at your neighborhood clinic"
        lede="We accept Original Medicare, plus Medicare Advantage plans from Alignment, Anthem, Humana, SCAN, Select Health and UnitedHealthcare through the Intermountain Health network." />
      <section className="band"><div className="wrap two-col">
        <div className="prose">
          <h2 style={{ marginTop: 0 }}>Your two Medicare preventive visits</h2>
          <MedicareCards />
          <MedicareSource />
          <h2>Questions about Medicare visits</h2>
          <FaqList faqs={faqs} />
          <p className="src">Medicare coverage facts on this page come from Medicare.gov. Questions about your own coverage? Call 1-800-MEDICARE (1-800-633-4227) or visit <a href="https://www.medicare.gov">Medicare.gov</a>.</p>
        </div>
        <BookCard title="Request your Medicare visit" visit="Medicare wellness visit" />
      </div></section>
    </>
  );
}
