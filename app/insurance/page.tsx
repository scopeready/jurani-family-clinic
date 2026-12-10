import type { Metadata } from 'next';
import { practice } from '@/lib/practice';
import { JsonLd, PageHero, BookCard } from '@/components/Chrome';
import { InsuranceBand, GoodFaithNotice } from '@/components/Sections';
import { breadcrumbs, graph } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Insurance We Accept',
  description: 'Jurani Clinic accepts Medicare, Medicare Advantage through the Intermountain Health network (Alignment, Anthem, Humana, SCAN, Select Health, UnitedHealthcare), Medicaid, Aetna, Cigna, Culinary and more. Self-pay visits are $100.',
  alternates: { canonical: '/insurance' },
};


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
          <p>We accept Original Medicare.</p>
          <h2>Medicare Advantage through the {practice.maNetwork} network</h2>
          <p>Jurani Clinic is part of the {practice.maNetwork} network, so we accept Medicare Advantage plans from:</p>
          <ul className="plist">{practice.medicareMA.map((p) => <li key={p}>{p}</li>)}</ul>
          <p>{practice.maPcpNote} Have a different Medicare Advantage plan? Call us to check.</p>
          <h2>Medicaid</h2>
          <ul className="plist">{practice.medicaidPlans.map((p) => <li key={p}>{p}</li>)}</ul>
          <h2>Commercial and employer plans</h2>
          <ul className="plist">{practice.commercialPlans.map((p) => <li key={p}>{p}</li>)}</ul>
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
