import { site } from '../site.config.mjs';
import { crumbs, finalCta } from '../lib/components.mjs';

const trail = [['/about', 'About']];

export default () => ({
  path: '/about', file: 'about.html', og: 'about', schemaType: 'AboutPage',
  title: 'About CRM Flow Lab | Built for HVAC and Plumbing Companies',
  description: 'CRM Flow Lab is a founder-led company that builds follow-up systems for US HVAC and plumbing companies. Who we are, what we do and what we don’t.',
  h1: 'We help home-service companies answer first',
  trail,
  body: `<section class="page-head">
    <div class="wrap">
      ${crumbs(trail)}
      <h1>We help home-service companies answer first</h1>
      <p class="lead">CRM Flow Lab is a founder-led company that builds complete follow-up systems for HVAC and plumbing companies in the United States, from the first call to the review request. We build it, test it with you and keep it working.</p>
    </div>
  </section>

  <section class="section section--flush" id="founder" aria-labelledby="founder-h">
    <div class="wrap founder">
      <figure>
        <img src="${site.founder.photo}" width="560" height="560" alt="${site.founder.name}, founder of CRM Flow Lab" />
        <figcaption><strong>${site.founder.name}</strong> ${site.founder.role}</figcaption>
      </figure>
      <div>
        <h2 id="founder-h">You deal with the person who builds it</h2>
        <p>CRM Flow Lab is run by ${site.founder.name}. He does the audits, designs the call flow with you and builds the system. There’s no sales team to hand you off to, so the person who made you a promise is the person who has to keep it.</p>
        <p>He runs the business from Lahore, Pakistan, and works remotely with HVAC and plumbing companies across the United States. For calls and letters there’s a US phone number, <a href="tel:${site.phone.e164}"><span class="nb">${site.phone.display}</span></a>, and a US mailing address: ${site.address.street}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}.</p>
        <p><a href="${site.social.linkedin}" rel="noopener">${site.founder.name} on LinkedIn</a></p>
      </div>
    </div>
  </section>

  <section class="section section--tint" aria-labelledby="why-h">
    <div class="wrap split">
      <h2 id="why-h">Why home services</h2>
      <div class="prose">
        <p>In most businesses, the person who answers the phone sits next to it. In HVAC and plumbing, the people who could answer are the ones doing the work. The busier you get, the more calls you miss, and the busiest days are the ones when callers need help most.</p>
        <p>That’s a fixable problem. It doesn’t take a call center or a new office hire to send a fast, useful reply and put a time on the calendar. It takes a system that’s set up properly and knows when to get out of the way.</p>
        <p>We chose two trades so we could get the details right: what “no heat” means in January, why a slow drip and a burst pipe need different answers, and which words should always wake somebody up.</p>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="principles-h">
    <div class="wrap split">
      <h2 id="principles-h">How we work</h2>
      <dl class="ledger">
        <div><dt>Answer fast</dt><dd>The first useful reply often decides who gets the job. Everything we build is judged on that first minute.</dd></div>
        <div><dt>Escalate emergencies to humans</dt><dd>Gas, carbon monoxide, flooding and vulnerable people without heat or cooling go to a named person. If you can’t name one, we won’t switch the system on.</dd></div>
        <div><dt>Measure everything</dt><dd>Missed calls, replies, bookings and callbacks are counted from day one. If it isn’t working, you’ll see it as soon as we do.</dd></div>
        <div><dt>No fake claims</dt><dd>We don’t publish testimonials, logos or results we can’t document. When a number appears on this site, its source is next to it. Demos are labeled as demos.</dd></div>
      </dl>
    </div>
  </section>

  <section class="section section--tint" id="facts" aria-labelledby="facts-h">
    <div class="wrap">
      <h2 id="facts-h">The short version</h2>
      <div class="fit">
        <div>
          <h3>What we do</h3>
          <ul class="list-yes">
            <li>Text back missed callers within seconds</li>
            <li>Follow up on calls, texts, website inquiries and supported direct messages</li>
            <li>Sort emergencies from routine jobs and alert a named person</li>
            <li>Book jobs, follow up on open estimates and ask for reviews</li>
            <li>Give owners alerts and a clear callback queue</li>
          </ul>
        </div>
        <div>
          <h3>What we don’t do</h3>
          <ul class="list-no">
            <li>Answer live calls or run a call center</li>
            <li>Handle emergencies with AI</li>
            <li>Run ads or build marketing campaigns</li>
            <li>Text people who never contacted you</li>
            <li>Guarantee a number of leads, bookings or sales</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
  ${finalCta({ heading: 'Start with the audit', where: 'about-final' })}`,
});
