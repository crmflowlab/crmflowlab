import { site } from '../site.config.mjs';
import { crumbs, finalCta, authorBox, sourceList, ctaButton } from '../lib/components.mjs';
import { article } from '../lib/schema.mjs';
import { longDate } from '../lib/html.mjs';

const SRC = {
  pew: { title: 'Most Americans don’t answer cellphone calls from unknown numbers', url: 'https://www.pewresearch.org/short-reads/2020/12/14/most-americans-dont-answer-cellphone-calls-from-unknown-numbers/', note: 'Pew Research Center, December 2020. Survey of 10,211 US adults.' },
  hbr: { title: 'The Short Life of Online Sales Leads', url: 'https://hbr.org/2011/03/the-short-life-of-online-sales-leads', note: 'Oldroyd, McElheran and Elkington, Harvard Business Review, March 2011. About online leads in several industries, not calls to contractors.' },
  phmsa: { title: 'Pipeline leak recognition and what to do', url: 'https://www.phmsa.dot.gov/safety-awareness/pipeline/pipeline-leak-recognition-and-what-do', note: 'Pipeline and Hazardous Materials Safety Administration, US Department of Transportation.' },
  kcc: { title: 'Natural gas safety', url: 'https://www.kcc.ks.gov/natural-gas-pipeline-safety-liquid-pipeline/natural-gas-safety', note: 'Kansas Corporation Commission.' },
  cpsc: { title: 'Carbon monoxide fact sheet', url: 'https://www.cpsc.gov/safety-education/safety-guides/carbon-monoxide/carbon-monoxide-fact-sheet', note: 'US Consumer Product Safety Commission.' },
  ready: { title: 'Floods', url: 'https://www.ready.gov/floods', note: 'Ready.gov, US Department of Homeland Security.' },
  cdcHeat: { title: 'People at increased risk for heat-related illness', url: 'https://www.cdc.gov/heat-health/risk-factors/index.html', note: 'Centers for Disease Control and Prevention.' },
  a2p: { title: 'A2P 10DLC quickstart', url: 'https://www.twilio.com/docs/messaging/compliance/a2p-10dlc/quickstart', note: 'Twilio documentation on carrier registration for US business texting.' },
  fcc: { title: 'Strengthening the ability of consumers to stop robocalls', url: 'https://www.govinfo.gov/content/pkg/FR-2024-03-05/html/2024-04587.htm', note: 'Federal Communications Commission, Federal Register, March 2024. The FCC has revisited parts of these rules since, so check the current version.' },
};
const cite = (n) => `<sup><a href="#source-${n}" aria-label="Source ${n}">${n}</a></sup>`;

