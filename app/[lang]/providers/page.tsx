import type { Metadata } from 'next';
import { content } from '@/lib/practice';
import { L, alternates, langOf, type LangParams } from '@/lib/i18n';
import { JsonLd, PageHero } from '@/components/Chrome';
import { ProvidersGrid } from '@/components/Sections';
import { breadcrumbs, graph } from '@/lib/schema';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: L(lang, 'Our Providers', 'Nuestros proveedores'),
    description: L(lang, 'Meet the Jurani Clinic team in Las Vegas: pediatrician Dr. Rosalita Jurani, MD, and family nurse practitioners Niberonofer Dayco, APRN, and Gerianne Ferrer, FNP-C.', 'Conozca al equipo de Jurani Clinic en Las Vegas: la pediatra Dra. Rosalita Jurani, MD, y los enfermeros practicantes de familia Niberonofer Dayco, APRN, y Gerianne Ferrer, FNP-C.'),
    alternates: alternates(lang, '/providers'),
  };
}

export default async function Providers({ params }: LangParams) {
  const lang = await langOf(params);
  const { practice } = content(lang);
  const name = L(lang, 'Providers', 'Proveedores');
  return (
    <>
      <JsonLd data={graph(breadcrumbs([[name, '/providers']], lang))} />
      <PageHero lang={lang} crumbs={[[name, '/providers']]} kick={L(lang, 'Meet your care team', 'Conozca a su equipo')} title={L(lang, 'Experienced providers who know you by name', 'Proveedores con experiencia que le conocen por su nombre')}
        lede={L(lang, 'A pediatrician for newborns to teens, and family nurse practitioners for adults, seniors and older children. Our team speaks English, Spanish and Tagalog.', 'Una pediatra para recién nacidos y adolescentes, y enfermeros practicantes de familia para adultos, personas mayores y niños más grandes. Nuestro equipo habla inglés, español y tagalo.')} />
      <ProvidersGrid lang={lang} heading={false} />
      <section className="band" style={{ background: 'var(--sand)' }}><div className="wrap prose">
        <div className="kick">{L(lang, 'Our story', 'Nuestra historia')}</div>
        <h2 style={{ marginTop: 0 }}>{L(lang, 'A Las Vegas family clinic since the 1980s', 'Una clínica familiar de Las Vegas desde los años ochenta')}</h2>
        <p>{practice.story}</p>
      </div></section>
    </>
  );
}
