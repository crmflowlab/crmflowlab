import { ctaButton, faq, finalCta, inspectionSheet, triageRules } from '../lib/components.mjs';
import * as ui from '../lib/mockups.mjs';
import { videoSection, videoSchema } from '../lib/video.mjs';
import { faqPage } from '../lib/schema.mjs';
import { pricingSection, priceAnswer, offerCatalog } from '../lib/pricing.mjs';
import { stageCards, stageRail } from '../lib/stages.mjs';

const PEW = 'https://www.pewresearch.org/short-reads/2020/12/14/most-americans-dont-answer-cellphone-calls-from-unknown-numbers/';
const HBR = 'https://hbr.org/2011/03/the-short-life-of-online-sales-leads';

const questions = [
  ['What does CRM Flow Lab do?',
    '<p>CRM Flow Lab automates the whole business of HVAC and plumbing companies in the United States, from the first inquiry to repeat work. The system captures every inquiry, replies within seconds, sends emergencies to a person, books jobs and sends reminders, follows up on estimates, keeps customers updated, asks for reviews and brings past customers back. Everyone sits in one pipeline. We don’t run ads, staff a call center or replace your dispatcher.</p>'],
  ['Is this only for missed calls?',
    '<p>No. Missed-call recovery is one of ten steps. The rest covers texts, website forms and messages, booking and reminders, estimates, job updates, reviews, past customers and the pipeline that ties them together. The smallest plan starts with missed calls, and the larger plans add more steps.</p>'],
  ['What happens when someone calls after hours?',
    '<p>They get the same text within seconds, at any hour. Routine jobs are offered your next open times. Emergencies go straight to the person you’ve named as on call. In the morning, your callback queue shows who called, what they need and what has already been handled.</p>'],
  ['How are gas smells, carbon monoxide alarms and flooding handled?',
    '<p>They leave the automated conversation and go to a named person on your team immediately. Gas smells, carbon monoxide alarms, active flooding, and no heat or cooling with a vulnerable person at home all follow this rule. For gas and carbon monoxide, the caller is told to get out and call 911 first. The AI never diagnoses or handles an emergency.</p>'],
  ['How much does it cost?', priceAnswer('#pricing')],
  ['Do you find new leads for us?',
    '<p>No. We don’t generate or sell leads. We automate how you handle the people who already contact you and the customers you already have.</p>'],
  ['Can you guarantee more booked jobs?',
    '<p>No. We can make sure customers hear from you quickly and that nobody drops off the list. How many of them book depends on your prices, your schedule and what they need. We’ll measure it with you, so you can see for yourself.</p>'],
  ['What does the free Lead-Leak Audit cover?',
    '<p>The audit is a free 30-minute video call. It covers missed calls, response time, after-hours coverage, follow-up gaps and your booking process. You get a short written summary of what we found and which leak to fix first. It’s free, and you don’t have to buy anything to get it.</p>'],
  ['When does a human take over?',
    '<p>A person takes over in every emergency, whenever the caller asks for one, and whenever the system isn’t sure what the caller means. Pricing questions and complaints also go to your team. You decide who gets each kind of alert, and anyone on your team can step into a conversation.</p>'],
  ['Will callers know they are texting an automated assistant?',
    '<p>Yes. We set up the assistant to say it’s automated and to offer a person. Homeowners are deciding whether to let you into their house, so starting with a trick is bad business.</p>'],
  ['Does it work for website forms and direct messages?',
    '<p>Yes. Website inquiries and texts get the same quick reply and the same questions as a missed call. Facebook and Instagram messages can be included where the platform supports it for your type of account, and we confirm that before setup starts. All of them land in the same pipeline.</p>'],
  ['How does estimate follow-up work?',
    '<p>Each open estimate gets a short series of polite messages, spaced out over days and written in your voice, until you have a yes or a no. The messages stop as soon as the customer replies, books or opts out. Replies go to the person who quoted the job. The system doesn’t offer discounts or pressure anyone.</p>'],
  ['What does the customer hear after booking?',
    '<p>They get a confirmation, a reminder before the visit, a text when a technician is assigned and on the way, and a note when the job is complete. The updates go out when your team changes the job status. Confirmations and reminders are included in every plan. Job updates are part of Business Automation and Multi-Location Automation.</p>'],
  ['How do seasonal and service reminders work?',
    '<p>Past customers who agreed to hear from you get a message when it’s useful: cooling before summer, heating before winter, a water heater flush or a yearly checkup. Replies go straight into booking. Reminders to past customers are part of the Multi-Location Automation plan.</p>'],
  ['How do review requests work?',
    '<p>When you mark a job done, the customer gets a short thank-you with your review link. Every customer gets the same request, because Google doesn’t allow businesses to ask only the happy ones. If someone replies with a problem, you hear about it right away.</p>'],
  ['What is the CRM pipeline?',
    '<p>The pipeline is one screen that shows where every customer stands: new inquiry, replied, booked, estimate sent or review asked. Each customer keeps their messages, their details and the next step. You can see who is waiting and which estimate is going quiet without asking around the office.</p>'],
  ['What does the owner see each day?',
    '<p>You see three things: a text for each booked job, an immediate alert for each emergency, and the pipeline with its callback queue. The queue lists everyone who still needs a person, most urgent first. If it’s empty, nobody is waiting on you.</p>'],
  ['What does setup involve, and how long does it take?',
    '<p>Setup needs your business number, your schedule, the jobs and areas you cover, and the names of your on-call people. The timeline depends mostly on your phone provider and on business text registration, which US carriers require and which can take several business days or longer to approve. You’ll get a written timeline before you commit to anything.</p>'],
];

