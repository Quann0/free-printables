// Recipe 17: highlight duplicate rows.
// A row is a duplicate when ALL the columns in KEY
// match an earlier row (spaces and capitals ignored).

const DUPES = {
  TAB: 'Orders',
  KEY: ['Email', 'Item'],
  COLOR: '#fff2b3'
};

function markDuplicates() {
  const t = getTable(DUPES.TAB);
  const cols = DUPES.KEY.map(t.col);
  const seen = {};
  let found = 0;
  t.rows.forEach((r, i) => {
    const key = cols.map(c => String(r[c]).trim()
      .toLowerCase()).join('|');
    const row = t.sheet.getRange(i + 2, 1, 1,
      t.head.length);
    if (key.replace(/\|/g, '') === '') return;
    if (seen[key]) {
      row.setBackground(DUPES.COLOR);
      found++;
    } else {
      seen[key] = true;
      row.setBackground(null);
    }
  });
  Logger.log(found + ' duplicate row(s)');
  return found;
}
