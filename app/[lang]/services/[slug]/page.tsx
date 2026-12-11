import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { content, services as allServices, siteUrl } from '@/lib/practice';
import { type Lang, LANGS, L, href, alternates, asLang } from '@/lib/i18n';
import { IMG } from '@/lib/images';
import { JsonLd, PageHero, BookCard } from '@/components/Chrome';
import { FaqList, MedicareCards, MedicareSource } from '@/components/Sections';
import { breadcrumbs, faqSchema, graph, clinicId } from '@/lib/schema';

type P = { params: Promise<{ lang: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return LANGS.flatMap((lang) => allServices.map((s) => ({ lang, slug: s.slug }))); }

async function load(params: P['params']) {
  const { lang: l, slug } = await params;
  const lang: Lang = asLang(l);
  return { lang, s: content(lang).services.find((x) => x.slug === slug), services: content(lang).services };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, s } = await load(params);
  if (!s) return {};
  return { title: s.title, description: s.summary.slice(0, 158), alternates: alternates(lang, `/services/${s.slug}`), openGraph: s.image ? { images: [IMG[s.image].src] } : undefined };
}

export default async function ServicePage({ params }: P) {
  const { lang, s, services } = await load(params);
  if (!s) notFound();
  const others = services.filter((x) => x.slug !== s.slug).slice(0, 4);
  const svcName = L(lang, 'Services', 'Servicios');
  const node = { '@type': 'MedicalWebPage', '@id': `${siteUrl}${href(lang, `/services/${s.slug}`)}#page`, url: `${siteUrl}${href(lang, `/services/${s.slug}`)}`, name: s.title, inLanguage: lang === 'es' ? 'es-US' : 'en-US', about: { '@type': 'MedicalProcedure', name: s.name }, provider: { '@id': clinicId } };
  return (
    <>
      <JsonLd data={graph(node, breadcrumbs([[svcName, '/services'], [s.name, `/services/${s.slug}`]], lang), faqSchema(s.faqs))} />
      <PageHero lang={lang} crumbs={[[svcName, '/services'], [s.name, `/services/${s.slug}`]]} kick={L(lang, 'Service', 'Servicio')} title={s.title} lede={s.summary} />
      <section className="band"><div className="wrap two-col">
        <div className="prose">
          {s.image && <Image src={IMG[s.image].src} width={IMG[s.image].w} height={IMG[s.image].h} alt={s.imageAlt || ''} sizes="(max-width:900px) 100vw, 60vw" style={{ width: '100%', height: 'auto', borderRadius: 22 }} />}
          <h2>{L(lang, 'What to expect', 'Qué esperar')}</h2>
          <ol className="steps-list">{s.expect.map((e) => <li key={e}><span>{e}</span></li>)}</ol>
          <h2>{L(lang, "Who it's for", 'Para quién es')}</h2>
          <p>{s.whoFor}</p>
          {s.slug === 'preventive-care' && <><h2>{L(lang, 'Medicare preventive visits', 'Consultas preventivas de Medicare')}</h2><MedicareCards lang={lang} /><MedicareSource lang={lang} /></>}
          <h2>{L(lang, 'Common questions', 'Preguntas frecuentes')}</h2>
          <FaqList faqs={s.faqs} />
          <h2>{L(lang, 'Other services', 'Otros servicios')}</h2>
          <ul>{others.map((o) => <li key={o.slug}><Link href={href(lang, `/services/${o.slug}`)}>{o.name}</Link></li>)}</ul>
        </div>
        <BookCard lang={lang} visit={s.visit} />
      </div></section>
    </>
  );
}