export default ({ clips }) => ({
  path: '/', file: 'index.html', og: 'home',
  title: 'HVAC & Plumbing Business Automation | CRM Flow Lab',
  description: 'We automate the whole HVAC and plumbing business: inquiries, replies, booking, reminders, estimates, job updates, reviews and repeat work, in one pipeline.',
  h1: 'We automate your whole HVAC & plumbing business.',
  bodyClass: 'page-home',
  schema: [faqPage(questions, '/'), videoSchema('whole', clips.whole, '/'), offerCatalog()],
  videos: ['whole'],
  body: `<section class="hero">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <h1>We automate your whole HVAC &amp; plumbing business.</h1>
        <p class="lead">From the first inquiry to the booked job, follow-up, reviews and repeat work, the system runs automatically, so you and your crew don’t have to chase everything by hand.</p>
        <div class="btn-row">
          ${ctaButton('hero')}
          <a class="btn btn--ghost" href="#system" data-track="steps_click">See the Ten Steps</a>
        </div>
      </div>
      <figure class="hero-stage">
        ${ui.customerJourney({ id: 'hero-flow' })}
        <figcaption><span>Example with a sample company and customer.</span> <button type="button" class="replay" id="replay" hidden>Replay</button></figcaption>
      </figure>
    </div>
    <div class="wrap">
      ${stageRail()}
    </div>
  </section>

  <section class="section" aria-labelledby="problem-h">
    <div class="wrap split">
      <div>
        <h2 id="problem-h">Too much of the business runs on you</h2>
        <p>The work itself is rarely the problem. It’s everything around it: answering, booking, reminding, chasing and remembering, all done by hand by people who are already on a job.</p>
        <p><strong>When you get busy, the manual work slips first.</strong> A call goes unanswered, a quote goes quiet, a good customer never hears from you again.</p>
      </div>
      <dl class="ledger">
        <div><dt>You’re the front desk</dt><dd>The phone rings while you’re on a roof or under a sink. You either stop working or let it ring.</dd></div>
        <div><dt>Sticky notes</dt><dd>Names, addresses and “call back Tuesday” live on paper, in texts and in your head. One lost note can cost you a job.</dd></div>
        <div><dt>Slow replies</dt><dd>You call back at 5 PM from a number they don’t recognize. In a 2020 Pew survey, <a href="${PEW}" rel="noopener">about eight in ten US adults said they generally don’t answer unknown numbers</a>. Many check voicemail. A text tells them who you are right away.</dd></div>
        <div><dt>Estimates never chased</dt><dd>The quote went out two weeks ago and nobody has asked about it since. Speed matters early too: a <a href="${HBR}" rel="noopener">2011 Harvard Business Review study of online leads</a> found firms that tried within an hour were nearly seven times as likely to have a real conversation as those that waited an hour longer.</dd></div>
        <div><dt>Past customers forgotten</dt><dd>You fixed their AC last summer. Nobody has contacted them since, and they may not remember who you were.</dd></div>
        <div><dt>No single view</dt><dd>Who’s waiting, who’s booked, who owes you an answer? Finding out means asking around the office.</dd></div>
      </dl>
    </div>
  </section>

  <section class="section section--tint" id="system" aria-labelledby="system-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="system-h">One connected system, in ten steps</h2>
        <p class="lead">Each step hands over to the next, from the first inquiry to the next season’s job. The messages and names are samples. Yours are written with you. Which steps you get depends on <a href="#pricing">the plan you choose</a>.</p>
      </div>
      ${stageCards()}
    </div>
  </section>

  <section class="section" id="video" aria-labelledby="video-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="video-h">The whole system, in about a minute</h2>
        <p class="lead">From the first inquiry to the repeat job — capture, instant replies, booking and reminders, job updates, reviews and seasonal reminders, running automatically.</p>
      </div>
      ${videoSection('whole', clips.whole)}
    </div>
  </section>

  <section class="section" id="pipeline" aria-labelledby="pipe-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="pipe-h">Every customer, in one pipeline</h2>
        <p class="lead">This is what you open in the morning. A customer moves along with each reply, booking, estimate and review request. If a card stops moving, you can see it, so nothing falls through the cracks.</p>
      </div>
      ${ui.pipelineBoard()}
      <p class="section-link"><a href="/services#crm-pipeline">What you and your office see in the pipeline</a></p>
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

  <section class="section" id="client-work" aria-label="Our client work">
    <div class="wrap">
      <div class="client-card">
        <h2 id="client-h">Our work with #1 Air Source</h2>
        <p class="client-intro"><a href="https://www.1airsource.com/" rel="noopener">#1 Air Source LLC</a> is an HVAC company in West Melbourne, Florida. We automated its customer process from start to finish, from the first inquiry to repeat work.</p>
        <dl class="client-list">
          <div><dt>Calls and inquiries</dt><dd>Calls, texts and website forms land in one place and get an instant reply.</dd></div>
          <div><dt>Missed calls</dt><dd>Every missed caller gets a text back within seconds.</dd></div>
          <div><dt>Emergencies</dt><dd>Urgent jobs go straight to a person on call.</dd></div>
          <div><dt>Booking</dt><dd>Jobs are booked and confirmed, with a reminder before the visit.</dd></div>
          <div><dt>Follow-up</dt><dd>Estimate follow-up, job updates, review requests and seasonal reminders go out automatically.</dd></div>
          <div><dt>Pipeline</dt><dd>The owner sees every customer on one screen.</dd></div>
        </dl>
      </div>
      <div class="client-card">
        <h2>Our work with Total Comfort Solutions</h2>
        <p class="client-intro"><a href="https://tcsheatingandair.com/" rel="noopener">Total Comfort Solutions Heating &amp; Air Conditioning</a> is an HVAC company in New Britain, Pennsylvania. We worked with the company on automating its customer process.</p>
      </div>
      <p class="client-cta">${ctaButton('client-work', { label: 'Book Your Free 30-Minute Lead-Leak Audit' })}</p>
    </div>
  </section>

  ${pricingSection()}

  <section class="section" id="audit" aria-labelledby="audit-h">
    <div class="wrap split">
      <div>
        <h2 id="audit-h">Start with a free inspection</h2>
        <p>You wouldn’t quote a system without looking at it. Neither would we. The Lead-Leak Audit is a free 30-minute video call that checks the five places jobs usually get lost, and you keep the written summary either way. There’s no obligation to buy.</p>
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
            <li>You or your office still answer, book, remind and chase by hand.</li>
            <li>You don’t have a dispatcher answering around the clock.</li>
            <li>You have open estimates and past customers nobody has contacted.</li>
            <li>You can name at least one person who will take emergency alerts.</li>
          </ul>
        </div>
        <div>
          <h3>Not a good fit</h3>
          <ul class="list-no">
            <li>Your office already handles every step of this, day and night.</li>
            <li>You’re looking for someone to find you new leads.</li>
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
