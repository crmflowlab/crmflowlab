// @ts-check
/**
 * Receives the audit and contact forms and passes them on.
 *
 * Set at least one destination in Cloudflare Pages > Settings > Environment variables:
 *   LEAD_WEBHOOK_URL     https URL that accepts a JSON POST (tools/lead-inbox.gs for Google Sheets, n8n, Zapier, Make, a CRM)
 *   LEAD_WEBHOOK_SECRET  optional, sent as the X-Webhook-Secret header
 *   RESEND_API_KEY       key from resend.com, to receive each lead by email
 *   LEAD_TO_EMAIL        where those emails go (required with RESEND_API_KEY)
 *   LEAD_FROM_EMAIL      optional verified sender, defaults to Resend's test sender
 *
 * With no destination set it answers 503 and the page tells the visitor how to reach us.
 * It never reports success for a request that was not delivered.
 */

/** @typedef {{ LEAD_WEBHOOK_URL?: string, LEAD_WEBHOOK_SECRET?: string, RESEND_API_KEY?: string, LEAD_TO_EMAIL?: string, LEAD_FROM_EMAIL?: string }} Env */

/** Longest accepted value for each field. Anything not listed is dropped. */
const LIMITS = { name: 100, company: 120, website: 200, phone: 30, email: 160, trade: 40, call_volume: 40, problem: 1500, message: 3000 };
const REQUIRED = { audit: ['name', 'company', 'phone', 'email', 'trade'], contact: ['name', 'email', 'message'] };
const MESSAGES = {
  name: 'Enter your name.', company: 'Enter your company name.', phone: 'Enter a phone number we can reach you on.',
  email: 'Enter your email address.', trade: 'Choose your trade.', message: 'Write a short message.',
};
const LABELS = {
  name: 'Name', company: 'Company', website: 'Website', phone: 'Phone', email: 'Email', trade: 'Trade',
  call_volume: 'Calls a month', problem: 'Biggest problem', message: 'Message',
};
const MAX_BYTES = 20000;

/** @param {Record<string, unknown>} input */
export function parseLead(input) {
  const form = input.form === 'audit' ? 'audit' : 'contact';
  /** @type {Record<string, string>} */
  const lead = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    const multiline = key === 'message' || key === 'problem';
    let value = String(input[key] ?? '').normalize('NFC');
    // Control characters are never legitimate here, and line breaks only are in the long fields.
    // eslint-disable-next-line no-control-regex
    value = value.replace(multiline ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, ' ').trim();
    if (value) lead[key] = value.slice(0, max);
  }
  /** @type {Record<string, string>} */
  const errors = {};
  for (const key of REQUIRED[form]) if (!lead[key]) errors[key] = /** @type {Record<string, string>} */ (MESSAGES)[key];
  if (lead.email && !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(lead.email)) errors.email = 'Check the email address. It should look like name@company.com.';
  if (lead.phone && lead.phone.replace(/\D/g, '').length < 10) errors.phone = 'Check the phone number. Include the area code.';
  return { form, lead, errors, smsConsent: input.sms_consent === 'yes' && Boolean(lead.phone) };
}

/** Bots fill the hidden field, or send the form faster than anyone can type. @param {Record<string, unknown>} input */
export const looksAutomated = (input) =>
  Boolean(String(input.fax ?? '').trim()) || (input.elapsed_ms !== undefined && Number(input.elapsed_ms) < 1500);

/** @param {Request} request */
async function readBody(request) {
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return null;
  if ((request.headers.get('Content-Type') || '').includes('application/json')) {
    try {
      const data = JSON.parse(raw);
      return data && typeof data === 'object' && !Array.isArray(data) ? /** @type {Record<string, unknown>} */ (data) : null;
    } catch { return null; }
  }
  return /** @type {Record<string, unknown>} */ (Object.fromEntries(new URLSearchParams(raw)));
}

