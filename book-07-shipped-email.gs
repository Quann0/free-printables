// Recipe 7: "your order has shipped" email.
// Tab "Orders" columns: Order ID, Customer, Email,
// Status, Tracking, Ship Email Sent

const SHIPPED = {
  TAB: 'Orders',
  STATUS: 'Shipped',
  // {tracking} is replaced by the tracking number
  TRACK_URL: 'https://www.google.com/search?q=' +
    '{tracking}'
};

function sendShippedEmails() {
  const t = getTable(SHIPPED.TAB);
  let sent = 0;
  t.rows.forEach((r, i) => {
    if (!is(t.get(i, 'Status'), SHIPPED.STATUS)) return;
    if (t.get(i, 'Ship Email Sent') !== '') return;
    const to = String(t.get(i, 'Email')).trim();
    if (!isEmail(to)) return;
    const code = String(t.get(i, 'Tracking')).trim();
    const id = t.get(i, 'Order ID');
    const link = SHIPPED.TRACK_URL.replace(
      '{tracking}', encodeURIComponent(code));
    sendMail(to, 'Your order ' + id +
      ' is on its way', box(
      '<p>Hi ' + esc(t.get(i, 'Customer')) + ',</p>' +
      '<p>Good news: order <b>' + esc(id) +
      '</b> has shipped.</p>' + (code
        ? '<p>Tracking: <a href="' + esc(link) +
          '">' + esc(code) + '</a></p>' : '')));
    t.set(i, 'Ship Email Sent', new Date());
    sent++;
  });
  return sent;
}

// Runs after each edit once shippedOn() is used.
function shippedEdit(e) {
  if (e.range.getSheet().getName() !== SHIPPED.TAB) {
    return;
  }
  sendShippedEmails();
}

function shippedOn() {
  unschedule('shippedEdit');
  ScriptApp.newTrigger('shippedEdit')
    .forSpreadsheet(SpreadsheetApp.getActive())
    .onEdit().create();
}
