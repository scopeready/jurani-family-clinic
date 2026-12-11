import { NextResponse, type NextRequest } from 'next/server';

/**
 * Every page lives under app/[lang]. English is served at the site root (no prefix) by rewriting
 * "/services" to "/en/services" internally; Spanish is served as-is at "/es/...".
 * Anyone landing on an "/en/..." URL is redirected to the clean English URL.
 */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    const url = req.nextUrl.clone();
    url.pathname = pathname === '/en' ? '/' : pathname.slice(3);
    return NextResponse.redirect(url, 308);
  }
  if (pathname === '/es' || pathname.startsWith('/es/')) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/en${pathname === '/' ? '' : pathname}`;
  url.search = search;
  return NextResponse.rewrite(url);
}

export const config = {
  // Skip API routes, Next internals, images and the root files (robots.txt, sitemap.xml, llms.txt, favicon, etc.).
  matcher: ['/((?!api/|_next/|img/|favicon|robots\\.txt|sitemap\\.xml|llms\\.txt|.*\\.(?:png|jpg|jpeg|webp|svg|ico|mp4|txt|xml)$).*)'],
};
