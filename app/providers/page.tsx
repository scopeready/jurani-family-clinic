import type { Metadata } from 'next';
import { practice } from '@/lib/practice';
import { JsonLd, PageHero } from '@/components/Chrome';
import { ProvidersGrid } from '@/components/Sections';
import { breadcrumbs, graph } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Our Providers',
  description: 'Meet the Jurani Clinic team in Las Vegas: pediatrician Dr. Rosalita Jurani, MD, and family nurse practitioners Niberonofer Dayco, APRN, and Gerianne Ferrer, FNP-C.',
  alternates: { canonical: '/providers' },
};

export default function Providers() {
  return (
    <>
      <JsonLd data={graph(breadcrumbs([['Providers', '/providers']]))} />
      <PageHero crumbs={[['Providers', '/providers']]} kick="Meet your care team" title="Experienced providers who know you by name"
        lede="A pediatrician for newborns to teens, and family nurse practitioners for adults, seniors and older children. Our team speaks English, Spanish and Tagalog." />
      <ProvidersGrid heading={false} />
      <section className="band" style={{ background: 'var(--sand)' }}><div className="wrap prose">
        <div className="kick">Our story</div>
        <h2 style={{ marginTop: 0 }}>A Las Vegas family clinic since the 1980s</h2>
        <p>{practice.story}</p>
      </div></section>
    </>
  );
}
