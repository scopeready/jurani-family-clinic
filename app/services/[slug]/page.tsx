import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { services, siteUrl } from '@/lib/practice';
import { IMG } from '@/lib/images';
import { JsonLd, PageHero, BookCard } from '@/components/Chrome';
import { FaqList, MedicareCards, MedicareSource } from '@/components/Sections';
import { breadcrumbs, faqSchema, graph, clinicId } from '@/lib/schema';

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return services.map((s) => ({ slug: s.slug })); }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) return {};
  return { title: s.title, description: s.summary.slice(0, 158), alternates: { canonical: `/services/${s.slug}` }, openGraph: s.image ? { images: [IMG[s.image].src] } : undefined };
}

export default async function ServicePage({ params }: P) {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) notFound();
  const others = services.filter((x) => x.slug !== s.slug).slice(0, 4);
  const node = { '@type': 'MedicalWebPage', '@id': `${siteUrl}/services/${s.slug}#page`, url: `${siteUrl}/services/${s.slug}`, name: s.title, about: { '@type': 'MedicalProcedure', name: s.name }, provider: { '@id': clinicId } };
  return (
    <>
      <JsonLd data={graph(node, breadcrumbs([['Services', '/services'], [s.name, `/services/${s.slug}`]]), faqSchema(s.faqs))} />
      <PageHero crumbs={[['Services', '/services'], [s.name, `/services/${s.slug}`]]} kick="Service" title={s.title} lede={s.summary} />
      <section className="band"><div className="wrap two-col">
        <div className="prose">
          {s.image && <Image src={IMG[s.image].src} width={IMG[s.image].w} height={IMG[s.image].h} alt={s.imageAlt || ''} sizes="(max-width:900px) 100vw, 60vw" style={{ width: '100%', height: 'auto', borderRadius: 22 }} />}
          <h2>What to expect</h2>
          <ol className="steps-list">{s.expect.map((e) => <li key={e}><span>{e}</span></li>)}</ol>
          <h2>Who it&apos;s for</h2>
          <p>{s.whoFor}</p>
          {s.slug === 'preventive-care' && <><h2>Medicare preventive visits</h2><MedicareCards /><MedicareSource /></>}
          <h2>Common questions</h2>
          <FaqList faqs={s.faqs} />
          <h2>Other services</h2>
          <ul>{others.map((o) => <li key={o.slug}><Link href={`/services/${o.slug}`}>{o.name}</Link></li>)}</ul>
        </div>
        <BookCard visit={s.visit} />
      </div></section>
    </>
  );
}
