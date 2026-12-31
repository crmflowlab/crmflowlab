import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pages, root, build } from '../build.mjs';
import { site, videos, TODO } from '../site.config.mjs';
import { loadVideo, spokenLines } from '../lib/video.mjs';
import { plans, usd } from '../lib/pricing.mjs';
import { stages } from '../lib/stages.mjs';
import { text } from '../lib/html.mjs';

build();
const all = pages();
const html = new Map(all.map((p) => [p.path, readFileSync(join(root, p.file), 'utf8')]));
const graph = (h) => JSON.parse(h.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
const body = (h) => text(h.slice(h.indexOf('<main'), h.indexOf('</footer>')).replace(/<script.*?<\/script>/gs, ''));

test('every page has a unique title and description of a sensible length', () => {
  const titles = new Set(all.map((p) => p.title));
  const descriptions = new Set(all.map((p) => p.description));
  assert.equal(titles.size, all.length);
  assert.equal(descriptions.size, all.length);
  for (const p of all) {
    assert.ok(p.title.length <= 60, `${p.path} title is ${p.title.length} characters`);
    if (!p.noindex) assert.ok(p.description.length >= 110 && p.description.length <= 160, `${p.path} description is ${p.description.length} characters`);
  }
});

test('every page has one H1 and no skipped heading levels', () => {
  for (const [path, h] of html) {
    const levels = [...h.slice(h.indexOf('<main')).matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]));
    assert.equal(levels.filter((l) => l === 1).length, 1, path);
    assert.equal(levels[0], 1, `${path} starts with h${levels[0]}`);
    levels.reduce((a, b) => { assert.ok(b - a <= 1, `${path} jumps from h${a} to h${b}`); return b; });
  }
});

test('canonical, social tags and share images are right', () => {
  for (const p of all) {
    const h = html.get(p.path);
    if (p.noindex) assert.match(h, /name="robots" content="noindex/);
    else assert.ok(h.includes(`<link rel="canonical" href="${site.url}${p.path}" />`), p.path);
    const og = h.match(/property="og:image" content="([^"]+)"/)[1].replace(site.url, '');
    assert.ok(existsSync(join(root, og)), `${og} is missing`);
    assert.ok(h.includes('name="twitter:card" content="summary_large_image"'));
    assert.ok(h.includes(site.analyticsId), `${p.path} lost its analytics tag`);
  }
});

