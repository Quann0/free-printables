// Recipe 5: Google Form -> confirmation email.
// Link your form to this spreadsheet first
// (Form > Responses > Link to Sheets).

const FORM_REPLY = {
  EMAIL_QUESTION: 'Email address',
  SUBJECT: 'We got your order, {{Name}}!',
  BODY: '<p>Hi {{Name}},</p>' +
    '<p>Thanks! Here is what we received:</p>' +
    '{{ANSWERS}}' +
    '<p>Questions? Just reply to this email.</p>',
  COPY_TO_ME: true
};

function onFormReply(e) {
  const a = {};
  Object.keys(e.namedValues).forEach(k => {
    a[k.trim()] = String(e.namedValues[k][0] || '')
      .trim();
  });
  const to = a[FORM_REPLY.EMAIL_QUESTION];
  if (!isEmail(to || '')) return false;
  const rows = Object.keys(a)
    .filter(k => k !== 'Timestamp' && a[k] !== '')
    .map(k => [k, a[k]]);
  const table = htmlTable(['Question', 'Answer'], rows);
  const fill = (s, safe) => s.replace(
    /{{\s*([^}]+?)\s*}}/g, (m, k) => k === 'ANSWERS'
      ? m : (safe ? esc(a[k] || '') : a[k] || ''));
  const body = fill(FORM_REPLY.BODY, true)
    .replace('{{ANSWERS}}', table);
  sendMail(to, fill(FORM_REPLY.SUBJECT, false),
    box(body));
  if (FORM_REPLY.COPY_TO_ME) {
    sendMail(ownerEmail(), 'New form reply from ' + to,
      box(table));
  }
  return true;
}

function formReplyOn() {
  unschedule('onFormReply');
  ScriptApp.newTrigger('onFormReply')
    .forSpreadsheet(SpreadsheetApp.getActive())
    .onFormSubmit().create();
}
