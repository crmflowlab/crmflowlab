import { ctaButton, faq, finalCta, inspectionSheet, triageRules } from '../lib/components.mjs';
import * as ui from '../lib/mockups.mjs';
import { videoSection, videoSchema } from '../lib/video.mjs';
import { faqPage } from '../lib/schema.mjs';
import { priceAnswer } from '../lib/pricing.mjs';

const PEW = 'https://www.pewresearch.org/short-reads/2020/12/14/most-americans-dont-answer-cellphone-calls-from-unknown-numbers/';
const HBR = 'https://hbr.org/2011/03/the-short-life-of-online-sales-leads';

const questions = [
  ['What does CRM Flow Lab do?',
    '<p>CRM Flow Lab sets up missed-call recovery and AI follow-up for HVAC and plumbing companies in the United States. When your team can’t answer, the caller gets a text, the right questions and a time on your schedule. We don’t run ads, answer your phones with a call center or replace your dispatcher.</p>'],
  ['What is missed-call text-back?',
    '<p>Missed-call text-back sends a text message to a caller automatically when their call to your business isn’t answered. It keeps the conversation going while they still need help. The caller can reply in their own words, and the system asks what’s wrong, sorts emergencies from routine jobs and offers open times.</p>'],
  ['What happens when someone calls after hours?',
    '<p>They get the same text within seconds, at any hour. Routine jobs are offered your next open times. Emergencies go straight to the person you’ve named as on call. In the morning, your callback queue shows who called, what they need and what has already been handled.</p>'],
  ['How are gas smells, carbon monoxide alarms and flooding handled?',
    '<p>They leave the automated conversation and go to a named person on your team immediately. Gas smells, carbon monoxide alarms, active flooding, and no heat or cooling with a vulnerable person at home all follow this rule. For gas and carbon monoxide, the caller is told to get out and call 911 first. The AI never diagnoses or handles an emergency.</p>'],
  ['When does a human take over?',
    '<p>A person takes over in every emergency, whenever the caller asks for one, and whenever the system isn’t sure what the caller means. Pricing questions and complaints also go to your team. You decide who gets each kind of alert, and anyone on your team can step into a conversation.</p>'],
  ['Will callers know they are texting an automated assistant?',
    '<p>Yes. We set up the assistant to say it’s automated and to offer a person. Homeowners are deciding whether to let you into their house, so starting with a trick is bad business.</p>'],
  ['What does setup involve, and how long does it take?',
    '<p>Setup needs your business number, your schedule, the jobs and areas you cover, and the names of your on-call people. The timeline depends mostly on your phone provider and on business text registration, which US carriers require and which can take several business days or longer to approve. You’ll get a written timeline before you commit to anything.</p>'],
  ['What does the free Lead-Leak Audit cover?',
    '<p>The audit covers missed calls, response time, after-hours coverage, follow-up gaps and your booking process. You get a short written summary of what we found and which leak to fix first. It’s free, and you don’t have to buy anything to get it.</p>'],
  ['How much does it cost?', priceAnswer],
  ['Can you guarantee more booked jobs?',
    '<p>No. We can make sure missed callers hear from you quickly and that nobody drops off the list. How many of them book depends on your prices, your schedule and what they need. We’ll measure it with you, so you can see for yourself.</p>'],
];

