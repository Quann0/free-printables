// Recipe 18: move finished old orders to "Archive".
// Tab "Orders" with "Status" and "Date" columns.

const ARCHIVE = {
  TAB: 'Orders',
  TO: 'Archive',
  DONE: ['Delivered', 'Cancelled'],
  OLDER_THAN: 60   // days
};

function archiveOld() {
  const t = getTable(ARCHIVE.TAB);
  const ss = SpreadsheetApp.getActive();
  const arc = ss.getSheetByName(ARCHIVE.TO) ||
    ss.insertSheet(ARCHIVE.TO);
  if (arc.getLastRow() === 0) arc.appendRow(t.head);
  const now = today();
  const move = [];
  const keep = [];
  t.rows.forEach((r, i) => {
    const d = t.get(i, 'Date');
    const done = ARCHIVE.DONE.some(w =>
      is(t.get(i, 'Status'), w));
    const old = d instanceof Date &&
      daysFrom(d, now) > ARCHIVE.OLDER_THAN;
    (done && old ? move : keep).push(r);
  });
  if (!move.length) return 0;
  arc.getRange(arc.getLastRow() + 1, 1, move.length,
    t.head.length).setValues(move);
  t.sheet.getRange(2, 1, t.rows.length,
    t.head.length).clearContent();
  if (keep.length) {
    t.sheet.getRange(2, 1, keep.length,
      t.head.length).setValues(keep);
  }
  Logger.log(move.length + ' row(s) archived');
  return move.length;
}

function archiveOn() {
  schedule('archiveOld', { weekday: 'SUNDAY',
    hour: 3 });
}
