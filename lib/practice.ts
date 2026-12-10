import data from '@/content/practice.json';

export type Faq = { q: string; a: string };
export type Provider = (typeof data.providers)[number] & { lead?: boolean; alumniOf?: string; memberOf?: string[] };
export type Service = (typeof data.services)[number] & { image?: string; imageAlt?: string; icon?: string };

export type PlanGroup = { key: string; title: string; short?: string; blurb: string; note: string; plans: { label: string; name: string }[] };
export const insuranceGroups = data.insuranceGroups as PlanGroup[];
/** Every accepted plan's full name, for matching and the request form. */
const allPlans = insuranceGroups.flatMap((g) => g.plans.map((x) => x.name));
export const practice = { ...data, insurance: allPlans };
export const providers = data.providers as Provider[];
export const services = data.services as Service[];
export const PROVIDER_KEYS = providers.map((p) => p.key);
export const providerByKey = (k: string) => providers.find((p) => p.key === k);

/** True only once the clinic approves launch. Until then the site is noindex and shows a preview banner. */
export const isLive = process.env.NEXT_PUBLIC_SITE_LIVE === 'true';
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || data.siteUrl).replace(/\/$/, '');

export const fullAddress = `${data.address.street}, ${data.address.city}, ${data.address.state} ${data.address.zip}`;
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Format "08:00" as "8:00 AM". */
export function fmtTime(t: string) {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

export function hoursForDay(day: number) {
  const h = data.hours.find((x) => x.days.includes(day));
  return h ? `${fmtTime(h.opens)} – ${fmtTime(h.closes)}` : 'Closed';
}

/** Match a typed plan name against the accepted list. undefined = empty, null = not accepted. */
export function matchInsurance(q: string): string | null | undefined {
  const s = (q || '').toLowerCase().trim();
  if (!s) return undefined;
  const exact = allPlans.find((i) => i.toLowerCase() === s);
  if (exact) return exact;
  for (const [k, v] of Object.entries(data.insuranceAliases)) if (s.includes(k)) return v as string | null;
  return allPlans.find((i) => i.toLowerCase().includes(s) || s.includes(i.toLowerCase().split(' ')[0])) || null;
}
