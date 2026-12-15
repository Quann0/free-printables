// Recipe 4: profit after fees, as a sheet formula.
// Use in any cell: =NETPROFIT(B2, C2, D2, 6.5, 0.30)
// Works alone: Helpers.gs is not needed.

/**
 * Profit on one sale after cost, shipping and fees.
 * @param {number} price What the customer paid
 * @param {number} cost Your cost for the item
 * @param {number} ship Shipping you paid
 * @param {number} feePct Fee, e.g. 6.5 for 6.5%
 * @param {number} fixed Fixed fee per order
 * @return The profit, rounded to cents
 * @customfunction
 */
function NETPROFIT(price, cost, ship, feePct, fixed) {
  const n = v => Number(v) || 0;
  const rate = n(feePct) > 1 ? n(feePct) / 100
    : n(feePct);
  const p = n(price);
  const profit = p - n(cost) - n(ship) -
    p * rate - n(fixed);
  return Math.round(profit * 100) / 100;
}

/**
 * Lowest price that does not lose money.
 * @param {number} cost Your cost for the item
 * @param {number} ship Shipping you paid
 * @param {number} feePct Fee, e.g. 6.5 for 6.5%
 * @param {number} fixed Fixed fee per order
 * @return The break-even price
 * @customfunction
 */
function BREAKEVEN(cost, ship, feePct, fixed) {
  const n = v => Number(v) || 0;
  const rate = n(feePct) > 1 ? n(feePct) / 100
    : n(feePct);
  if (rate >= 1) return 'Fee must be under 100%';
  const need = n(cost) + n(ship) + n(fixed);
  return Math.ceil(need / (1 - rate) * 100) / 100;
}
