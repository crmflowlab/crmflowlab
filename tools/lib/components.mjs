import { site, cta, TODO } from '../site.config.mjs';
import { esc } from './html.mjs';

export const placeholder = (label) => `<span class="placeholder">[Placeholder: ${esc(label)}]</span>`;

export const ctaButton = (where, { label = cta.label, cls = 'btn btn--primary' } = {}) =>
  `<a class="${cls}" href="${cta.href}" data-track="audit_cta_click" data-where="${where}">${esc(label)}</a>`;

export const crumbs = (trail) => `<nav class="crumbs" aria-label="Breadcrumb"><ol>
        <li><a href="/">Home</a></li>
        ${trail.map(([href, name], i) => (i === trail.length - 1 ? `<li aria-current="page">${esc(name)}</li>` : `<li><a href="${href}">${esc(name)}</a></li>`)).join('\n        ')}
      </ol></nav>`;

export const faq = (items, { heading = 'Questions owners ask', id = 'faq' } = {}) => `<section class="section" id="${id}" aria-labelledby="${id}-h">
    <div class="wrap split">
      <h2 id="${id}-h">${esc(heading)}</h2>
      <div class="faq${items.length > 8 ? ' faq--long' : ''}">
        ${items.map(([q, a]) => `<details>
          <summary><h3>${q}</h3></summary>
          <div class="faq-a">${a}</div>
        </details>`).join('\n        ')}
        ${items.length > 8 ? `<button type="button" class="faq-more">Show all ${items.length} questions</button>` : ''}
      </div>
    </div>
  </section>`;

export const finalCta = ({ heading = 'Find out where jobs slip through', body = 'The audit is a free 30-minute video call. We check five places jobs usually leak out and tell you which one to fix first, whether or not you hire us.', where = 'final' } = {}) => `<section class="section section--navy closer" aria-labelledby="closer-h">
    <div class="wrap">
      <h2 id="closer-h">${esc(heading)}</h2>
      <p class="lead">${body}</p>
      ${ctaButton(where)}
    </div>
  </section>`;

export const auditChecks = [
  ['missed-calls', 'Missed calls', 'How many calls go unanswered, at what times, and whether anyone calls back.',
    'We go through a recent stretch of your call log with you, or your phone provider’s report. We count missed calls by hour and day, and match them against callbacks. Repeat callers and spam get taken out so the number is fair.'],
  ['response-time', 'Response time', 'How long a new customer waits before they hear from you by phone, text or web.',
    'We time what a new customer experiences: a call that rings out, a message through your website form, and a text if your number accepts them. We agree on the timing with you first.'],
  ['after-hours', 'After-hours coverage', 'What a caller gets at 9 PM on a Saturday, and who finds out if it is an emergency.',
    'We listen to what callers hear at night and on weekends, then check who gets alerted, how fast, and what happens if that person does not pick up.'],
  ['follow-up', 'Follow-up gaps', 'Which estimates and old inquiries never got a second message.',
    'We look at how open estimates and past inquiries are tracked, how many had a second contact, and where the trail goes cold.'],
  ['booking', 'Booking process', 'How many steps it takes a ready customer to get on your schedule.',
    'We walk through booking a job the way a homeowner would, on a phone, and note each point where they have to wait, repeat themselves or give up.'],
];

export const inspectionSheet = ({ detail = false } = {}) => `<div class="sheet">
        <p class="sheet-head"><strong>Lead-Leak Audit</strong><span>Five checks, 30 minutes</span></p>
        <ol>
          ${auditChecks.map(([id, name, short, long]) => `<li id="check-${id}"><h3>${name}</h3><p>${detail ? long : short}</p></li>`).join('\n          ')}
        </ol>
      </div>`;

