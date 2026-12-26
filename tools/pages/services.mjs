import { crumbs, finalCta } from '../lib/components.mjs';
import { esc } from '../lib/html.mjs';
import * as ui from '../lib/mockups.mjs';
import { service } from '../lib/schema.mjs';
import { pricingSection, offerCatalog } from '../lib/pricing.mjs';
import { videoSection, videoSchema } from '../lib/video.mjs';

const trail = [['/services', 'Services']];

const services = [
  {
    id: 'missed-call-recovery', name: 'Missed-Call Recovery',
    description: 'An automatic text to every missed caller within seconds, followed by emergency triage, appointment booking and a callback queue.',
    lead: 'Every missed caller hears from you before they’ve finished looking for someone else.',
    body: `<p>When a call goes unanswered, the caller gets a text within seconds. It asks whether this is an emergency, collects the basics and offers a time. Emergencies go to your on-call person. Everything else is booked or put in the callback queue.</p>
      <h3>What changes for you</h3>
      <ul class="list-yes"><li>Callers get an answer at lunch, on weekends and at 11 PM.</li><li>Your crew can keep both hands on the job.</li><li>You can see every missed call and what became of it.</li></ul>
      <h3>What it doesn’t do</h3>
      <p>It doesn’t answer live phone calls, and it doesn’t handle emergencies. A person does.</p>`,
    mock: () => ui.firstText() + ui.ticket({ compact: true }),
  },
  {
    id: 'lead-follow-up', name: 'AI Lead Follow-Up',
    description: 'Fast, consistent follow-up for calls, texts, website inquiries and, where supported, direct messages, with handover to a person when needed.',
    lead: 'Calls, texts, website forms and direct messages all get a reply right away, instead of whenever someone checks.',
    body: `<p>A form filled out at 9 PM is a customer who’s ready at 9 PM. The AI replies, asks what they need and offers a time, using rules and wording you’ve approved. Facebook and Instagram messages can be included where the platform supports it.</p>
      <h3>What changes for you</h3>
      <ul class="list-yes"><li>Every inquiry gets a first reply without anyone watching an inbox.</li><li>Your team steps in with the details already collected.</li><li>Nobody gets five messages because three people replied.</li></ul>
      <h3>What it doesn’t do</h3>
      <p>It doesn’t text people who never contacted you, and it doesn’t make up prices. Pricing questions go to your team.</p>`,
    mock: () => ui.leadInbox() + ui.webLead(),
  },
  {
    id: 'estimate-follow-up', name: 'Estimate Follow-Up',
    description: 'Scheduled, polite follow-up on unbooked estimates and older leads, with replies passed to the person who quoted the job. Past customers can be included with their consent.',
    lead: 'The estimates you already did the work for get a second and third touch.',
    body: `<p>You drove out, looked at the job and wrote it up. Then the week got busy. We set up a short series of messages for open estimates and older inquiries, spaced out and written in your voice. When someone replies, it goes to the person who quoted the job.</p>
      <h3>What changes for you</h3>
      <ul class="list-yes"><li>Every estimate gets followed up, not only the ones you remember.</li><li>You find out who chose someone else, and can ask why.</li><li>Messages stop as soon as the person replies, books or opts out.</li></ul>
      <h3>Past customers, with consent</h3>
      <p>The same approach brings back people you’ve already worked for, such as a reminder for a yearly checkup. It only goes to customers who agreed to hear from you, and STOP always works. This is part of the Multi-Location plan.</p>
      <h3>What it doesn’t do</h3>
      <p>It doesn’t offer discounts or pressure anyone, unless you decide to make an offer.</p>`,
    mock: () => ui.estimateFollowUp() + ui.reactivation(),
  },
  {
    id: 'review-requests', name: 'Review Requests',
    description: 'An automatic, honest review request after each completed job, sent the same way to every customer.',
    lead: 'Customers get asked for a review while they still remember how well the job went.',
    body: `<p>When a job is marked complete, the customer gets a short thank-you with your review link. Every customer gets the same request. We don’t screen out unhappy ones, because Google’s policies don’t allow businesses to <a href="https://searchengineland.com/google-review-guidelines-say-discouraging-negative-or-selectively-soliciting-positive-reviews-is-not-allowed-388541" rel="noopener">discourage negative reviews or ask only happy customers</a>.</p>
      <h3>What changes for you</h3>
      <ul class="list-yes"><li>Asking happens every time, not only when someone remembers.</li><li>The request arrives close to the job, with a direct link.</li><li>If a customer texts back with a complaint, you hear about it right away.</li></ul>
      <h3>What it doesn’t do</h3>
      <p>It doesn’t buy, write or filter reviews, and it doesn’t offer rewards for them.</p>`,
    mock: () => ui.reviewRequest(),
  },
  {
    id: 'crm-pipeline', name: 'CRM Pipeline & Owner Alerts',
    description: 'One pipeline that shows where every lead stands, from new to review asked, with owner alerts for bookings and emergencies and a callback queue for everyone who still needs a person.',
    lead: 'Every lead has a name, a stage and a next step, so nobody gets forgotten.',
    body: `<p>Each call, text, form and message becomes one contact with its whole conversation attached. The contact moves through five stages: new lead, replied, booked, estimate sent and review asked. If a card sits still, you can see it, and so can your office.</p>
      <h3>What you see each day</h3>
      <ul class="list-yes"><li><strong>Alerts:</strong> a text for each booked job, and an immediate alert for each emergency.</li><li><strong>The callback queue:</strong> everyone who still needs a person, most urgent first.</li><li><strong>The pipeline:</strong> how many leads are at each stage, and what happens next for each one.</li></ul>
      <h3>What it doesn’t do</h3>
      <p>It doesn’t replace your invoicing or dispatch software. We look at what you already use during the audit and tell you what can be connected before you decide.</p>`,
    mock: () => ui.ownerAlert() + ui.miniPipeline(),
    wide: () => `${ui.pipelineBoard()}
      <h3 class="queue-h">The callback queue</h3>
      <p>Everyone who still needs a human, in order of urgency. When the queue is empty, nobody is waiting on you.</p>
      ${ui.callbackQueue()}`,
  },
];

