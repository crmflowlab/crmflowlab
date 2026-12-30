import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest, redirectFor } from '../../functions/_middleware.js';
import { onRequestPost, parseLead } from '../../functions/api/lead.js';

const good = { form: 'audit', name: 'Pat Owner', company: 'Sample Heating', phone: '(215) 555-0142', email: 'pat@example.com', trade: 'HVAC', elapsed_ms: '9000', page: '/free-lead-leak-audit' };
const post = (data, env = {}, headers = {}) => onRequestPost({
  env,
  request: new Request('https://www.crmflowlab.com/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers }, body: typeof data === 'string' ? data : JSON.stringify(data) }),
});
const withFetch = async (impl, run) => {
  const real = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, init) => { calls.push({ url: String(url), init, body: JSON.parse(init.body) }); return impl(String(url)); };
  try { return { result: await run(), calls }; } finally { globalThis.fetch = real; }
};

test('old addresses go to the right new page', () => {
  assert.deepEqual(redirectFor('/dental'), { to: '/', status: 301 });
  assert.deepEqual(redirectFor('/medspa.html'), { to: '/', status: 301 });
  assert.deepEqual(redirectFor('/Pricing/'), { to: '/services#pricing', status: 301 });
  assert.deepEqual(redirectFor('/book.html'), { to: '/contact#book', status: 302 });
  assert.deepEqual(redirectFor('/blog/'), { to: '/resources/', status: 301 });
  assert.deepEqual(redirectFor('/blog/anything-else.html'), { to: '/resources/', status: 301 });
  assert.equal(redirectFor('/blog/missed-call-text-back-for-dental-offices').to, '/resources/missed-call-text-back-for-plumbing-companies');
  for (const p of ['/work', '/work/', '/work/aurelia-dental-studio/', '/work/aurelia-smile-funnel/index.html', '/audits/abc.pdf', '/audits/index.json', '/Audits/x.html']) assert.deepEqual(redirectFor(p), { to: '/', status: 301 }, p);
  for (const p of ['/audit', '/audits']) assert.ok(redirectFor(p));
  for (const p of ['/', '/services', '/contact', '/resources/', '/api/lead']) assert.equal(redirectFor(p), null, p);
});

test('the bare domain goes to www in one hop, keeping the query', async () => {
  const go = async (u) => { const r = await onRequest({ request: new Request(u), next: () => new Response('ok'), env: {} }); return [r.status, r.headers.get('Location')]; };
  assert.deepEqual(await go('https://crmflowlab.com/services?a=1'), [301, 'https://www.crmflowlab.com/services?a=1']);
  assert.deepEqual(await go('https://crmflowlab.com/dental?utm_source=x'), [301, 'https://www.crmflowlab.com/?utm_source=x']);
  assert.deepEqual(await go('https://www.crmflowlab.com/book.html?utm_source=x'), [302, 'https://www.crmflowlab.com/contact?utm_source=x#book']);
  assert.deepEqual(await go('https://www.crmflowlab.com/services'), [200, null]);
});

test('missing or bad fields come back with helpful messages', async () => {
  const r = await post({ form: 'audit', name: '', email: 'nope', phone: '123' });
  assert.equal(r.status, 422);
  const { errors } = await r.json();
  assert.deepEqual(Object.keys(errors).sort(), ['company', 'email', 'name', 'phone', 'trade']);
  assert.equal((await post({ form: 'contact', name: 'A', email: 'a@b.co' })).status, 422);
});

test('with nowhere to send it, the endpoint never claims success', async () => {
  const r = await post(good);
  assert.equal(r.status, 503);
  assert.equal((await r.json()).ok, false);
});

test('a lead reaches the webhook with consent recorded', async () => {
  const { result, calls } = await withFetch(() => new Response('{}'), () => post({ ...good, sms_consent: 'yes', extra: 'dropped' }, { LEAD_WEBHOOK_URL: 'https://hooks.example.com/x', LEAD_WEBHOOK_SECRET: 's' }));
  assert.equal(result.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].init.headers['X-Webhook-Secret'], 's');
  assert.equal(calls[0].body.sms_consent, true);
  assert.equal(calls[0].body.trade, 'HVAC');
  assert.ok(calls[0].body.submitted_at);
  assert.equal(calls[0].body.extra, undefined);
});