export const emergencies = [
  ['Gas smell', 'Tell the caller to leave the building on foot and call 911 or the gas utility from a safe place outside, not from inside.'],
  ['Carbon monoxide alarm', 'Tell the caller to get everyone outside to fresh air and call 911. Nobody goes back in until responders say so.'],
  ['Active flooding', 'Ask the caller to shut off the main water valve if they can reach it safely, and to stay away from wet electrical equipment.'],
  ['No heat or cooling with a vulnerable person at home', 'Older adults, infants and people with medical conditions move to the front of the line. If anyone seems unwell, the caller is told to call 911.'],
];

export const triageRules = () => `<div class="hazard">
        <ul class="hazard-list">
          ${emergencies.map(([name, what]) => `<li><h3>${name}</h3><p>${what}</p></li>`).join('\n          ')}
        </ul>
      </div>`;

const options = (list) => list.map((o) => `<option>${o}</option>`).join('');

const field = ({ name, label, type = 'text', required = false, autocomplete, hint, attrs = '', control }) => {
  const describe = [hint && `${name}-hint`, `${name}-error`].filter(Boolean).join(' ');
  const shared = `id="${name}" name="${name}"${required ? ' required' : ''}${autocomplete ? ` autocomplete="${autocomplete}"` : ''} aria-invalid="false" aria-describedby="${describe}"${attrs ? ` ${attrs}` : ''}`;
  return `<div class="field">
          <label for="${name}">${label}${required ? '' : ' <span class="optional">(optional)</span>'}</label>
          ${hint ? `<p class="hint" id="${name}-hint">${hint}</p>` : ''}
          ${control ? control(shared) : `<input type="${type}" ${shared} />`}
          <p class="error" id="${name}-error" hidden></p>
        </div>`;
};

const consent = `<div class="field field--check">
          <input type="checkbox" id="sms_consent" name="sms_consent" value="yes" />
          <label for="sms_consent">You can text me about this request at the number above. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help. Consent is not required to buy anything. <span class="optional">(optional)</span></label>
        </div>`;

const honeypot = '<div class="hp" aria-hidden="true"><label for="fax">Leave this field empty</label><input type="text" id="fax" name="fax" tabindex="-1" autocomplete="off" /></div>';

const formShell = ({ id, kind, title, fields, submit, success }) => `<form class="form" id="${id}" action="/api/lead" method="post" data-lead-form="${kind}" aria-labelledby="${id}-h">
        <h2 id="${id}-h" class="form-title">${title}</h2>
        <input type="hidden" name="form" value="${kind}" />
        ${honeypot}
        ${fields}
        <button class="btn btn--primary btn--full" type="submit">${submit}</button>
        <p class="privacy-note">We use these details to reply to you and nothing else. We don’t sell or rent them. Read the <a href="/privacy-policy">privacy policy</a> and <a href="/terms">terms</a>.</p>
        <div class="form-status" role="alert" hidden></div>
      </form>
      <div class="form-success" id="${id}-success" tabindex="-1" hidden>
        ${success}
      </div>`;

export const auditForm = () => formShell({
  id: 'audit-form',
  kind: 'audit',
  title: 'Request your free audit',
  submit: cta.label,
  fields: [
    field({ name: 'name', label: 'Your name', required: true, autocomplete: 'name', attrs: 'maxlength="100"' }),
    field({ name: 'company', label: 'Company', required: true, autocomplete: 'organization', attrs: 'maxlength="120"' }),
    `<div class="field-row">${field({ name: 'phone', label: 'Phone', type: 'tel', required: true, autocomplete: 'tel', attrs: 'inputmode="tel" maxlength="30"' })}
        ${field({ name: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email', attrs: 'maxlength="160"' })}</div>`,
    field({ name: 'website', label: 'Website', autocomplete: 'url', attrs: 'inputmode="url" maxlength="200" placeholder="yourcompany.com"' }),
    `<div class="field-row">${field({ name: 'trade', label: 'Trade', required: true, control: (a) => `<select ${a}><option value="">Choose one</option>${options(['HVAC', 'Plumbing', 'HVAC and plumbing'])}</select>` })}
        ${field({ name: 'call_volume', label: 'Calls a month', control: (a) => `<select ${a}><option value="">Your best guess</option>${options(['Under 50', '50 to 150', '151 to 400', 'Over 400', 'Not sure'])}</select>` })}</div>`,
    field({ name: 'problem', label: 'What takes up most of your time, or slips through', control: (a) => `<textarea ${a} rows="3" maxlength="1500"></textarea>` }),
    consent,
  ].join('\n        '),
  success: `<h2>Your audit request is in</h2>
        <p>We’ll reply ${site.responseTime} to set up your free 30-minute video call. Nothing gets tested until we’ve agreed on it with you.</p>
        <p><strong>Want a time on the calendar now?</strong> <a href="#book">Pick a 30-minute slot below</a>.</p>
        <p>To save time, find out where you can see your call log: your phone provider’s website or app usually has it.</p>
        <p><a href="/resources/what-happens-when-an-hvac-company-misses-a-call">Read: what happens when a call gets missed</a></p>`,
});

