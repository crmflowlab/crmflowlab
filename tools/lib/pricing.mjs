import { site, cta } from '../site.config.mjs';
import { esc } from './html.mjs';
import { stages } from './stages.mjs';

export const usd = (n) => `$${n.toLocaleString('en-US')}`;

const TRIAGE = 'What’s wrong, how urgent, where the job is. Emergencies go straight to your on-call person and backup';
const MISSED = 'A text back to every missed caller';
/** The owner has not yet said which plans include reminders and job updates, so the site must not promise either. */
const REMINDERS = 'Reminders: confirmed in your quote';
const BOOKING = `Routine jobs go into your open times. ${REMINDERS}`;

/**
 * Published plans. Change a number here and the pages, FAQ, structured data and llms.txt all follow.
 * `stages` says what each plan does at each stage of lib/stages.mjs. A stage that is missing is shown as not included,
 * unless it is listed in `byQuote`. `limited` steps are only partly covered, so their detail always shows, also on phones.
 */
const byQuote = ['updates'];

export const plans = [
  {
    id: 'essential', name: 'Essential Automation', month: 297, setup: 497, limited: ['capture', 'reply', 'pipeline'],
    who: 'A starting point, not the whole system: calls you can’t pick up get answered, sorted and booked.',
    stages: {
      capture: 'Missed calls to your business line only',
      reply: 'A text to every missed caller',
      triage: TRIAGE,
      book: BOOKING,
      missed: MISSED,
      pipeline: 'Every missed caller, with owner alerts and the callback queue',
    },
    extras: ['Up to 1,000 texts a month'],
  },
  {
    id: 'business', name: 'Business Automation', month: 497, setup: 997, pick: true,
    who: 'For shops that want every channel, open estimates and reviews handled automatically too.',
    stages: {
      capture: 'Calls, texts, website forms and supported direct messages',
      reply: 'AI replies on all of those channels',
      triage: TRIAGE,
      book: BOOKING,
      missed: MISSED,
      estimates: 'Every open estimate',
      reviews: 'After each completed job',
      pipeline: 'Every customer from every channel, with owner alerts and the callback queue',
    },
    extras: ['A monthly check-in on missed calls, replies and bookings', 'Up to 2,500 texts a month'],
  },
  {
    id: 'multi-location', name: 'Multi-Location Automation', month: 797, setup: 1497, from: true,
    who: 'For companies with more than one location, trade or on-call team.',
    stages: {
      capture: 'All channels, with a separate number for each location',
      reply: 'AI replies on all of those channels',
      triage: 'What’s wrong, how urgent, where the job is. Each location has its own on-call person and backup',
      book: `Each location has its own schedule. ${REMINDERS}`,
      missed: MISSED,
      estimates: 'Every open estimate',
      reactivation: 'Past customers and old inquiries, with consent, including seasonal reminders',
      reviews: 'After each completed job',
      pipeline: 'Every customer, by location',
    },
    extras: ['A monthly check-in on missed calls, replies and bookings', 'Up to 5,000 texts a month'],
  },
];

/** Said the same way beside the plans and in the FAQ. */
const EXACT = 'We confirm it in writing after the audit, before you commit to anything.';

const stageLine = (plan, { id, name: plain }) => {
  const name = plain.replace('follow-up', '<bdi class="nb">follow-up</bdi>');
  if (byQuote.includes(id)) return `<li class="ask"><strong>${name}</strong><span>Confirmed in your quote</span></li>`;
  return plan.stages[id]
    ? `<li class="has${id === 'book' || plan.limited?.includes(id) ? ' has--limit' : ''}"><strong>${name}</strong><span>${plan.stages[id]}</span></li>`
    : `<li class="hasnt"><strong>${name}</strong><span>Not included</span></li>`;
};

