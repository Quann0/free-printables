// Recipe 15: email any part of a sheet as a table.
// Select cells, then run emailSelection(), or set
// a fixed tab and range below for emailRange().

const RANGE_MAIL = {
  TO: '',           // blank = yourself
  TAB: 'Price List',
  RANGE: 'A1:C20',  // first row = column titles
  SUBJECT: 'Our current price list'
};

function emailRange() {
  const sh = SpreadsheetApp.getActive()
    .getSheetByName(RANGE_MAIL.TAB);
  if (!sh) throw new Error('No tab ' + RANGE_MAIL.TAB);
  return mailValues(sh.getRange(RANGE_MAIL.RANGE)
    .getDisplayValues());
}

function emailSelection() {
  const r = SpreadsheetApp.getActive()
    .getActiveRange();
  return mailValues(r.getDisplayValues());
}

function mailValues(v) {
  const rows = v.slice(1)
    .filter(r => r.some(x => x !== ''));
  sendMail(RANGE_MAIL.TO || ownerEmail(),
    RANGE_MAIL.SUBJECT,
    box(htmlTable(v[0], rows)));
  return rows.length;
}
