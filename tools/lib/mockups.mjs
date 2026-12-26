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
        <p class="ui-title">Text sent to the caller</p>
        <p class="ui-bubble">Sorry we missed your call. Is this an emergency, or can we book you in?</p>
        <p class="ui-status">${ICON.check}<span>Delivered</span></p>
      </div>`;

export const triageCard = () => `<div class="ui ui--triage">
        <p class="ui-title">Sorted by what the caller says</p>
        <ul>
          <li><strong>Emergency</strong> <span>Alert the on-call person now</span></li>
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

export const reviewRequest = () => `<div class="ui ui--text">
        <p class="ui-title">Sent after the job is marked done</p>
        <p class="ui-bubble">Thanks for having us out today. If you have a minute, an honest Google review helps your neighbors find us: [your review link]</p>
        <p class="ui-status">${ICON.check}<span>Same message to every customer</span></p>
      </div>`;

export const webLead = () => `<div class="ui ui--text">
        <p class="ui-title">Website form, 9:08 PM</p>
        <p class="ui-reply">Looking for a quote to replace a 15-year-old furnace.</p>
        <p class="ui-bubble ui-bubble--next">Thanks for writing. Is it still heating all right for now? We can send someone to look tomorrow, 10 AM to noon, or Thursday, 2 to 4 PM. Which works?</p>
        <p class="ui-status">${ICON.check}<span>Replied 9:08 PM</span></p>
      </div>`;
