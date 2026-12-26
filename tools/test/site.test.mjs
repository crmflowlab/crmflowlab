import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pages, root, build } from '../build.mjs';
import { site, video, TODO } from '../site.config.mjs';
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

test('the demo appears on Home and How it works, with transcript and captions', () => {
  const vtt = readFileSync(join(root, video.captions), 'utf8');
  assert.match(vtt, /^WEBVTT\n/);
  for (const line of video.transcript) assert.ok(vtt.includes(line));
  const supplied = existsSync(join(root, video.file));
  for (const path of ['/', '/how-it-works']) {
    const h = html.get(path);
    for (const line of video.transcript) assert.ok(body(h).includes(line), `${path}: ${line}`);
    assert.ok(h.includes('not a client result'), 'demo must be labeled');
    assert.equal(h.includes('<video'), supplied);
    assert.equal(graph(h).some((n) => n['@type'] === 'VideoObject'), supplied, 'schema must only describe a video that exists');
    assert.ok(!/<video[^>]*autoplay/.test(h));
  }
});

test('no banned names, old positioning or unsupported claims', () => {
  const files = [...html.values(), readFileSync(join(root, 'llms.txt'), 'utf8'), readFileSync(join(root, 'js/site.js'), 'utf8')];
  const banned = /gohighlevel|highlevel|\bGHL\b|leadconnector|msgsndr|dental|dentist|med ?spa|medspa|\bclinics\b|\bpatients\b|50\+|years of experience|testimonial from|10x|#1 /i;
  for (const f of files) assert.doesNotMatch(f, banned);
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
  for (const [, u] of llms.matchAll(/\]\((https:\/\/www\.crmflowlab\.com[^)]+)\)/g)) assert.ok(urls.includes(u), u);
});

test('no secrets or generator leftovers in public files', () => {
  for (const [path, h] of html) assert.doesNotMatch(h, /undefined|\[object Object\]|re_[A-Za-z0-9]{12}|sk_live|RESEND_API_KEY/, path);
  for (const f of readdirSync(join(root, 'js'))) assert.doesNotMatch(readFileSync(join(root, 'js', f), 'utf8'), /api[_-]?key/i);
});
