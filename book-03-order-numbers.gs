// Recipe 3: automatic order numbers on new rows.
// Tab "Orders" with an "Order ID" column.
// Needs Helpers.gs (its onEdit calls autoNumber).

const ORDER_IDS = {
  TAB: 'Orders',
  COLUMN: 'Order ID',
  PREFIX: 'INV-',
  START: 1001
};

function autoNumber(e) {
  const sh = e.range.getSheet();
  if (sh.getName() !== ORDER_IDS.TAB) return;
  if (e.range.getRow() < 2) return;
  numberNewRows();
}

// Also run this once by hand for existing rows.
function numberNewRows() {
  const lock = LockService.getDocumentLock();
  lock.waitLock(10000);
  try {
    const t = getTable(ORDER_IDS.TAB);
    const c = t.col(ORDER_IDS.COLUMN);
    let last = ORDER_IDS.START - 1;
    t.rows.forEach(r => {
      const m = String(r[c]).match(/(\d+)$/);
      if (m) last = Math.max(last, Number(m[1]));
    });
    let added = 0;
    t.rows.forEach((r, i) => {
      const used = r.some((v, j) => j !== c && v !== '');
      if (r[c] !== '' || !used) return;
      last++;
      t.set(i, ORDER_IDS.COLUMN, ORDER_IDS.PREFIX + last);
      added++;
    });
    return added;
  } finally {
    lock.releaseLock();
  }
}
