import type { Metadata } from 'next';
import { insuranceGroups } from '@/lib/practice';
import { JsonLd, PageHero, BookCard } from '@/components/Chrome';
import { InsuranceBand, GoodFaithNotice } from '@/components/Sections';
import { breadcrumbs, graph } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Insurance We Accept',
  description: 'Insurance accepted at Jurani Clinic, by type: Medicare and Medicare Advantage (Intermountain Health network), Obamacare (Ambetter), union and employer plans like Culinary and UFCW, Medicaid, and $100 self-pay.',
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
        <div className="prose igroups">
          {insuranceGroups.map((g) => (
            <section key={g.key} className="igroup" id={g.key} aria-labelledby={`h-${g.key}`}>
              <h2 id={`h-${g.key}`}>{g.title}</h2>
              <p className="iblurb">{g.blurb}</p>
              <ul className="plist">{g.plans.map((x) => <li key={x.name}>{x.label}</li>)}</ul>
              <p>{g.note}</p>
              {g.key === 'other' && <GoodFaithNotice />}
            </section>
          ))}
          <p>Plans and networks change. Our front office confirms your exact plan when they call to confirm your visit.</p>
        </div>
        <BookCard />
      </div></section>
    </>
  );
}
