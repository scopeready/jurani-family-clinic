import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/figtree/600.css';
import '@fontsource/figtree/700.css';
import '@fontsource/figtree/800.css';
import '../globals.css';
import { content, isLive, siteUrl, fullAddress } from '@/lib/practice';
import { type Lang, LANGS, isLang, L, alternates } from '@/lib/i18n';
import { UtilityBar, Header, Footer, MobileBar, JsonLd } from '@/components/Chrome';
import { clinicSchema, websiteSchema, personSchema, graph } from '@/lib/schema';
import SiteBehaviors from '@/components/client/SiteBehaviors';
import RequestDialog from '@/components/client/RequestDialog';
import ChatWidget from '@/components/client/ChatWidget';

type P = { children: React.ReactNode; params: Promise<{ lang: string }> };

export const dynamicParams = false;
export function generateStaticParams() { return LANGS.map((lang) => ({ lang })); }

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  const { practice } = content(lang);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: L(lang, `${practice.name} | Family Doctor in Las Vegas, NV`, `${practice.name} | Médico familiar en Las Vegas, NV`), template: `%s | ${practice.name}` },
    description: L(lang,
      `${practice.name} is a family medicine practice at ${practice.address.street}, Las Vegas, caring for newborns to seniors. Same-day visits usually available. Medicare, Medicaid and most major plans accepted. Call ${practice.phone}.`,
      `${practice.name} es una clínica de medicina familiar en ${practice.address.street}, Las Vegas, que atiende desde recién nacidos hasta personas mayores. Por lo general hay citas el mismo día. Aceptamos Medicare, Medicaid y la mayoría de los seguros. Hablamos español. Llame al ${practice.phone}.`),
    alternates: alternates(lang, '/'),
    openGraph: { type: 'website', siteName: practice.name, locale: lang === 'es' ? 'es_US' : 'en_US', url: lang === 'es' ? '/es' : '/', images: [{ url: '/img/hero.webp', width: 2000, height: 1125 }] },
    robots: isLive ? { index: true, follow: true } : { index: false, follow: false },
  };
}
export const viewport: Viewport = { themeColor: '#0d4f5a', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children, params }: P) {
  const raw = (await params).lang;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const { practice, providers, insuranceGroups } = content(lang);
  const planLabels = Object.fromEntries(insuranceGroups.flatMap((g) => g.plans.map((x) => [x.name, x.label])));
  return (
    <html lang={lang}>
      <body>
        <a className="skip" href="#main">{L(lang, 'Skip to content', 'Saltar al contenido')}</a>
        <JsonLd data={graph(clinicSchema(), websiteSchema(), ...providers.map(personSchema))} />
        <UtilityBar lang={lang} />
        <Header lang={lang} />
        <main id="main">{children}</main>
        <Footer lang={lang} />
        <MobileBar lang={lang} />
        <ChatWidget lang={lang} name={practice.name} phone={practice.phone} textPhone={practice.textPhone} textE164={practice.textPhoneE164} address={fullAddress} insurance={practice.insurance} aliases={practice.insuranceAliases as Record<string, string | null>} visitTypes={practice.visitTypes.map((v) => ({ name: v.name, label: v.label }))} frontOffice={practice.frontOffice} bring={practice.bringSentence} arrive={practice.arrive} selfPay={practice.selfPay.text} maText={practice.maText} maPcpNote={practice.maPcpNote} assignment={practice.assignment.text} planLabels={planLabels} />
        <RequestDialog lang={lang} visitTypes={practice.visitTypes} insuranceGroups={insuranceGroups} providers={providers.map((p) => ({ key: p.key, name: p.name, minAge: p.key === 'dayco' ? 5 : p.key === 'ferrer' ? 12 : 0, adults: p.key !== 'jurani' }))} phone={practice.phone} phoneE164={practice.phoneE164} textPhone={practice.textPhone} textE164={practice.textPhoneE164} frontOffice={practice.frontOffice} bring={practice.bringSentence} arrive={practice.arrive} />
        <SiteBehaviors />
      </body>
    </html>
  );
}
