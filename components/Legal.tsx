import { content } from '@/lib/practice';
import { type Lang, L } from '@/lib/i18n';
import { PageHero } from '@/components/Chrome';

/** Shared shell for legal pages. Text marked "Clinic to confirm" must be approved before launch. */
export function LegalPage({ lang, title, children }: { lang: Lang; title: string; children: React.ReactNode }) {
  const { practice } = content(lang);
  return (
    <>
      <PageHero lang={lang} title={title} lede={`${practice.name} · ${practice.phone}`} />
      <section className="band"><div className="wrap prose">{children}</div></section>
    </>
  );
}
export const Pending = ({ lang, children }: { lang: Lang; children: React.ReactNode }) => <p className="note"><b>{L(lang, 'Clinic to confirm:', 'La clínica debe confirmar:')}</b> {children}</p>;
