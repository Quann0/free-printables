// Recipe 9: thank-you + review request a few days
// after delivery. Each customer gets it once per order.
// Tab "Orders" columns: Order ID, Customer, Email,
// Status, Delivered On, Review Asked

const REVIEW = {
  TAB: 'Orders',
  STATUS: 'Delivered',
  WAIT_DAYS: 3,
  LINK: 'https://example.com/review',
  SUBJECT: 'How is your order, {name}?'
};

function sendReviewRequests() {
  const t = getTable(REVIEW.TAB);
  const now = today();
  let sent = 0;
  t.rows.forEach((r, i) => {
    if (!is(t.get(i, 'Status'), REVIEW.STATUS)) return;
    if (t.get(i, 'Review Asked') !== '') return;
    const got = t.get(i, 'Delivered On');
    if (!(got instanceof Date)) return;
    if (daysFrom(got, now) < REVIEW.WAIT_DAYS) return;
    const to = String(t.get(i, 'Email')).trim();
    if (!isEmail(to)) return;
    const name = String(t.get(i, 'Customer'))
      .split(' ')[0];
    sendMail(to, REVIEW.SUBJECT.replace('{name}',
      name), box(
      '<p>Hi ' + esc(name) + ',</p>' +
      '<p>Thank you for order ' +
      esc(t.get(i, 'Order ID')) + '. We hope you ' +
      'love it!</p><p>Would you spare one minute ' +
      'for a review? It helps a small shop a lot.' +
      '</p><p><a href="' + esc(REVIEW.LINK) +
      '">Leave a review</a></p>'));
    t.set(i, 'Review Asked', new Date());
    sent++;
  });
  return sent;
}

function reviewsOn() {
  schedule('sendReviewRequests', { hour: 11 });
}
