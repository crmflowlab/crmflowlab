/**
 * Product-style mockups built in real HTML text so people, search engines and
 * screen readers all get the same content. Every name and number is a sample
 * (555-01xx numbers are reserved for fictional use).
 */
import { esc } from './html.mjs';

const ICON = {
  missed: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M3 5l7 7 7-7M17 5h-5M17 5v5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/><path d="M2.5 19.5v-2.2c5.700-4.400 13.300-4.400 19 0v2.200l-4.600-.8v-2.200c-3.200-1.100-6.600-1.100-9.800 0v2.200z" fill="currentColor"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 12.500l5.200 5.200L20 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"/></svg>',
  alert: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M12 2.500L23 21.500H1z" fill="currentColor"/><path d="M12 9v6M12 17v2" stroke="#0A1B30" stroke-width="2.400"/></svg>',
};
export { ICON };

const bubble = ([who, time, body]) => {
  if (who === 'event') {
    return `<li class="msg msg--event">${ICON.missed}<span>${esc(body)}</span> <time>${time}</time></li>`;
  }
  const label = who === 'us' ? 'Company' : 'Homeowner';
  return `<li class="msg msg--${who}"><span class="sr-only">${label}:</span> <p>${esc(body)}</p> <time>${time}</time></li>`;
};

export const heroThread = [
  ['event', '2:14 PM', 'Missed call'],
  ['us', '2:14 PM', 'Sorry we missed your call. Is this an emergency, or can we book you in?'],
  ['them', '2:15 PM', 'Not an emergency. AC is running but not cooling.'],
  ['us', '2:15 PM', 'Got it. We have tomorrow, 8 to 10 AM or 1 to 3 PM. Which works?'],
  ['them', '2:16 PM', '8 to 10'],
  ['us', '2:16 PM', "You're booked: tomorrow, 8 to 10 AM."],
];

/** One sample customer from first inquiry to repeat work: the hero picture and the share cards. */
const journey = [
  ['Mon 2:14 PM', 'Website inquiry', '“AC is running but not cooling.”'],
  ['Mon 2:14 PM', 'Replied in seconds', '“Is this an emergency, or can we book you in?”'],
  ['Mon 2:16 PM', 'Job booked', 'Tomorrow, 8 to 10 AM. Confirmed by text.', 'key'],
  ['Mon 5:00 PM', 'Reminder sent', '“See you tomorrow, 8 to 10 AM.”'],
  ['Tue 7:45 AM', 'Technician on the way', 'The customer gets a text. Nobody has to call.'],
  ['Tue 9:40 AM', 'Job complete, review asked', 'The same request goes to every customer.'],
  ['Fri 10:00 AM', 'Estimate followed up', '“Any questions about the new AC estimate?”'],
  ['Next spring', 'Seasonal reminder', 'Sent because this customer agreed to it.'],
];

export const customerJourney = ({ id = '' } = {}) => `<div class="flow"${id ? ` id="${id}"` : ''} role="group" aria-label="Example of one customer going through the whole system">
        <p class="flow-bar"><span class="phone-avatar" aria-hidden="true">S</span><span class="phone-name">Sample Heating &amp; Air<small>One customer, start to finish</small></span><span class="flow-tag">Sample</span></p>
        <ol class="flow-list">
          ${journey.map(([when, what, detail, flag]) => `<li${flag ? ' class="is-key"' : ''}><time>${when}</time><div><strong>${what}</strong><span>${detail}</span></div></li>`).join('\n          ')}
        </ol>
        <div class="flow-pipe"><p>In your pipeline the whole time</p><ul>${['Inquiry', 'Booked', 'Job done', 'Estimate', 'Review'].map((s) => `<li>${s}</li>`).join('')}</ul></div>
      </div>`;

