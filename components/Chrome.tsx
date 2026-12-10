import Link from 'next/link';
import { practice, isLive, fullAddress } from '@/lib/practice';
import { Logo } from '@/components/Icons';
import { OpenStatus, TextSize, MenuButton } from '@/components/client/SmallBits';

export function UtilityBar() {
  return (
    <>
      {!isLive && <div className="preview-banner">Preview site for {practice.name}: content is awaiting clinic approval, and appointment requests are not sent yet.</div>}
      <div className="util"><div className="wrap">
        <OpenStatus hours={practice.hours} />
        <span className="hide-s">{practice.address.street}, {practice.address.city}</span>
        <span className="hide-s">Text us: <a href={`sms:${practice.textPhoneE164}`}>{practice.textPhone}</a></span>
        <span className="hide-s">Hablamos español</span>
        <div className="sp"><TextSize /></div>
      </div></div>
    </>
  );
}

const NAV: [string, string][] = [['/services', 'Services'], ['/medicare', 'Medicare'], ['/providers', 'Providers'], ['/insurance', 'Insurance'], ['/faq', 'FAQ'], ['/contact', 'Location']];

export function Header() {
  return (
    <header className="top"><div className="wrap">
      <Link className="logo" href="/" aria-label={`${practice.name} home`}>
        <Logo />
        <span><b>{practice.name}</b><small>{practice.tagline}</small></span>
      </Link>
      <nav className="main" id="mainNav" aria-label="Main">{NAV.map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}</nav>
      <div className="hcta"><a className="btn btn-o call" href={`tel:${practice.phoneE164}`}>{practice.phone}</a><button className="btn btn-c" data-book="">Request a visit</button></div>
      <MenuButton />
    </div></header>
  );
}

export function Footer() {
  return (
    <footer><div className="wrap">
      <div className="fg">
        <div><h3>{practice.name}</h3><p>Family medicine for newborns, children, adults and seniors.<br />{practice.address.street}<br />{practice.address.city}, {practice.address.state} {practice.address.zip}<br />Phone: <a href={`tel:${practice.phoneE164}`}>{practice.phone}</a><br />Text: <a href={`sms:${practice.textPhoneE164}`}>{practice.textPhone}</a><br />Fax: {practice.fax}</p></div>
        <div><h3>Hours</h3><p>Monday–Friday<br />8:00 AM – 5:00 PM<br />Saturday &amp; Sunday: closed<br />After hours: our answering service takes your call.</p></div>
        <div><h3>Patients</h3><ul><li><Link href="/services">Services</Link></li><li><Link href="/medicare">Medicare</Link></li><li><Link href="/insurance">Insurance</Link></li><li><Link href="/new-patients">New patients</Link></li><li><Link href="/faq">FAQ</Link></li></ul></div>
        <div><h3>Clinic</h3><ul><li><Link href="/providers">Our providers</Link></li><li><Link href="/reviews">Patient reviews</Link></li><li><Link href="/contact">Location &amp; hours</Link></li><li><Link href="/book">Request an appointment</Link></li></ul></div>
      </div>
      <div className="legal">
        <div className="emerg"><b>Medical emergency?</b> Call 911. In a mental health crisis, call or text 988. Please don&apos;t share private medical details in chat or online forms.</div>
        <div>Language assistance and auxiliary aids are available at no cost. Call {practice.phone}. {practice.name} complies with applicable federal civil rights laws and does not discriminate on the basis of race, color, national origin, age, disability or sex. <Link href="/nondiscrimination">Notice of nondiscrimination</Link>.</div>
        <div><Link href="/privacy">Privacy</Link> · <Link href="/notice-of-privacy-practices">Notice of Privacy Practices</Link> · <Link href="/accessibility">Accessibility</Link> · <Link href="/terms">Terms</Link> · © {new Date().getFullYear()} {practice.name} · {fullAddress}</div>
      </div>
    </div></footer>
  );
}

export function MobileBar() {
  return <div className="mbar"><a className="btn btn-o" href={`tel:${practice.phoneE164}`}>Call</a><button className="btn btn-c" data-book="">Request</button><a className="btn btn-t" href={`sms:${practice.textPhoneE164}`}>Text</a></div>;
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function PageHero({ kick, title, lede, crumbs, children }: { kick?: string; title: string; lede?: string; crumbs?: [string, string][]; children?: React.ReactNode }) {
  return (
    <section className="page-hero"><div className="wrap">
      {crumbs && <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link>{crumbs.map(([n, h]) => <span key={h}> › <Link href={h}>{n}</Link></span>)}</nav>}
      {kick && <div className="kick">{kick}</div>}
      <h1>{title}</h1>
      {lede && <p className="lede">{lede}</p>}
      {children}
    </div></section>
  );
}

export function BookCard({ title = 'Ready for a visit?', visit = '' }: { title?: string; visit?: string }) {
  return (
    <aside className="side">
      <h2>{title}</h2>
      <p style={{ margin: 0, color: 'var(--muted)' }}>Send a request in about a minute and our front office will call or text you to confirm. Same-day visits are usually available.</p>
      <button className="btn btn-c" data-book={visit}>Request an appointment</button>
      <a className="btn btn-o" href={`tel:${practice.phoneE164}`}>Call {practice.phone}</a>
      <a className="btn btn-o" href={`sms:${practice.textPhoneE164}`}>Text {practice.textPhone}</a>
      <p className="src">Mon–Fri 8 AM–5 PM · {practice.address.street}</p>
    </aside>
  );
}
