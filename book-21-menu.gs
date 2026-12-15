// Optional: a "Shop" menu in the spreadsheet, so
// you can run recipes without opening the editor.
// Delete the lines for recipes you did not install.

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Shop')
    .addItem('Send invoices now', 'sendInvoices')
    .addItem('Send reminders now', 'sendReminders')
    .addItem('Check stock now', 'lowStockAlert')
    .addItem('Email suppliers', 'emailSuppliers')
    .addItem('Rebuild customer list',
      'buildCustomers')
    .addItem('Rebuild monthly summary',
      'buildMonthly')
    .addSeparator()
    .addItem('Email selection', 'emailSelection')
    .addItem('Email price list', 'emailRange')
    .addSeparator()
    .addItem('Clean up data', 'cleanData')
    .addItem('Mark duplicates', 'markDuplicates')
    .addItem('Archive old orders', 'archiveOld')
    .addItem('Emails left today', 'quotaLeft')
    .addToUi();
}

function quotaLeft() {
  const n = MailApp.getRemainingDailyQuota();
  Logger.log(n + ' emails left today');
  return n;
}