export const pricingSection = () => `<section class="section section--tint" id="pricing" aria-labelledby="pricing-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="pricing-h">What it costs</h2>
        <p class="lead">One setup fee, one monthly fee, no long contract. Each plan is listed against the same ten steps, so you can see what’s included and what isn’t.</p>
      </div>
      <div class="plans">
        ${plans.map((p) => `<div class="plan${p.pick ? ' plan--pick' : ''}">
          ${p.pick ? '<p class="plan-pick">Where we’d start most shops</p>' : ''}
          <h3>${p.name}</h3>
          <p class="plan-who">${p.who}</p>
          <p class="plan-price">${p.from ? '<span>From</span> ' : ''}<strong>${usd(p.month)}</strong> <span>a month</span></p>
          <p class="plan-setup">${p.from ? 'From ' : ''}${usd(p.setup)} one-time setup</p>
          <button type="button" class="plan-more" aria-expanded="false" aria-controls="stages-${p.id}">What each step includes</button>
          <ul class="plan-stages" id="stages-${p.id}">${stages.map((st) => stageLine(p, st)).join('')}</ul>
          <ul class="plan-extras">${p.extras.map((i) => `<li>${i}</li>`).join('')}</ul>
          <a class="btn ${p.pick ? 'btn--primary' : 'btn--line'}" href="${cta.href}" data-track="audit_cta_click" data-where="plan-${p.id}">${esc(cta.label)}</a>
        </div>`).join('\n        ')}
      </div>
      <dl class="ledger plan-terms">
        <div><dt>Which one to pick</dt><dd>The free 30-minute audit tells you. If the smallest plan does the job, that’s the one we’ll suggest.</dd></div>
        <div><dt>Your exact price</dt><dd>${EXACT}</dd></div>
        <div><dt>What we can’t promise</dt><dd>We don’t guarantee more booked jobs. How many customers book depends on your prices, your schedule and what they need. We’ll measure it with you.</dd></div>
        <div><dt>If it won’t connect</dt><dd>If we can’t get missed-call text-back working on your phone line, you get the whole setup fee back.</dd></div>
        <div><dt>No long contract</dt><dd>It runs month to month. Cancel with 30 days’ written notice. Your data and your message wording stay yours.</dd></div>
        <div><dt>What’s extra</dt><dd>US carrier registration fees, your own phone provider’s charges and texts above the plan limit are passed on at cost. Your quote lists them before you decide.</dd></div>
      </dl>
    </div>
  </section>`;

/** Short price answer for FAQs. `href` points at the plans on the page it is shown on. */
export const priceAnswer = (href = '/services#pricing') => `<p>Plans start at ${usd(plans[0].month)} a month plus a ${usd(plans[0].setup)} one-time setup for Essential Automation, which covers missed calls only: the text back, the urgency check, booking and the pipeline. Business Automation, which adds texts, website forms, direct messages, estimate follow-up and review requests, is ${usd(plans[1].month)} a month plus ${usd(plans[1].setup)} setup. Multi-Location Automation, for companies with more than one location, trade or on-call team, adds messages to past customers and starts from ${usd(plans[2].month)} a month plus ${usd(plans[2].setup)} setup. There’s no long contract, and we confirm your exact price in writing after the audit, before you commit to anything. We don’t guarantee more booked jobs. <a href="${href}">See what each plan includes</a>.</p>`;

export const offerCatalog = () => ({
  '@type': 'OfferCatalog',
  '@id': `${site.url}/services#pricing`,
  name: 'CRM Flow Lab plans',
  itemListElement: plans.map((p) => ({
    '@type': 'Offer',
    name: p.name,
    description: `${p.who} Covers: ${stages.filter((st) => p.stages[st.id]).map((st) => st.name.toLowerCase().replace('crm', 'CRM')).join(', ')}.`,
    url: `${site.url}/services#pricing`,
    seller: { '@id': `${site.url}/#organization` },
    priceSpecification: [
      { '@type': 'UnitPriceSpecification', name: 'Monthly fee', [p.from ? 'minPrice' : 'price']: p.month, priceCurrency: 'USD', unitText: 'month' },
      { '@type': 'UnitPriceSpecification', name: 'One-time setup', [p.from ? 'minPrice' : 'price']: p.setup, priceCurrency: 'USD' },
    ],
  })),
});
