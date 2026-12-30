/**
 * Browser checks against the real Cloudflare Pages runtime.
 * Starts two local servers: one with no lead destination, one that delivers to a local webhook.
 * Usage: npm run e2e   (set CHROMIUM_PATH to use an installed Chromium)
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { pages, root } from '../build.mjs';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const results = [];
const check = (name, ok, detail = '') => { results.push(ok); console.log(`${ok ? 'pass' : 'FAIL'}  ${name}${ok || !detail ? '' : `\n      ${detail}`}`); };

const received = [];
const hook = createServer((req, res) => {
  let raw = '';
  req.on('data', (c) => { raw += c; });
  req.on('end', () => { received.push(JSON.parse(raw)); res.end('{}'); });
}).listen(9911);

const serve = async (port, ...extra) => {
  const child = spawn(join(root, 'tools/node_modules/.bin/wrangler'), ['pages', 'dev', '.', '--port', String(port), '--inspector-port', String(port + 1000), '--compatibility-date=2026-01-01', ...extra],
    { cwd: root, stdio: 'ignore', detached: true, env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' } });
  for (let i = 0; i < 80; i += 1) {
    if (await fetch(`http://localhost:${port}/robots.txt`).then((r) => r.ok, () => false)) return child;
    await new Promise((r) => { setTimeout(r, 500); });
  }
  throw new Error(`Server on ${port} did not start`);
};
const servers = [await serve(8791), await serve(8792, '--binding', 'LEAD_WEBHOOK_URL=http://localhost:9911/hook')];
const [BASE, LIVE] = ['http://localhost:8791', 'http://localhost:8792'];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

const open = async (url, options = {}) => {
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, ...options });
  const page = await context.newPage();
  page.problems = [];
  await context.route(/googletagmanager|google-analytics/, (r) => r.abort());
  page.on('console', (m) => { if (m.type() === 'error' && m.location().url !== page.url() && !/ERR_FAILED|503|422/.test(m.text())) page.problems.push(m.text()); });
  page.on('pageerror', (e) => page.problems.push(String(e)));
  page.on('response', (r) => { if (r.status() === 404 && r.url() !== url) page.problems.push(`404 ${r.url()}`); });
  await page.goto(url, { waitUntil: 'load' });
  return page;
};
const done = (page) => page.context().close();

try {
  // Every page: status, console, broken images, overflow at each width, accessibility
  for (const p of pages()) {
    const path = p.path === '/404' ? '/not-a-page' : p.path;
    const page = await open(BASE + path, { reducedMotion: 'reduce' });
    const status = await page.evaluate(() => performance.getEntriesByType('navigation')[0].responseStatus);
    check(`${path} answers ${p.path === '/404' ? 404 : 200}`, status === (p.path === '/404' ? 404 : 200), String(status));
    const wide = [];
    for (const width of [320, 390, 768, 1024, 1366, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 0) wide.push(`${width}px by ${over}`);
    }
    check(`${path} has no sideways scroll from 320 to 1920`, !wide.length, wide.join(', '));
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => { setTimeout(r, 30); }); } });
    await page.waitForTimeout(200);
    const broken = await page.evaluate(() => [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src));
    check(`${path} images load`, !broken.length, broken.join(', '));
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
    await page.evaluate(axe);
    for (const width of [390, 1366]) {
      await page.setViewportSize({ width, height: 900 });
      const found = await page.evaluate(() => globalThis.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
      check(`${path} axe at ${width}px`, !found.violations.length, found.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target).join(' | ')}`).join('\n      '));
    }
    check(`${path} console is clean`, !page.problems.length, page.problems.join('\n      '));
    await done(page);
  }

  // Phone: menu, sticky button
  let page = await open(`${BASE}/`, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const menu = page.locator('.menu-btn');
  check('menu starts closed', !(await page.locator('#site-nav').isVisible()));
  await menu.click();
  check('menu opens and says so', (await page.locator('#site-nav').isVisible()) && (await menu.getAttribute('aria-expanded')) === 'true');
  await page.keyboard.press('Escape');
  check('Escape closes the menu and returns focus', !(await page.locator('#site-nav').isVisible()) && (await menu.evaluate((e) => e === document.activeElement)));
  check('a phone page never grows wider than the screen', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await done(page);

  // The call to action rides in the header at every width, and nothing else floats over the page
  for (const [width, height] of [[320, 640], [390, 844], [820, 1180], [900, 900], [1366, 900]]) {
    page = await open(`${BASE}/`, { viewport: { width, height } });
    await page.evaluate(() => scrollTo(0, 5200));
    await page.waitForTimeout(500);
    const state = await page.evaluate(() => {
      const header = document.querySelector('.site-header');
      const cta = [...header.querySelectorAll('a.btn')].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
      const menu = header.querySelector('.menu-btn').getBoundingClientRect();
      const floating = [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed').map((e) => e.className || e.tagName);
      return { cta: cta.length, inside: cta.every((r) => r.top >= 0 && r.bottom <= header.offsetHeight && r.left >= 0 && r.right <= innerWidth && r.height >= 44), clear: !menu.width || cta.every((r) => r.right <= menu.left), floating };
    });
    check(`${width}px: one audit button, inside the header, nothing floating over content`, state.cta === 1 && state.inside && state.clear && !state.floating.length, JSON.stringify(state));
    await done(page);
  }
  page = await open(`${BASE}/`, { viewport: { width: 390, height: 844 } });
  check('icon menu keeps its name for screen readers', (await page.locator('.menu-btn').textContent()).trim() === 'Menu');
  await done(page);

  // First paint: with the script blocked entirely, the hero phone already has its first messages
  page = await open(`${BASE}/`, { javaScriptEnabled: false });
  const first = await page.locator('#hero-flow .flow-list li').evaluateAll((all) => all.map((e) => e.textContent.trim().length > 0));
  check('hero example is in the HTML', first.length === 8 && first.every(Boolean));
  await done(page);
  const slow = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  await slow.route(/googletagmanager|google-analytics/, (r) => r.abort());
  await slow.route(/site\.js/, async (r) => { await new Promise((ok) => { setTimeout(ok, 2500); }); await r.continue(); });
  page = await slow.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'commit' });
  await page.waitForSelector('#hero-flow .flow-list li');
  const seen = [];
  for (let i = 0; i < 40; i += 1) {
    seen.push(await page.evaluate(() => [...document.querySelectorAll('#hero-flow .flow-list li')].every((e) => getComputedStyle(e).opacity === '1')));
    await page.waitForTimeout(80);
  }
  check('all eight steps of the hero example show from the first paint, while the page and a slow script load', seen.every(Boolean), seen.join());
  await slow.close();

  // Pipeline: the sample lead moves once and stops, and stays out of the way with reduced motion
  page = await open(`${BASE}/`);
  await page.locator('.pipe').scrollIntoViewIfNeeded();
  await page.waitForTimeout(6000);
  const lead = await page.evaluate(() => {
    const dot = document.querySelector('.pipe-flow span').getBoundingClientRect();
    const last = [...document.querySelectorAll('.pipe-col')].pop().getBoundingClientRect();
    return { rest: Math.abs(dot.left - last.left), running: document.querySelector('.pipe').getAnimations({ subtree: true }).filter((x) => x.playState === 'running' && x.animationName === 'walk').length };
  });
  check('sample lead walks to the last stage and stops', lead.rest < 6 && lead.running === 0, JSON.stringify(lead));
  await done(page);

  // Keyboard and motion
  page = await open(`${BASE}/`);
  await page.keyboard.press('Tab');
  check('first Tab reaches the skip link', (await page.evaluate(() => document.activeElement?.className)) === 'skip');
  check('example conversation can be replayed', await page.locator('#replay').isVisible());
  await page.waitForTimeout(9000);
  check('example conversation ends fully visible', await page.evaluate(() => [...document.querySelectorAll('#hero-flow .flow-list li')].every((e) => getComputedStyle(e).opacity === '1')));
  await page.locator('a[href="#system"]').first().click();
  await page.waitForTimeout(900);
  check('See the Ten Steps lands on the ten steps', await page.evaluate(() => { const y = document.getElementById('system').getBoundingClientRect().top; return y >= 0 && y < 200; }));
  await done(page);
  page = await open(`${BASE}/`, { reducedMotion: 'reduce' });
  check('reduced motion shows the whole conversation at once', (await page.evaluate(() => document.getElementById('hero-flow').getAnimations({ subtree: true }).length)) === 0 && !(await page.locator('#replay').isVisible()));
  await done(page);

  // Forms
  const fillAudit = async (p) => {
    await p.fill('#name', 'Pat Owner'); await p.fill('#company', 'Sample Heating'); await p.fill('#phone', '215-555-0142');
    await p.fill('#email', 'pat@example.com'); await p.selectOption('#trade', 'HVAC'); await p.selectOption('#call_volume', '50 to 150');
    await p.fill('#problem', 'Calls after 5 PM'); await p.check('#sms_consent');
  };
  page = await open(`${BASE}/free-lead-leak-audit`);
  await page.click('#audit-form button[type=submit]');
  check('empty form explains each missing field', (await page.locator('#audit-form .error:visible').count()) === 5);
  check('focus moves to the first problem', (await page.evaluate(() => document.activeElement?.id)) === 'name');
  await fillAudit(page); await page.waitForTimeout(1600);
  await page.click('#audit-form button[type=submit]');
  await page.locator('#audit-form .form-status').waitFor();
  const alt = await page.locator('#audit-form .form-status a').getAttribute('href');
  check('undelivered request is reported honestly, with an email fallback', !(await page.locator('#audit-form-success').isVisible()) && /^mailto:/.test(alt) && decodeURIComponent(alt).includes('Company: Sample Heating'), alt);
  check('answers are kept after a failure', (await page.inputValue('#company')) === 'Sample Heating');
  await done(page);

  page = await open(`${LIVE}/free-lead-leak-audit`);
  await fillAudit(page); await page.waitForTimeout(1600);
  await page.click('#audit-form button[type=submit]');
  await page.locator('#audit-form-success').waitFor();
  check('audit request is delivered and confirmed', received.at(-1)?.form === 'audit' && received.at(-1)?.sms_consent === true && received.at(-1)?.call_volume === '50 to 150', JSON.stringify(received.at(-1)));
  check('focus moves to the confirmation', (await page.evaluate(() => document.activeElement?.id)) === 'audit-form-success');
  const events = await page.evaluate(() => globalThis.dataLayer.map((e) => Array.from(e)).filter((e) => e[0] === 'event'));
  check('the lead is counted in analytics without personal details', events.some((e) => e[1] === 'generate_lead') && !/pat@|555-0142|Pat Owner/.test(JSON.stringify(events)), JSON.stringify(events));
  await done(page);

  page = await open(`${LIVE}/contact`);
  await page.fill('#name', 'Pat'); await page.fill('#email', 'pat@example.com'); await page.fill('#message', 'Hello'); await page.waitForTimeout(1600);
  await page.click('#contact-form button[type=submit]');
  await page.locator('#contact-form-success').waitFor();
  check('contact message is delivered and confirmed', received.at(-1)?.form === 'contact' && received.at(-1)?.message === 'Hello');
  await done(page);

  page = await open(`${LIVE}/contact`, { javaScriptEnabled: false });
  await page.fill('#name', 'No Script'); await page.fill('#email', 'ns@example.com'); await page.fill('#message', 'Hi');
  await page.click('#contact-form button[type=submit]');
  await page.waitForURL('**/thank-you');
  check('forms work without JavaScript', received.at(-1)?.name === 'No Script');
  await done(page);

  // Videos: every player on every page
  for (const [path, count] of [['/how-it-works', 1], ['/services', 0]]) {
    page = await open(BASE + path);
    check(`${path} has exactly ${count} video`, (await page.locator('video').count()) === count);
    for (let n = 0; n < count; n += 1) {
      await page.locator('video').nth(n).scrollIntoViewIfNeeded();
      const meta = await page.evaluate(async (i) => {
        const v = document.querySelectorAll('video')[i]; v.muted = true; await v.play();
        if (v.textTracks[0]) v.textTracks[0].mode = 'hidden';
        await new Promise((r) => { setTimeout(r, 1200); });
        const out = { key: v.dataset.video, t: v.currentTime, cues: v.textTracks[0]?.cues?.length, controls: v.controls, autoplay: v.autoplay, poster: v.poster, wide: v.videoWidth, track: `${v.textTracks[0]?.kind} ${v.textTracks[0]?.label}`, label: document.querySelectorAll('.video-label time')[i].lastChild.textContent, length: v.duration, preload: v.preload };
        v.pause();
        return out;
      }, n);
      check(`${path} ${meta.key} video plays with controls, one set of captions and a cover`, meta.t > 0 && meta.cues > 5 && meta.track === 'captions English' && meta.controls && !meta.autoplay && meta.wide === 1920 && Boolean(meta.poster) && meta.preload === 'metadata', JSON.stringify(meta));
      const whole = Math.floor(meta.length);
      check(`${path} length label matches the player`, meta.label === `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`, `${meta.label} ${meta.length}`);
    }
    await done(page);
  }

  // The home page film: loops muted, plays only on screen, and its controls never touch the captions
  for (const [w, h] of [[1366, 768], [1366, 900], [430, 932], [390, 844], [320, 640]]) {
    page = await open(`${BASE}/`, { viewport: { width: w, height: h }, hasTouch: w < 1000, isMobile: w < 1000 });
    const before = await page.evaluate(() => { const v = document.querySelector('video'); return v.paused && Boolean(v.poster) && v.preload === 'metadata'; });
    await page.locator('video').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('video').currentTime > 0.4, null, { timeout: 8000 });
    const f = await page.evaluate(() => {
      const v = document.querySelector('video'); const r = v.getBoundingClientRect(); const b = document.querySelector('.video-bar').getBoundingClientRect();
      const inside = [...document.querySelectorAll('.video-bar > *')].every((e) => { const x = e.getBoundingClientRect(); return x.left >= b.left && x.right <= b.right + 0.5 && x.height >= 44; });
      return { muted: v.muted, loop: v.loop, native: v.controls, ratio: Math.abs(r.width / r.height - 16 / 9) < 0.02, below: b.top >= r.bottom - 0.5, inside, side: document.documentElement.scrollWidth > innerWidth, fits: r.right <= innerWidth };
    });
    check(`${w}x${h} home film plays muted with its controls below the picture`, before && f.muted && f.loop && !f.native && f.ratio && f.below && f.inside && !f.side && f.fits, JSON.stringify({ before, ...f }));
    await page.locator('.vb-sound').click(); await page.waitForTimeout(500);
    const s = await page.evaluate(() => { const v = document.querySelector('video'); return { muted: v.muted, t: v.currentTime, playing: !v.paused, label: document.querySelector('.vb-sound').textContent }; });
    check(`${w}x${h} sound button starts the voice from the beginning`, !s.muted && s.playing && s.t < 1.5 && s.label === 'Mute', JSON.stringify(s));
    await done(page);
  }
  page = await open(`${BASE}/`);
  await page.locator('video').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('video').currentTime > 0.4);
  await page.evaluate(() => { document.querySelector('video').playbackRate = 16; });
  await page.waitForFunction(() => document.querySelector('video').currentTime > 50, null, { timeout: 20000 });
  await page.waitForFunction(() => { const v = document.querySelector('video'); return v.currentTime < 40 && !v.paused; }, null, { timeout: 20000 });
  check('home film loops', true);
  await page.evaluate(() => { document.querySelector('video').playbackRate = 1; scrollTo(0, 0); }); await page.waitForTimeout(500);
  check('home film pauses off screen', await page.evaluate(() => document.querySelector('video').paused));
  await page.locator('video').scrollIntoViewIfNeeded(); await page.waitForTimeout(700);
  check('home film carries on when back on screen', await page.evaluate(() => !document.querySelector('video').paused));
  await page.locator('.vb-play').click(); await page.waitForTimeout(200);
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
  await page.locator('video').scrollIntoViewIfNeeded(); await page.waitForTimeout(700);
  check('home film stays paused when the visitor paused it', await page.evaluate(() => document.querySelector('video').paused && document.querySelector('.vb-play').textContent === 'Play'));
  await done(page);
  page = await open(`${BASE}/`, { reducedMotion: 'reduce' });
  await page.locator('video').scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
  check('home film waits for a tap with reduced motion', await page.evaluate(() => document.querySelector('video').paused));
  await done(page);

  // Autoplay: muted, by itself, on every kind of screen, with a button for sound
  const screens = { laptop: [1366, 768], 'small laptop': [1366, 650], desktop: [1920, 1080], tablet: [820, 1180], phone: [390, 844], 'phone with browser bars': [390, 664] };
  for (const [name, [width, height]] of Object.entries(screens)) {
    for (const path of ['/how-it-works']) {
      const touch = width < 1000;
      page = await open(BASE + path, { viewport: { width, height }, hasTouch: touch, isMobile: touch });
      await page.locator('video').scrollIntoViewIfNeeded();
      await page.waitForTimeout(2600);
      const v = await page.evaluate(() => { const e = document.querySelector('video'); return { t: e.currentTime, playing: !e.paused, muted: e.muted, button: Boolean(document.querySelector('.sound-btn')?.offsetParent) }; });
      check(`${name} ${path} video starts by itself, muted, with a sound button`, v.playing && v.t > 0.3 && v.muted && v.button, JSON.stringify(v));
      await done(page);
    }
  }
  page = await open(`${BASE}/how-it-works`);
  check('the video waits until it is on screen', await page.evaluate(() => document.querySelector('video').paused));
  await page.locator('#demo').scrollIntoViewIfNeeded();
  await page.locator('video').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2500);
  await page.evaluate(() => scrollTo(0, 5000));
  await page.waitForTimeout(600);
  check('the video pauses when scrolled away', await page.evaluate(() => document.querySelector('video').paused));
  await page.locator('video').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  check('the video carries on when scrolled back', await page.evaluate(() => !document.querySelector('video').paused));
  await page.locator('.sound-btn').click();
  await page.waitForTimeout(400);
  const loud = await page.evaluate(() => { const e = document.querySelector('video'); return { t: e.currentTime, muted: e.muted, playing: !e.paused, button: Boolean(document.querySelector('.sound-btn').offsetParent) }; });
  check('Turn on sound restarts it with sound and the button goes away', !loud.muted && loud.playing && loud.t < 1.5 && !loud.button, JSON.stringify(loud));
  await page.evaluate(() => document.querySelector('video').pause());
  await page.evaluate(() => scrollTo(0, 5000)); await page.waitForTimeout(300);
  await page.locator('video').scrollIntoViewIfNeeded(); await page.waitForTimeout(700);
  check('a video the visitor paused stays paused', await page.evaluate(() => document.querySelector('video').paused));
  await done(page);
  // The end: back to the cover with a clear play button, and no restart by itself
  for (const path of ['/how-it-works']) {
    page = await open(BASE + path);
    await page.locator('video').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('video').currentTime > 0.5);
    await page.evaluate(() => { document.querySelector('video').playbackRate = 16; }); // the local server can't jump inside a file
    await page.waitForSelector('.play-btn:not([hidden])');
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(300);
    await page.locator('video').scrollIntoViewIfNeeded(); await page.waitForTimeout(700);
    const end = await page.evaluate(() => { const v = document.querySelector('video'); return { t: v.currentTime, still: v.paused, sound: Boolean(document.querySelector('.sound-btn').offsetParent) }; });
    check(`${path} video ends on its cover at 0:00 and waits`, end.t === 0 && end.still && !end.sound, JSON.stringify(end));
    await page.locator('.play-btn').click(); await page.waitForTimeout(500);
    check(`${path} play button plays it with sound`, await page.evaluate(() => { const v = document.querySelector('video'); return !v.paused && !v.muted && !document.querySelector('.play-btn').offsetParent; }));
    await done(page);
  }
  page = await open(`${BASE}/how-it-works`, { reducedMotion: 'reduce' });
  await page.locator('video').scrollIntoViewIfNeeded(); await page.waitForTimeout(1200);
  check('no autoplay for visitors who asked for less motion', await page.evaluate(() => document.querySelector('video').paused && !document.querySelector('.sound-btn') && Boolean(document.querySelector('.play-btn').offsetParent)));
  await done(page);

  // Arriving from another page lands on the section at once, below the header
  for (const [w, h] of [[1366, 768], [390, 844]]) {
    page = await open(`${BASE}/`, { viewport: { width: w, height: h } });
    await page.locator('a[href="/services#crm-pipeline"]').first().click();
    await page.waitForURL(/services#crm-pipeline/); await page.waitForLoadState(); await page.waitForTimeout(150);
    const top = await page.evaluate(() => document.getElementById('crm-pipeline-h').getBoundingClientRect().top - document.querySelector('.site-header').offsetHeight);
    check(`${w}px: the pipeline link lands on the pipeline section`, top > 0 && top < 160, String(top));
    await done(page);
  }

  // Phones: the whole short conversation is on the first screen, plans and FAQ start short
  page = await open(`${BASE}/`, { viewport: { width: 390, height: 844 } });
  const firstScreen = await page.evaluate(() => ({ top: document.getElementById('hero-flow').getBoundingClientRect().top, bottom: document.getElementById('hero-flow').getBoundingClientRect().bottom, button: document.querySelector('.hero .btn--primary').getBoundingClientRect().bottom }));
  check('phone: the whole hero example fits the first screen, under the button', firstScreen.bottom <= 844 && firstScreen.top >= firstScreen.button, JSON.stringify(firstScreen));
  check('phone: prices, setup fees and terms show without a tap', await page.evaluate(() => [...document.querySelectorAll('.plan-price, .plan-setup, .plan-extras, .plan-terms dd')].every((e) => e.offsetParent)));
  check('phone: stage details start closed', !(await page.locator('.plan-stages li:not(.has--limit) span').first().isVisible()));
  await page.locator('.plan-more').first().click();
  check('phone: one tap opens a plan', (await page.locator('.plan-stages li:not(.has--limit) span').first().isVisible()) && (await page.locator('.plan-more').first().getAttribute('aria-expanded')) === 'true');
  check('phone: six questions show, with the price one among them', (await page.locator('#faq details:visible').count()) === 6 && (await page.locator('#faq summary:visible', { hasText: 'How much does it cost?' }).count()) === 1);
  await page.locator('.faq-more').click();
  check('phone: one tap shows every question', (await page.locator('#faq details:visible').count()) === 18 && !(await page.locator('.faq-more').isVisible()));
  await done(page);
  page = await open(`${BASE}/free-lead-leak-audit`);
  const ax = await (await page.context().newCDPSession(page)).send('Accessibility.getFullAXTree');
  check('no form field is reported as wrong before it is used', !ax.nodes.some((x) => x.properties?.some((q) => q.name === 'invalid' && q.value.value !== 'false')));
  await done(page);

  // Old demos and audits for other trades: gone, and sent to the home page
  for (const old of ['/work/aurelia-dental-studio/', '/work/aurelia-smile-funnel/', '/audits/index.json', '/audits/0421d93cc3-sutton-dental.pdf']) {
    const r = await fetch(BASE + old, { redirect: 'manual' });
    check(`${old} redirects home`, r.status === 301 && new URL(r.headers.get('location')).pathname === '/', `${r.status} ${r.headers.get('location')}`);
  }

  // Calendar: nothing loads from the booking service until someone scrolls to it
  page = await open(`${BASE}/free-lead-leak-audit`);
  const calls = [];
  await page.context().route(/cal\.com/, (r) => { calls.push(r.request().url()); return r.fulfill({ contentType: 'text/javascript', body: 'window.calLoaded = true;' }); });
  await page.waitForTimeout(500);
  check('calendar does not load before it is needed', calls.length === 0, calls.join());
  const held = await page.evaluate(() => document.querySelector('.booking').offsetHeight);
  check('calendar says it is loading', /Loading open times\.\.\./.test(await page.locator('.booking-wait [role=status]').textContent()));
  check('calendar keeps its place while it waits', held >= 570 && await page.locator('.booking-wait .sk').count() === 1, String(held));
  await page.locator('#book').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => window.calLoaded === true);
  const queued = await page.evaluate(() => window.Cal.ns.book.q.map((c) => c[0]));
  check('calendar loads on scroll with the right setup', calls.some((u) => u.endsWith('/embed/embed.js')) && ['init', 'inline', 'ui', 'on'].every((c) => queued.includes(c)), queued.join());
  await done(page);
} finally {
  await browser.close();
  servers.forEach((s) => { try { process.kill(-s.pid); } catch { /* already stopped */ } });
  hook.close();
}
const failed = results.filter((r) => !r).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
