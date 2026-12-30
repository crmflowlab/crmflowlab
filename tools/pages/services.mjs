import { crumbs, finalCta } from '../lib/components.mjs';
import { esc } from '../lib/html.mjs';
import * as ui from '../lib/mockups.mjs';
import { service } from '../lib/schema.mjs';
import { pricingSection, offerCatalog } from '../lib/pricing.mjs';
import { videoSection, videoSchema } from '../lib/video.mjs';

const trail = [['/services', 'Services']];

const services = [
  {
    id: 'inquiries', steps: 'Steps 1 and 2', name: 'Inquiry Capture & Instant Replies',
    description: 'Calls, texts, website inquiries and, where supported, direct messages captured in one place and answered within seconds, day and night, with handover to a person when needed.',
    lead: 'Calls, texts, website forms and direct messages land in one list, and each one gets a reply right away.',
    body: `<p>A form filled out at 9 PM is a customer who’s ready at 9 PM. The AI replies, asks what they need and offers a time, using rules and wording you’ve approved. Facebook and Instagram messages can be included where the platform supports it.</p>
      <h3>What changes for you</h3>
      <ul class="list-yes"><li>Every inquiry gets a first reply without anyone watching an inbox.</li><li>Your team steps in with the details already collected.</li><li>Nobody gets five messages because three people replied.</li></ul>
      <h3>What it doesn’t do</h3>
      <p>It doesn’t find new leads or text people who never contacted you, and it doesn’t make up prices. Pricing questions go to your team.</p>`,
    mock: () => ui.leadInbox() + ui.webLead(),
  },
  {
    id: 'booking', steps: 'Steps 3 and 4', name: 'Urgency Check, Booking & Reminders',
    description: 'An urgency check that sends emergencies to a named on-call person, then booking, confirmation and appointment reminders for routine jobs.',
    lead: 'Emergencies reach a person. Routine jobs get a time, a confirmation and a reminder.',
    body: `<p>The system asks what’s wrong, how urgent it is and where the job is. Emergencies leave the automation and go to the on-call person you’ve named, with a backup behind them. Everyone else is offered your open times and picks one.</p>
      <h3>Appointment reminders</h3>
      <p>The customer gets a confirmation when they book and a reminder before the visit. If they need to change the time, they reply, and your office doesn’t have to make a round of reminder calls.</p>
      <h3>What changes for you</h3>
      <ul class="list-yes"><li>Booked jobs go on your calendar with the problem and the address.</li><li>Customers know when you’re coming, without a phone call.</li><li>A person is told about every emergency right away.</li></ul>
      <h3>What it doesn’t do</h3>
      <p>It doesn’t handle emergencies. A person does. <a href="/how-it-works#escalation">Read the escalation rules</a>.</p>`,
    mock: () => ui.triageCard() + ui.ticket({ compact: true }) + ui.appointmentReminder(),
  },
  {
    id: 'missed-call-recovery', steps: 'Step 5', name: 'Missed-Call Recovery',
    description: 'An automatic text to every missed caller within seconds, followed by the same urgency check, booking and callback queue as any other inquiry.',
    lead: 'When nobody can pick up, the caller still hears from you within seconds.',
    body: `<p>A missed call becomes a text conversation. It asks whether this is an emergency, collects the basics and offers a time. From there it’s the same path as every other inquiry: emergencies go to your on-call person, and everything else is booked or put in the callback queue.</p>
      <h3>What changes for you</h3>
      <ul class="list-yes"><li>Callers get an answer at lunch, on weekends and at 11 PM.</li><li>Your crew can keep both hands on the job.</li><li>You can see every missed call and what became of it.</li></ul>
      <h3>What it doesn’t do</h3>
      <p>It doesn’t answer live phone calls.</p>`,
    mock: () => ui.firstText(),
  },
  {
    id: 'estimate-follow-up', steps: 'Step 6', name: 'Estimate Follow-Up',
    description: 'Scheduled, polite follow-up on open estimates until there is a yes or a no, with replies passed to the person who quoted the job.',
    lead: 'The estimates you already did the work for get followed up until you have a yes or a no.',
    body: `<p>You drove out, looked at the job and wrote it up. Then the week got busy. We set up a short series of messages for open estimates, spaced out and written in your voice. When someone replies, it goes to the person who quoted the job.</p>
      <h3>What changes for you</h3>
      <ul class="list-yes"><li>Every estimate gets followed up, not only the ones you remember.</li><li>You find out who chose someone else, and can ask why.</li><li>Messages stop as soon as the person replies, books or opts out.</li></ul>
      <h3>What it doesn’t do</h3>
      <p>It doesn’t offer discounts or pressure anyone, unless you decide to make an offer.</p>`,
    mock: () => ui.estimateFollowUp(),
  },
  {
    id: 'job-updates', steps: 'Step 7', name: 'Job Updates for the Customer',
    description: 'Automatic texts that tell the customer when the job is booked, when a technician is assigned and on the way, and when the work is complete.',
    lead: 'Customers know what’s happening with their job without calling to ask.',
    body: `<p>Once a job is on the calendar, the customer gets a short text at each point that matters to them: booked, technician assigned, on the way, job complete. The update goes out when your team changes the job status.</p>
      <h3>What changes for you</h3>
      <ul class="list-yes"><li>Customers don’t have to call the office to ask where the technician is.</li><li>Your technician doesn’t have to stop and phone ahead.</li><li>“Job complete” starts the review request by itself.</li></ul>
      <h3>What it doesn’t do</h3>
      <p>It doesn’t track your vans or guess arrival times. During the audit we look at how you track jobs today and tell you what can be connected. Your written quote says whether job updates are included.</p>`,
    mock: () => ui.jobUpdates(),
  },
  {
    id: 'review-requests', steps: 'Step 8', name: 'Review Requests',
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
    id: 'past-customers', steps: 'Step 9', name: 'Past Customers & Seasonal Reminders',
    description: 'Seasonal and service reminders to past customers who agreed to hear from the company, with replies going straight into booking.',
    lead: 'The customers you’ve already earned hear from you again before they need to search.',
    body: `<p>Most shops have years of past customers and no time to contact them. The system sends each one a short message when it’s useful, and a reply goes straight into booking.</p>
      <h3>Reminders you can set up</h3>
      <ul class="list-yes"><li><strong>Seasonal:</strong> cooling checks before summer, heating checks before winter, pipe checks before a freeze.</li><li><strong>Service:</strong> a yearly checkup, a filter change or a water heater flush.</li><li><strong>Old inquiries:</strong> people who asked once and never booked.</li></ul>
      <h3>What it doesn’t do</h3>
      <p>It only goes to customers who agreed to hear from you, and STOP always works. We don’t use purchased lists. This is part of the Multi-Location Automation plan.</p>`,
    mock: () => ui.reactivation(),
  },
  {
    id: 'crm-pipeline', steps: 'Step 10', name: 'CRM Pipeline & Owner Alerts',
    description: 'One pipeline that shows where every customer stands, from new inquiry to review asked, with owner alerts for bookings and emergencies and a callback queue for everyone who still needs a person.',
    lead: 'Every customer has a name, a stage and a next step, so nobody gets forgotten.',
    body: `<p>Each call, text, form and message becomes one contact with its whole conversation attached. The contact moves through five stages: new inquiry, replied, booked, estimate sent and review asked. If a card sits still, you can see it, and so can your office.</p>
      <h3>What you see each day</h3>
      <ul class="list-yes"><li><strong>Alerts:</strong> a text for each booked job, and an immediate alert for each emergency.</li><li><strong>The callback queue:</strong> everyone who still needs a person, most urgent first.</li><li><strong>The pipeline:</strong> how many customers are at each stage, and what happens next for each one.</li></ul>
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
  title: 'HVAC & Plumbing Automation Services & Pricing | CRM Flow Lab',
  description: 'Automation for HVAC and plumbing companies: replies, booking, reminders, estimates, job updates, reviews, repeat work and a pipeline. From $297 a month.',
  h1: 'Automation for your whole HVAC or plumbing business',
  trail,
  schema: [...services.map(service), offerCatalog(), videoSchema('services', clips.services, '/services')],
  videos: ['services'],
  body: `<section class="page-head">
    <div class="wrap">
      ${crumbs(trail)}
      <h1>Automation for your whole HVAC or plumbing business</h1>
      <p class="lead">Eight services cover all ten steps, from the first inquiry to repeat work. Take the ones you need: <a href="#pricing">each plan</a> says what’s in and what isn’t, and the free 30-minute audit tells you where to start.</p>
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
      <p class="section-link">This video covers four of the steps. <a href="/#demo">Watch the longer one</a></p>
    </div>
  </section>
  ${services.map((s, i) => `<section class="section${i % 2 ? '' : ' section--tint'} service" id="${s.id}" aria-labelledby="${s.id}-h">
    <div class="wrap service-grid">
      <div>
        <p class="service-steps">${s.steps}</p>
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
  ${finalCta({ heading: 'Not sure which plan you need?', body: 'That’s what the audit is for. A free 30-minute video call, five checks, one written summary, no obligation to buy.', where: 'services-final' })}`,
});
