import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { content, providers as allProviders } from '@/lib/practice';
import { type Lang, LANGS, L, href, alternates, asLang } from '@/lib/i18n';
import { JsonLd, PageHero } from '@/components/Chrome';
import { breadcrumbs, graph, personSchema } from '@/lib/schema';

type P = { params: Promise<{ lang: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return LANGS.flatMap((lang) => allProviders.map((p) => ({ lang, slug: p.slug }))); }

async function load(params: P['params']) {
  const { lang: l, slug } = await params;
  const lang: Lang = asLang(l);
  return { lang, p: content(lang).providers.find((x) => x.slug === slug) };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, p } = await load(params);
  if (!p) return {};
  return { title: L(lang, `${p.name}, ${p.jobTitle} in Las Vegas`, `${p.name}, ${p.jobTitle.toLowerCase()} en Las Vegas`), description: p.bio.slice(0, 158), alternates: alternates(lang, `/providers/${p.slug}`) };
}

const LANG_ES: Record<string, string> = { English: 'inglés', Tagalog: 'tagalo', Spanish: 'español' };

export default async function ProviderPage({ params }: P) {
  const { lang, p } = await load(params);
  if (!p) notFound();
  const { practice } = content(lang);
  const x = p as typeof p & { ages: string; languages: string[] };
  const langs = lang === 'es' ? x.languages.map((n) => LANG_ES[n] || n) : x.languages;
  const crumbName = L(lang, 'Providers', 'Proveedores');
  return (
    <>
      <JsonLd data={graph({ ...personSchema(p), description: p.bio }, breadcrumbs([[crumbName, '/providers'], [p.name, `/providers/${p.slug}`]], lang))} />
      <PageHero lang={lang} crumbs={[[crumbName, '/providers'], [p.name, `/providers/${p.slug}`]]} kick={p.role} title={p.name} lede={x.ages} />
      <section className="band"><div className="wrap two-col">
        <div className="prose">
          <div className="prov" style={{ maxWidth: 420, marginBottom: 24 }}><div className="av" aria-hidden="true">{p.initials}</div><div className="ph">{L(lang, 'Provider photo coming soon', 'Foto del proveedor próximamente')}</div></div>
          <h2 style={{ marginTop: 0 }}>{L(lang, `About ${p.short}`, `Sobre ${p.short}`)}</h2>
          <p>{p.bio}</p>
          {p.facts.length > 0 && <><h2>{L(lang, 'At a glance', 'En resumen')}</h2><ul className="chk">{p.facts.map((f) => <li key={f}>{f}</li>)}</ul></>}
          <h2>{L(lang, 'Languages', 'Idiomas')}</h2>
          <p>{L(lang, `${langs.join(' and ')}. Our front office staff also speak Spanish.`, `${langs.join(' y ').replace(/^./, (c) => c.toUpperCase())}. El personal de recepción también habla español.`)}</p>
          <p><Link href={href(lang, '/providers')}>{L(lang, '← Meet the whole team', '← Conozca a todo el equipo')}</Link></p>
        </div>
        <aside className="side">
          <h2>{L(lang, `Request a visit with ${p.short}`, `Pida una cita con ${p.short}`)}</h2>
          <p style={{ margin: 0, color: 'var(--muted)' }}>{L(lang, 'Send a request and our front office will call or text you to confirm a time.', 'Envíe una solicitud y nuestra recepción le llamará o le escribirá para confirmar la hora.')}</p>
          <button className="btn btn-c" data-book="" data-prov={p.key}>{L(lang, 'Request an appointment', 'Pedir una cita')}</button>
          <a className="btn btn-o" href={`tel:${practice.phoneE164}`}>{L(lang, 'Call', 'Llamar al')} {practice.phone}</a>
          <a className="btn btn-o" href={`sms:${practice.textPhoneE164}`}>{L(lang, 'Text', 'Texto al')} {practice.textPhone}</a>
        </aside>
      </div></section>
    </>
  );
}
