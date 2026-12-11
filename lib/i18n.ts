/** English lives at the site root; Spanish mirrors every page under /es. */
export const LANGS = ['en', 'es'] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (x: unknown): x is Lang => typeof x === 'string' && (LANGS as readonly string[]).includes(x);
export const asLang = (x: unknown): Lang => (isLang(x) ? x : 'en');

/** Pick the string for the page's language. */
export const L = (lang: Lang, en: string, es: string) => (lang === 'es' ? es : en);

/** Public URL of a path in a language: "/services" → "/es/services". */
export const href = (lang: Lang, path = '/') => (lang === 'es' ? (path === '/' ? '/es' : `/es${path}`) : path);

/** Strip the language prefix from a public URL: "/es/services" → "/services". */
export const basePath = (pathname: string) => (pathname === '/es' ? '/' : pathname.startsWith('/es/') ? pathname.slice(3) : pathname);

/** Canonical + hreflang links for a page that exists in both languages. */
export const alternates = (lang: Lang, path: string) => ({
  canonical: href(lang, path),
  languages: { 'en-US': href('en', path), 'es-US': href('es', path), 'x-default': href('en', path) },
});

export const DAY_NAMES: Record<Lang, string[]> = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  es: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
};

/** "08:00" → "8:00 AM" (en) or "8:00 a.m." (es). */
export function fmtTimeL(lang: Lang, t: string) {
  const [h, m] = t.split(':').map(Number);
  const mm = String(m).padStart(2, '0');
  return lang === 'es' ? `${h % 12 || 12}:${mm} ${h < 12 ? 'a.m.' : 'p.m.'}` : `${h % 12 || 12}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
}

export type LangParams = { params: Promise<{ lang: string }> };
/** Read the language from a page's route params. */
export async function langOf(params: Promise<{ lang: string }>): Promise<Lang> { return asLang((await params).lang); }