export default ({ clips }) => ({
  path: '/', file: 'index.html', og: 'home',
  title: 'Missed-Call Recovery for HVAC & Plumbing | CRM Flow Lab',
  description: 'CRM Flow Lab helps HVAC and plumbing companies recover missed calls and book more jobs with AI follow-up. Start with a free Lead-Leak Audit.',
  h1: 'Your next job is calling. Make sure someone answers.',
  bodyClass: 'page-home',
  schema: [faqPage(questions, '/'), videoSchema('demo', clips.demo, '/'), videoSchema('system', clips.system, '/')],
  body: `<section class="hero">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <h1>Your next job is calling. <span>Make sure someone answers.</span></h1>
        <p class="lead">CRM Flow Lab helps HVAC and plumbing companies recover missed calls and book more jobs with AI follow-up. When your crew can’t pick up, the caller gets a text within seconds and a time on your schedule.</p>
        <div class="btn-row">
          ${ctaButton('hero')}
          <a class="btn btn--ghost" href="#demo" data-track="demo_click">Watch the Demo</a>
        </div>
      </div>
      <figure class="hero-stage">
        ${ui.phone(ui.heroThread, { id: 'hero-phone', label: 'Example text conversation after a missed call' })}
        <div class="hero-ticket">${ui.ticket()}</div>
        <figcaption><span>Example with a sample company and caller.</span> <button type="button" class="replay" id="replay" hidden>Replay</button></figcaption>
      </figure>
    </div>
  </section>

  <section class="section" id="demo" aria-labelledby="demo-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="demo-h">The business that answers first wins</h2>
        <p class="lead">A homeowner with a dead furnace isn’t comparing brands. They’re working down a list until somebody responds. Here’s what it looks like when that somebody is you.</p>
      </div>
      ${videoSection('demo', clips.demo)}
    </div>
  </section>

  <section class="section" id="full-system" aria-labelledby="full-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="full-h">One system, from first call to five-star review.</h2>
        <p class="lead">Catching the missed call is the start. This video follows a lead the rest of the way: the reply, the emergency check, the booking, the estimate, the review and the pipeline that holds it all together.</p>
      </div>
      ${videoSection('system', clips.system)}
    </div>
  </section>

  <section class="section section--tint" aria-labelledby="problem-h">
    <div class="wrap split">
      <div>
        <h2 id="problem-h">Good shops lose jobs in the gaps</h2>
        <p>It’s rarely bad work. It’s that the people who would answer the phone are on a roof, under a sink or asleep.</p>
      </div>
      <dl class="ledger">
        <div><dt>Missed calls</dt><dd>The phone rings while everyone’s hands are full. Nobody knows who it was, what they needed or whether they called someone else.</dd></div>
        <div><dt>Slow replies</dt><dd>You call back at 5 PM from a number they don’t recognize. In a 2020 Pew survey, <a href="${PEW}" rel="noopener">about eight in ten US adults said they generally don’t answer unknown numbers</a>. Many check voicemail. A text tells them who you are right away.</dd></div>
        <div><dt>No follow-up</dt><dd>The estimate went out two weeks ago and nobody has asked about it since. Speed matters early too: a <a href="${HBR}" rel="noopener">2011 Harvard Business Review study of online leads</a> found firms that tried within an hour were nearly seven times as likely to have a real conversation as those that waited an hour longer.</dd></div>
      </dl>
    </div>
  </section>

  <section class="section" id="steps" aria-labelledby="steps-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="steps-h">From missed call to booked job in four steps</h2>
        <p class="lead">One call, followed minute by minute. The times are an example. The order never changes.</p>
      </div>
      <ol class="clock">
        <li>
          <p class="clock-time">2:14 PM</p>
          <h3>The call is missed</h3>
          <p>Your number rings out because the crew is busy. The system sees it the moment it happens.</p>
          ${ui.incomingCall()}
        </li>
        <li>
          <p class="clock-time">Seconds later</p>
          <h3>The caller gets a text</h3>
          <p>It comes from your company and asks the one question that matters first: is this an emergency?</p>
          ${ui.firstText()}
        </li>
        <li>
          <p class="clock-time">2:15 PM</p>
          <h3>Emergency or routine</h3>
          <p>Emergencies go to a named person right away. Routine jobs get a few short questions and your open times.</p>
          ${ui.triageCard()}
        </li>
        <li>
          <p class="clock-time">2:16 PM</p>
          <h3>The job is booked</h3>
          <p>It lands on your calendar. You get an alert, and anyone still waiting shows up in your callback queue.</p>
          ${ui.ticket({ compact: true })}
        </li>
      </ol>
      <p class="section-link"><a href="/how-it-works">See the full conversation and the owner alerts</a></p>
    </div>
  </section>

  <section class="section section--navy" id="emergencies" aria-labelledby="emg-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="emg-h">Emergencies go to a human, every time</h2>
        <p class="lead">AI is good at asking questions and booking routine work. It has no business handling a gas leak. These four situations stop the automated conversation and alert the person you’ve named, immediately.</p>
      </div>
      ${triageRules()}
      <p class="section-link"><a href="/how-it-works#escalation">Read the full escalation rules</a></p>
    </div>
  </section>

  <section class="section" id="audit" aria-labelledby="audit-h">
    <div class="wrap split">
      <div>
        <h2 id="audit-h">Start with a free inspection</h2>
        <p>You wouldn’t quote a system without looking at it. Neither would we. The Lead-Leak Audit checks the five places jobs usually get lost, and you keep the written summary either way.</p>
        ${ctaButton('audit-section')}
      </div>
      ${inspectionSheet()}
    </div>
  </section>

  <section class="section section--tint" id="fit" aria-labelledby="fit-h">
    <div class="wrap">
      <h2 id="fit-h">Is this for your company?</h2>
      <div class="fit">
        <div>
          <h3>A good fit</h3>
          <ul class="list-yes">
            <li>You run an HVAC or plumbing company in the United States.</li>
            <li>Your crews are in the field and calls go to voicemail when it’s busy.</li>
            <li>You don’t have a dispatcher answering around the clock.</li>
            <li>You have estimates and old inquiries nobody has followed up on.</li>
            <li>You can name at least one person who will take emergency alerts.</li>
          </ul>
        </div>
        <div>
          <h3>Not a good fit</h3>
          <ul class="list-no">
            <li>A live person already answers every call, day and night.</li>
            <li>You want AI to deal with emergencies so nobody has to be on call.</li>
            <li>You want to text purchased lists or people who never contacted you.</li>
            <li>Your schedule is full and you aren’t taking new customers.</li>
          </ul>
        </div>
      </div>
    </div>
  </section>

  ${faq(questions)}
  ${finalCta({ where: 'home-final' })}`,
});
