// Recipe 2: polite payment reminders.
// Tab "Orders" columns: Order ID, Customer, Email,
// Amount, Due Date, Status, Last Reminder, Reminders

const REMINDERS = {
  TAB: 'Orders',
  UNPAID: 'Unpaid',
  DAYS_BEFORE: 2, // first nudge 2 days before due
  EVERY: 3,       // then wait at least 3 days
  MAX: 3          // and stop after 3 reminders
};

function sendReminders() {
  const t = getTable(REMINDERS.TAB);
  const now = today();
  let sent = 0;
  t.rows.forEach((r, i) => {
    if (!is(t.get(i, 'Status'), REMINDERS.UNPAID)) {
      return;
    }
    const due = t.get(i, 'Due Date');
    const to = String(t.get(i, 'Email')).trim();
    if (!(due instanceof Date) || !isEmail(to)) return;
    const left = daysFrom(now, due);
    if (left > REMINDERS.DAYS_BEFORE) return;
    const count = Number(t.get(i, 'Reminders')) || 0;
    if (count >= REMINDERS.MAX) return;
    const last = t.get(i, 'Last Reminder');
    if (last instanceof Date &&
        daysFrom(last, now) < REMINDERS.EVERY) return;
    sendMail(to, reminderSubject(t.get(i,
      'Order ID'), left), reminderHtml(t, i, left));
    t.set(i, 'Last Reminder', new Date());
    t.set(i, 'Reminders', count + 1);
    sent++;
  });
  Logger.log(sent + ' reminder(s) sent');
  return sent;
}

function reminderSubject(id, left) {
  if (left > 0) {
    return 'Reminder: invoice ' + id +
      ' is due in ' + left + ' day(s)';
  }
  if (left === 0) {
    return 'Reminder: invoice ' + id + ' is due today';
  }
  return 'Invoice ' + id + ' is ' + (-left) +
    ' day(s) overdue';
}

function reminderHtml(t, i, left) {
  const when = left < 0 ? 'was due on ' : 'is due on ';
  return box(
    '<p>Hi ' + esc(t.get(i, 'Customer')) + ',</p>' +
    '<p>A friendly reminder: invoice <b>' +
    esc(t.get(i, 'Order ID')) + '</b> for <b>' +
    money(t.get(i, 'Amount')) + '</b> ' + when +
    fmtDate(t.get(i, 'Due Date')) + '.</p>' +
    '<p>Already paid? Thank you, and please ' +
    'ignore this email.</p>');
}

function remindersOn() {
  schedule('sendReminders', { hour: 10 });
}
