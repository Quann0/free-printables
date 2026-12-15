// Recipe 10: customer list built from your orders.
// Reads tab "Orders" (Date, Customer, Email, Amount)
// and rewrites tab "Customers" each time it runs.

const CUSTOMERS = {
  FROM: 'Orders',
  TO: 'Customers'
};

function buildCustomers() {
  const t = getTable(CUSTOMERS.FROM);
  const map = {};
  t.rows.forEach((r, i) => {
    const email = String(t.get(i, 'Email'))
      .trim().toLowerCase();
    if (!email) return;
    const c = map[email] || (map[email] = {
      name: t.get(i, 'Customer'), email: email,
      orders: 0, spent: 0, first: null, last: null });
    const d = t.get(i, 'Date');
    c.orders++;
    c.spent += Number(t.get(i, 'Amount')) || 0;
    if (d instanceof Date) {
      if (!c.first || d < c.first) c.first = d;
      if (!c.last || d > c.last) c.last = d;
    }
  });
  const list = Object.keys(map).map(k => map[k])
    .sort((a, b) => b.spent - a.spent);
  const out = [['Customer', 'Email', 'Orders',
    'Total Spent', 'First Order', 'Last Order',
    'Repeat?']];
  list.forEach(c => out.push([c.name, c.email,
    c.orders, Math.round(c.spent * 100) / 100,
    c.first || '', c.last || '',
    c.orders > 1 ? 'Yes' : '']));
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName(CUSTOMERS.TO) ||
    ss.insertSheet(CUSTOMERS.TO);
  sh.clear();
  sh.getRange(1, 1, out.length, out[0].length)
    .setValues(out);
  sh.getRange(1, 1, 1, out[0].length)
    .setFontWeight('bold');
  sh.setFrozenRows(1);
  return list.length;
}