export const fullThread = [
  ['event', '6:52 PM', 'Missed call'],
  ['us', '6:52 PM', "Sorry we missed your call. This is Sample Plumbing's automated assistant. Is this an emergency, or can we book you in? Reply STOP to opt out."],
  ['them', '6:53 PM', "Water heater is leaking. Not sure if that's an emergency."],
  ['us', '6:53 PM', 'Is water spreading across the floor right now, or is it a slow drip you can catch?'],
  ['them', '6:54 PM', 'Slow drip. I put a bucket under it.'],
  ['us', '6:54 PM', 'Thanks, that helps. Does anyone smell gas, or is a carbon monoxide alarm sounding?'],
  ['them', '6:55 PM', 'No, nothing like that'],
  ['us', '6:55 PM', "Good. If it gets worse, reply EMERGENCY and we'll wake up the on-call plumber. What's the service address?"],
  ['them', '6:56 PM', '48 Example Lane'],
  ['us', '6:56 PM', 'We have tomorrow, 8 to 10 AM or 1 to 3 PM. Which works?'],
  ['them', '6:57 PM', '8 to 10'],
  ['us', '6:57 PM', "You're booked: tomorrow, 8 to 10 AM, 48 Example Lane, leaking water heater. The office has your details and will confirm in the morning."],
];

export const thread = (messages) => `<ol class="thread">
          ${messages.map(bubble).join('\n          ')}
        </ol>`;

export const phone = (messages, { company = 'Sample Heating & Air', id = '', label }) => `<div class="phone"${id ? ` id="${id}"` : ''} role="group" aria-label="${esc(label)}">
        <div class="phone-bar"><span class="phone-avatar" aria-hidden="true">S</span><span class="phone-name">${esc(company)}<small>Business line</small></span></div>
        ${thread(messages)}
      </div>`;

export const incomingCall = () => `<div class="ui ui--call">
        <p class="ui-title">Incoming call</p>
        <p class="ui-big">(215) 555-0142</p>
        <p class="ui-meta">Rings 6 times. Crew is on a roof.</p>
        <p class="ui-status">${ICON.missed}<span>Missed at 2:14 PM</span></p>
      </div>`;

export const firstText = () => `<div class="ui ui--text">
        <p class="ui-title">Text sent after a missed call</p>
        <p class="ui-bubble">Sorry we missed your call. Is this an emergency, or can we book you in?</p>
        <p class="ui-status">${ICON.check}<span>Delivered</span></p>
      </div>`;

export const triageCard = () => `<div class="ui ui--triage">
        <p class="ui-title">Sorted by what the customer says</p>
        <ul>
          <li><strong>Emergency</strong> <span>Automation stops. Mike is alerted now, then Dana if he hasn’t confirmed.</span></li>
          <li><strong>Routine</strong> <span>Offer open times</span></li>
          <li><strong>Not sure</strong> <span>Hand to a person</span></li>
        </ul>
      </div>`;

export const ticket = ({ compact = false } = {}) => `<div class="ticket${compact ? ' ticket--compact' : ''}">
        <p class="ticket-head">${ICON.check}<span>Job booked</span></p>
        <dl>
          <div><dt>When</dt><dd>Tomorrow, 8 to 10 AM</dd></div>
          <div><dt>Job</dt><dd>AC running, not cooling</dd></div>
          <div><dt>Caller</dt><dd>(215) 555-0142</dd></div>
          ${compact ? '' : '<div><dt>Source</dt><dd>Missed call</dd></div>'}
        </dl>
      </div>`;

export const ownerAlert = () => `<div class="ui ui--alert">
        <p class="ui-title">Text to the owner</p>
        <p class="ui-bubble ui-bubble--in">New job booked from a missed call. Tomorrow, 8 to 10 AM. AC running, not cooling. (215) 555-0142.</p>
        <p class="ui-status">${ICON.check}<span>Sent 2:16 PM</span></p>
      </div>`;

export const emergencyAlert = () => `<div class="ui ui--emergency">
        <p class="ui-title">${ICON.alert}<span>Emergency alert: call now</span></p>
        <p class="ui-big">Carbon monoxide alarm</p>
        <p class="ui-meta">(215) 555-0178, texted at 11:40 PM. Told to get outside and call 911.</p>
        <dl>
          <div><dt>On call</dt><dd>Mike, called at 11:40 PM</dd></div>
          <div><dt>Backup</dt><dd>Dana, if Mike has not confirmed</dd></div>
        </dl>
      </div>`;

