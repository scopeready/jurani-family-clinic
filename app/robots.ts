import type { MetadataRoute } from 'next';
import { isLive, siteUrl } from '@/lib/practice';

export default function robots(): MetadataRoute.Robots {
  // Until launch, keep the preview (vercel.app) out of search results so it can't compete with the real domain.
  if (!isLive) return { rules: [{ userAgent: '*', disallow: '/' }] };
  const allow = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Applebot', 'GPTBot', 'Google-Extended'];
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }, ...allow.map((userAgent) => ({ userAgent, allow: '/' }))],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
