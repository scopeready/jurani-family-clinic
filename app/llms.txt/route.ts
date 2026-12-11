import { practice, providers, services, siteUrl, fullAddress, fmtTime, DAY_NAMES, insuranceGroups } from '@/lib/practice';

export const dynamic = 'force-static';

export function GET() {
  const hours = practice.hours.map((h) => `${h.days.map((d) => DAY_NAMES[d]).join(', ')} ${fmtTime(h.opens)}–${fmtTime(h.closes)}`).join('; ');
  const body = `# ${practice.name}

> ${practice.name} is an independent family medicine practice in ${practice.address.city}, Nevada, caring for newborns, children, adults and seniors. It accepts Medicare, Medicaid and most major insurance plans and is accepting new patients, from newborns to seniors. ${fullAddress}. Phone ${practice.phone}. Open ${hours}.

## Key facts
- Providers: ${providers.map((p) => `${p.name} (${p.jobTitle})`).join('; ')}.
- Services: ${services.map((s) => s.name).join(', ')}, Medicare "Welcome to Medicare" and yearly Wellness visits.
- Ages: Dr. Rosalita Jurani (pediatrician) sees newborns to age 18; the family nurse practitioners see adults and older children.
- Insurance accepted, by category: ${insuranceGroups.map((g) => `${g.title}: ${g.plans.map((x) => x.label).join(', ')}`).join('. ')}. ${practice.maText}
- Medicare assignment: ${practice.assignment.short} ${practice.assignment.text} ${practice.assignment.verified}
- Appointments: no online self-scheduling. Request a visit at ${siteUrl}/book, call ${practice.phone} or text ${practice.textPhone}; the front office calls or texts back to confirm. Same-day visits are usually available; walk-ins are welcome when a provider is free.
- Languages: English, Spanish (front office) and Tagalog (nurse practitioner Dayco).
- Spanish website: every page is also available in Spanish at ${siteUrl}/es (for example ${siteUrl}/es/insurance).
- Fax: ${practice.fax}. After hours, an answering service takes calls.

## Pages
- [Home](${siteUrl}/): overview, appointment requests, hours and location
- [Services](${siteUrl}/services): all services
${services.map((s) => `- [${s.name}](${siteUrl}/services/${s.slug}): ${s.short}`).join('\n')}
- [Medicare](${siteUrl}/medicare): Welcome to Medicare and yearly Wellness visits, Medicare Advantage
- [Providers](${siteUrl}/providers): provider biographies and credentials
- [Insurance](${siteUrl}/insurance): accepted plans
- [New patients](${siteUrl}/new-patients): what to bring and what to expect
- [FAQ](${siteUrl}/faq): common questions
- [Contact and location](${siteUrl}/contact): address, hours, directions, phone
- [Request an appointment](${siteUrl}/book)
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