export const callbackQueue = () => `<div class="queue" role="region" aria-label="Sample callback queue" tabindex="0">
        <table>
          <caption>Callback queue, sample data</caption>
          <thead><tr><th scope="col">Caller</th><th scope="col">Needs</th><th scope="col">Status</th><th scope="col">Next step</th></tr></thead>
          <tbody>
            <tr class="is-urgent"><th scope="row">(215) 555-0178</th><td>No heat, infant at home</td><td><span class="tag tag--urgent">Emergency</span></td><td>Mike is calling now</td></tr>
            <tr><th scope="row">(215) 555-0163</th><td>Wants a price on a water heater</td><td><span class="tag">Needs a person</span></td><td>Office calls back by 9 AM</td></tr>
            <tr><th scope="row">(215) 555-0142</th><td>AC running, not cooling</td><td><span class="tag tag--done">Booked</span></td><td>Tomorrow, 8 to 10 AM</td></tr>
            <tr><th scope="row">(215) 555-0117</th><td>No reply to the first text</td><td><span class="tag">Waiting</span></td><td>One follow-up, then a call</td></tr>
          </tbody>
        </table>
      </div>`;

export const estimateFollowUp = () => `<div class="ui ui--text">
        <p class="ui-title">Follow-up on an open estimate</p>
        <p class="ui-bubble">Hi, it's Sample Heating & Air. Any questions about the estimate for your new furnace? I can have the person who quoted it call you.</p>
        <p class="ui-reply">Yes, does it include removing the old one?</p>
        <p class="ui-status">${ICON.check}<span>Passed to a person to answer</span></p>
      </div>`.replace('Heating & Air', 'Heating &amp; Air');

const STAR = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M12 3l2.7 5.9 6.3.7-4.7 4.3 1.3 6.3L12 17l-5.6 3.2 1.3-6.3L3 9.6l6.3-.7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';

export const reviewRequest = () => `<div class="ui ui--text">
        <p class="ui-title">Sent after the job is marked done</p>
        <p class="ui-bubble">Thanks for having us out today. If you have a minute, an honest Google review helps your neighbors find us.</p>
        <p class="ui-stars"><span>${STAR.repeat(5)}</span><strong>Leave a review</strong></p>
        <p class="ui-status">${ICON.check}<span>Same message to every customer</span></p>
      </div>`;

export const webLead = () => `<div class="ui ui--text">
        <p class="ui-title">Website form, 9:08 PM</p>
        <p class="ui-reply">Looking for a quote to replace a 15-year-old furnace.</p>
        <p class="ui-bubble ui-bubble--next">Thanks for writing. Is it still heating all right for now? We can send someone to look tomorrow, 10 AM to noon, or Thursday, 2 to 4 PM. Which works?</p>
        <p class="ui-status">${ICON.check}<span>Replied 9:08 PM</span></p>
      </div>`;

export const leadInbox = () => `<div class="ui ui--inbox">
        <p class="ui-title">New today, every channel</p>
        <ul>
          <li><span class="chan">Call</span><span><strong>(215) 555-0142</strong> Missed at 2:14 PM</span></li>
          <li><span class="chan">Text</span><span><strong>(215) 555-0163</strong> “No hot water since last night”</span></li>
          <li><span class="chan">Website</span><span><strong>Quote form</strong> “Furnace is 15 years old”</span></li>
          <li><span class="chan">Message</span><span><strong>Facebook</strong> “Do you work weekends?”</span></li>
        </ul>
      </div>`;

export const daySheet = () => `<div class="ui ui--day">
        <p class="ui-title">Your calendar, tomorrow</p>
        <ul>
          <li class="is-new"><span>8 to 10</span><strong>AC running, not cooling</strong></li>
          <li class="is-busy"><span>10 to 12</span>Busy</li>
          <li><span>1 to 3</span>Open</li>
          <li><span>3 to 5</span>Open</li>
        </ul>
        <p class="ui-status">${ICON.check}<span>Confirmed. Reminder goes out at 5 PM.</span></p>
      </div>`;

