import type { Metadata } from 'next';
import Link from 'next/link';
import { practice } from '@/lib/practice';
import { JsonLd, PageHero, BookCard } from '@/components/Chrome';
import { breadcrumbs, graph } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'New Patients',
  description: 'New to Jurani Clinic? Request a visit online, call (702) 258-4900 or text (702) 506-4750. Bring a photo ID, your insurance card and a list of your medications, and arrive 15 to 30 minutes early.',
  alternates: { canonical: '/new-patients' },
};

export default function NewPatients() {
  return (
    <>
      <JsonLd data={graph(breadcrumbs([['New patients', '/new-patients']]))} />
      <PageHero crumbs={[['New patients', '/new-patients']]} kick="New patients" title="Welcome! Here's how your first visit works"
        lede="We're accepting new patients of all ages, from newborns to seniors. Same-day visits are usually available." />
      <section className="band"><div className="wrap two-col">
        <div className="prose">
          <h2 style={{ marginTop: 0 }}>1. Request your visit</h2>
          <p>Send a request online any time, call <a href={`tel:${practice.phoneE164}`}>{practice.phone}</a> or text <a href={`sms:${practice.textPhoneE164}`}>{practice.textPhone}</a>. Our front office, {practice.frontOffice.join(' and ')}, will call or text you during office hours to confirm your time. Walk-ins are welcome when a provider is free.</p>
          <h2>2. Bring a few things</h2>
          <ul className="chk">{practice.bring.map((b) => <li key={b}>{b}</li>)}</ul>
          <p>Please arrive {practice.arrive} so we have time to get you checked in and complete your new patient paperwork.</p>
          <h2>3. Meet your provider</h2>
          <p>Dr. Rosalita Jurani, our pediatrician, sees newborns, children and teens up to age 18. Our family nurse practitioners see adults and seniors, and older children: Dayco from age 5 and Ferrer from age 12. <Link href="/providers">Meet the team</Link>.</p>
          <h2>After your visit</h2>
          <p>If you have lab work, we call you to schedule a follow-up visit when your results come in. You&apos;ll get a reminder before your appointment.</p>
          <h2>Good to know</h2>
          <ul>
            <li>Our front office staff speak English and Spanish, and nurse practitioner Dayco speaks Tagalog.</li>
            <li>The clinic is wheelchair accessible.</li>
            <li>Virtual visits are available by video through eClinicalWorks, or by phone.</li>
            <li>No insurance? Self-pay visits are $100. <Link href="/insurance#good-faith-estimate">Your right to a Good Faith Estimate</Link>.</li>
          </ul>
        </div>
        <BookCard title="Ready for your first visit?" />
      </div></section>
    </>
  );
}
