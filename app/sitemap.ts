import type { MetadataRoute } from 'next';
import { siteUrl, services, providers } from '@/lib/practice';
import { href } from '@/lib/i18n';

/** Every page in English and Spanish, each listing the other as its alternate. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: [string, number][] = [
    ['/', 1], ['/book', 0.9], ['/medicare', 0.9], ['/services', 0.9], ['/providers', 0.8], ['/insurance', 0.8], ['/new-patients', 0.8], ['/contact', 0.8], ['/faq', 0.7], ['/reviews', 0.6],
    ...services.map((s) => [`/services/${s.slug}`, 0.7] as [string, number]),
    ...providers.map((p) => [`/providers/${p.slug}`, 0.7] as [string, number]),
    ...['/privacy', '/notice-of-privacy-practices', '/accessibility', '/nondiscrimination', '/terms'].map((p) => [p, 0.3] as [string, number]),
  ];
  const url = (lang: 'en' | 'es', p: string) => `${siteUrl}${href(lang, p) === '/' ? '' : href(lang, p)}`;
  return pages.flatMap(([p, priority]) => (['en', 'es'] as const).map((lang) => ({
    url: url(lang, p), lastModified: now, priority: lang === 'es' ? Math.max(0.3, priority - 0.1) : priority,
    alternates: { languages: { en: url('en', p), es: url('es', p) } },
  })));
}
