import type { Metadata } from 'next';
import { practice } from '@/lib/practice';
import { JsonLd, PageHero, BookCard } from '@/components/Chrome';
import { InsuranceBand, GoodFaithNotice } from '@/components/Sections';
import { breadcrumbs, graph } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Insurance We Accept',
  description: 'Jurani Clinic accepts Medicare, Medicaid (Molina, Anthem, UnitedHealthcare, CareSource, SilverSummit), Aetna, Anthem Blue Cross Blue Shield, Cigna, Culinary Health Fund, GEHA and more. Self-pay visits are $100.',
  alternates: { canonical: '/insurance' },
};

const commercial = practice.insurance.filter((i) => !/medicaid|^medicare$/i.test(i));

export default function Insurance() {
  return (
    <>
      <JsonLd data={graph(breadcrumbs([['Insurance', '/insurance']]))} />
      <PageHero crumbs={[['Insurance', '/insurance']]} kick="Insurance" title="Insurance we accept"
        lede="We accept Medicare, Medicaid and most major plans. Not sure about yours? Check below or call the front desk." />
      <InsuranceBand />
      <section className="band"><div className="wrap two-col">
        <div className="prose">
          <h2 style={{ marginTop: 0 }}>Medicare</h2>
          <p>We accept Original Medicare. For Medicare Advantage, we accept {practice.medicareMA.join(', ')} plans.</p>
          <h2>Medicaid</h2>
          <ul className="plist">{practice.medicaidPlans.map((p) => <li key={p}>{p}</li>)}</ul>
          <h2>Commercial and employer plans</h2>
          <ul className="plist">{commercial.map((p) => <li key={p}>{p}</li>)}</ul>
          <p>Plans and networks change. Our front office confirms your exact plan when they call to confirm your visit.</p>
          <h2>Self-pay</h2>
          <p>{practice.selfPay.text}</p>
          <GoodFaithNotice />
        </div>
        <BookCard />
      </div></section>
    </>
  );
}
