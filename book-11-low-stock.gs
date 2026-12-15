// Recipe 11: low-stock alert with reorder amounts.
// Tab "Stock" columns: Item, Supplier, In Stock,
// Reorder At, Order Up To

const LOW_STOCK = {
  TAB: 'Stock',
  HIGHLIGHT: '#fde2e1'
};

// Returns the items at or below their reorder level.
function findLowStock() {
  const t = getTable(LOW_STOCK.TAB);
  const low = [];
  t.rows.forEach((r, i) => {
    const item = t.get(i, 'Item');
    const have = Number(t.get(i, 'In Stock'));
    const at = Number(t.get(i, 'Reorder At'));
    const upTo = Number(t.get(i, 'Order Up To'));
    const bg = t.sheet.getRange(i + 2, 1, 1,
      t.head.length);
    if (item === '' || isNaN(have) || isNaN(at) ||
        t.get(i, 'Reorder At') === '' ||
        have > at) {
      bg.setBackground(null);
      return;
    }
    bg.setBackground(LOW_STOCK.HIGHLIGHT);
    low.push({ item: item, have: have,
      supplier: t.get(i, 'Supplier'),
      need: Math.max(0, (upTo || at * 2) - have) });
  });
  return low;
}

function lowStockAlert() {
  const low = findLowStock();
  if (!low.length) {
    Logger.log('All stock levels OK');
    return 0;
  }
  sendMail(ownerEmail(), low.length +
    ' item(s) running low', box(
    htmlTable(['Item', 'In stock', 'Order',
      'Supplier'], low.map(x => [x.item, x.have,
      x.need, x.supplier]))));
  return low.length;
}

function lowStockOn() {
  schedule('lowStockAlert', { hour: 8 });
}
