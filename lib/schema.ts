import { practice, providers, siteUrl, type Faq } from '@/lib/practice';
import { type Lang, href } from '@/lib/i18n';

const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const clinicId = `${siteUrl}/#clinic`;

export function clinicSchema() {
  return {
    '@type': ['MedicalClinic', 'MedicalBusiness'], '@id': clinicId, name: practice.name, alternateName: practice.alternateName,
    url: `${siteUrl}/`, telephone: practice.phoneE164.replace(/^\+1/, '+1-').replace(/(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3'),
    faxNumber: '+1-702-534-4610', description: practice.description, image: `${siteUrl}/img/hero.webp`,
    knowsLanguage: practice.languages.all, isAccessibleForFree: false, currenciesAccepted: 'USD',
    identifier: { '@type': 'PropertyValue', propertyID: 'NPI', value: practice.groupNpi },
    amenityFeature: [{ '@type': 'LocationFeatureSpecification', name: 'Wheelchair accessible', value: practice.wheelchairAccessible }],
    paymentAccepted: 'Insurance, Medicare, Medicaid, Self-pay',
    address: { '@type': 'PostalAddress', streetAddress: practice.address.street, addressLocality: practice.address.city, addressRegion: practice.address.state, postalCode: practice.address.zip, addressCountry: practice.address.country },
    openingHoursSpecification: practice.hours.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days.map((d) => DAY[d]), opens: h.opens, closes: h.closes })),
    medicalSpecialty: practice.medicalSpecialty, isAcceptingNewPatients: practice.acceptingNewPatients,
    areaServed: { '@type': 'City', name: `${practice.address.city}, Nevada` },
    availableService: practice.services.map((s) => ({ '@type': 'MedicalProcedure', name: s.name, url: `${siteUrl}/services/${s.slug}` })),
    employee: providers.map((p) => ({ '@id': `${siteUrl}/providers/${p.slug}#person` })),
  };
}
export function personSchema(p: (typeof providers)[number]) {
  const x = p as typeof p & { alumniOf?: string; memberOf?: string[] };
  return {
    '@type': 'Person', '@id': `${siteUrl}/providers/${p.slug}#person`, name: `${p.givenName} ${p.familyName}`, honorificSuffix: p.suffix,
    ...(p.suffix === 'MD' ? { honorificPrefix: 'Dr.' } : {}), jobTitle: p.jobTitle, url: `${siteUrl}/providers/${p.slug}`, worksFor: { '@id': clinicId },
    knowsLanguage: (p as any).languages, identifier: { '@type': 'PropertyValue', propertyID: 'NPI', value: (p as any).npi },
    ...(x.alumniOf ? { alumniOf: { '@type': 'CollegeOrUniversity', name: x.alumniOf } } : {}),
    ...(x.memberOf ? { memberOf: x.memberOf.map((n) => ({ '@type': 'Organization', name: n })) } : {}),
  };
}
export const faqSchema = (faqs: Faq[]) => ({ '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
/** items are [label, language-neutral path]; Spanish crumbs point at /es URLs. */
export const breadcrumbs = (items: [string, string][], lang: Lang = 'en') => ({
  '@type': 'BreadcrumbList', itemListElement: [[lang === 'es' ? 'Inicio' : 'Home', '/'] as [string, string], ...items].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${siteUrl}${href(lang, path)}` })),
});
export const websiteSchema = () => ({ '@type': 'WebSite', '@id': `${siteUrl}/#site`, url: `${siteUrl}/`, name: practice.name, publisher: { '@id': clinicId } });
export const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });
