/**
 * The nine stages of the system, in order. The home page cards, the hero list, the plans and llms.txt
 * all read from here, so a stage is always called the same thing.
 */
import * as ui from './mockups.mjs';

export const stages = [
  {
    id: 'capture', name: 'Capture every lead',
    what: 'Missed calls, texts, website forms and social messages land in one place, with the name, the number and what they asked for.',
    owner: 'One list instead of four inboxes.',
    mock: ui.leadInbox,
  },
  {
    id: 'reply', name: 'Reply in seconds',
    what: 'The caller hears from your company within seconds, at noon or at midnight. Nobody sits by the phone waiting for a callback.',
    owner: 'Every conversation, word for word.',
    mock: ui.firstText,
  },
  {
    id: 'triage', name: 'Smart triage',
    what: 'It asks what’s wrong, how urgent it is and where the job is. The caller answers in their own words, not by pressing 1 for service.',
    owner: 'The problem, the address and the urgency, before anyone calls back.',
    mock: ui.triageCard,
  },
  {
    id: 'emergency', name: 'Emergency escalation',
    what: 'A gas smell, a carbon monoxide alarm, active flooding, or a vulnerable person without heat or cooling stops the automation. A named human is alerted immediately.',
    owner: 'An urgent alert, and a backup if the first person doesn’t confirm.',
    mock: ui.emergencyCard,
  },
  {
    id: 'book', name: 'Routine booking',
    what: 'Routine jobs get your open times. The customer picks one, gets a confirmation, and it goes on your calendar.',
    owner: 'A text for each booking, and a callback queue for anyone still waiting.',
    mock: ui.daySheet,
  },
  {
    id: 'estimates', name: 'Estimate follow-up',
    what: 'Quotes nobody has accepted get a few polite messages, spaced out over days. They stop as soon as the customer answers.',
    owner: 'The reply, passed to whoever quoted the job.',
    mock: ui.estimateTrail,
  },
  {
    id: 'reactivation', name: 'Past-customer reactivation',
    what: 'Past customers who agreed to hear from you get a reminder when it’s useful, such as a yearly checkup. No purchased lists.',
    owner: 'Requests from people who already know your work.',
    mock: ui.reactivation,
  },
  {
    id: 'reviews', name: 'Review requests',
    what: 'When a job is marked done, every customer gets the same short thank-you with your review link, while the visit is still fresh.',
    owner: 'A heads-up right away if someone replies with a problem.',
    mock: ui.reviewRequest,
  },
  {
    id: 'pipeline', name: 'CRM pipeline',
    what: 'Every lead has a stage, from new to review asked. You can see who’s waiting, who’s booked and which estimate is going quiet.',
    owner: 'One screen that shows where every lead stands.',
    mock: ui.miniPipeline,
  },
];

export const stageRail = () => `<nav class="rail" aria-label="The nine stages of the system">
        <ol>${stages.map((s) => `<li><a href="#stage-${s.id}">${s.name}</a></li>`).join('')}</ol>
      </nav>`;

export const stageCards = () => `<ol class="stages">
        ${stages.map((s, i) => `<li id="stage-${s.id}">
          <p class="stage-n"><span class="sr-only">Stage </span>${i + 1}</p>
          <h3>${s.name}</h3>
          <p>${s.what}</p>
          <p class="stage-get"><strong>You get:</strong> ${s.owner}</p>
          ${s.mock()}
        </li>`).join('\n        ')}
      </ol>`;
