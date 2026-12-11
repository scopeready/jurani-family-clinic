import Link from 'next/link';
import { content, isLive, fullAddress } from '@/lib/practice';
import { type Lang, L, href } from '@/lib/i18n';
import { Logo } from '@/components/Icons';
import { OpenStatus, TextSize, MenuButton, LangSwitch } from '@/components/client/SmallBits';

export function UtilityBar({ lang }: { lang: Lang }) {
  const { practice } = content(lang);
  return (
    <>
      {!isLive && <div className="preview-banner">{L(lang, `Preview site for ${practice.name}: content is awaiting clinic approval, and appointment requests are not sent yet.`, `Sitio de prueba de ${practice.name}: el contenido espera la aprobación de la clínica y las solicitudes de cita todavía no se envían.`)}</div>}
      <div className="util"><div className="wrap">
        <OpenStatus hours={practice.hours} lang={lang} />
        <span className="hide-s">{practice.address.street}, {practice.address.city}</span>
        <span className="hide-s">{L(lang, 'Text us:', 'Envíenos un texto:')} <a href={`sms:${practice.textPhoneE164}`}>{practice.textPhone}</a></span>
        <div className="sp"><LangSwitch lang={lang} /><TextSize lang={lang} /></div>
      </div></div>
    </>
  );
}

const NAV: [string, string, string][] = [['/services', 'Services', 'Servicios'], ['/medicare', 'Medicare', 'Medicare'], ['/providers', 'Providers', 'Proveedores'], ['/insurance', 'Insurance', 'Seguros'], ['/faq', 'FAQ', 'Preguntas'], ['/contact', 'Location', 'Ubicación']];