export const estimateTrail = () => `<div class="ui ui--trail">
        <p class="ui-title">Estimate for a new furnace</p>
        <ul>
          <li><strong>Monday</strong> Estimate sent</li>
          <li><strong>Thursday</strong> “Any questions about the estimate?”</li>
          <li><strong>Friday</strong> “Does it include removing the old one?”</li>
        </ul>
        <p class="ui-status">${ICON.check}<span>Messages stopped, Mike is answering</span></p>
      </div>`;

export const reactivation = () => `<div class="ui ui--text">
        <p class="ui-title">To a past customer who said yes to texts</p>
        <p class="ui-bubble">Hi, it’s Sample Heating &amp; Air. Summer’s close and it’s been a year since your AC checkup. Want a time before it gets hot? Reply STOP to opt out.</p>
        <p class="ui-status">${ICON.check}<span>Consent on file</span></p>
      </div>`;

export const appointmentReminder = () => `<div class="ui ui--text">
        <p class="ui-title">Reminder, the day before</p>
        <p class="ui-bubble">Sample Heating &amp; Air here. We’ll see you tomorrow, 8 to 10 AM, about the AC. Need to change it? Just reply.</p>
        <p class="ui-status">${ICON.check}<span>Sent Monday, 5:00 PM</span></p>
      </div>`;

export const jobUpdates = () => `<div class="ui ui--trail">
        <p class="ui-title">Texts the customer gets</p>
        <ul>
          <li><strong>Booked</strong> “You’re booked: Tuesday, 8 to 10 AM.”</li>
          <li><strong>On the way</strong> “Mike is your technician. He’s on his way.”</li>
          <li><strong>Job complete</strong> “All done. Thanks for having us.”</li>
        </ul>
        <p class="ui-status">${ICON.check}<span>Sent when your team changes the job status</span></p>
      </div>`;

const board = [
  ['New inquiry', [
    ['(215) 555-0178', 'No heat, infant at home', 'Mike is calling now', 'urgent'],
    ['Website form', 'Quote for a water heater', 'Reply sent 9:08 AM'],
  ]],
  ['Replied', [
    ['(215) 555-0163', 'No hot water since last night', 'Choosing a time'],
    ['Facebook message', 'Asked about weekend visits', 'Office answers by 10 AM'],
  ]],
  ['Booked', [
    ['(215) 555-0142', 'AC running, not cooling', 'Tomorrow, 8 to 10 AM. Reminder set'],
    ['(215) 555-0121', 'Kitchen drain backed up', 'Technician on the way, customer told'],
  ]],
  ['Estimate sent', [
    ['(215) 555-0135', 'New furnace', 'Next message goes Thursday'],
  ]],
  ['Review asked', [
    ['(215) 555-0108', 'Water heater installed', 'Request sent yesterday'],
    ['Past customer', 'Repair last spring', 'Checkup reminder due in May'],
  ]],
];

export const pipelineBoard = () => `<figure class="pipe-figure">
        <div class="pipe" role="region" aria-label="Sample CRM pipeline" tabindex="0">
          <div class="pipe-flow" aria-hidden="true"><span>Sample customer</span></div>
          <ol>
            ${board.map(([stage, cards]) => `<li class="pipe-col">
              <p class="pipe-head">${stage} <span><span class="sr-only">, sample count </span>${cards.length}</span></p>
              <ul>${cards.map(([who, job, next, flag]) => `<li class="pipe-card${flag ? ' pipe-card--urgent' : ''}">${flag ? '<span class="tag tag--urgent">Emergency</span>' : ''}<strong>${who}</strong><span>${job}</span><em>${next}</em></li>`).join('')}</ul>
            </li>`).join('\n            ')}
          </ol>
        </div>
        <figcaption>Sample pipeline. Every name, number and job here is made up.</figcaption>
      </figure>`;

export const miniPipeline = () => `<div class="ui ui--stages">
        <p class="ui-title">Where today’s customers stand</p>
        <ul>${board.map(([stage, cards]) => `<li><span>${stage}</span><strong>${cards.length}</strong></li>`).join('')}</ul>
      </div>`;
