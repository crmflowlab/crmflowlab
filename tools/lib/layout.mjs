import { site, nav, cta, TODO } from '../site.config.mjs';
import { esc, jsonLd } from './html.mjs';
import { ctaButton, placeholder } from './components.mjs';
import { organization, person, website, webPage, breadcrumbs } from './schema.mjs';

const analytics = `<script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${site.analyticsId}');
    /* gtag.js loads on first interaction (or 3.5s after load) so it never blocks the first paint; queued hits are still sent */
    (function () {
      var done = false;
      function load() {
        if (done) return; done = true;
        var s = document.createElement('script');
        s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=${site.analyticsId}';
        document.head.appendChild(s);
      }
      ['scroll', 'pointerdown', 'keydown', 'touchstart', 'mousemove'].forEach(function (e) {
        window.addEventListener(e, load, { once: true, passive: true });
      });
      window.addEventListener('load', function () { setTimeout(load, 3500); });
    })();
  </script>`;

const logo = `<svg class="logo-mark" viewBox="0 0 40 40" width="36" height="36" aria-hidden="true" focusable="false"><rect width="40" height="40" rx="7" fill="#FF6A13"/><path d="M9 11h22v14H19l-6 6v-6H9z" fill="#0A1B30"/><path d="M15 18.200l3.600 3.600L25.500 15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="square"/></svg>`;

const header = (path) => `<header class="site-header">
    <div class="wrap header-in">
      <a class="logo" href="/" aria-label="${esc(site.name)}, home">${logo}<span>CRM Flow Lab</span></a>
      ${ctaButton('header-compact', { label: 'Free Audit', cls: 'btn btn--primary btn--small header-cta' })}
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav"><span class="menu-icon" aria-hidden="true"></span><span class="menu-label">Menu</span></button>
      <nav id="site-nav" class="site-nav" aria-label="Main">
        <ul>
          ${nav.map(([href, label]) => {
            const current = href === path || (href !== '/' && href.endsWith('/') && path.startsWith(href));
            return `<li><a href="${href}"${current ? ' aria-current="page"' : ''}>${label}</a></li>`;
          }).join('\n          ')}
        </ul>
        ${ctaButton('header', { cls: 'btn btn--primary btn--small' })}
      </nav>
    </div>
  </header>`;

const socialLink = ([key, label]) => {
  const v = site.social[key];
  if (v === TODO) return `<li>${placeholder(`${label} page link`)}</li>`;
  return v ? `<li><a href="${v}" rel="noopener">${label}</a></li>` : '';
};

const footer = () => `<footer class="site-footer">
    <div class="wrap footer-grid">
      <div class="footer-about">
        <a class="logo" href="/" aria-label="${esc(site.name)}, home">${logo}<span>CRM Flow Lab</span></a>
        <p>${site.tagline}</p>
      </div>
      <nav aria-label="Services">
        <h2>Services</h2>
        <ul>
          <li><a href="/services#inquiries">Inquiries and instant replies</a></li>
          <li><a href="/services#booking">Booking and reminders</a></li>
          <li><a href="/services#missed-call-recovery">Missed-call recovery</a></li>
          <li><a href="/services#estimate-follow-up">Estimate follow-up</a></li>
          <li><a href="/services#job-updates">Job updates</a></li>
          <li><a href="/services#review-requests">Review requests</a></li>
          <li><a href="/services#past-customers">Past customers and seasonal reminders</a></li>
          <li><a href="/services#crm-pipeline">CRM pipeline and owner alerts</a></li>
          <li><a href="/services#pricing">Pricing</a></li>
        </ul>
      </nav>
      <nav aria-label="Company">
        <h2>Company</h2>
        <ul>
          <li><a href="${cta.href}">Free Lead-Leak Audit</a></li>
          <li><a href="/how-it-works">How it works and demo</a></li>
          <li><a href="/resources/">Resources</a></li>
          <li><a href="/about">About</a></li>
          <li><a href="/contact">Contact</a></li>
        </ul>
      </nav>
      <div>
        <h2>Contact</h2>
        <ul>
          <li><a href="mailto:${site.email}">${site.email}</a></li>
          ${site.phone ? `<li><a href="tel:${site.phone.e164}">${site.phone.display}</a></li>` : ''}
          <li>Mailing address: ${site.address.street}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}</li>
          ${[['linkedin', 'LinkedIn'], ['facebook', 'Facebook'], ['instagram', 'Instagram']].map(socialLink).filter(Boolean).join('\n          ')}
        </ul>
      </div>
    </div>
    <div class="wrap footer-legal">
      <p>© ${site.updated.slice(0, 4)} CRM Flow Lab</p>
      <ul><li><a href="/privacy-policy">Privacy policy</a></li><li><a href="/terms">Terms</a></li></ul>
    </div>
  </footer>`;

/** Keep hyphenated names on one line inside headings. */
const holdHyphens = (html) => html.replace(/<h([1-3])([^>]*)>([^<]*)<\/h\1>/g, (all, n, attrs, words) =>
  `<h${n}${attrs}>${words.replace(/\b(Lead-Leak|Text-Back|text-back|After-Hours|Missed-Call|missed-call|follow-up|Follow-Up)\b/g, '<span class="nb">$1</span>')}</h${n}>`);

export function render(page, assets) {
  const url = `${site.url}${page.path}`;
  const og = `${site.url}/images/og/${page.og ?? 'home'}.jpg`;
  const graph = [organization(), person(), website()];
  if (!page.noindex) graph.push(webPage(page));
  if (page.trail) graph.push(breadcrumbs(page.trail));
  graph.push(...(page.schema ?? []).filter(Boolean));

  return `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="utf-8" />
  <script>document.documentElement.classList.add('js');</script>
  <!-- Google tag (gtag.js) -->
  ${analytics}
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}" />
  ${page.noindex ? '<meta name="robots" content="noindex, follow" />' : `<link rel="canonical" href="${url}" />`}
  <meta name="theme-color" content="${site.themeColor}" />
  <meta property="og:type" content="${page.ogType ?? 'website'}" />
  <meta property="og:site_name" content="${esc(site.name)}" />
  <meta property="og:title" content="${esc(page.title)}" />
  <meta property="og:description" content="${esc(page.description)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${og}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${esc(page.ogAlt ?? page.h1)}" />
  <meta property="og:locale" content="en_US" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(page.title)}" />
  <meta name="twitter:description" content="${esc(page.description)}" />
  <meta name="twitter:image" content="${og}" />
  <meta name="twitter:image:alt" content="${esc(page.ogAlt ?? page.h1)}" />
  <link rel="icon" href="/favicon.ico" sizes="32x32" />
  <link rel="icon" href="/images/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
  <link rel="preload" href="/fonts/archivo-var.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/css/site.css?v=${assets.css}" />
  ${jsonLd(graph)}
</head>
<body${page.bodyClass ? ` class="${page.bodyClass}"` : ''}>
  <a class="skip" href="#main">Skip to content</a>
  ${header(page.path)}
  <main id="main">
  ${holdHyphens(page.body)}
  </main>
  ${footer()}
  <script defer src="/js/site.js?v=${assets.js}"></script>
</body>
</html>
`;
}
