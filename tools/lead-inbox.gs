/**
 * Lead inbox for crmflowlab.com, running in the owner's own Google account.
 * Every audit request and contact message becomes a row in a Google Sheet and an email to the owner.
 *
 * Set up once at script.google.com:
 *   1. New project, paste this file, save.
 *   2. Choose "setup" next to Run, press Run, and allow access. The log shows the Sheet link.
 *   3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the web app URL.
 *   4. In Cloudflare Pages > Settings > Variables, set LEAD_WEBHOOK_URL to that URL, then redeploy.
 *
 * Keep the web app URL out of this repo, which is public. Anyone who has it can add a row,
 * up to DAILY_LIMIT a day, but cannot read the Sheet or the mailbox.
 */
const COLUMNS = ['submitted_at', 'form', 'name', 'company', 'phone', 'email', 'trade', 'call_volume', 'website', 'problem', 'message', 'sms_consent', 'page'];
const DAILY_LIMIT = 80; // a free Gmail account can send about 100 emails a day

function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SHEET')) {
    const book = SpreadsheetApp.create('CRM Flow Lab leads');
    const sheet = book.getSheets()[0];
    sheet.appendRow(COLUMNS.concat('status'));
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, COLUMNS.length + 1).setFontWeight('bold');
    props.setProperty('SHEET', book.getId());
  }
  Logger.log('Emails left today: ' + MailApp.getRemainingDailyQuota());
  Logger.log('Sheet: ' + SpreadsheetApp.openById(props.getProperty('SHEET')).getUrl());
}

function doPost(event) {
  const reply = (ok) => ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
  const props = PropertiesService.getScriptProperties();
  const lead = JSON.parse(event.postData.contents);
  if (!lead.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(lead.email || ''))) return reply(false);

  const lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    const today = Utilities.formatDate(new Date(), 'Asia/Karachi', 'yyyy-MM-dd');
    const seen = (props.getProperty('COUNT') || '').split(' ');
    const count = seen[0] === today ? Number(seen[1]) : 0;
    if (count >= DAILY_LIMIT) return reply(false);
    props.setProperty('COUNT', today + ' ' + (count + 1));

    // A leading apostrophe stops a cell that starts with = + - or @ from running as a formula.
    const cell = (value) => {
      const text = String(value === undefined ? '' : value).slice(0, 3000);
      return /^[=+\-@]/.test(text) ? "'" + text : text;
    };
    SpreadsheetApp.openById(props.getProperty('SHEET')).getSheets()[0].appendRow(COLUMNS.map((c) => cell(lead[c])).concat('New'));
  } finally {
    lock.releaseLock();
  }

  try {
    const title = (lead.form === 'audit' ? 'New audit request: ' : 'New website message: ') + String(lead.company || lead.name).slice(0, 100);
    const lines = COLUMNS.filter((c) => lead[c] !== undefined && lead[c] !== '').map((c) => c.replace(/_/g, ' ') + ': ' + lead[c]);
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      replyTo: String(lead.email),
      subject: title,
      body: lines.join('\n') + '\n\nAll leads: ' + SpreadsheetApp.openById(props.getProperty('SHEET')).getUrl(),
    });
  } catch (error) {
    console.error('Saved to the Sheet, but the email was not sent: ' + error);
  }
  return reply(true);
}