/** @param {Env} env @param {any} record */
async function deliver(env, record) {
  /** @type {Promise<boolean>[]} */
  const jobs = [];
  if (env.LEAD_WEBHOOK_URL) {
    jobs.push(fetch(env.LEAD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(env.LEAD_WEBHOOK_SECRET ? { 'X-Webhook-Secret': env.LEAD_WEBHOOK_SECRET } : {}) },
      body: JSON.stringify(record),
      signal: AbortSignal.timeout(15000),
    }).then(async (r) => {
      // Google Apps Script answers 200 even when the script failed, so read what it said.
      const strict = new URL(env.LEAD_WEBHOOK_URL || '').hostname === 'script.google.com';
      return r.ok && (!strict || /"ok"\s*:\s*true/.test(await r.text()));
    }));
  }
  if (env.RESEND_API_KEY && env.LEAD_TO_EMAIL) {
    const title = record.form === 'audit' ? 'Lead-Leak Audit request' : 'Website message';
    const text = [
      ...Object.entries(LABELS).filter(([k]) => record[k]).map(([k, label]) => `${label}: ${record[k]}`),
      `OK to text: ${record.sms_consent ? `yes, agreed ${record.submitted_at} on ${record.page}` : 'no'}`,
      `Sent: ${record.submitted_at} from ${record.page}`,
    ].join('\n');
    jobs.push(fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.RESEND_API_KEY}` },
      body: JSON.stringify({
        from: env.LEAD_FROM_EMAIL || 'CRM Flow Lab website <onboarding@resend.dev>',
        to: [env.LEAD_TO_EMAIL], reply_to: record.email, subject: `${title}: ${record.company || record.name}`, text,
      }),
      signal: AbortSignal.timeout(8000),
    }).then((r) => r.ok));
  }
  if (!jobs.length) return 'not_configured';
  const results = await Promise.allSettled(jobs);
  const delivered = results.filter((r) => r.status === 'fulfilled' && r.value).length;
  if (delivered < results.length) console.error(`Lead delivery: ${delivered} of ${results.length} destinations accepted it`);
  return delivered ? 'delivered' : 'failed';
}

/** @type {PagesFunction<Env>} */
export async function onRequestPost({ request, env }) {
  const wantsJson = (request.headers.get('Accept') || '').includes('application/json');
  const here = new URL(request.url);

  /** @param {number} status @param {object} body @param {string} notice */
  const fail = (status, body, notice) => (wantsJson
    ? Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
    : new Response(`<!DOCTYPE html><html lang="en-US"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Your request was not sent</title><body style="font:18px/1.6 Arial,sans-serif;max-width:36em;margin:3em auto;padding:0 1em;color:#0a1b30"><h1>Your request was not sent</h1><p>${notice}</p><p><a href="/contact">See other ways to reach us</a></p></body></html>`,
      { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } }));
  const ok = () => (wantsJson
    ? Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    : Response.redirect(new URL('/thank-you', here).toString(), 303));

  const origin = request.headers.get('Origin');
  if (origin && origin !== here.origin) return fail(403, { ok: false, error: 'origin' }, 'This form can only be sent from our website.');

  const input = await readBody(request);
  if (!input) return fail(400, { ok: false, error: 'bad_request' }, 'Go back, check the form and try again.');
  if (looksAutomated(input)) return ok(); // tell bots nothing useful

  const { form, lead, errors, smsConsent } = parseLead(input);
  if (Object.keys(errors).length) return fail(422, { ok: false, errors }, `${Object.values(errors).join(' ')} Go back to fix it.`);

  const page = /^\/[\w/-]{0,100}$/.test(String(input.page ?? '')) ? String(input.page) : (form === 'audit' ? '/free-lead-leak-audit' : '/contact');
  const result = await deliver(env, { form, ...lead, sms_consent: smsConsent, page, submitted_at: new Date().toISOString() });
  if (result === 'delivered') return ok();
  return fail(result === 'not_configured' ? 503 : 502, { ok: false, error: result }, 'Something went wrong on our side. Please email or call us instead.');
}
