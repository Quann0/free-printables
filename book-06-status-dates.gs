// Recipe 6: stamp the date when Status changes.
// Tab "Orders" with "Status" plus the date columns
// below. Needs Helpers.gs (its onEdit calls this).

const STAMPS = {
  TAB: 'Orders',
  STATUS: 'Status',
  // status word -> column that gets the date
  WHEN: {
    'Paid': 'Paid On',
    'Shipped': 'Shipped On',
    'Delivered': 'Delivered On'
  }
};

function stampDates(e) {
  const sh = e.range.getSheet();
  if (sh.getName() !== STAMPS.TAB) return;
  const row = e.range.getRow();
  if (row < 2) return;
  const head = sh.getRange(1, 1, 1,
    sh.getLastColumn()).getValues()[0]
    .map(h => String(h).trim());
  if (head[e.range.getColumn() - 1] !== STAMPS.STATUS) {
    return;
  }
  const target = STAMPS.WHEN[String(e.value).trim()];
  if (!target) return;
  const c = head.indexOf(target);
  if (c < 0) return;
  const cell = sh.getRange(row, c + 1);
  if (cell.getValue() === '') cell.setValue(new Date());
}
