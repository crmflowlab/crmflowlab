import { crumbs, faq, finalCta, emergencies, ctaButton } from '../lib/components.mjs';
import * as ui from '../lib/mockups.mjs';
import { videoSection, videoSchema } from '../lib/video.mjs';
import { faqPage } from '../lib/schema.mjs';
import { stages } from '../lib/stages.mjs';

const trail = [['/how-it-works', 'How it works']];

const questions = [
  ['What is missed-call text-back?',
    '<p>Missed-call text-back sends a text message to a caller automatically when their call to your business isn’t answered. It keeps the conversation going while they still need help. The caller can reply in their own words, and the system asks what’s wrong, sorts emergencies from routine jobs and offers open times.</p>'],
  ['Do I have to change my business phone number?',
    '<p>Usually not. Most business lines can forward unanswered calls or report them to another system, and that’s enough to trigger the text. Some phone providers make this harder than others, so we check yours during the audit before anyone commits to anything.</p>'],
  ['What if the caller is on a landline?',
    '<p>A landline can’t receive the text. Those calls go straight to your callback queue, marked as needing a phone call, so they don’t get lost.</p>'],
  ['What if the AI gets something wrong?',
    '<p>When a reply is unclear, the system is set up to hand over instead of guessing. The conversation goes to a person with the full history attached. You can read every message, and we correct the wording and rules as real conversations come in.</p>'],
  ['Does it work for website forms and social media messages?',
    '<p>Yes, for website inquiries and texts. Direct messages from Facebook and Instagram can be included where the platform supports it for your type of account. We confirm which channels will work before setup starts.</p>'],
];

