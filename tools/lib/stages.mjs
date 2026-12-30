/**
 * The ten steps of the system, in order. The home page cards, the hero list, the How it works page, the plans and
 * llms.txt all read from here, so a step is always called the same thing. `short` is for the narrow list in the hero.
 */
import * as ui from './mockups.mjs';

export const stages = [
  {
    id: 'capture', short: 'Capture', name: 'Capture every inquiry',
    what: 'Calls, texts, website forms and social messages land in one place, with the name, the number and what they asked for.',
    owner: 'One list instead of four inboxes and a pad of sticky notes.',
    mock: ui.leadInbox,
  },
  {
    id: 'reply', short: 'Instant reply', name: 'Instant replies, day and night',
    what: 'The customer hears from your company within seconds, at noon or at midnight. Nobody on your team has to watch an inbox.',
    owner: 'Every conversation, word for word.',
    mock: ui.webLead,
  },
  {
    id: 'triage', short: 'Urgency check', name: 'Urgency check and emergency escalation',
    what: 'It asks what’s wrong, how urgent it is and where the job is. A gas smell, a carbon monoxide alarm, active flooding, or a vulnerable person without heat or cooling stops the automation, and a named human on call is alerted immediately.',
    owner: 'The problem, the address and the urgency up front, and a backup if the first person doesn’t confirm an emergency.',
    mock: ui.triageCard,
  },
  {
    id: 'book', short: 'Booking', name: 'Booking, confirmation and reminders',
    what: 'Routine jobs get your open times. The customer picks one, gets a confirmation, and it goes on your calendar. A reminder goes out before the visit, so people remember you’re coming.',
    owner: 'A text for each booking, and a callback queue for anyone still waiting.',
    mock: ui.daySheet,
  },
  {
    id: 'missed', short: 'Missed calls', name: 'Missed-call recovery',
    what: 'When nobody can pick up, the caller gets a text within seconds and joins the same path as everyone else: urgency check, booking, reminder.',
    owner: 'Every missed call, and what became of it.',
    mock: ui.firstText,
  },
  {
    id: 'estimates', short: 'Estimates', name: 'Estimate follow-up',
    what: 'Open quotes get a few polite messages, spaced out over days, until you have a yes or a no. They stop as soon as the customer answers.',
    owner: 'The reply, passed to whoever quoted the job.',
    mock: ui.estimateTrail,
  },
  {
    id: 'updates', short: 'Job updates', name: 'Job updates for the customer',
    what: 'The customer is told when the job is booked, when a technician is assigned and on the way, and when the work is complete.',
    owner: 'Customers who know what’s happening, without anyone phoning them.',
    mock: ui.jobUpdates,
  },
  {
    id: 'reviews', short: 'Reviews', name: 'Review requests',
    what: 'When a job is marked done, every customer gets the same short thank-you with your review link, while the visit is still fresh.',
    owner: 'A heads-up right away if someone replies with a problem.',
    mock: ui.reviewRequest,
  },
  {
    id: 'reactivation', short: 'Past customers', name: 'Past customers and seasonal reminders',
    what: 'Past customers who agreed to hear from you get seasonal and service reminders: cooling before summer, heating before winter, a water heater flush, a yearly checkup. No purchased lists.',
    owner: 'Requests from people who already know your work.',
    mock: ui.reactivation,
  },
  {
    id: 'pipeline', short: 'Pipeline', name: 'One CRM pipeline',
    what: 'Every customer has a stage, from new inquiry to review asked. You can see who’s waiting, who’s booked, which job is under way and which estimate is going quiet.',
    owner: 'One screen that shows where every customer stands.',
    mock: ui.miniPipeline,
  },
];

export const stageRail = () => `<nav class="rail" aria-label="The ten steps of the system">
        <ol>${stages.map((s) => `<li><a href="#stage-${s.id}">${s.short}</a></li>`).join('')}</ol>
      </nav>`;

export const stageCards = () => `<ol class="stages">
        ${stages.map((s, i) => `<li id="stage-${s.id}">
          <p class="stage-n"><span class="sr-only">Step </span>${i + 1}</p>
          <h3>${s.name}</h3>
          <p>${s.what}</p>
          <p class="stage-get"><strong>You get:</strong> ${s.owner}</p>
          ${s.mock()}
        </li>`).join('\n        ')}
      </ol>`;
