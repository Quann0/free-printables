// Recipe 12: one reorder email per supplier.
// Uses findLowStock() from recipe 11.
// Tab "Suppliers" columns: Supplier, Email, Contact

const SUPPLIER_MAIL = {
  TAB: 'Suppliers',
  PREVIEW_ONLY: true  // true = send to you, not them
};

function emailSuppliers() {
  const low = findLowStock();
  const s = getTable(SUPPLIER_MAIL.TAB);
  const info = {};
  s.rows.forEach((r, i) => {
    info[String(s.get(i, 'Supplier')).trim()] = {
      email: String(s.get(i, 'Email')).trim(),
      contact: s.get(i, 'Contact') };
  });
  const groups = {};
  low.forEach(x => {
    const k = String(x.supplier).trim();
    (groups[k] = groups[k] || []).push(x);
  });
  let sent = 0;
  Object.keys(groups).forEach(k => {
    const sup = info[k];
    if (!sup || !isEmail(sup.email)) {
      Logger.log('No email for supplier "' + k + '"');
      return;
    }
    const to = SUPPLIER_MAIL.PREVIEW_ONLY
      ? ownerEmail() : sup.email;
    sendMail(to, 'Order request from ' + SHOP.NAME,
      box('<p>Hello ' + esc(sup.contact || k) +
      ',</p><p>Please send us:</p>' +
      htmlTable(['Item', 'Quantity'], groups[k]
        .map(x => [x.item, x.need])) +
      '<p>Please confirm price and delivery date. ' +
      'Thank you!</p>'));
    sent++;
  });
  return sent;
}