export default ({ clips }) => ({
  path: '/how-it-works', file: 'how-it-works.html', og: 'how-it-works',
  title: 'How HVAC & Plumbing Automation Works | CRM Flow Lab',
  description: 'How one system runs an HVAC or plumbing business from first inquiry to repeat work: ten steps, a demo, a sample conversation and the emergency rules.',
  h1: 'How the whole system works, step by step',
  trail,
  schema: [videoSchema('demo', clips.demo, '/how-it-works'), faqPage(questions, '/how-it-works')],
  videos: ['demo'],
  body: `<section class="page-head">
    <div class="wrap">
      ${crumbs(trail)}
      <h1>How the whole system works, step by step</h1>
      <p class="lead">One customer, ten steps. The system picks up the first inquiry, gets the job booked, keeps the customer informed, follows up afterward and brings them back next season. You see every step, and a person takes over whenever one is needed.</p>
    </div>
  </section>

  <section class="section section--flush" id="journey" aria-labelledby="journey-h">
    <div class="wrap split">
      <div>
        <h2 id="journey-h">From first inquiry to repeat work</h2>
        <p>The steps are connected. What happens in one step sets off the next, so nobody has to remember what comes next.</p>
        <p>Which steps you get depends on <a href="/services#pricing">the plan you choose</a>.</p>
      </div>
      <ol class="steps">
        ${stages.map((s) => `<li><h3>${s.name}</h3><p>${s.what}</p></li>`).join('\n        ')}
      </ol>
    </div>
  </section>

  <section class="section section--tint" id="demo" aria-labelledby="demo-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="demo-h">One step up close: missed-call recovery</h2>
        <p class="lead">Step 5 is easy to show, so here it is in detail. Texts, website forms and messages go through the same urgency check and booking.</p>
      </div>
      ${videoSection('demo', clips.demo)}
      <p class="section-link">This one follows a single caller. <a href="/#demo">Watch the video about the system</a></p>
    </div>
  </section>

  <section class="section section--tint" id="flow" aria-labelledby="flow-h">
    <div class="wrap split">
      <h2 id="flow-h">What happens after a missed call</h2>
      <ol class="steps">
        <li><h3>A call goes unanswered</h3><p>It rings out, hits voicemail, or comes in while every line is busy. The system records the number and the time.</p></li>
        <li><h3>A text goes out within seconds</h3><p>It names your company, apologizes for the missed call and asks whether this is an emergency. The caller doesn’t have to explain themselves to a voicemail box.</p></li>
        <li><h3>The caller replies in their own words</h3><p>“AC is blowing warm” and “no hot water since yesterday” both work. The AI reads the reply and asks only what your team needs: the problem, the address and how urgent it is.</p></li>
        <li><h3>Emergencies leave the conversation</h3><p>Anything on your emergency list goes to your on-call person right away, by call and text. If they don’t confirm, the backup you named is contacted next.</p></li>
        <li><h3>Routine jobs get a time</h3><p>The caller is offered open slots from your schedule and picks one. If nothing fits, they go into the callback queue with a note.</p></li>
        <li><h3>Your team sees what happened</h3><p>You get an alert for each booking. The queue shows who is booked, who is waiting and who needs a person to call them.</p></li>
        <li><h3>Quiet callers get one more nudge</h3><p>If someone never replies, they get a short follow-up, then a spot in the queue for a phone call. Anyone who texts STOP is left alone.</p></li>
      </ol>
    </div>
  </section>

  <section class="section" id="conversation" aria-labelledby="conv-h">
    <div class="wrap convo">
      <div class="convo-copy">
        <h2 id="conv-h">An example conversation</h2>
        <p>A homeowner calls a plumbing company just before 7 PM. The office is closed and nobody picks up.</p>
        <p>Look at what the system does with “not sure if that’s an emergency.” It asks about spreading water, then gas and carbon monoxide, before it offers a time. If any answer had been yes, the booking would have stopped and the on-call plumber’s phone would have rung.</p>
        <p class="note">This is a sample company, a sample caller and sample wording. Yours is written with you and approved by you.</p>
      </div>
      <figure>
        ${ui.phone(ui.fullThread, { company: 'Sample Plumbing', label: 'Full example text conversation about a leaking water heater' })}
      </figure>
    </div>
  </section>

  <section class="section section--tint" id="booking" aria-labelledby="book-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="book-h">What you and your office see</h2>
        <p class="lead">Two things matter to an owner: being told when something needs you, and not being told when it doesn’t.</p>
      </div>
      <div class="show">
        <div><h3>The job, on your calendar</h3><p>The time, the problem and the caller’s number, in one place.</p>${ui.ticket()}</div>
        <div><h3>The alert, on your phone</h3><p>One text per booking, so you know without checking anything.</p>${ui.ownerAlert()}</div>
      </div>
      <h3 class="queue-h">The callback queue</h3>
      <p>Everyone who still needs a human, in order of urgency. When the queue is empty, nobody is waiting on you.</p>
      ${ui.callbackQueue()}
    </div>
  </section>

  <section class="section section--navy" id="escalation" aria-labelledby="esc-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="esc-h">Emergency escalation rules</h2>
        <p class="lead">These rules are switched on before anything else, and they can’t be traded away for more bookings. The AI recognizes a possible emergency, gives the caller the safety message, and gets a human. That’s all it does.</p>
      </div>
      <div class="hazard hazard--split">
        <ul class="hazard-list">
          ${emergencies.map(([n, w]) => `<li><h3>${n}</h3><p>${w}</p></li>`).join('\n          ')}
        </ul>
        ${ui.emergencyAlert()}
      </div>
      <ul class="rules">
        <li><strong>A named human, always.</strong> You give us a primary on-call person and a backup. Without them, we don’t turn the system on.</li>
        <li><strong>When in doubt, treat it as an emergency.</strong> An unclear answer about gas, carbon monoxide or water goes to a person.</li>
        <li><strong>911 comes first.</strong> This service doesn’t contact 911 or your gas utility for the caller. It tells the caller to do it.</li>
        <li><strong>You approve the wording.</strong> Safety messages are written with you and reviewed before launch.</li>
      </ul>
      <p class="section-link"><a href="/resources/after-hours-emergency-triage-rules">Read the full guide to after-hours triage rules</a></p>
    </div>
  </section>

  <section class="section" id="full-system" aria-labelledby="full-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="full-h">Everything in one pipeline</h2>
        <p class="lead">A booked job isn’t the end of it. Customers need a reminder and an update, estimates need chasing, finished jobs need a review request, and past customers need a reason to come back. This is where you see all of it.</p>
      </div>
      ${ui.pipelineBoard()}
      <p class="section-link"><a href="/services">Read about each service</a></p>
    </div>
  </section>

  <section class="section section--tint" id="setup" aria-labelledby="setup-h">
    <div class="wrap split">
      <div>
        <h2 id="setup-h">What we need from you</h2>
        <p>You don’t need new software knowledge. You need about five answers.</p>
        ${ctaButton('how-setup')}
      </div>
      <ul class="list-yes">
        <li>Who provides your business phone line</li>
        <li>Your service area, the jobs you take and the jobs you don’t</li>
        <li>The times you’re willing to offer, and where your schedule lives today</li>
        <li>Your primary on-call person and one backup</li>
        <li>Your legal business details, because US carriers require businesses to register before texting customers this way</li>
      </ul>
    </div>
  </section>

  ${faq(questions, { heading: 'Common questions about the setup' })}
  ${finalCta({ heading: 'See where your own business leaks', where: 'how-final' })}`,
});