test('internal links, anchors and files all resolve', () => {
  const known = new Map(all.map((p) => [p.path, html.get(p.path)]));
  for (const [path, h] of html) {
    for (const [, attr, url] of h.matchAll(/\b(href|src|poster|action)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:)/.test(url)) continue;
      const [file, hash] = url.replace(/\?.*?(?=#|$)/, '').split('#');
      const target = file || path;
      if (attr === 'action') { assert.ok(existsSync(join(root, `functions${target}.js`)), target); continue; }
      const page = known.get(target);
      if (page) { if (hash) assert.ok(page.includes(`id="${hash}"`), `${path} links to missing ${url}`); } else assert.ok(existsSync(join(root, target)), `${path} links to missing ${url}`);
    }
  }
});

test('ids are unique and every form field has a label', () => {
  for (const [path, h] of html) {
    const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${path} has a duplicate id`);
    for (const [, id] of h.matchAll(/<(?:input|select|textarea)(?![^>]*type="hidden")[^>]*\sid="([^"]+)"/g)) assert.ok(h.includes(`<label for="${id}"`), `${path} #${id}`);
  }
});

test('structured data parses and FAQ answers match the visible page exactly', () => {
  for (const [path, h] of html) {
    const nodes = graph(h);
    const visible = body(h);
    assert.ok(nodes.some((n) => n['@type'] === 'Organization'));
    assert.ok(!JSON.stringify(nodes).includes(TODO), `${path} leaks a placeholder`);
    assert.ok(!/AggregateRating|"Review"/.test(JSON.stringify(nodes)));
    for (const q of nodes.filter((n) => n['@type'] === 'FAQPage').flatMap((n) => n.mainEntity)) {
      assert.ok(visible.includes(q.name), `${path}: question not visible: ${q.name}`);
      assert.ok(visible.includes(q.acceptedAnswer.text), `${path}: answer differs: ${q.name}`);
    }
    for (const a of nodes.filter((n) => n['@type'] === 'Article')) assert.ok(visible.includes(a.headline));
  }
});

test('every video is embedded with controls, cover, captions and matching schema', () => {
  const where = { demo: ['/how-it-works'], whole: ['/'] };
  for (const [key, paths] of Object.entries(where)) {
    const clip = loadVideo(root, key);
    assert.ok(clip && clip.fastStart && clip.bytes < 25 * 1024 * 1024, `${key} video must exist, start fast and fit the hosting limit`);
    const vtt = videos[key].captions ? readFileSync(join(root, videos[key].captions), 'utf8') : '';
    for (const path of paths) assert.equal((html.get(path).match(/<track /g) ?? []).length, vtt ? 1 : 0, `${path} caption tracks`);
    if (vtt) {
      assert.match(vtt, /^WEBVTT\n/);
      const last = vtt.match(/--> (\d+):(\d+):([\d.]+)/g).pop().match(/(\d+):(\d+):([\d.]+)/);
      assert.ok(Number(last[2]) * 60 + Number(last[3]) <= clip.seconds, `${key} captions run past the video`);
      for (const line of spokenLines(key)) assert.ok(vtt.includes(line), line);
    }
    for (const path of paths) {
      const h = html.get(path);
      assert.match(h, new RegExp(`<video[^>]*data-video="${key}"[^>]*controls`));
      assert.ok(!/<video[^>]*autoplay/.test(h));
      assert.ok(existsSync(join(root, videos[key].posterWide)));
      // Files are cached for 30 days: an address without a version mark would keep showing the old one
      assert.ok(!/(videos\/|images\/video\/)[\w-]+\.(mp4|jpg)(?!\?v=)/.test(h), `${path} has a video or cover address without a version`);
      assert.ok(!h.includes('class="transcript"'), `${path} shows a video script`);
      if (videos[key].note) assert.match(body(h), /[Nn]ot (a )?client result/);
      const node = graph(h).find((n) => n['@type'] === 'VideoObject' && n.contentUrl === `${site.url}${clip.src}`);
      assert.ok(node, `${path}: no schema for the ${key} video`);
      assert.ok(body(h).includes(videos[key].label), `${path}: the ${key} video has no visible label`);
      const s = Math.floor(clip.seconds); // players round down
      assert.equal(node.duration, `PT${s >= 60 ? `${Math.floor(s / 60)}M` : ''}${s % 60}S`);
    }
  }
});

test('the price answer covers every plan, and the call length is the same everywhere', () => {
  for (const path of ['/']) {
    const answer = graph(html.get(path)).find((n) => n['@type'] === 'FAQPage').mainEntity.find((q) => /How much/.test(q.name)).acceptedAnswer.text;
    for (const p of plans) for (const part of [p.name, usd(p.month), usd(p.setup)]) assert.ok(answer.includes(part), `${path}: ${part}`);
  }
  for (const [path, h] of html) assert.ok(!/\b(15|45)[- ]min/i.test(h), `${path} mentions another call length`);
  for (const path of ['/', '/services', '/how-it-works', '/about', '/terms', '/contact', '/free-lead-leak-audit']) assert.match(body(html.get(path)), /30-minute/);
});

test('the About page names the founder and says where the business is run from', () => {
  const about = body(html.get('/about'));
  for (const part of [site.founder.name, site.founder.role, 'Lahore, Pakistan', site.phone.display, site.address.street]) assert.ok(about.includes(part), part);
  assert.match(html.get('/about'), new RegExp(`<img src="${site.founder.photo}"`));
});

test('published prices match in the page, the structured data and llms.txt', () => {
  const h = html.get('/services');
  const visible = body(h);
  const offers = graph(h).find((n) => n['@type'] === 'OfferCatalog').itemListElement;
  const llms = readFileSync(join(root, 'llms.txt'), 'utf8');
  plans.forEach((p, i) => {
    for (const amount of [p.month, p.setup]) { assert.ok(visible.includes(usd(amount)), usd(amount)); assert.ok(llms.includes(usd(amount))); }
    assert.equal(offers[i].name, p.name);
    assert.deepEqual(offers[i].priceSpecification.map((s) => s.price ?? s.minPrice), [p.month, p.setup]);
  });
});

test('the home page explains all ten steps, and every plan says where it stands on each', () => {
  const h = html.get('/');
  const cards = [...h.matchAll(/<li id="stage-([\w-]+)">/g)].map((m) => m[1]);
  assert.deepEqual(cards, ['capture', 'reply', 'triage', 'book', 'missed', 'estimates', 'updates', 'reviews', 'reactivation', 'pipeline']);
  for (const path of ['/', '/services']) {
    const page = html.get(path);
    assert.equal((page.match(/<li class="(has|hasnt|has has--limit)">/g) ?? []).length, plans.length * stages.length, path);
    assert.match(body(page), /don’t guarantee more booked jobs/);
  }
});

test('the whole-system film is on the home page only, and the missed-call video says it is one step of ten', () => {
  const h = html.get('/');
  for (const [path, page] of html) {
    assert.equal((page.match(/<video/g) ?? []).length, ['/', '/how-it-works'].includes(path) ? 1 : 0, path);
    assert.ok(!page.includes('/#demo'), path);
  }
  assert.match(h, /<video[^>]*data-video="whole"[^>]*controls muted loop playsinline preload="metadata"/);
  const order = ['id="system"', 'id="video"', 'id="pricing"'].map((x) => h.indexOf(x));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  const film = graph(h).find((n) => n['@type'] === 'VideoObject');
  assert.equal(film.duration, 'PT57S');
  assert.match(body(html.get('/how-it-works')), /shows step 5 only, not the whole system/);
  assert.match(h, /href="#system"[^>]*>See the Ten Steps/);
  for (const [path, page] of html) assert.doesNotMatch(page, /five-star/i, path);
});

test('reminders are in every plan, job updates only from Business up, and every page agrees', () => {
  assert.ok(plans.every((p) => /reminder/.test(p.stages.book)));
  assert.deepEqual(plans.map((p) => Boolean(p.stages.updates)), [false, true, true]);
  for (const path of ['/', '/services']) {
    const cards = [...html.get(path).matchAll(/<ul class="plan-stages"[^>]*>(.*?)<\/ul>/gs)].map((m) => text(m[1]));
    assert.equal(cards.length, 3);
    cards.forEach((c, i) => {
      assert.match(c, /a reminder before the visit/, path);
      assert.equal(/Job updates for the customer ?Not included/.test(c), i === 0, `${path} plan ${i}`);
    });
  }
  assert.match(body(html.get('/')), /reminders are included in every plan\. Job updates are part of Business Automation and Multi-Location Automation/);
  assert.match(body(html.get('/services')), /Job updates are part of the Business Automation and Multi-Location Automation plans/);
});

test('the FAQ and the plans say the same thing about price', () => {
  for (const path of ['/', '/services']) assert.match(body(html.get(path)), /in writing after the audit, before you commit to anything/, path);
  assert.match(body(html.get('/')), /no long contract, and we confirm your exact price in writing after the audit/);
});

test('every service in the footer has its own section on the services page', () => {
  const footer = html.get('/').split('<footer')[1];
  const ids = [...footer.matchAll(/href="\/services#([\w-]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 6);
  for (const id of ids) assert.match(html.get('/services'), new RegExp(`<section[^>]*id="${id}"`));
});

test('the calendar is on the audit and contact pages, with a plain link as backup', () => {
  for (const path of ['/free-lead-leak-audit', '/contact']) {
    const h = html.get(path);
    assert.match(h, /id="book"/);
    assert.match(h, /data-cal="[\w-]+\/[\w-]+"/);
    assert.ok(h.includes(`href="${site.bookingUrl}"`));
  }
});

test('no placeholders are visible to the public', () => {
  for (const [path, h] of html) assert.doesNotMatch(h, /\[Placeholder|coming soon/i, path);
});

test('no banned names, old positioning or unsupported claims', () => {
  const files = [...html.values(), readFileSync(join(root, 'llms.txt'), 'utf8'), readFileSync(join(root, 'js/site.js'), 'utf8')];
  const banned = /confirmed in your quote|lead follow-up|lead recovery|follow-up system|home[- ]service|gohighlevel|highlevel|\bGHL\b|leadconnector|msgsndr|dental|dentist|med ?spa|medspa|\bclinics\b|\bpatients\b|50\+|years of experience|testimonial from|10x|#1 (?!Air Source)/i;
  for (const f of files) assert.doesNotMatch(f, banned);
});

test('client work is described in our own words, with no quote, rating or result figure', () => {
  const section = html.get('/').match(/<section[^>]*id="client-work"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(section, /href="\/free-lead-leak-audit"/);
  assert.doesNotMatch(section, /<blockquote|“|%|\$|revenue/i);
  for (const [path, h] of html) assert.doesNotMatch(h, /"@type":\s*"(Review|AggregateRating)"/, path);
});

test('emergency rules are on the pages that need them', () => {
  for (const path of ['/', '/how-it-works']) {
    const visible = body(html.get(path));
    for (const word of ['Gas smell', 'Carbon monoxide alarm', 'Active flooding', 'vulnerable person', '911', 'named']) assert.ok(visible.includes(word), `${path}: ${word}`);
  }
});

test('sitemap, robots and llms.txt list the right pages', () => {
  const map = readFileSync(join(root, 'sitemap.xml'), 'utf8');
  const urls = [...map.matchAll(/<loc>([^<]+)</g)].map((m) => m[1]);
  assert.deepEqual(urls.sort(), all.filter((p) => !p.noindex).map((p) => site.url + p.path).sort());
  assert.match(readFileSync(join(root, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/www\.crmflowlab\.com\/sitemap\.xml/);
  const llms = readFileSync(join(root, 'llms.txt'), 'utf8');
  for (const [, u] of llms.matchAll(/\]\((https:\/\/www\.crmflowlab\.com[^)]+)\)/g)) {
    const [page, hash] = u.split('#');
    assert.ok(urls.includes(page), u);
    if (hash) assert.ok(html.get(page.replace(site.url, '')).includes(`id="${hash}"`), u);
  }
  for (const key of ['demo', 'whole']) assert.ok(map.includes(`<video:content_loc>${site.url}${loadVideo(root, key).src}</video:content_loc>`), key);
});

test('no secrets or generator leftovers in public files', () => {
  for (const [path, h] of html) assert.doesNotMatch(h, /undefined|\[object Object\]|re_[A-Za-z0-9]{12}|sk_live|RESEND_API_KEY/, path);
  for (const f of readdirSync(join(root, 'js'))) assert.doesNotMatch(readFileSync(join(root, 'js', f), 'utf8'), /api[_-]?key/i);
});
