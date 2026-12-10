import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { providers } from '@/lib/practice';
import { JsonLd, PageHero } from '@/components/Chrome';
import { breadcrumbs, graph, personSchema } from '@/lib/schema';
import { practice } from '@/lib/practice';

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return providers.map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const p = providers.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: `${p.name}, ${p.jobTitle} in Las Vegas`, description: p.bio.slice(0, 158), alternates: { canonical: `/providers/${p.slug}` } };
}

export default async function ProviderPage({ params }: P) {
  const { slug } = await params;
  const p = providers.find((x) => x.slug === slug);
  if (!p) notFound();
  const x = p as typeof p & { ages: string; languages: string[] };
  return (
    <>
      <JsonLd data={graph({ ...personSchema(p), description: p.bio }, breadcrumbs([['Providers', '/providers'], [p.name, `/providers/${p.slug}`]]))} />
      <PageHero crumbs={[['Providers', '/providers'], [p.name, `/providers/${p.slug}`]]} kick={p.role} title={p.name} lede={x.ages} />
      <section className="band"><div className="wrap two-col">
        <div className="prose">
          <div className="prov" style={{ maxWidth: 420, marginBottom: 24 }}><div className="av" aria-hidden="true">{p.initials}</div><div className="ph">Provider photo coming soon</div></div>
          <h2 style={{ marginTop: 0 }}>About {p.short}</h2>
          <p>{p.bio}</p>
          {p.facts.length > 0 && <><h2>At a glance</h2><ul className="chk">{p.facts.map((f) => <li key={f}>{f}</li>)}</ul></>}
          <h2>Languages</h2>
          <p>{x.languages.join(' and ')}. Our front office staff also speak Spanish.</p>
          <p><Link href="/providers">← Meet the whole team</Link></p>
        </div>
        <aside className="side">
          <h2>Request a visit with {p.short}</h2>
          <p style={{ margin: 0, color: 'var(--muted)' }}>Send a request and our front office will call or text you to confirm a time.</p>
          <button className="btn btn-c" data-book="" data-prov={p.key}>Request an appointment</button>
          <a className="btn btn-o" href={`tel:${practice.phoneE164}`}>Call {practice.phone}</a>
          <a className="btn btn-o" href={`sms:${practice.textPhoneE164}`}>Text {practice.textPhone}</a>
        </aside>
      </div></section>
    </>
  );
}
