import data from '@/content/practice.json';
import es from '@/content/practice.es.json';
import { type Lang, fmtTimeL, DAY_NAMES as DAYS_L } from '@/lib/i18n';

export type Faq = { q: string; a: string };
export type Provider = (typeof data.providers)[number] & { lead?: boolean; alumniOf?: string; memberOf?: string[] };
export type Service = (typeof data.services)[number] & { image?: string; imageAlt?: string; icon?: string };
export type VisitType = { name: string; label: string; hint: string };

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

/* ---------- Spanish ---------- */
type EsOverlay = typeof es;
const ES = es as EsOverlay & Record<string, any>;
type Content = {
  practice: Omit<typeof practice, 'visitTypes'> & { visitTypes: VisitType[] };
  providers: Provider[];
  services: Service[];
  insuranceGroups: PlanGroup[];
};
const withLabels = (vts: { name: string; hint: string }[], map?: Record<string, { label: string; hint: string }>): VisitType[] =>
  vts.map((v) => ({ name: v.name, label: map?.[v.name]?.label ?? v.name, hint: map?.[v.name]?.hint ?? v.hint }));

const EN: Content = { practice: { ...practice, visitTypes: withLabels(data.visitTypes) }, providers, services, insuranceGroups };
let ESC: Content | null = null;

/** All clinic content in one language. Spanish overlays content/practice.es.json on the English facts. */
export function content(lang: Lang): Content {
  if (lang !== 'es') return EN;
  if (ESC) return ESC;
  const svc = ES.services as Record<string, Partial<Service>>;
  const prv = ES.providers as Record<string, Partial<Provider>>;
  const grp = ES.insuranceGroups as Record<string, { title: string; short?: string; blurb: string; note: string; labels?: Record<string, string> }>;
  ESC = {
    practice: {
      ...practice,
      tagline: ES.tagline, description: ES.description, yearsLabel: ES.yearsLabel, story: ES.story, afterHours: ES.afterHours,
      arrive: ES.arrive, bring: ES.bring, bringSentence: ES.bringSentence, maText: ES.maText, maPcpNote: ES.maPcpNote,
      assignment: { ...practice.assignment, ...ES.assignment },
      selfPay: { ...practice.selfPay, text: ES.selfPay.text }, faqs: ES.faqs, reviewThemes: ES.reviewThemes,
      rating: { ...practice.rating, source: ES.rating.source },
      visitTypes: withLabels(data.visitTypes, ES.visitTypes as Record<string, { label: string; hint: string }>),
    } as Content['practice'],
    providers: providers.map((p) => ({ ...p, ...(prv[p.key] || {}) }) as Provider),
    services: services.map((s) => ({ ...s, ...(svc[s.slug] || {}) }) as Service),
    insuranceGroups: insuranceGroups.map((g) => {
      const o = grp[g.key];
      if (!o) return g;
      return { ...g, title: o.title, short: o.short, blurb: o.blurb, note: o.note, plans: g.plans.map((x) => ({ ...x, label: o.labels?.[x.name] ?? x.label })) };
    }),
  };
  return ESC;
}

export function hoursForDayL(lang: Lang, day: number) {
  const h = data.hours.find((x) => x.days.includes(day));
  return h ? `${fmtTimeL(lang, h.opens)} – ${fmtTimeL(lang, h.closes)}` : lang === 'es' ? 'Cerrado' : 'Closed';
}
export const dayName = (lang: Lang, d: number) => DAYS_L[lang][d];
