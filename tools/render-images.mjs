/** Renders every brand image (share cards, video covers, icons) from HTML, so they stay in step with the site design. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { pages, root } from './build.mjs';
import { site } from './site.config.mjs';
import * as ui from './lib/mockups.mjs';
import { stages } from './lib/stages.mjs';
import { esc } from './lib/html.mjs';

const css = readFileSync(join(root, 'css/site.css'), 'utf8')
  .replace(/url\("\/fonts\/archivo-var\.woff2"\)/, `url(data:font/woff2;base64,${readFileSync(join(root, 'fonts/archivo-var.woff2')).toString('base64')})`);
const mark = readFileSync(join(root, 'images/favicon.svg'), 'utf8');
const doc = (w, h, extra, body) => `<!DOCTYPE html><html lang="en-US"><meta charset="utf-8"><style>${css}
html,body{width:${w}px;height:${h}px;overflow:hidden;background:#0a1b30;color:#fff}
.brand{display:flex;align-items:center;gap:16px;font-weight:800;font-stretch:110%;font-size:32px;letter-spacing:-.02em}
.brand svg{width:52px;height:52px}
${extra}</style><body>${body}</body></html>`;
const brand = `<div class="brand">${mark}<span>${site.name}</span></div>`;

const card = (title) => doc(1200, 630, `
.card{display:grid;grid-template-columns:1fr 330px;gap:56px;height:630px;padding:64px 64px 0}
.copy{display:flex;flex-direction:column;justify-content:space-between;padding-bottom:60px}
.copy h1{font-size:${title.length > 62 ? 52 : 62}px;line-height:1.05;text-wrap:balance}
.copy p{font-size:25px;line-height:1.35;color:#b9c7d8;text-wrap:balance}
.phone{width:330px;zoom:1.02}`,
`<div class="card"><div class="copy">${brand}<h1>${esc(title)}</h1><p>The follow-up system for HVAC and plumbing companies</p></div>${ui.phone(ui.heroThread, { label: 'Example' })}</div>`);

const coverWide = doc(1280, 720, `
.cover{display:grid;grid-template-columns:1fr 372px;gap:64px;align-items:center;height:720px;padding:0 110px 0 72px}
h1{font-size:78px;line-height:1.02;margin-top:40px}
p.sub{margin-top:26px;font-size:30px;line-height:1.35;color:#b9c7d8}
.phone{width:372px;zoom:1.25}`,
`<div class="cover"><div>${brand}<h1>You miss a call. Then what?</h1><p class="sub">The short demo: one missed call</p></div>${ui.phone(ui.heroThread.slice(0, 2), { label: 'Example' })}</div>`);

const coverSystem = doc(1280, 720, `
.cover{display:grid;grid-template-columns:1fr 560px;gap:56px;align-items:center;height:720px;padding:0 64px}
h1{font-size:64px;line-height:1.03;margin-top:36px}
ol{display:grid;grid-template-columns:1fr 1fr;gap:1px;list-style:none;counter-reset:c;background:#cfd8e2;color:#0a1b30;border-radius:6px;overflow:hidden}
li{counter-increment:c;background:#fff;padding:22px 22px 24px;font-size:25px;font-weight:700;line-height:1.2;min-height:112px}
li::before{content:counter(c);display:grid;place-items:center;width:34px;height:34px;margin-bottom:10px;border-radius:50%;background:#ff6a13;font-size:19px}`,
`<div class="cover"><div>${brand}<h1>First call to <span class="nb">five-star</span> review</h1></div><ol>${stages.map((s) => `<li>${s.name}</li>`).join('')}</ol></div>`);

const coverTall = doc(720, 1280, `
.cover{display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;height:1280px;padding:64px 56px}
h1{font-size:76px;line-height:1.03}
.phone{width:352px;margin:0 auto;zoom:1.35}
.ticket{align-self:flex-end;width:300px;zoom:1.25}`,
`<div class="cover">${brand}<h1>You miss a call. Then what?</h1>${ui.phone(ui.heroThread.slice(0, 2), { label: 'Example' })}<p style="font-size:34px;color:#b9c7d8">The short demo</p></div>`);

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const shoot = async (w, h, html, file, type = 'jpeg') => {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(root, file), type, ...(type === 'jpeg' ? { quality: 84 } : {}) });
  await page.close();
};

mkdirSync(join(root, 'images/og'), { recursive: true });
mkdirSync(join(root, 'images/video'), { recursive: true });
const seen = new Set();
for (const p of pages()) {
  const key = p.og ?? 'home';
  if (seen.has(key)) continue;
  seen.add(key);
  await shoot(1200, 630, card(p.h1), `images/og/${key}.jpg`);
}
await shoot(1280, 720, coverWide, 'images/video/missed-call-recovery-demo-poster.jpg');
const coverServices = doc(1280, 720, `
.cover{display:grid;grid-template-columns:1fr 520px;gap:56px;align-items:center;height:720px;padding:0 64px}
h1{font-size:64px;line-height:1.04;margin-top:36px}
ol{list-style:none;counter-reset:c;background:#fff;color:#0a1b30;border-radius:6px;overflow:hidden}
li{counter-increment:c;display:flex;align-items:center;gap:20px;padding:24px 26px;font-size:28px;font-weight:700;line-height:1.2}
li+li{border-top:1px solid #cfd8e2}
li::before{content:counter(c);flex:none;display:grid;place-items:center;width:42px;height:42px;border:3px solid #0a1b30;font-size:22px}`,
`<div class="cover"><div>${brand}<h1>Four places jobs slip away</h1></div><ol><li>The missed call</li><li>The slow reply</li><li>The forgotten estimate</li><li>The review nobody asked for</li></ol></div>`);
await shoot(1280, 720, coverSystem, 'images/video/full-system-cover.jpg');
await shoot(1280, 720, coverServices, 'images/video/crm-flow-lab-services-poster.jpg');
await shoot(720, 1280, coverTall, 'images/video/missed-call-recovery-demo-poster-vertical.jpg');

const icon = (size, file, pad = 0) => shoot(size, size, `<!DOCTYPE html><style>html,body{margin:0;background:#ff6a13}svg{display:block;width:${size - pad * 2}px;height:${size - pad * 2}px;margin:${pad}px}</style>${mark}`, file, 'png');
await icon(512, 'images/icon-512.png');
await icon(192, 'images/icon-192.png');
await icon(180, 'apple-touch-icon.png');
await icon(32, 'images/favicon-32.png');
await browser.close();

// favicon.ico: a single 32px PNG inside an ICO container
const png = readFileSync(join(root, 'images/favicon-32.png'));
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head[6] = 32; head[7] = 32;
head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
writeFileSync(join(root, 'favicon.ico'), Buffer.concat([head, png]));
console.log(`Rendered ${seen.size} share cards, 4 video covers and 5 icons.`);
