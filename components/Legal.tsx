import { practice } from '@/lib/practice';
import { PageHero } from '@/components/Chrome';

/** Shared shell for legal pages. Text marked "Clinic to confirm" must be approved before launch. */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero title={title} lede={`${practice.name} · ${practice.phone}`} />
      <section className="band"><div className="wrap prose">{children}</div></section>
    </>
  );
}
export const Pending = ({ children }: { children: React.ReactNode }) => <p className="note"><b>Clinic to confirm:</b> {children}</p>;