/** Newest last. Set `published` (YYYY-MM-DD) on every new guide, and `updated` when you revise one. */
/** @type {Array<{ slug: string, og: string, title: string, seoTitle: string, description: string, summary: string, sources: any[], answer: string, body: string, published?: string, updated?: string }>} */
const guides = [
  {
    slug: 'what-happens-when-an-hvac-company-misses-a-call', og: 'guide-missed-call',
    title: 'What Happens When an HVAC Company Misses a Call?',
    seoTitle: 'What Happens When an HVAC Company Misses a Call?',
    description: 'What callers tend to do next, how to work out what missed calls cost your HVAC company with your own numbers, and what to fix first.',
    summary: 'What callers tend to do next, how to work out the cost with your own numbers, and what to fix first.',
    sources: [SRC.pew, SRC.hbr],
    answer: 'The caller leaves a voicemail, waits, or calls the next company, and you usually can’t tell which. The job isn’t always lost. If the caller hears from you within a few minutes, by text as well as by phone, you still have a chance to book it. After an hour, you’re often calling someone who has already found help.',
    body: `<h2 id="next">What does the caller do next?</h2>
      <p>Put yourself on their side. The AC quit, it’s 88 degrees in the living room and the kids are home from school. They searched, tapped a number and got a voicemail greeting. They can talk to a machine and hope, or they can tap the next number.</p>
      <p>Some do leave a message, and existing customers are more patient than strangers. But a new customer has no reason to wait for a company they’ve never used.</p>
      <p>Calling back later has its own problem: they may not pick up. In a 2020 Pew Research Center survey, 19% of US adults said they generally answer cellphone calls from unknown numbers. Two in three said they don’t answer but will check a voicemail if one is left.${cite(1)} Your callback looks like any other unknown number. A text that says who you are and why you’re writing doesn’t have that problem.</p>

      <h2 id="why">Why do HVAC companies miss calls?</h2>
      <p>Mostly for good reasons. The usual ones:</p>
      <ul>
        <li><strong>Weather spikes.</strong> The first hot week brings a month’s worth of calls in three days.</li>
        <li><strong>Everyone is working.</strong> The owner is on a roof, the office manager is on the other line.</li>
        <li><strong>Lunch, school pickup and 5:01 PM.</strong> Small gaps, same time every day.</li>
        <li><strong>Nights and weekends.</strong> The forwarding goes to a cell phone that’s charging in another room.</li>
      </ul>
      <p>Notice that the busier you are, the more you miss. That’s why owners tend to underestimate it. The day you miss the most calls is the day you have the least time to count them.</p>

      <h2 id="cost">What does a missed call cost?</h2>
      <p>Be careful with the big round numbers you see online. Many come from companies selling phone services, and they rarely fit a shop your size. Use your own figures instead:</p>
      <ol>
        <li>Missed calls in a month, without spam, suppliers and repeat callers</li>
        <li>The share that were new customers</li>
        <li>The share of new callers you normally book when you do answer</li>
        <li>Your average ticket for that kind of job</li>
      </ol>
      <p>Multiply the four together.</p>
      <div class="worked">
        <p><strong>A worked example with made-up numbers</strong></p>
        <p>40 missed calls, half of them new customers, 40% normally booked, $350 average ticket.</p>
        <p>40 × 0.5 × 0.4 = 8 jobs. 8 × $350 = $2,800 in that month.</p>
        <p>That’s the most you could have lost, because some of those callers tried again or answered your callback. Subtract the ones you know you recovered.</p>
      </div>

      <h2 id="count">How do I find out how many calls I miss?</h2>
      <ol>
        <li>Log in to your phone provider’s website or app and open the call history. Mobile carriers and office phone systems both have one.</li>
        <li>Export or screenshot the last 30 days. Pick a normal month, or your busiest one if you want to see the worst case.</li>
        <li>Mark every unanswered inbound call. Cross out spam and suppliers.</li>
        <li>Next to each one, write whether anybody called back, and how long it took.</li>
        <li>Group them by hour of the day. A pattern nearly always shows up.</li>
      </ol>
      <p>Most of the value is in step four. A missed call with a callback in three minutes is fine. A missed call with nothing next to it is a leak.</p>

      <h2 id="speed">How fast do I need to respond?</h2>
      <p>As fast as you can manage without dropping what you’re doing. The best-known research on this is a 2011 Harvard Business Review article on online sales leads. Companies that tried to reach a lead within an hour were nearly seven times as likely to have a meaningful conversation with a decision maker as companies that tried an hour later.${cite(2)}</p>
      <p>That study covered web leads in several industries, not calls to HVAC contractors, so don’t treat “seven times” as your number. The direction is what matters. Someone with no cooling is in more of a hurry than someone who filled in a form.</p>

      <h2 id="fix">What should I fix first?</h2>
      <ol>
        <li><strong>Return every missed call the same day.</strong> It costs nothing. Give one person the list at noon and again at 4 PM.</li>
        <li><strong>Rewrite your voicemail greeting.</strong> Say your company name, when you’ll call back, and what to do if they smell gas or a carbon monoxide alarm is going off: get out and call 911.</li>
        <li><strong>Send a text right after a missed call.</strong> You can do this by hand from a cell phone today. Automate it when you’re tired of doing it. Here’s <a href="/resources/missed-call-text-back-for-plumbing-companies">how missed-call text-back works</a>.</li>
        <li><strong>Decide what counts as an emergency.</strong> Write it down and name who gets woken up. Our <a href="/resources/after-hours-emergency-triage-rules">after-hours triage rules</a> are a starting point.</li>
        <li><strong>Count again in 30 days.</strong> Same report, same method. If the empty spaces next to missed calls are gone, it’s working.</li>
      </ol>
      <p>If you’d like help with the counting, that’s part of our <a href="/free-lead-leak-audit">free 30-minute Lead-Leak Audit</a>.</p>`,
  },
  {
    slug: 'missed-call-text-back-for-plumbing-companies', og: 'guide-text-back',
    title: 'Missed-Call Text-Back for Plumbing Companies: How It Works',
    seoTitle: 'Missed-Call Text-Back for Plumbing Companies: Guide',
    description: 'How missed-call text-back works for plumbers: what triggers it, what the first text should say, sample messages, carrier registration and its limits.',
    summary: 'What triggers it, what the first text should say, sample messages you can copy, and where it falls short.',
    sources: [SRC.a2p, SRC.fcc],
    answer: 'Missed-call text-back sends an automatic text to anyone whose call to your plumbing company goes unanswered. A good one goes out within seconds, names your company, asks whether it’s an emergency and offers a way to book. It works for people calling from cell phones. It doesn’t replace an on-call plumber.',
    body: `<h2 id="works">How does missed-call text-back work?</h2>
      <ol>
        <li><strong>Your phone system notices an unanswered call.</strong> Either your line forwards the call after a few rings, or your provider reports that nobody picked up.</li>
        <li><strong>A text goes to the caller’s number.</strong> It should come from a number they can reply to, and from your company name in the first line.</li>
        <li><strong>The caller replies.</strong> In a basic setup, that reply lands in an inbox and waits for you. In an AI setup, the system reads it and asks the next question.</li>
        <li><strong>The call gets sorted.</strong> Emergencies go to a person. Routine jobs get offered a time. Anything unclear goes on a callback list.</li>
      </ol>
      <p>The basic version is better than nothing, but look at what happens at 9 PM. The caller replies in a minute, then hears nothing until morning. You’ve gone from missing a call to ignoring a text.</p>

      <h2 id="first-text">What should the first text say?</h2>
      <p>Four things, in this order: who you are, that you’re sorry you missed them, one question about urgency, and how to stop the messages. Keep it short enough to read without scrolling.</p>
      <blockquote class="sms"><p>Hi, it’s [Company]. Sorry we missed your call. Is this an emergency, or can we book you in? Reply STOP to opt out.</p></blockquote>
      <p>Leave out coupons, links and your whole list of services. The person has a plumbing problem. Ask about the problem.</p>

      <h2 id="templates">Sample messages for common plumbing calls</h2>
      <p>Change the wording to match how you talk. Read each one aloud first. If you wouldn’t say it on the phone, don’t text it.</p>
      <h3>Water on the floor</h3>
      <blockquote class="sms"><p>Is water still running right now? If you can reach the main shutoff safely, turn it off. Stay clear of outlets or appliances if the floor is wet. I’m getting our on-call plumber now.</p></blockquote>
      <h3>Slow leak or dripping tap</h3>
      <blockquote class="sms"><p>Thanks. Is it a drip you can catch in a bucket, or is it spreading? We have tomorrow 8 to 10 AM or 1 to 3 PM.</p></blockquote>
      <h3>No hot water</h3>
      <blockquote class="sms"><p>Got it, no hot water. Is it a gas or electric heater, if you know? And do you smell gas anywhere near it? If you do, leave the house now and call 911 from outside.</p></blockquote>
      <h3>Clogged drain</h3>
      <blockquote class="sms"><p>Is it one drain or several? If toilets and tubs are backing up together, stop using water and tell me. That may be the main line and we’ll move you up.</p></blockquote>
      <h3>After hours, not urgent</h3>
      <blockquote class="sms"><p>We’re closed right now but you’re on the list. Want the first open time tomorrow, or would you rather have a call from the office after 8 AM?</p></blockquote>

      <h2 id="need">What do I need to set it up?</h2>
      <ul>
        <li><strong>A phone provider that can forward or report missed calls.</strong> Most can. Ask yours: “Can you forward unanswered calls to another number after a set number of rings?”</li>
        <li><strong>A number that can send texts.</strong> Many office landlines can be enabled for texting without changing the number.</li>
        <li><strong>Carrier registration.</strong> US carriers require businesses to register before sending automated texts from a normal 10-digit number. The process is called A2P 10DLC. Twilio, one of the larger providers, warns that campaign review can take several business days or longer.${cite(1)} Start this first, because nothing else can go live without it.</li>
        <li><strong>Opt-out handling.</strong> When someone replies STOP, or says it in other words, the messages have to end. Federal rules cover how quickly.${cite(2)} Any decent system does this for you, but test it.</li>
        <li><strong>A named on-call person.</strong> The text is only as good as whoever answers the emergency.</li>
      </ul>
      <p>This isn’t legal advice. If you plan to send anything beyond replies to people who contacted you, talk to a lawyer about consent first.</p>

      <h2 id="limits">Where does it fall short?</h2>
      <ul>
        <li><strong>Landlines.</strong> Some of your callers, often older customers, can’t receive a text. They need to go on a callback list automatically.</li>
        <li><strong>People who want a voice.</strong> Always offer a call. “Prefer to talk? Reply CALL.”</li>
        <li><strong>Pricing.</strong> Don’t let an automated message quote a job nobody has seen.</li>
        <li><strong>Emergencies.</strong> A text can recognize one and raise the alarm. A person has to handle it.</li>
      </ul>

      <h2 id="test">How do I test it before customers see it?</h2>
      <ol>
        <li>Call your own number from a cell phone and let it ring out. Time how long the text takes.</li>
        <li>Reply like a confused homeowner: “kitchen thing is leaking idk”.</li>
        <li>Reply “I smell gas”. Your on-call phone should ring, and the text should tell you to get out and call 911.</li>
        <li>Reply STOP. Then call again and see what happens.</li>
        <li>Do all of it again at 10 PM on a Sunday.</li>
      </ol>
      <p>If you’d rather see one working first, <a href="/how-it-works">here’s our version, step by step</a>, with the full conversation and the owner alerts.</p>`,
  },
  {
    slug: 'after-hours-emergency-triage-rules', og: 'guide-triage',
    title: 'After-Hours Calls: Emergency Triage Rules for HVAC and Plumbing Companies',
    seoTitle: 'After-Hours Emergency Triage Rules for HVAC & Plumbing',
    description: 'A simple set of after-hours triage rules for HVAC and plumbing companies: which calls wake a human now, what to tell the caller, and who gets called.',
    summary: 'Which calls wake a human right now, what to tell the caller first, and an on-call ladder you can copy.',
    updated: '2026-12-30',
    sources: [SRC.phmsa, SRC.kcc, SRC.cpsc, SRC.ready, SRC.cdcHeat],
    answer: 'Sort every after-hours call into three groups: danger, urgent and routine. Gas smells, carbon monoxide alarms, active flooding, and no heat or cooling with a vulnerable person at home are danger. Those callers get a safety instruction first and a named human immediately. Everything else can be booked.',
    body: `<p class="note">These rules help you route calls. They don’t replace 911, your gas utility, your local codes or your own training. Have whoever is responsible for safety at your company review them before you use them.</p>

      <h2 id="danger">Which calls need a human right now?</h2>
      <p>Four situations. If you only write down one page of rules, write down these.</p>

      <h3>1. Gas smell</h3>
      <p><strong>Tell the caller first:</strong> leave the building on foot now, take everyone with you, and call 911 from a safe place outside. After that, notify the gas company.${cite(1)} Don’t have them look for the leak, flip switches or keep using the phone inside.${cite(2)}</p>
      <p><strong>Then:</strong> alert your on-call person. If the conversation is by text, the first message should say “leave now, don’t reply from inside.” You’re not sending a technician into a leak ahead of the utility or the fire department.</p>

      <h3>2. Carbon monoxide alarm</h3>
      <p><strong>Tell the caller first:</strong> move everyone outside to fresh air, call 911 or the fire department, and count heads. Don’t go back in until responders say it’s safe.${cite(3)}</p>
      <p><strong>Then:</strong> alert your on-call person. The equipment shouldn’t be used again until a trained technician has checked it, so this will become a service call, but only once the house is cleared.</p>

      <h3>3. Active flooding</h3>
      <p><strong>Tell the caller first:</strong> shut off the main water valve if they can reach it safely. Don’t touch electrical equipment that’s wet, or while standing in water.${cite(4)}</p>
      <p><strong>Then:</strong> call your on-call plumber. Ask one question to separate this from a leak: “Is water still coming out right now?”</p>

      <h3>4. No heat or cooling with a vulnerable person at home</h3>
      <p><strong>Ask:</strong> “Is anyone there over 65, very young, or dealing with a medical condition?” The CDC lists older adults, infants and children, and people with chronic conditions among those at higher risk in the heat.${cite(5)} Use the same question for a house with no heat in freezing weather.</p>
      <p><strong>Then:</strong> if the answer is yes, alert your on-call person. If anyone is confused, faint or hard to wake, the caller should hang up and call 911.</p>

      <h2 id="urgent">What’s urgent but not dangerous?</h2>
      <p>These callers need an answer tonight, not necessarily a truck tonight. You decide where the line sits for your company:</p>
      <ul>
        <li>No heat or cooling, nobody vulnerable at home, mild weather</li>
        <li>No water to the whole house</li>
        <li>A sewage backup that has stopped when water use stopped</li>
        <li>A leak that’s contained but getting worse</li>
        <li>A restaurant, clinic or rental with people affected</li>
      </ul>
      <p>Offer the first slot in the morning, tell them what would make it an emergency, and tell them exactly how to reach you if it does.</p>

      <h2 id="routine">What can wait until morning?</h2>
      <p>Tune-ups, dripping taps, a slow drain, noisy equipment that still works, quotes and warranty questions. Book the time or put them on the callback list. Nobody’s phone should ring.</p>

      <h2 id="ladder">Who gets called, and in what order?</h2>
      <p>“Somebody will see it” isn’t a plan. Write actual names.</p>
      <ol>
        <li><strong>Primary on-call:</strong> phone call and text at the same time. They confirm by replying.</li>
        <li><strong>Backup:</strong> contacted if the primary hasn’t confirmed within the time you set. Five minutes is a sensible start.</li>
        <li><strong>Owner or manager:</strong> contacted if neither confirms.</li>
      </ol>
      <p>Post the schedule where everyone can see it, and change it before vacations, not during them.</p>

      <h2 id="copy">A one-page version to copy</h2>
      <div class="table-wrap" role="region" aria-label="One-page triage rules" tabindex="0">
        <table>
          <thead><tr><th scope="col">Caller says</th><th scope="col">Tell them first</th><th scope="col">Then</th></tr></thead>
          <tbody>
            <tr><th scope="row">“I smell gas”</th><td>Leave now. Call 911 from outside, then the gas company.</td><td>Call on-call person now</td></tr>
            <tr><th scope="row">“CO alarm is going off”</th><td>Everyone outside. Call 911. Don’t go back in.</td><td>Call on-call person now</td></tr>
            <tr><th scope="row">“Water is pouring in”</th><td>Shut the main valve if it’s safe. Stay off wet electrical equipment.</td><td>Call on-call person now</td></tr>
            <tr><th scope="row">“No heat, my mother is 84”</th><td>If she seems unwell, call 911.</td><td>Call on-call person now</td></tr>
            <tr><th scope="row">“No AC, we’re okay tonight”</th><td>Reply EMERGENCY if that changes.</td><td>First slot tomorrow</td></tr>
            <tr><th scope="row">“Need a quote”</th><td>You’re on the list.</td><td>Office, in the morning</td></tr>
          </tbody>
        </table>
      </div>

      <h2 id="ai">Can AI or an answering service do the triage?</h2>
      <p>Either can ask the questions and raise the alarm. Neither should decide that a gas smell is probably nothing. If you use automation, hold it to four rules:</p>
      <ul>
        <li>It gives the safety instruction before it asks for an address.</li>
        <li>It contacts a named person, not a shared inbox.</li>
        <li>It treats unclear answers as emergencies.</li>
        <li>It never tells a caller that something is safe.</li>
      </ul>
      <p>That’s how <a href="/how-it-works#escalation">our own escalation rules</a> work.</p>

      <h2 id="drill">How often should I test it?</h2>
      <p>Once a month, and after any change to phones or staff. Call after hours from a number your system doesn’t know, say “I smell gas,” and time how long it takes for a person to call you. Tell your on-call person afterward that it was a test, and fix whatever was slow. If you’ve never done it, do it tonight.</p>`,
  },
];

