import { site } from '../site.config.mjs';
import { crumbs, faq, auditForm, inspectionSheet, bookingSection } from '../lib/components.mjs';
import { faqPage } from '../lib/schema.mjs';

const trail = [['/free-lead-leak-audit', 'Free Lead-Leak Audit']];

const questions = [
  ['Is the audit really free?',
    '<p>Yes. There’s no charge, no card and no contract. We offer it because it shows both of us whether there’s a problem worth fixing. If there isn’t, we’ll say so.</p>'],
  ['How long does it take?',
    '<p>The audit is a free 30-minute video call. The written summary follows afterward.</p>'],
  ['What do I have to do?',
    '<p>Send the form or pick a time. On the 30-minute video call, share a recent view of your call log and answer a few questions about how estimates and bookings are handled.</p>'],
  ['Will you call my business without telling me?',
    '<p>No. We agree on any test calls, texts or form messages with you first, including roughly when they’ll happen. Your office doesn’t have to know if you’d rather see a normal day.</p>'],
  ['What do I get at the end?',
    '<p>A short written summary: what we checked, what we found, and which leak we’d fix first and why. You can fix it yourself, hire us or do nothing.</p>'],
  ['Who sees my call information?',
    '<p>Only CRM Flow Lab. Share numbers and times, not recordings or customer details, unless we both agree it’s needed. The <a href="/privacy-policy">privacy policy</a> explains how we handle what you send.</p>'],
];

export default () => ({
  path: '/free-lead-leak-audit', file: 'free-lead-leak-audit.html', og: 'free-lead-leak-audit',
  title: 'Free Lead-Leak Audit for HVAC & Plumbing | CRM Flow Lab',
  description: 'A free 30-minute video call for HVAC and plumbing companies. We check missed calls, response time, after-hours coverage, follow-up gaps and booking.',
  h1: 'Find out where jobs slip through in your business',
  bodyClass: 'page-audit',
  trail,
  schema: [
    {
      '@type': 'Service', '@id': `${site.url}/free-lead-leak-audit#service`, name: 'Free Lead-Leak Audit',
      serviceType: 'Lead-Leak Audit', url: `${site.url}/free-lead-leak-audit`,
      description: 'A free 30-minute video call that checks missed calls, response time, after-hours coverage, follow-up gaps and booking process for HVAC and plumbing companies.',
      provider: { '@id': `${site.url}/#organization` }, areaServed: { '@type': 'Country', name: site.areaServed },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    faqPage(questions, '/free-lead-leak-audit'),
  ],
  body: `<section class="page-head page-head--form">
    <div class="wrap form-grid">
      <div>
        ${crumbs(trail)}
        <h1>Find out where jobs slip through in your business</h1>
        <p class="lead">The Lead-Leak Audit is a free 30-minute video call for HVAC and plumbing companies. We look at five things, then send you a short written summary of what’s leaking and what to fix first.</p>
        <ul class="list-yes list-yes--big">
          <li><strong>Missed calls:</strong> how many, when, and who called back</li>
          <li><strong>Response time:</strong> how long a new customer waits</li>
          <li><strong>After-hours coverage:</strong> what callers get at night</li>
          <li><strong>Follow-up gaps:</strong> estimates nobody chased</li>
          <li><strong>Booking process:</strong> where ready customers give up</li>
        </ul>
        <p class="note">We reply ${site.responseTime}. There’s no obligation to buy. ${site.bookingUrl ? 'Rather skip the form? <a href="#book">Pick a time</a>.' : ''}</p>
      </div>
      <div class="form-card" id="form">
        ${auditForm()}
      </div>
    </div>
  </section>

  ${bookingSection({ heading: 'Rather pick a time now?', body: 'Skip the form and book your audit call directly. It’s a free 30-minute video call, and the times you see are in your own time zone.' })}

  <section class="section" aria-labelledby="checks-h">
    <div class="wrap split">
      <div>
        <h2 id="checks-h">Exactly what we check</h2>
        <p>Same idea as a system inspection. Five items, checked the same way each time, with findings written down.</p>
      </div>
      ${inspectionSheet({ detail: true })}
    </div>
  </section>

  <section class="section" aria-labelledby="next-h">
    <div class="wrap split">
      <h2 id="next-h">What happens after you send the form</h2>
      <ol class="steps">
        <li><h3>We reply ${site.responseTime}</h3><p>You’ll hear from a person, with a couple of questions about your phones and schedule.</p></li>
        <li><h3>We set a time</h3><p>We agree on a time for the 30-minute video call, what you can share, and whether test calls are fine. Nothing gets tested before that.</p></li>
        <li><h3>We go through the five checks</h3><p>On the call, we look at your call log, your replies, your estimates and your booking process with you.</p></li>
        <li><h3>You get the summary</h3><p>Plain English, in writing, with the first fix at the top. What you do with it is up to you.</p></li>
      </ol>
    </div>
  </section>

  ${faq(questions, { heading: 'Before you send it' })}
  <section class="section section--navy closer" aria-labelledby="closer-h">
    <div class="wrap">
      <h2 id="closer-h">A short form now, a clear answer after</h2>
      <a class="btn btn--primary" href="#form" data-track="audit_cta_click" data-where="audit-final">Get My Free Lead-Leak Audit</a>
    </div>
  </section>`,
});
