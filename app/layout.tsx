import type { Metadata, Viewport } from 'next';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/figtree/600.css';
import '@fontsource/figtree/700.css';
import '@fontsource/figtree/800.css';
import './globals.css';
import { practice, providers, isLive, siteUrl, fullAddress, insuranceGroups } from '@/lib/practice';
import { UtilityBar, Header, Footer, MobileBar, JsonLd } from '@/components/Chrome';
import { clinicSchema, websiteSchema, personSchema, graph } from '@/lib/schema';
import SiteBehaviors from '@/components/client/SiteBehaviors';
import RequestDialog from '@/components/client/RequestDialog';
import ChatWidget from '@/components/client/ChatWidget';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${practice.name} | Family Doctor in Las Vegas, NV`, template: `%s | ${practice.name}` },
  description: `${practice.name} is a family medicine practice at ${practice.address.street}, Las Vegas, caring for newborns to seniors. Same-day visits usually available. Medicare, Medicaid and most major plans accepted. Call ${practice.phone}.`,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: practice.name, url: '/', images: [{ url: '/img/hero.webp', width: 2000, height: 1125 }] },
  robots: isLive ? { index: true, follow: true } : { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#0d4f5a', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <JsonLd data={graph(clinicSchema(), websiteSchema(), ...providers.map(personSchema))} />
        <UtilityBar />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <MobileBar />
        <ChatWidget name={practice.name} phone={practice.phone} textPhone={practice.textPhone} textE164={practice.textPhoneE164} address={fullAddress} insurance={practice.insurance} aliases={practice.insuranceAliases as Record<string, string | null>} visitTypes={practice.visitTypes.map((v) => v.name)} frontOffice={practice.frontOffice} bring={practice.bringSentence} arrive={practice.arrive} selfPay={practice.selfPay.text} maText={practice.maText} maPcpNote={practice.maPcpNote} />
        <RequestDialog visitTypes={practice.visitTypes} insuranceGroups={insuranceGroups} providers={providers.map((p) => ({ key: p.key, name: p.name, minAge: p.key === 'dayco' ? 5 : p.key === 'ferrer' ? 12 : 0, adults: p.key !== 'jurani' }))} phone={practice.phone} phoneE164={practice.phoneE164} textPhone={practice.textPhone} textE164={practice.textPhoneE164} frontOffice={practice.frontOffice} bring={practice.bringSentence} arrive={practice.arrive} />
        <SiteBehaviors />
      </body>
    </html>
  );
}
