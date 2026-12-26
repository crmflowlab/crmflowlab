import { site } from '../site.config.mjs';
import { crumbs, faq, auditForm, inspectionSheet, bookingSection } from '../lib/components.mjs';
import { faqPage } from '../lib/schema.mjs';

const trail = [['/free-lead-leak-audit', 'Free Lead-Leak Audit']];

const questions = [
  ['Is the audit really free?',
    '<p>Yes. There’s no charge, no card and no contract. We offer it because it shows both of us whether there’s a problem worth fixing. If there isn’t, we’ll say so.</p>'],
  ['What do I have to do?',
    '<p>Send the form, then share a recent view of your call log and answer a few questions about how estimates and bookings are handled. We do the checking.</p>'],
  ['Will you call my business without telling me?',
    '<p>No. We agree on any test calls, texts or form messages with you first, including roughly when they’ll happen. Your office doesn’t have to know if you’d rather see a normal day.</p>'],
  ['What do I get at the end?',
    '<p>A short written summary: what we checked, what we found, and which leak we’d fix first and why. If you want to talk it through, we’ll do that too. You can fix it yourself, hire us or do nothing.</p>'],
  ['Who sees my call information?',
    '<p>Only CRM Flow Lab. Share numbers and times, not recordings or customer details, unless we both agree it’s needed. The <a href="/privacy-policy">privacy policy</a> explains how we handle what you send.</p>'],
];

export default () => ({
  path: '/free-lead-leak-audit', file: 'free-lead-leak-audit.html', og: 'free-lead-leak-audit',
  title: 'Free Lead-Leak Audit for HVAC & Plumbing | CRM Flow Lab',
  description: 'Find out where your HVAC or plumbing company is losing calls. We check missed calls, response time, after-hours coverage, follow-up and booking. Free.',
  h1: 'Find out where your company is losing calls',
  bodyClass: 'page-audit',
  trail,
  schema: [
    {
      '@type': 'Service', '@id': `${site.url}/free-lead-leak-audit#service`, name: 'Free Lead-Leak Audit',
      serviceType: 'Lead-Leak Audit', url: `${site.url}/free-lead-leak-audit`,
      description: 'A free check of missed calls, response time, after-hours coverage, follow-up gaps and booking process for HVAC and plumbing companies.',
      provider: { '@id': `${site.url}/#organization` }, areaServed: { '@type': 'Country', name: site.areaServed },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    faqPage(questions, '/free-lead-leak-audit'),
  ],
  body: `<section class="page-head page-head--form">
    <div class="wrap form-grid">
      <div>
        ${crumbs(trail)}
        <h1>Find out where your company is losing calls</h1>
        <p class="lead">The Lead-Leak Audit is a free check for HVAC and plumbing companies. We look at five things and send you a short written summary of what’s leaking and what to fix first.</p>
        <ul class="list-yes list-yes--big">
          <li><strong>Missed calls:</strong> how many, when, and who called back</li>
          <li><strong>Response time:</strong> how long a new customer waits</li>
          <li><strong>After-hours coverage:</strong> what callers get at night</li>
          <li><strong>Follow-up gaps:</strong> estimates nobody chased</li>
          <li><strong>Booking process:</strong> where ready customers give up</li>
        </ul>
        <p class="note">We reply ${site.responseTime}. You don’t have to buy anything. ${site.bookingUrl ? 'Rather talk first? <a href="#book">Pick a time</a>.' : ''}</p>
      </div>
      <div class="form-card" id="form">
        ${auditForm()}
      </div>
    </div>
  </section>

  ${bookingSection({ heading: 'Rather pick a time now?', body: 'Skip the form and book your audit call directly. It’s a free 45-minute video call, and the times you see are in your own time zone.' })}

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
        <li><h3>We agree on the checks</h3><p>You tell us what you can share and when test calls are fine. Nothing happens before that.</p></li>
        <li><h3>We run the five checks</h3><p>We go through the log with you, then test the experience from the outside, the way a homeowner would.</p></li>
        <li><h3>You get the summary</h3><p>Plain English, in writing, with the first fix at the top. What you do with it is up to you.</p></li>
      </ol>
    </div>
  </section>

  ${faq(questions, { heading: 'Before you send it' })}
  <section class="section section--navy closer" aria-labelledby="closer-h">
    <div class="wrap">
      <h2 id="closer-h">Two minutes now, a clear answer after</h2>
      <a class="btn btn--primary" href="#form" data-track="audit_cta_click" data-where="audit-final">Get My Free Lead-Leak Audit</a>
    </div>
  </section>`,
});
