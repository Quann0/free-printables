// Recipe 16: tidy up imported or pasted data.
// Trims spaces, fixes capitals in chosen columns,
// lower-cases emails and deletes empty rows.

const CLEAN = {
  TAB: 'Orders',
  NAME_COLUMNS: ['Customer'],  // -> Title Case
  EMAIL_COLUMNS: ['Email']     // -> lower case
};

function cleanData() {
  const t = getTable(CLEAN.TAB);
  const nameCols = CLEAN.NAME_COLUMNS
    .filter(t.has).map(t.col);
  const mailCols = CLEAN.EMAIL_COLUMNS
    .filter(t.has).map(t.col);
  let changed = 0;
  const kept = t.rows.filter(r =>
    r.some(v => String(v).trim() !== ''));
  const out = kept.map(r => r.map((v, j) => {
    if (typeof v !== 'string') return v;
    let x = v.replace(/\s+/g, ' ').trim();
    if (nameCols.indexOf(j) >= 0) {
      x = x.toLowerCase().replace(/(^|[\s'-])\S/g,
        s => s.toUpperCase());
    }
    if (mailCols.indexOf(j) >= 0) x = x.toLowerCase();
    if (x !== v) changed++;
    return x;
  }));
  const removed = t.rows.length - kept.length;
  const sh = t.sheet;
  if (t.rows.length) {
    sh.getRange(2, 1, t.rows.length, t.head.length)
      .clearContent();
  }
  if (out.length) {
    sh.getRange(2, 1, out.length, t.head.length)
      .setValues(out);
  }
  Logger.log(changed + ' cell(s) fixed, ' + removed +
    ' empty row(s) removed');
  return { changed: changed, removed: removed };
}
