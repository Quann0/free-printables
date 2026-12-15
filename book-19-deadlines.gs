// Recipe 19: reminders for your own deadlines.
// Tab "Deadlines" columns: Task, Due Date,
// Remind Days Before, Done, Reminded

const DEADLINES = {
  TAB: 'Deadlines',
  DEFAULT_DAYS: 3
};

function deadlineReminders() {
  const t = getTable(DEADLINES.TAB);
  const now = today();
  const list = [];
  t.rows.forEach((r, i) => {
    if (t.get(i, 'Done') === true ||
        is(t.get(i, 'Done'), 'yes')) return;
    const due = t.get(i, 'Due Date');
    if (!(due instanceof Date)) return;
    const before = t.get(i, 'Remind Days Before');
    const n = before === '' ? DEADLINES.DEFAULT_DAYS
      : Number(before);
    const left = daysFrom(now, due);
    if (left > n) return;
    const last = t.get(i, 'Reminded');
    if (last instanceof Date &&
        daysFrom(last, now) === 0) return;
    list.push([t.get(i, 'Task'), fmtDate(due),
      left < 0 ? (-left) + ' day(s) LATE'
        : left === 0 ? 'TODAY' : left + ' day(s)']);
    t.set(i, 'Reminded', new Date());
  });
  if (list.length) {
    sendMail(ownerEmail(), list.length +
      ' deadline(s) coming up', box(htmlTable(
      ['Task', 'Due', 'Left'], list)));
  }
  return list.length;
}

function deadlinesOn() {
  schedule('deadlineReminders', { hour: 8 });
}
