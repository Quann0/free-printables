// Recipe 13: weekly sales report every Monday.
// Tab "Orders" columns: Date, Item, Qty, Amount

const WEEKLY = {
  TAB: 'Orders',
  TOP: 5   // how many best sellers to list
};

function weekTotals(t, from, to) {
  const res = { revenue: 0, orders: 0, items: {} };
  t.rows.forEach((r, i) => {
    const d = t.get(i, 'Date');
    if (!(d instanceof Date) || d < from || d >= to) {
      return;
    }
    const amt = Number(t.get(i, 'Amount')) || 0;
    const name = t.get(i, 'Item');
    res.revenue += amt;
    res.orders++;
    const it = res.items[name] ||
      (res.items[name] = { qty: 0, revenue: 0 });
    it.qty += Number(t.get(i, 'Qty')) || 1;
    it.revenue += amt;
  });
  return res;
}

function weeklyReport() {
  const t = getTable(WEEKLY.TAB);
  const end = today();
  const start = addDays(end, -7);
  const now = weekTotals(t, start, end);
  const prev = weekTotals(t, addDays(start, -7),
    start);
  const change = prev.revenue
    ? Math.round((now.revenue - prev.revenue) /
      prev.revenue * 100) + '%' : 'n/a';
  const top = Object.keys(now.items)
    .map(k => [k, now.items[k].qty,
      money(now.items[k].revenue)])
    .sort((a, b) => b[1] - a[1])
    .slice(0, WEEKLY.TOP);
  const week = fmtDate(start) + ' to ' +
    fmtDate(addDays(end, -1));
  const subject = 'Weekly sales: ' +
    money(now.revenue) + ' (' + change + ')';
  sendMail(ownerEmail(), subject, box(
    '<h3>' + esc(week) + '</h3>' +
    htmlTable(['', 'This week', 'Week before'], [
      ['Revenue', money(now.revenue),
        money(prev.revenue)],
      ['Orders', now.orders, prev.orders],
      ['Change', change, '']]) +
    '<h3>Best sellers</h3>' +
    (top.length ? htmlTable(['Item', 'Qty',
      'Revenue'], top) : '<p>No sales.</p>')));
  return { revenue: now.revenue, prev: prev.revenue,
    change: change };
}

function weeklyOn() {
  schedule('weeklyReport',
    { weekday: 'MONDAY', hour: 8 });
}
