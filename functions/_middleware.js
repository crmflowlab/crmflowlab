// @ts-check

/** Pages from earlier versions of the site, mapped to the closest page that exists now. */
export const REDIRECTS = {
  '/dental': '/',
  '/medspa': '/',
  '/pricing': '/services#pricing',
  '/results': '/how-it-works',
  '/automation': '/services',
  '/blog': '/resources/',
  '/blog/missed-call-text-back-for-dental-offices': '/resources/missed-call-text-back-for-plumbing-companies',
  '/audit': '/free-lead-leak-audit',
  '/demo': '/how-it-works',
};

/** Temporary, because these addresses may get their own page again. */
export const TEMPORARY = { '/book': '/contact#book' };

/** Lower-level form of a path: no trailing slash, no .html, no index. */
const normalize = (/** @type {string} */ path) =>
  path.toLowerCase().replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '').replace(/(.)\/+$/, '$1');

/**
 * Where an old path should go, or null if the request should be served normally.
 * @param {string} pathname
 * @returns {{ to: string, status: 301 | 302 } | null}
 */
export function redirectFor(pathname) {
  const path = normalize(pathname);
  const permanent = /** @type {Record<string, string>} */ (REDIRECTS)[path];
  if (permanent) return { to: permanent, status: 301 };
  const temporary = /** @type {Record<string, string>} */ (TEMPORARY)[path];
  if (temporary) return { to: temporary, status: 302 };
  // Demos and audits for trades we no longer serve. Kept in the archive/old-niche-pages-2026-12-30 branch.
  if (/^\/(work|audits)(\/|$)/.test(path)) return { to: '/', status: 301 };
  if (path.startsWith('/blog/')) return { to: '/resources/', status: 301 };
  return null;
}

/** @type {PagesFunction} */
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const bareDomain = url.hostname === 'crmflowlab.com';
  if (bareDomain) url.hostname = 'www.crmflowlab.com'; // one canonical host

  const hit = redirectFor(url.pathname);
  if (hit) {
    const [pathname, hash = ''] = hit.to.split('#');
    url.pathname = pathname;
    url.hash = hash;
    return Response.redirect(url.toString(), hit.status);
  }
  if (bareDomain) return Response.redirect(url.toString(), 301);

  // The site generator lives in this repository but is not part of the website.
  if (/^\/tools(\/|$)/i.test(url.pathname)) {
    const page = await context.env.ASSETS.fetch(new URL('/404', url));
    return new Response(page.body, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' } });
  }
  return context.next();
}