export const contactForm = () => formShell({
  id: 'contact-form',
  kind: 'contact',
  title: 'Send a message',
  submit: 'Send message',
  fields: [
    field({ name: 'name', label: 'Your name', required: true, autocomplete: 'name', attrs: 'maxlength="100"' }),
    field({ name: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email', attrs: 'maxlength="160"' }),
    field({ name: 'company', label: 'Company', autocomplete: 'organization', attrs: 'maxlength="120"' }),
    field({ name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel', attrs: 'inputmode="tel" maxlength="30"' }),
    field({ name: 'message', label: 'Message', required: true, control: (a) => `<textarea ${a} rows="5" maxlength="3000"></textarea>` }),
    consent,
  ].join('\n        '),
  success: `<h2>Message sent</h2>
        <p>We’ll reply ${site.responseTime}. If you haven’t asked for the audit yet, it’s the quickest way to get something useful from us.</p>
        <p><a class="btn btn--primary" href="${cta.href}">${cta.label}</a></p>`,
});

/** Holds the calendar's place, in its shape, until Cal.com has drawn the real one on top. */
const bookingSkeleton = `<div class="booking-wait">
        <p role="status">Loading open times...</p>
        <div class="sk" aria-hidden="true"><div class="sk-info"><i></i><i></i><i></i><i></i></div><div class="sk-month">${'<i></i>'.repeat(35)}</div><div class="sk-times">${'<i></i>'.repeat(8)}</div></div>
      </div>`;

/** Live calendar. Loads only when someone scrolls near it, and always has a plain link beside it. */
export const bookingSection = ({ heading, body }) => (site.bookingUrl && site.bookingUrl !== TODO ? `<section class="section section--tint" id="book" aria-labelledby="book-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="book-h">${heading}</h2>
        <p class="lead">${body}</p>
      </div>
      <div class="booking" data-cal="${esc(new URL(site.bookingUrl).pathname.slice(1))}">${bookingSkeleton}</div>
      <p class="note">Calendar not showing? <a href="${esc(site.bookingUrl)}" rel="noopener" data-track="book_call_click">Open the booking page</a>.</p>
    </div>
  </section>` : '');

export const sourceList = (sources) => `<section class="sources" aria-labelledby="sources-h">
        <h2 id="sources-h">Sources</h2>
        <ol>${sources.map((s, i) => `<li id="source-${i + 1}"><a href="${s.url}" rel="noopener">${s.title}</a>. ${s.note}</li>`).join('')}</ol>
      </section>`;

export const authorBox = () => `<aside class="author" aria-label="About the author">
        <img src="${site.founder.photo}" width="96" height="96" loading="lazy" decoding="async" alt="${esc(site.founder.name)}, founder of ${esc(site.name)}" />
        <div>
          <p class="author-name">Written by ${esc(site.founder.name)}</p>
          <p>${esc(site.founder.name)} is the founder of CRM Flow Lab, which automates HVAC and plumbing businesses. <a href="/about">More about us</a></p>
        </div>
      </aside>`;

export { TODO };
