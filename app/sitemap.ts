import type { MetadataRoute } from 'next';
import { siteUrl, services, providers } from '@/lib/practice';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const core: [string, number][] = [['', 1], ['/book', 0.9], ['/medicare', 0.9], ['/services', 0.9], ['/providers', 0.8], ['/insurance', 0.8], ['/new-patients', 0.8], ['/contact', 0.8], ['/faq', 0.7], ['/reviews', 0.6]];
  const legal = ['/privacy', '/notice-of-privacy-practices', '/accessibility', '/nondiscrimination', '/terms'];
  return [
    ...core.map(([p, priority]) => ({ url: `${siteUrl}${p}`, lastModified: now, priority })),
    ...services.map((s) => ({ url: `${siteUrl}/services/${s.slug}`, lastModified: now, priority: 0.7 })),
    ...providers.map((p) => ({ url: `${siteUrl}/providers/${p.slug}`, lastModified: now, priority: 0.7 })),
    ...legal.map((p) => ({ url: `${siteUrl}${p}`, lastModified: now, priority: 0.3 })),
  ];
}
