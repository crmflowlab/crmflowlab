import { site, cta } from '../site.config.mjs';
import { esc } from './html.mjs';

export const usd = (n) => `$${n.toLocaleString('en-US')}`;

/** Published plans. Change a number here and the page, FAQ, structured data and llms.txt all follow. */
export const plans = [
  {
    id: 'missed-call-recovery', name: 'Missed-Call Recovery', month: 297, setup: 497,
    who: 'For shops where calls go to voicemail when everyone’s busy.',
    items: [
      'A text to every missed caller within seconds',
      'Emergencies sent to your on-call person and backup',
      'Routine jobs booked into your open times',
      'Owner alerts and the callback queue',
      'Up to 1,000 texts a month',
    ],
  },
  {
    id: 'full-follow-up', name: 'Full Follow-Up', month: 497, setup: 997, pick: true,
    who: 'For shops that also have slow replies and estimates nobody chased.',
    items: [
      'Everything in Missed-Call Recovery',
      'AI replies to website forms, texts and supported direct messages',
      'Follow-up on open estimates',
      'Review requests after completed jobs',
      'A monthly check-in on missed calls, replies and bookings',
      'Up to 2,500 texts a month',
    ],
  },
  {
    id: 'multi-location', name: 'Multi-Location', month: 797, setup: 1497, from: true,
    who: 'For companies with more than one location, trade or on-call team.',
    items: [
      'Everything in Full Follow-Up',
      'Separate numbers, schedules and on-call people for each location',
      'Follow-up with past inquiries who contacted you but never booked',
      'Up to 5,000 texts a month',
    ],
  },
];

export const pricingSection = () => `<section class="section section--tint" id="pricing" aria-labelledby="pricing-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="pricing-h">What it costs</h2>
        <p class="lead">One setup fee, one monthly fee, no long contract. The free audit tells you which plan fits. If the smallest one does the job, that’s the one we’ll suggest.</p>
      </div>
      <div class="plans">
        ${plans.map((p) => `<div class="plan${p.pick ? ' plan--pick' : ''}">
          <h3>${p.name}</h3>
          <p class="plan-who">${p.who}</p>
          <p class="plan-price">${p.from ? '<span>From</span> ' : ''}<strong>${usd(p.month)}</strong> <span>a month</span></p>
          <p class="plan-setup">${p.from ? 'From ' : ''}${usd(p.setup)} one-time setup</p>
          ${p.pick ? '<p class="plan-pick">Where we’d start most shops</p>' : ''}
          <ul class="list-yes">${p.items.map((i) => `<li>${i}</li>`).join('')}</ul>
          <a class="btn ${p.pick ? 'btn--primary' : 'btn--line'}" href="${cta.href}" data-track="audit_cta_click" data-where="plan-${p.id}">${esc(cta.label)}</a>
        </div>`).join('\n        ')}
      </div>
      <dl class="ledger plan-terms">
        <div><dt>If we can’t connect it</dt><dd>If we can’t get missed-call text-back working on your phone line, you get the whole setup fee back.</dd></div>
        <div><dt>Month to month</dt><dd>Cancel with 30 days’ written notice. Your data and your message wording stay yours.</dd></div>
        <div><dt>What’s extra</dt><dd>US carrier registration fees, your own phone provider’s charges and texts above the plan limit are passed on at cost. Your quote lists them before you decide.</dd></div>
      </dl>
    </div>
  </section>`;

export const priceAnswer = `<p>Plans start at ${usd(plans[0].month)} a month plus a ${usd(plans[0].setup)} one-time setup for Missed-Call Recovery. Full Follow-Up, which adds website inquiries, estimates and review requests, is ${usd(plans[1].month)} a month plus ${usd(plans[1].setup)} setup. There’s no long contract. <a href="/services#pricing">See what each plan includes</a>.</p>`;

export const offerCatalog = () => ({
  '@type': 'OfferCatalog',
  '@id': `${site.url}/services#pricing`,
  name: 'CRM Flow Lab plans',
  itemListElement: plans.map((p) => ({
    '@type': 'Offer',
    name: p.name,
    description: p.who,
    url: `${site.url}/services#pricing`,
    seller: { '@id': `${site.url}/#organization` },
    priceSpecification: [
      { '@type': 'UnitPriceSpecification', name: 'Monthly fee', [p.from ? 'minPrice' : 'price']: p.month, priceCurrency: 'USD', unitText: 'month' },
      { '@type': 'UnitPriceSpecification', name: 'One-time setup', [p.from ? 'minPrice' : 'price']: p.setup, priceCurrency: 'USD' },
    ],
  })),
});
