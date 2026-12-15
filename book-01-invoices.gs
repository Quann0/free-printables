// Recipe 1: email an invoice for each new unpaid order.
// Tab "Orders" columns: Order ID, Customer, Email,
// Item, Amount, Due Date, Status, Invoice Sent

const INVOICES = {
  TAB: 'Orders',
  UNPAID: 'Unpaid',
  PAY_NOTE: 'Pay by bank transfer. Reference: ' +
    'your order ID.'
};

function sendInvoices() {
  const t = getTable(INVOICES.TAB);
  let sent = 0;
  t.rows.forEach((r, i) => {
    if (t.get(i, 'Invoice Sent') !== '') return;
    if (!is(t.get(i, 'Status'), INVOICES.UNPAID)) return;
    const to = String(t.get(i, 'Email')).trim();
    if (!isEmail(to)) return;
    const id = t.get(i, 'Order ID');
    sendMail(to, 'Invoice ' + id + ' from ' +
      SHOP.NAME, invoiceHtml(t, i));
    t.set(i, 'Invoice Sent', new Date());
    sent++;
  });
  Logger.log(sent + ' invoice(s) sent');
  return sent;
}

function invoiceHtml(t, i) {
  return box(
    '<p>Hi ' + esc(t.get(i, 'Customer')) + ',</p>' +
    '<p>Thank you for your order. Here is ' +
    'invoice <b>' + esc(t.get(i, 'Order ID')) +
    '</b>.</p>' +
    htmlTable(['Item', 'Amount', 'Due'], [[
      t.get(i, 'Item'),
      money(t.get(i, 'Amount')),
      t.get(i, 'Due Date')]]) +
    '<p>' + esc(INVOICES.PAY_NOTE) + '</p>');
}

function invoicesOn() {
  schedule('sendInvoices', { hour: 9 });
}
