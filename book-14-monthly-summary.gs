// Recipe 14: month-by-month summary tab.
// Reads "Orders" (Date, Item, Amount) and rewrites
// tab "Monthly" with one row per month.

const MONTHLY = {
  FROM: 'Orders',
  TO: 'Monthly'
};

function buildMonthly() {
  const t = getTable(MONTHLY.FROM);
  const m = {};
  t.rows.forEach((r, i) => {
    const d = t.get(i, 'Date');
    if (!(d instanceof Date)) return;
    const key = d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0');
    const x = m[key] || (m[key] = { revenue: 0,
      orders: 0, items: {} });
    const amt = Number(t.get(i, 'Amount')) || 0;
    const item = t.get(i, 'Item');
    x.revenue += amt;
    x.orders++;
    x.items[item] = (x.items[item] || 0) + amt;
  });
  const out = [['Month', 'Orders', 'Revenue',
    'Average Order', 'Top Item']];
  Object.keys(m).sort().forEach(k => {
    const x = m[k];
    const top = Object.keys(x.items).sort((a, b) =>
      x.items[b] - x.items[a])[0];
    out.push([k, x.orders,
      Math.round(x.revenue * 100) / 100,
      Math.round(x.revenue / x.orders * 100) / 100,
      top]);
  });
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName(MONTHLY.TO) ||
    ss.insertSheet(MONTHLY.TO);
  sh.clear();
  sh.getRange(1, 1, out.length, 5).setValues(out);
  sh.getRange(1, 1, 1, 5).setFontWeight('bold');
  sh.setFrozenRows(1);
  return out.length - 1;
}

function monthlyOn() {
  schedule('buildMonthly', { monthDay: 1, hour: 6 });
}