export function Header({ lang }: { lang: Lang }) {
  const { practice } = content(lang);
  return (
    <header className="top"><div className="wrap">
      <Link className="logo" href={href(lang, '/')} aria-label={L(lang, `${practice.name} home`, `Inicio de ${practice.name}`)}>
        <Logo />
        <span><b>{practice.name}</b><small>{practice.tagline}</small></span>
      </Link>
      <nav className="main" id="mainNav" aria-label={L(lang, 'Main', 'Principal')}>{NAV.map(([h, en, es]) => <Link key={h} href={href(lang, h)}>{L(lang, en, es)}</Link>)}</nav>
      <div className="hcta"><a className="btn btn-o call" href={`tel:${practice.phoneE164}`}>{practice.phone}</a><button className="btn btn-c" data-book="">{L(lang, 'Request a visit', 'Pedir una cita')}</button></div>
      <MenuButton lang={lang} />
    </div></header>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  const { practice } = content(lang);
  const h = (p: string) => href(lang, p);
  const legal = (p: string) => (lang === 'es' ? `/es${p}` : p);
  return (
    <footer><div className="wrap">
      <div className="fg">
        <div><h3>{practice.name}</h3><p>{L(lang, 'Family medicine for newborns, children, adults and seniors.', 'Medicina familiar para recién nacidos, niños, adultos y personas mayores.')}<br />{practice.address.street}<br />{practice.address.city}, {practice.address.state} {practice.address.zip}<br />{L(lang, 'Phone', 'Teléfono')}: <a href={`tel:${practice.phoneE164}`}>{practice.phone}</a><br />{L(lang, 'Text', 'Texto')}: <a href={`sms:${practice.textPhoneE164}`}>{practice.textPhone}</a><br />Fax: {practice.fax}</p></div>
        <div><h3>{L(lang, 'Hours', 'Horario')}</h3><p>{L(lang, 'Monday–Friday', 'Lunes a viernes')}<br />{L(lang, '8:00 AM – 5:00 PM', '8:00 a.m. – 5:00 p.m.')}<br />{L(lang, 'Saturday & Sunday: closed', 'Sábado y domingo: cerrado')}<br />{practice.afterHours}</p></div>
        <div><h3>{L(lang, 'Patients', 'Pacientes')}</h3><ul><li><Link href={h('/services')}>{L(lang, 'Services', 'Servicios')}</Link></li><li><Link href={h('/medicare')}>Medicare</Link></li><li><Link href={h('/insurance')}>{L(lang, 'Insurance', 'Seguros')}</Link></li><li><Link href={h('/new-patients')}>{L(lang, 'New patients', 'Pacientes nuevos')}</Link></li><li><Link href={h('/faq')}>{L(lang, 'FAQ', 'Preguntas frecuentes')}</Link></li></ul></div>
        <div><h3>{L(lang, 'Clinic', 'Clínica')}</h3><ul><li><Link href={h('/providers')}>{L(lang, 'Our providers', 'Nuestros proveedores')}</Link></li><li><Link href={h('/reviews')}>{L(lang, 'Patient reviews', 'Opiniones de pacientes')}</Link></li><li><Link href={h('/contact')}>{L(lang, 'Location & hours', 'Ubicación y horario')}</Link></li><li><Link href={h('/book')}>{L(lang, 'Request an appointment', 'Pedir una cita')}</Link></li><li><Link href={lang === 'es' ? '/' : '/es'} hrefLang={lang === 'es' ? 'en' : 'es'}>{lang === 'es' ? 'English' : 'Español'}</Link></li></ul></div>
      </div>
      <div className="legal">
        <div className="emerg"><b>{L(lang, 'Medical emergency?', '¿Emergencia médica?')}</b> {L(lang, "Call 911. In a mental health crisis, call or text 988. Please don't share private medical details in chat or online forms.", 'Llame al 911. En una crisis de salud mental, llame o envíe un texto al 988. Por favor, no comparta datos médicos privados en el chat ni en formularios en línea.')}</div>
        <div>{L(lang, `Language assistance and auxiliary aids are available at no cost. Call ${practice.phone}. ${practice.name} complies with applicable federal civil rights laws and does not discriminate on the basis of race, color, national origin, age, disability or sex.`, `Ofrecemos ayuda con el idioma y apoyos auxiliares sin costo. Llame al ${practice.phone}. ${practice.name} cumple con las leyes federales de derechos civiles aplicables y no discrimina por motivos de raza, color, origen nacional, edad, discapacidad o sexo.`)} <Link href={legal('/nondiscrimination')}>{L(lang, 'Notice of nondiscrimination', 'Aviso de no discriminación')}</Link>.</div>
        <div><Link href={legal('/privacy')}>{L(lang, 'Privacy', 'Privacidad')}</Link> · <Link href={legal('/notice-of-privacy-practices')}>{L(lang, 'Notice of Privacy Practices', 'Aviso de prácticas de privacidad')}</Link> · <Link href={legal('/accessibility')}>{L(lang, 'Accessibility', 'Accesibilidad')}</Link> · <Link href={legal('/terms')}>{L(lang, 'Terms', 'Términos')}</Link> · © {new Date().getFullYear()} {practice.name} · {fullAddress}</div>
      </div>
    </div></footer>
  );
}

export function MobileBar({ lang }: { lang: Lang }) {
  const { practice } = content(lang);
  return <div className="mbar"><a className="btn btn-o" href={`tel:${practice.phoneE164}`}>{L(lang, 'Call', 'Llamar')}</a><button className="btn btn-c" data-book="">{L(lang, 'Request', 'Cita')}</button><a className="btn btn-t" href={`sms:${practice.textPhoneE164}`}>{L(lang, 'Text', 'Texto')}</a></div>;
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

/** crumbs are [label, language-neutral path] pairs, e.g. ['Services', '/services']. */
export function PageHero({ lang, kick, title, lede, crumbs, children }: { lang: Lang; kick?: string; title: string; lede?: string; crumbs?: [string, string][]; children?: React.ReactNode }) {
  return (
    <section className="page-hero"><div className="wrap">
      {crumbs && <nav className="crumbs" aria-label={L(lang, 'Breadcrumb', 'Ruta de navegación')}><Link href={href(lang, '/')}>{L(lang, 'Home', 'Inicio')}</Link>{crumbs.map(([n, p]) => <span key={p}> › <Link href={href(lang, p)}>{n}</Link></span>)}</nav>}
      {kick && <div className="kick">{kick}</div>}
      <h1>{title}</h1>
      {lede && <p className="lede">{lede}</p>}
      {children}
    </div></section>
  );
}

export function BookCard({ lang, title, visit = '' }: { lang: Lang; title?: string; visit?: string }) {
  const { practice } = content(lang);
  return (
    <aside className="side">
      <h2>{title || L(lang, 'Ready for a visit?', '¿Listo para su consulta?')}</h2>
      <p style={{ margin: 0, color: 'var(--muted)' }}>{L(lang, 'Send a request in about a minute and our front office will call or text you to confirm. Same-day visits are usually available.', 'Envíe una solicitud en un minuto y nuestra recepción le llamará o le enviará un texto para confirmar. Por lo general hay citas el mismo día.')}</p>
      <button className="btn btn-c" data-book={visit}>{L(lang, 'Request an appointment', 'Pedir una cita')}</button>
      <a className="btn btn-o" href={`tel:${practice.phoneE164}`}>{L(lang, 'Call', 'Llamar al')} {practice.phone}</a>
      <a className="btn btn-o" href={`sms:${practice.textPhoneE164}`}>{L(lang, 'Text', 'Texto al')} {practice.textPhone}</a>
      <p className="src">{L(lang, 'Mon–Fri 8 AM–5 PM', 'Lun–vie 8 a.m.–5 p.m.')} · {practice.address.street}</p>
    </aside>
  );
}