export default ({ clips }) => ({
  path: '/services', file: 'services.html', og: 'services',
  title: 'HVAC & Plumbing Follow-Up Services & Pricing | CRM Flow Lab',
  description: 'Missed-call recovery, AI lead follow-up, estimate follow-up, review requests and a CRM pipeline for HVAC and plumbing companies. Plans from $297 a month.',
  h1: 'Lead recovery and follow-up for HVAC and plumbing companies',
  trail,
  schema: [...services.map(service), offerCatalog(), videoSchema('services', clips.services, '/services')],
  videos: ['services'],
  body: `<section class="page-head">
    <div class="wrap">
      ${crumbs(trail)}
      <h1>Lead recovery and follow-up for HVAC and plumbing companies</h1>
      <p class="lead">Four services close the places jobs get lost: the missed call, the slow reply, the forgotten estimate and the review nobody asked for. The fifth, the pipeline, keeps every lead in view. The audit tells you where to start.</p>
    </div>
  </section>
  <section class="section section--flush" id="overview" aria-labelledby="overview-h">
    <div class="wrap">
      <h2 id="overview-h" class="sr-only">The short version</h2>
      ${videoSection('services', clips.services)}
      <ul class="jump">
        ${services.map((s) => `<li><a href="#${s.id}">${esc(s.name)}</a></li>`).join('\n        ')}
        <li><a href="#pricing">Pricing</a></li>
      </ul>
      <p class="section-link">This is the short version. <a href="/#demo">Watch the full system, end to end</a></p>
    </div>
  </section>
  ${services.map((s, i) => `<section class="section${i % 2 ? '' : ' section--tint'} service" id="${s.id}" aria-labelledby="${s.id}-h">
    <div class="wrap service-grid">
      <div>
        <h2 id="${s.id}-h">${esc(s.name)}</h2>
        <p class="lead">${s.lead}</p>
        ${s.body}
      </div>
      <div class="service-mock">${s.mock()}<p class="caption">Sample messages and details.</p></div>
    </div>${s.wide ? `
    <div class="wrap service-wide">
      ${s.wide()}
    </div>` : ''}
  </section>`).join('\n  ')}
  ${pricingSection()}
  ${finalCta({ heading: 'Not sure which plan you need?', body: 'That’s what the audit is for. Five checks, one written summary, no obligation.', where: 'services-final' })}`,
});
