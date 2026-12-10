import type { Metadata } from 'next';
import { JsonLd, PageHero } from '@/components/Chrome';
import { ReviewsBand } from '@/components/Sections';
import { breadcrumbs, graph } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Patient Reviews',
  description: 'What patients say about Jurani Clinic in Las Vegas: providers who listen, a friendly front office, same-day visits and care for the whole family.',
  alternates: { canonical: '/reviews' },
};

export default function Reviews() {
  return (
    <>
      <JsonLd data={graph(breadcrumbs([['Reviews', '/reviews']]))} />
      <PageHero crumbs={[['Reviews', '/reviews']]} kick="Patient reviews" title="What our patients say" lede="Every review comes from a real patient. We never edit, filter or pay for reviews." />
      <ReviewsBand />
      <section className="band" style={{ background: 'var(--sand)' }}><div className="wrap prose">
        <h2 style={{ marginTop: 0 }}>Share your experience</h2>
        <p>Had a good visit? A short review helps other Las Vegas families find us. Please don&apos;t include health details in a public review.</p>
      </div></section>
    </>
  );
}
