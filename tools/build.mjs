/**
 * Writes the finished site to the repository root as plain static files.
 * Cloudflare Pages serves those files directly, so there is no build step on deploy.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, videos, cta, TODO } from './site.config.mjs';
import { render } from './lib/layout.mjs';
import { loadVideo, writeCaptions } from './lib/video.mjs';
import { plans, usd } from './lib/pricing.mjs';
import { stages } from './lib/stages.mjs';
import { esc } from './lib/html.mjs';
import home from './pages/home.mjs';
import how from './pages/how-it-works.mjs';
import services from './pages/services.mjs';
import audit from './pages/audit.mjs';
import about from './pages/about.mjs';
import contact from './pages/contact.mjs';
import resources, { guides } from './pages/resources.mjs';
import legal from './pages/legal.mjs';
import utility from './pages/utility.mjs';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hash = (file) => createHash('sha256').update(readFileSync(join(root, file))).digest('hex').slice(0, 10);

const clipsOnDisk = () => Object.fromEntries(Object.keys(videos).map((key) => [key, loadVideo(root, key)]));

export function pages() {
  const ctx = { clips: clipsOnDisk() };
  return [home, how, services, audit, about, contact, resources, legal, utility].flatMap((p) => p(ctx));
}

function sitemap(all, clips) {
  const video = (key) => {
    const v = videos[key];
    return `
    <video:video>
      <video:thumbnail_loc>${site.url}${clips[key].poster}</video:thumbnail_loc>
      <video:title>${esc(v.title)}</video:title>
      <video:description>${esc(v.description)}</video:description>
      <video:content_loc>${site.url}${clips[key].src}</video:content_loc>
      <video:duration>${Math.floor(clips[key].seconds)}</video:duration>
      <video:publication_date>${v.uploadDate}</video:publication_date>
    </video:video>`;
  };
  const rows = all.filter((p) => !p.noindex).map((p) => `  <url><loc>${site.url}${p.path}</loc><lastmod>${p.updated ?? site.updated}</lastmod>${(p.videos ?? []).map(video).join('')}${p.videos ? '\n  ' : ''}</url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${rows.join('\n')}\n</urlset>\n`;
}

function llms() {
  const u = site.url;
  const socials = Object.entries(site.social).filter(([, v]) => v && v !== TODO).map(([k, v]) => `- ${k[0].toUpperCase()}${k.slice(1)}: ${v}`);
  return `# ${site.name}

> ${site.description} It is founder-led by ${site.founder.name}.

## The system, in ten steps
${stages.map((st, i) => `${i + 1}. ${st.name}: ${st.what}`).join('\n')}

True emergencies are gas smells, carbon monoxide alarms, active flooding, and no heat or cooling with a vulnerable person at home. Direct messages are included where the platform supports it. Past customers are contacted only with their consent. Missed-call recovery is one step, not the whole service. Which steps a company gets depends on its plan.

## Services
- [Inquiry Capture & Instant Replies](${u}/services#inquiries): calls, texts, website inquiries and direct messages
- [Urgency Check, Booking & Reminders](${u}/services#booking)
- [Missed-Call Recovery](${u}/services#missed-call-recovery)
- [Estimate Follow-Up](${u}/services#estimate-follow-up)
- [Job Updates for the Customer](${u}/services#job-updates)
- [Review Requests](${u}/services#review-requests)
- [Past Customers & Seasonal Reminders](${u}/services#past-customers)
- [CRM Pipeline & Owner Alerts](${u}/services#crm-pipeline)

## What it does not do
- It does not handle emergencies with AI. Gas smells, carbon monoxide alarms, active flooding, and no heat or cooling with a vulnerable person at home are escalated immediately to a named human. The service does not contact 911.
- It does not answer live phone calls or run a call center
- It does not run ads, generate leads or sell leads
- It does not serve businesses outside HVAC and plumbing
- It does not guarantee leads, bookings or sales

## Who it serves
- Owners and managers of HVAC and plumbing companies in the ${site.areaServed}, especially those with crews in the field and no 24/7 dispatcher

## Main offer
- [Free Lead-Leak Audit](${u}${cta.href}): a free 30-minute video call that checks missed calls, response time, after-hours coverage, follow-up gaps and booking process, with a short written summary

## Pricing
${plans.map((p) => `- ${p.name}: ${p.from ? 'from ' : ''}${usd(p.month)} a month plus ${p.from ? 'from ' : ''}${usd(p.setup)} one-time setup. ${p.who} Included: ${stages.filter((st) => p.stages[st.id]).map((st) => st.name).join(', ')}. Not included: ${stages.filter((st) => !p.stages[st.id]).map((st) => st.name).join(', ') || 'nothing listed'}. ${p.extras.join('. ')}.`).join('\n')}
- Appointment reminders are included in every plan. Job updates for the customer are included in Business Automation and Multi-Location Automation, not in Essential Automation.
- Month to month with 30 days' notice. Carrier registration, phone provider charges and extra texts are passed on at cost.

## Key pages
- [Home](${u}/): the system in ten steps, plan prices and common questions
- [How it works and demo](${u}/how-it-works): the ten steps, a missed-call demo, an example conversation, owner alerts and escalation rules
- [Services](${u}/services): the eight services in detail
- [Pricing](${u}/services#pricing): what each plan includes
- [About](${u}/about): who runs the company and how it works
- [Contact](${u}/contact): message form, booking calendar, email and phone

## Guides
${guides.map((g) => `- [${g.title}](${u}/resources/${g.slug}): ${g.summary}`).join('\n')}

## Contact
- Email: ${site.email}
- Phone: ${site.phone.schema}
- Mailing address: ${site.address.street}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}, USA
${socials.join('\n')}

## Notes on accuracy
- Demonstrations on the site use sample companies and callers, not client results
- The home page describes our work for two clients, #1 Air Source LLC and Total Comfort Solutions Heating & Air Conditioning, in our own words. The site publishes no client testimonials or result figures

## Legal
- [Privacy policy](${u}/privacy-policy)
- [Terms](${u}/terms)
`;
}

export function build() {
  const clips = clipsOnDisk();
  for (const key of Object.keys(videos)) writeCaptions(root, key, clips[key]?.seconds);
  const all = pages();
  const assets = { css: hash('css/site.css'), js: hash('js/site.js') };
  for (const page of all) {
    const out = join(root, page.file);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, render(page, assets));
  }
  writeFileSync(join(root, 'sitemap.xml'), sitemap(all, clips));
  writeFileSync(join(root, 'llms.txt'), llms());
  return { count: all.length, clips };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { count, clips } = build();
  console.log(`Built ${count} pages.`);
  for (const [key, c] of Object.entries(clips)) {
    console.log(`${key} video: ${c.width}x${c.height}, ${c.seconds.toFixed(1)}s, ${(c.bytes / 1e6).toFixed(1)} MB${c.fastStart ? '' : ' (WARNING: not fast-start, run ffmpeg -movflags +faststart)'}${c.bytes > 25 * 1024 * 1024 ? ' (WARNING: over the 25 MB Cloudflare Pages file limit)' : ''}`);
  }
}