const guidePage = (g) => {
  const path = `/resources/${g.slug}`;
  const trail = [['/resources/', 'Resources'], [path, g.title]];
  const others = guides.filter((o) => o.slug !== g.slug);
  const page = {
    path, file: `resources/${g.slug}.html`, og: g.og, ogType: 'article', title: g.seoTitle, h1: g.title,
    description: g.description, trail, sources: g.sources, published: g.published ?? site.published, updated: g.updated ?? g.published ?? site.published, bodyClass: 'page-guide',
  };
  const toc = [...g.body.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map(([, id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('');
  page.schema = [article(page)];
  page.body = `<article>
    <header class="page-head">
      <div class="wrap">
        ${crumbs(trail)}
        <h1>${g.title}</h1>
        <p class="byline">By <a href="/about">${site.founder.name}</a>, founder of CRM Flow Lab. Published <time datetime="${page.published}">${longDate(page.published)}</time>${page.updated !== page.published ? `, updated <time datetime="${page.updated}">${longDate(page.updated)}</time>` : ''}.</p>
      </div>
    </header>
    <div class="wrap guide">
      <div class="toc"><nav aria-label="In this guide"><h2>In this guide</h2><ul>${toc}</ul></nav></div>
      <div class="prose">
        <div class="answer"><h2>Short answer</h2><p>${g.answer}</p></div>
        ${g.body}
        ${sourceList(g.sources)}
        ${authorBox()}
      </div>
    </div>
  </article>
  <section class="section section--tint" aria-labelledby="more-h">
    <div class="wrap">
      <h2 id="more-h">Keep reading</h2>
      <ul class="guide-list">${others.map(listItem).join('')}</ul>
    </div>
  </section>
  ${finalCta({ where: `guide-${g.slug}` })}`;
  return page;
};

const listItem = (g) => `<li><h3><a href="/resources/${g.slug}">${g.title}</a></h3><p>${g.summary}</p></li>`;

const indexTrail = [['/resources/', 'Resources']];
const index = {
  path: '/resources/', file: 'resources/index.html', og: 'resources', schemaType: 'CollectionPage',
  title: 'Guides for HVAC & Plumbing Owners | CRM Flow Lab',
  description: 'Practical guides for HVAC and plumbing owners on missed calls, text-back, after-hours coverage and emergency triage. Written to use, with sources.',
  h1: 'Guides for HVAC and plumbing owners',
  trail: indexTrail,
  body: `<section class="page-head">
    <div class="wrap">
      ${crumbs(indexTrail)}
      <h1>Guides for HVAC and plumbing owners</h1>
      <p class="lead">Practical help with the work around the job, starting with missed calls and after-hours emergencies. Everything here is usable without hiring us, and any statistic has its source attached.</p>
    </div>
  </section>
  <section class="section section--flush" aria-labelledby="guides-h">
    <div class="wrap">
      <h2 id="guides-h" class="sr-only">All guides</h2>
      <ul class="guide-list guide-list--big">${guides.map(listItem).join('')}</ul>
      <p>${ctaButton('resources')}</p>
    </div>
  </section>`,
};

export default () => [index, ...guides.map(guidePage)];
export { guides };
