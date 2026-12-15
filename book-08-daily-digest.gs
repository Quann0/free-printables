// Recipe 8: one email each morning with
// yesterday's new orders.
// Tab "Orders" columns: Date, Order ID, Customer,
// Item, Amount

const DIGEST = {
  TAB: 'Orders',
  DAYS: 1   // 1 = yesterday only, 7 = last week
};

function sendDigest() {
  const t = getTable(DIGEST.TAB);
  const end = today();
  const start = addDays(end, -DIGEST.DAYS);
  const cols = ['Order ID', 'Customer', 'Item',
    'Amount'];
  const rows = [];
  let total = 0;
  t.rows.forEach((r, i) => {
    const d = t.get(i, 'Date');
    if (!(d instanceof Date)) return;
    if (d < start || d >= end) return;
    rows.push(cols.map(c => c === 'Amount'
      ? money(t.get(i, c)) : t.get(i, c)));
    total += Number(t.get(i, 'Amount')) || 0;
  });
  const title = rows.length + ' new order(s), ' +
    money(total) + ' since ' + fmtDate(start);
  const body = rows.length
    ? htmlTable(cols, rows)
    : '<p>No new orders. Quiet day!</p>';
  sendMail(ownerEmail(), title, box(
    '<h3>' + esc(title) + '</h3>' + body));
  return rows.length;
}

function digestOn() {
  schedule('sendDigest', { hour: 7 });
}
