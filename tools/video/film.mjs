/**
 * Films the demo and services videos from the same mockups the pages use.
 * Usage: node video/film.mjs <demo|services> <work folder> [--stills t1,t2,...]
 */
import { spawn } from 'node:child_process';
import { readFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { root } from '../build.mjs';
import * as ui from '../lib/mockups.mjs';

const [name, work, flag, list] = process.argv.slice(2);
const FPS = 30;
const { seconds, cues } = JSON.parse(readFileSync(join(root, 'tools/video/timings.json'), 'utf8'))[name];
const at = (i) => cues[i].start;
const end = (i) => cues[i].end;
const END = seconds;

const css = readFileSync(join(root, 'css/site.css'), 'utf8')
  .replace(/url\("\/fonts\/archivo-var\.woff2"\)/, `url(data:font/woff2;base64,${readFileSync(join(root, 'fonts/archivo-var.woff2')).toString('base64')})`);
const mark = readFileSync(join(root, 'images/favicon.svg'), 'utf8');

/** One thing on screen between two moments. */
const show = (from, to, style, html, fx = 'up') => `<div class="k" data-in="${from}" data-out="${to}" data-fx="${fx}" style="${style}">${html}</div>`;
const left = (from, to, html, top = 300, size = 104) => show(from, to, `left:120px;top:${top}px;width:900px;font-size:${size}px`, `<p class="big">${html}</p>`);
const scaled = (from, to, x, y, w, zoom, html, fx) => show(from, to, `left:${x}px;top:${y}px;width:${w}px`, `<div style="width:${w / zoom}px;zoom:${zoom}">${html}</div>`, fx);

const phoneShell = (from, to, inner, fx = 'cut') => show(from, to, 'left:1190px;top:110px;width:500px', `<div class="device"><div class="screen">${inner}</div></div>`, fx);
const bar = (title, sub) => `<div class="phone-bar"><span class="phone-avatar">S</span><span class="phone-name">${title}<small>${sub}</small></span></div>`;
const msg = (t, who, text) => (who === 'event'
  ? `<li class="msg msg--event m" data-in="${t}">${ui.ICON.missed}<span>${text}</span><time>2:14 PM</time></li>`
  : `<li class="msg msg--${who} m" data-in="${t}"><p>${text}</p></li>`);

/** The homeowner's keyboard: types `text` between two moments, then slides away. */
const keyboard = (from, sent, away, text) => `<div class="compose" data-from="${from}" data-sent="${sent}" data-text="${text}"><span></span></div>
  <div class="keys" data-away="${away}"><div>${['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((row) => `<p>${[...row].map((k) => `<b>${k}</b>`).join('')}</p>`).join('')}<p><b class="wide">123</b><b class="space">space</b><b class="wide">return</b></p></div></div>`;

const endCard = (from, line1, askFrom) => [
  show(from, END, 'inset:0;background:#0a1b30', '', 'fade'),
  show(from, END, 'left:120px;top:220px;width:1500px', `<div class="brand brand--xl">${mark}<span>CRM Flow Lab</span></div>`),
  show(from + 0.15, END, 'left:120px;top:410px;width:1650px;font-size:128px', `<p class="big">${line1}</p>`),
  show(askFrom, END, 'left:120px;top:740px', '<span class="pill">crmflowlab.com</span>'),
].join('');

const films = {
  demo: () => {
    const ask = (at(10) + end(10)) / 2 - at(10);
    const q = at(10) + 0.1;
    const offer = at(10) + ask * 0.92;
    const booked = at(10) + ask * 1.55;
    const textAt = at(7) + 1.6; // "within seconds"
    const threadTo = at(11) - 0.2;
    return [
      // Crew busy, phone ringing
      left(-1, at(3) - 0.15, 'Your crew is<br>on a job.', 150),
      show(at(0) + 0.5, at(3) - 0.15, 'left:120px;top:470px;width:820px', `<ul class="board">
        <li><b>Mike</b><span>On a roof until 3:30</span></li><li><b>Dana</b><span>With a customer</span></li><li><b>Office</b><span>On another line</span></li></ul>`),
      phoneShell(-1, at(2) + 0.25, `<div class="call"><p>Incoming call</p><strong>(215) 555-0142</strong><div class="ring"><i></i><i></i><i></i><svg viewBox="0 0 120 120"><rect width="120" height="120" rx="36" fill="#FF6A13"/><path d="M42 30l12 20-9 8c4 10 10 16 20 20l8-9 19 12c0 10-8 17-17 16C52 94 27 69 24 46c-1-9 7-17 18-16z" fill="#0A1B30"/></svg></div><div class="call-btns"><span class="no">Decline</span><span class="yes">Answer</span></div></div>`, 'cut'),
      phoneShell(at(2) + 0.25, at(4) - 0.15, `<div class="call call--missed"><p>Missed call</p><strong>(215) 555-0142</strong><div class="big-missed">${ui.ICON.missed}</div><p>2:14 PM</p></div>`, 'cut'),
      left(at(3) - 0.05, at(4) - 0.15, 'What happens<br>next?', 380),
      // The next company
      left(at(4) - 0.1, at(5) - 0.1, 'Most people<br>don’t wait for voicemail.', 340),
      left(at(5), at(6) - 0.23, 'They call the<br>next company.', 380),
      phoneShell(at(4) - 0.15, at(6) - 0.1, `<div class="search"><p class="search-q">plumber near me</p>
        <div class="hit"><b>Your company</b><span class="out">Called. No answer.</span></div>
        <div class="hit hit--next"><b>Another plumber</b><span class="k2" data-in="${at(5) + 0.35}">Calling now</span></div>
        <div class="hit"><b>A third plumber</b><span>Open now</span></div></div>`, 'cut'),
      // Beat
      show(at(6) - 0.1, at(7) - 0.15, 'left:120px;top:400px;width:1700px;font-size:190px;color:#ff6a13', '<p class="big">Now watch this.</p>', 'cut'),
      // Text back
      left(at(7), at(8) - 0.1, 'The call is missed.<br>Within seconds, they get a text.', 260, 96),
      show(at(8) - 0.05, at(9) - 0.1, 'left:120px;top:290px;width:900px', '<p class="quote">Sorry we missed your call. Is this an emergency, or can we book you in?</p>'),
      left(at(9) - 0.05, at(10) - 0.1, 'They reply.', 420),
      phoneShell(at(7) - 0.15, textAt - 0.1, `<div class="call call--missed"><p>Missed call</p><strong>(215) 555-0142</strong><div class="big-missed">${ui.ICON.missed}</div><p>2:14 PM</p></div>`, 'cut'),
      phoneShell(textAt - 0.1, threadTo, `${bar('Sample Heating &amp; Air', 'Business line')}<div class="view"><ol class="thread">
        ${msg(textAt - 0.5, 'event', 'Missed call')}
        ${msg(textAt + 0.1, 'us', 'Sorry we missed your call. Is this an emergency, or can we book you in?')}
        ${msg(at(9) + 0.15, 'them', 'Not an emergency. AC is running but not cooling.')}
        ${msg(q, 'us', 'Got it. Is anyone at home very young, elderly or unwell?')}
        ${msg(q + 1.05, 'them', 'No, we’re fine')}
        ${msg(offer, 'us', 'Thanks. We have tomorrow, 8 to 10 AM or 1 to 3 PM. Which works?')}
        ${msg(offer + 0.95, 'them', '8 to 10')}
        ${msg(booked, 'us', 'You’re booked: tomorrow, 8 to 10 AM.')}</ol></div>${keyboard(at(8) + 2.4, at(9) + 0.12, at(10) - 0.25, 'Not an emergency. AC is running but not cooling.')}`, 'cut'),
      show(at(10) - 0.05, threadTo, 'left:120px;top:210px;width:900px', `<ul class="ticks">
        <li class="k2" data-in="${q}">Asks the right questions</li><li class="k2" data-in="${offer}">Offers a time</li><li class="k2" data-in="${booked}">Confirms the job</li></ul>`),
      scaled(booked + 0.55, threadTo, 560, 610, 540, 1.75, ui.ticket(), 'drop'),
      // The difference
      show(at(11) - 0.15, at(12) - 0.15, 'left:120px;top:250px;width:760px', `<p class="side-label">A missed call</p><div class="side side--lost">${ui.ICON.missed}<span>(215) 555-0142<small>No name. No reason. No reply.</small></span></div>`),
      show(at(11) + (end(11) - at(11)) * 0.62, at(12) - 0.15, 'left:1040px;top:250px;width:760px', '<p class="side-label">A booked job</p>'),
      scaled(at(11) + (end(11) - at(11)) * 0.62, at(12) - 0.15, 1040, 370, 660, 2.05, ui.ticket(), 'drop'),
      // Audit
      left(at(12) - 0.05, at(13) - 0.15, 'Where is your<br>company<br>losing calls?', 290),
      show(at(12) + 0.1, at(13) - 0.15, 'left:1090px;top:170px;width:710px', `<ol class="checks">${['Missed calls', 'Response time', 'After-hours coverage', 'Follow-up gaps', 'Booking process'].map((c, i) => `<li class="k2" data-in="${at(12) + 0.35 + i * 0.32}">${c}</li>`).join('')}</ol>`),
      endCard(at(13) - 0.1, 'Free Lead-Leak Audit', at(13) + 1.3),
      show(-1, at(13) - 0.1, 'left:120px;top:980px', '<p class="demo-note">Demonstration. Sample company and caller.</p>', 'cut'),
    ].join('');
  },
  services: () => {
    // name, heading, top of the heading, top of the line under it
    const items = [['The missed call', 'The missed call', 380, 530], ['The slow reply', 'The slow reply', 340, 490],
      ['The forgotten estimate', 'The forgotten<br>estimate', 300, 555], ['The review nobody asked for', 'The review<br>nobody<br>asked for', 270, 630]];
    const starts = [at(2), at(6), at(8), at(10)];
    const stops = [at(6), at(8), at(10), at(12)];
    const head = items.map(([, h, top], i) => left(starts[i] - 0.1, stops[i] - 0.2, h, top)).join('');
    const line = (i, from, to, html) => show(from, to, `left:120px;top:${items[i][3]}px;width:860px`, `<p class="say">${html}</p>`);
    const mid = (from, to, zoom, html, fx, x = 1080, w = 740) => show(from, to, `left:${x}px;top:0;width:${w}px;height:1080px;display:flex;align-items:center`, `<div style="width:${w / zoom}px;zoom:${zoom}">${html}</div>`, fx);
    return [
      left(at(0) - 0.3, at(2) - 0.25, 'Jobs slip away<br>in four places.', 420),
      show(at(0) + 0.6, at(2) - 0.25, 'left:1010px;top:0;width:810px;height:1080px;display:flex;align-items:center', `<ol class="checks" style="width:100%">${items.map(([c], i) => `<li class="k2" data-in="${at(0) + 0.8 + i * 0.4}">${c}</li>`).join('')}</ol>`),
      head,
      line(0, at(3) - 0.05, at(4) - 0.1, 'Every caller you miss gets a text within seconds.'),
      line(0, at(4) - 0.05, at(5) - 0.1, 'Emergencies go straight to a person on your team.'),
      line(0, at(5) - 0.05, stops[0] - 0.2, 'Routine jobs get a time.'),
      mid(starts[0] - 0.05, at(3) - 0.1, 2.3, ui.incomingCall(), 'cut'),
      mid(at(3) - 0.1, at(4) - 0.1, 2.2, ui.firstText(), 'pop'),
      mid(at(4) - 0.1, at(5) - 0.1, 2, ui.emergencyAlert(), 'pop'),
      mid(at(5) - 0.1, stops[0] - 0.2, 2.4, ui.ticket(), 'drop'),
      line(1, at(7) - 0.05, stops[1] - 0.2, 'Forms and messages get an answer right away, even at 9 PM.'),
      mid(at(6) + 0.2, stops[1] - 0.2, 2, ui.webLead(), 'up'),
      line(2, at(9) - 0.05, stops[2] - 0.2, 'A polite follow-up that stops as soon as the customer replies.'),
      mid(at(8) + 0.2, stops[2] - 0.2, 2, ui.estimateFollowUp(), 'up'),
      line(3, at(11) - 0.05, stops[3] - 0.2, 'The same simple request, to every customer.'),
      mid(at(10) + 0.2, stops[3] - 0.2, 2.1, ui.reviewRequest(), 'up'),
      show(at(12) - 0.1, at(13) - 0.2, 'left:120px;top:120px;width:1680px;font-size:96px', '<p class="big">Who still needs a call</p>'),
      scaled(at(12) + 0.1, at(13) - 0.2, 120, 290, 1680, 1.8, ui.callbackQueue(), 'up'),
      endCard(at(13) - 0.1, 'Not sure where to start?', at(14) + 1.1),
      show(at(14) - 0.05, END, 'left:120px;top:575px;width:1600px;font-size:76px;color:#ff6a13', '<p class="big">Get a free Lead-Leak Audit.</p>'),
      show(0.2, at(13) - 0.1, 'left:120px;top:980px', '<p class="demo-note">Sample messages, names and numbers.</p>', 'fade'),
    ].join('');
  },
};

const page$ = `<!DOCTYPE html><html lang="en-US" class="js"><meta charset="utf-8"><style>${css}
html,body{width:1920px;height:1080px;overflow:hidden;background:#0a1b30;color:#fff;font-size:16px}
.k{position:absolute;opacity:0}
.big{font-weight:800;font-stretch:112%;letter-spacing:-.025em;line-height:1.03;text-wrap:balance}
.say{font-size:54px;line-height:1.25;font-weight:500;color:#dbe4ee;text-wrap:balance}
.brand{display:flex;align-items:center;gap:26px;font-weight:800;font-stretch:110%;letter-spacing:-.02em;font-size:62px}
.brand svg{width:92px;height:92px}
.pill{display:inline-block;padding:26px 44px;border-radius:12px;background:#ff6a13;color:#0a1b30;font-weight:700;font-size:52px;line-height:1.1}
.demo-note{font-size:24px;color:#b9c7d8}
.device{width:500px;height:860px;border:14px solid #050e1a;border-radius:58px;background:#fff;color:#0a1b30;overflow:hidden;outline:2px solid #2b4866}
.screen{height:100%;display:flex;flex-direction:column}
.device .phone-bar{zoom:1.35}
.view{flex:1;overflow:hidden;position:relative}
.view .thread{position:absolute;left:0;right:0;top:0;zoom:1.55}
.m{opacity:0}
.compose{flex:none;margin:12px 18px 14px;padding:13px 22px;border:2px solid #cfd8e2;border-radius:32px;font-size:25px;line-height:1.25;white-space:pre;overflow:hidden}
.compose.empty{color:#6b7c90}
.keys{flex:none;height:300px;overflow:hidden;background:#dbe2ea}
.keys div{height:300px;padding:14px 8px}
.keys p{display:flex;justify-content:center;gap:7px;margin-bottom:10px}
.keys b{flex:0 0 39px;height:58px;display:grid;place-items:center;border-radius:8px;background:#fff;font-size:25px;font-weight:500}
.keys .wide{flex-basis:92px;font-size:20px;background:#c1ccd8}.keys .space{flex:1;font-size:20px}
.call{height:100%;display:flex;flex-direction:column;align-items:center;padding:96px 30px 60px;background:#0a1b30;color:#fff;text-align:center;font-size:30px}
.call strong{margin-top:14px;font-size:46px;font-weight:700;white-space:nowrap}
.ring{position:relative;display:grid;place-items:center;flex:1;width:100%}
.ring svg{width:120px;height:120px;position:relative}
.ring i{position:absolute;width:120px;height:120px;border:4px solid #ff6a13;border-radius:36px;opacity:0}
.call-btns{display:flex;gap:24px;width:100%}
.call-btns span{flex:1;padding:22px 0;border-radius:44px;font-weight:700;font-size:27px}
.no{background:#2b4866}.yes{background:#ff6a13;color:#0a1b30}
.call--missed .big-missed{flex:1;display:grid;place-items:center;color:#ff6a13}
.call--missed .big-missed svg{width:210px;height:210px}
.search{padding:74px 26px}
.search-q{padding:20px 26px;border:2px solid #cfd8e2;border-radius:40px;font-size:29px}
.hit{margin-top:24px;padding:26px 24px;border:2px solid #cfd8e2;border-radius:14px;font-size:31px;line-height:1.35}
.hit b{display:block}.hit span{display:block;font-size:26px;color:#4a5b70}.hit .out{color:#b23e00;font-weight:700}
.hit--next{border:5px solid #ff6a13}.hit--next span{color:#0a1b30;font-weight:700}
.board{list-style:none;border-top:4px solid #ff6a13}
.board li{display:grid;grid-template-columns:200px 1fr;padding:24px 0;border-bottom:2px solid #2b4866;font-size:42px;line-height:1.3}
.board span{color:#b9c7d8}
.quote{padding:44px 50px;border-radius:44px 44px 44px 10px;background:#fff;color:#0a1b30;font-size:62px;line-height:1.22;font-weight:600;text-wrap:balance}
.ticks,.checks{list-style:none}
.ticks li{position:relative;padding:16px 0 16px 84px;font-size:62px;font-weight:700;line-height:1.2}
.ticks li::before{content:"";position:absolute;left:6px;top:34px;width:46px;height:22px;border:solid #ff6a13;border-width:0 0 10px 10px;transform:rotate(-45deg)}
.side-label{font-size:64px;font-weight:800;font-stretch:110%;letter-spacing:-.02em}
.side--lost{display:flex;align-items:center;gap:36px;margin-top:44px;padding:52px 44px;border:3px dashed #5b738d;border-radius:14px;font-size:46px;font-weight:700;color:#b9c7d8}
.side--lost svg{flex:none;width:96px;height:96px}
.side--lost small{display:block;margin-top:10px;font-size:33px;font-weight:400}
.checks{counter-reset:c;background:#fff;color:#0a1b30;border-radius:8px;overflow:hidden}
.checks li{counter-increment:c;display:flex;align-items:center;gap:30px;padding:32px 38px;font-size:44px;font-weight:700;line-height:1.2}
.checks li+li{border-top:2px solid #cfd8e2}
.checks li::before{content:counter(c);flex:none;display:grid;place-items:center;width:62px;height:62px;border:4px solid #0a1b30;font-size:34px}
.ui{border:0;border-radius:8px}.queue{border:0;border-radius:6px;color:#0a1b30}
.ticket{width:100%}
</style><body>${films[name]()}<script>
const clamp=(v)=>Math.min(1,Math.max(0,v)), ease=(v)=>1-Math.pow(1-v,3);
const ks=[...document.querySelectorAll('.k')].map(e=>({e,a:+e.dataset.in,b:+e.dataset.out,fx:e.dataset.fx}));
const k2=[...document.querySelectorAll('.k2')].map(e=>({e,a:+e.dataset.in}));
const ms=[...document.querySelectorAll('.m')].map(e=>({e,a:+e.dataset.in}));
const rings=[...document.querySelectorAll('.ring i')], view=document.querySelector('.view'), thread=document.querySelector('.view .thread');
const comp=document.querySelector('.compose'), keys=document.querySelector('.keys');
window.seek=(t)=>{
  const sig=[]; const r=(v)=>Math.round(v*1000)/1000;
  for(const {e,a,b,fx} of ks){
    const cut=fx==='cut', i=cut?+(t>=a):ease(clamp((t-a)/.38)), o=cut?+(t>=b):clamp((t-b)/.12);
    const op=r(i*(1-o)); e.style.opacity=op; e.style.visibility=op?'visible':'hidden';
    const tr=fx==='up'?'translateY('+r((1-i)*34)+'px)':fx==='pop'?'scale('+r(.94+.06*i)+')':fx==='drop'?'translateY('+r((1-i)*-70)+'px) rotate('+r((1-i)*-4)+'deg)':'none';
    e.style.transform=tr; sig.push(op,op?tr:'');
  }
  for(const {e,a} of k2){const i=r(ease(clamp((t-a)/.3))); e.style.opacity=i; e.style.transform='translateX('+r((1-i)*-18)+'px)'; sig.push(i);}
  if(comp){
    const {from,sent,text}=comp.dataset, on=t>=+from&&t<+sent, n=on?Math.ceil(clamp((t-from)/(sent-from-.25))*text.length):0;
    comp.className='compose'+(n?'':' empty'); comp.firstChild.textContent=n?text.slice(Math.max(0,n-30),n)+'|':'Text message';
    const h=r(300*(1-ease(clamp((t-keys.dataset.away)/.4)))); keys.style.height=h+'px'; sig.push(n,h);
  }
  let bottom=0;
  for(const {e,a} of ms){const i=ease(clamp((t-a)/.28)); e.style.opacity=r(i); e.style.transform='translateY('+r((1-i)*12)+'px)'; bottom+= (e.offsetTop+e.offsetHeight+18-bottom)*i; sig.push(r(i));}
  if(thread){const h=view.clientHeight/1.55, y=r(Math.max(0,bottom-h)); thread.style.transform='translateY('+-y+'px)'; sig.push(y);}
  if(rings.length&&ks.some(k=>k.e.contains(rings[0])&&t>=k.a&&t<k.b)) rings.forEach((e,n)=>{const p=((t*.9+n/3)%1); e.style.opacity=r(.9*(1-p)); e.style.transform='scale('+r(1+p*1.5)+')'; sig.push(r(p));});
  return sig.join();
};
</script></body></html>`;

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const open = async () => {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.setContent(page$);
  await page.evaluate(() => document.fonts.ready);
  return page;
};
const frame = async (page) => page.screenshot({ type: 'jpeg', quality: 92 });

if (flag === '--stills') {
  const page = await open();
  for (const t of list.split(',').map(Number)) {
    await page.evaluate((s) => window.seek(s), t);
    await page.screenshot({ path: join(work, `${name}-${t.toFixed(1)}.jpg`), type: 'jpeg', quality: 80 });
  }
} else {
  const total = Math.round(END * FPS);
  const cuts = [0, Math.round(total / 2), total];
  await Promise.all([0, 1].map(async (part) => {
    const page = await open();
    const tmp = join(work, `${name}-part${part}.tmp.mp4`);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-tune', 'animation', '-r', String(FPS), tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
    const closed = new Promise((ok, no) => { ff.on('close', (c) => (c ? no(new Error(`ffmpeg ${c}`)) : ok())); });
    let last = '';
    let shot;
    let drawn = 0;
    for (let f = cuts[part]; f < cuts[part + 1]; f += 1) {
      const state = await page.evaluate((s) => window.seek(s), f / FPS);
      if (state !== last) { shot = await frame(page); last = state; drawn += 1; }
      if (!ff.stdin.write(shot)) await new Promise((ok) => { ff.stdin.once('drain', ok); });
    }
    ff.stdin.end();
    await closed;
    renameSync(tmp, join(work, `${name}-part${part}.mp4`));
    console.log(`${name} part ${part}: ${cuts[part + 1] - cuts[part]} frames, ${drawn} drawn`);
  }));
}
await browser.close();