test('a lead reaches the inbox as plain text with a working reply address', async () => {
  const { result, calls } = await withFetch(() => new Response('{}'), () => post({ ...good, company: 'Evil\r\nBcc: x@y.z' }, { RESEND_API_KEY: 'k', LEAD_TO_EMAIL: 'owner@example.com' }));
  assert.equal(result.status, 200);
  assert.equal(calls[0].url, 'https://api.resend.com/emails');
  assert.equal(calls[0].body.reply_to, 'pat@example.com');
  assert.doesNotMatch(calls[0].body.subject, /[\r\n]/);
  assert.match(calls[0].body.text, /OK to text: no/);
});

test('a Google Apps Script failure is not mistaken for success', async () => {
  const env = { LEAD_WEBHOOK_URL: 'https://script.google.com/macros/s/x/exec?key=k' };
  const quiet = console.error; console.error = () => {};
  try {
    assert.equal((await withFetch(() => new Response('{"ok":true}'), () => post(good, env))).result.status, 200);
    assert.equal((await withFetch(() => new Response('{"ok":false}'), () => post(good, env))).result.status, 502);
    assert.equal((await withFetch(() => new Response('<html>Error</html>'), () => post(good, env))).result.status, 502);
  } finally { console.error = quiet; }
});

test('one working destination is enough, none is a failure', async () => {
  const env = { LEAD_WEBHOOK_URL: 'https://hooks.example.com/x', RESEND_API_KEY: 'k', LEAD_TO_EMAIL: 'o@example.com' };
  const quiet = console.error; console.error = () => {};
  try {
    assert.equal((await withFetch((u) => new Response('{}', { status: u.includes('resend') ? 200 : 500 }), () => post(good, env))).result.status, 200);
    assert.equal((await withFetch(() => new Response('{}', { status: 500 }), () => post(good, env))).result.status, 502);
  } finally { console.error = quiet; }
});

test('bots, other sites and junk are turned away without delivery', async () => {
  const env = { LEAD_WEBHOOK_URL: 'https://hooks.example.com/x' };
  const { calls } = await withFetch(() => new Response('{}'), async () => {
    assert.equal((await post({ ...good, fax: 'spam' }, env)).status, 200);
    assert.equal((await post({ ...good, elapsed_ms: '200' }, env)).status, 200);
    assert.equal((await post(good, env, { Origin: 'https://evil.example' })).status, 403);
    assert.equal((await post('not json', env)).status, 400);
    assert.equal((await post({ ...good, problem: 'x'.repeat(30000) }, env)).status, 400);
  });
  assert.equal(calls.length, 0);
});

test('works without JavaScript', async () => {
  const send = (env, extra = {}) => onRequestPost({ env, request: new Request('https://www.crmflowlab.com/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'text/html' }, body: new URLSearchParams({ ...good, ...extra }) }) });
  const { result } = await withFetch(() => new Response('{}'), () => send({ LEAD_WEBHOOK_URL: 'https://hooks.example.com/x' }));
  assert.equal(result.status, 303);
  assert.equal(result.headers.get('Location'), 'https://www.crmflowlab.com/thank-you');
  const failed = await send({});
  assert.equal(failed.status, 503);
  assert.match(await failed.text(), /was not sent/);
});

test('values are trimmed, limited and consent needs a phone number', () => {
  const { lead, smsConsent } = parseLead({ form: 'contact', name: ' A\u0000B ', email: 'a@b.co', message: 'line one\nline two', sms_consent: 'yes' });
  assert.equal(lead.name, 'A B');
  assert.equal(lead.message, 'line one\nline two');
  assert.equal(smsConsent, false);
  assert.equal(parseLead({ name: 'x'.repeat(500) }).lead.name.length, 100);
});
