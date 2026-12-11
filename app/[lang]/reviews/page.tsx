import type { Metadata } from 'next';
import { L, alternates, langOf, type LangParams } from '@/lib/i18n';
import { JsonLd, PageHero } from '@/components/Chrome';
import { ReviewsBand } from '@/components/Sections';
import { breadcrumbs, graph } from '@/lib/schema';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: L(lang, 'Patient Reviews', 'Opiniones de pacientes'),
    description: L(lang, 'What patients say about Jurani Clinic in Las Vegas: providers who listen, a friendly front office, same-day visits and care for the whole family.', 'Lo que dicen los pacientes de Jurani Clinic en Las Vegas: proveedores que escuchan, una recepción amable, citas el mismo día y atención para toda la familia.'),
    alternates: alternates(lang, '/reviews'),
  };
}

export default async function Reviews({ params }: LangParams) {
  const lang = await langOf(params);
  const name = L(lang, 'Reviews', 'Opiniones');
  return (
    <>
      <JsonLd data={graph(breadcrumbs([[name, '/reviews']], lang))} />
      <PageHero lang={lang} crumbs={[[name, '/reviews']]} kick={L(lang, 'Patient reviews', 'Opiniones de pacientes')} title={L(lang, 'What our patients say', 'Lo que dicen nuestros pacientes')} lede={L(lang, 'Every review comes from a real patient. We never edit, filter or pay for reviews.', 'Cada opinión viene de un paciente real. Nunca editamos, filtramos ni pagamos por opiniones.')} />
      <ReviewsBand lang={lang} />
      <section className="band" style={{ background: 'var(--sand)' }}><div className="wrap prose">
        <h2 style={{ marginTop: 0 }}>{L(lang, 'Share your experience', 'Comparta su experiencia')}</h2>
        <p>{L(lang, "Had a good visit? A short review helps other Las Vegas families find us. Please don't include health details in a public review.", '¿Tuvo una buena consulta? Una opinión breve ayuda a otras familias de Las Vegas a encontrarnos. Por favor, no incluya datos de salud en una opinión pública.')}</p>
      </div></section>
    </>
  );
}
