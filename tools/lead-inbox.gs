/**
 * Lead inbox for crmflowlab.com, in your own Google account.
 * Every audit request and contact message becomes a row in a Google Sheet and an email to you.
 *
 * Set up once at script.google.com:
 *   1. New project, paste this file, save.
 *   2. Choose "setup" next to Run, press Run, and allow access. The log shows your Sheet link and a key.
 *   3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the web app URL.
 *   4. In Cloudflare Pages, add LEAD_WEBHOOK_URL = <web app URL>?key=<key from the log>, then redeploy.
 * The key keeps strangers out. Do not publish it.
 */
const COLUMNS = ['submitted_at', 'form', 'name', 'company', 'phone', 'email', 'trade', 'call_volume', 'website', 'problem', 'message', 'sms_consent', 'page'];

function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SHEET')) {
    const book = SpreadsheetApp.create('CRM Flow Lab leads');
    book.getSheets()[0].appendRow(COLUMNS.concat('status'));
    book.getSheets()[0].setFrozenRows(1);
    props.setProperties({ SHEET: book.getId(), KEY: Utilities.getUuid().replace(/-/g, '') });
  }
  MailApp.getRemainingDailyQuota(); // asks for the email permission now, not on the first lead
  Logger.log('Sheet: ' + SpreadsheetApp.openById(props.getProperty('SHEET')).getUrl());
  Logger.log('Key: ' + props.getProperty('KEY'));
}

function doPost(event) {
  const props = PropertiesService.getScriptProperties();
  const reply = (ok) => ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
  if (!event || !event.parameter || event.parameter.key !== props.getProperty('KEY')) return reply(false);

  const lead = JSON.parse(event.postData.contents);
  // A leading apostrophe stops a cell that starts with = + - or @ from running as a formula.
  const cell = (value) => (/^[=+\-@]/.test(String(value)) ? "'" + value : value);
  const lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    SpreadsheetApp.openById(props.getProperty('SHEET')).getSheets()[0]
      .appendRow(COLUMNS.map((c) => cell(lead[c] === undefined ? '' : lead[c])).concat('New'));
  } finally {
    lock.releaseLock();
  }

  try {
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      replyTo: String(lead.email || ''),
      subject: (lead.form === 'audit' ? 'Audit request: ' : 'Website message: ') + String(lead.company || lead.name || '').slice(0, 100),
      body: COLUMNS.filter((c) => lead[c] !== undefined && lead[c] !== '').map((c) => c + ': ' + lead[c]).join('\n'),
    });
  } catch (error) {
    console.error('Saved to the Sheet, but the email was not sent: ' + error);
  }
  return reply(true);
}
