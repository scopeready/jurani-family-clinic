import type { Metadata } from 'next';
import { content } from '@/lib/practice';
import { L, alternates, langOf, type LangParams } from '@/lib/i18n';
import { JsonLd, PageHero, BookCard } from '@/components/Chrome';
import { InsuranceBand, GoodFaithNotice } from '@/components/Sections';
import { breadcrumbs, graph } from '@/lib/schema';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: L(lang, 'Insurance We Accept', 'Seguros que aceptamos'),
    description: L(lang, 'Insurance accepted at Jurani Clinic, by type: Medicare and Medicare Advantage (Intermountain Health network), Affordable Care Act (ACA) plans from Ambetter, union and employer plans like Culinary and UFCW, Medicaid, and $100 self-pay.', 'Seguros que acepta Jurani Clinic, por tipo: Medicare y Medicare Advantage (red de Intermountain Health), planes de la Ley del Cuidado de Salud a Bajo Precio (ACA) de Ambetter, planes de sindicato y de empleador como Culinary y UFCW, Medicaid y pago propio de $100.'),
    alternates: alternates(lang, '/insurance'),
  };
}

export default async function Insurance({ params }: LangParams) {
  const lang = await langOf(params);
  const { insuranceGroups } = content(lang);
  const name = L(lang, 'Insurance', 'Seguros');
  return (
    <>
      <JsonLd data={graph(breadcrumbs([[name, '/insurance']], lang))} />
      <PageHero lang={lang} crumbs={[[name, '/insurance']]} kick={name} title={L(lang, 'Insurance we accept', 'Seguros que aceptamos')}
        lede={L(lang, 'We accept Medicare, Medicaid and most major plans. Not sure about yours? Check below or call the front desk.', 'Aceptamos Medicare, Medicaid y la mayoría de los seguros principales. ¿No está seguro del suyo? Verifíquelo abajo o llame a la recepción.')} />
      <InsuranceBand lang={lang} />
      <section className="band"><div className="wrap two-col">
        <div className="prose igroups">
          {insuranceGroups.map((g) => (
            <section key={g.key} className="igroup" id={g.key} aria-labelledby={`h-${g.key}`}>
              <h2 id={`h-${g.key}`}>{g.title}</h2>
              <p className="iblurb">{g.blurb}</p>
              <ul className="plist">{g.plans.map((x) => <li key={x.name}>{x.label}</li>)}</ul>
              <p>{g.note}</p>
              {g.key === 'other' && <GoodFaithNotice lang={lang} />}
            </section>
          ))}
          <p>{L(lang, 'Plans and networks change. Our front office confirms your exact plan when they call to confirm your visit.', 'Los planes y las redes cambian. Nuestra recepción confirma su plan cuando le llame para confirmar la cita.')}</p>
        </div>
        <BookCard lang={lang} />
      </div></section>
    </>
  );
}
