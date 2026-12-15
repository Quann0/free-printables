// Helpers.gs: paste this file ONCE per spreadsheet.
// Every recipe in the book uses these functions.

const SHOP = {
  NAME: 'Your Shop Name',
  CURRENCY: '$',
  DATE_FORMAT: 'MMM d, yyyy',
  OWNER_EMAIL: '',  // blank = your own Google account
  DRY_RUN: false    // true = log emails, send none
};

// Reads a whole tab. Columns are found by their title
// in row 1, so the column order does not matter.
function getTable(name) {
  const sheet = SpreadsheetApp.getActive()
    .getSheetByName(name);
  if (!sheet) {
    throw new Error('No tab called "' + name + '"');
  }
  const all = sheet.getDataRange().getValues();
  const head = all[0].map(h => String(h).trim());
  const t = { sheet: sheet, head: head,
    rows: all.slice(1) };
  t.col = function (title) {
    const c = head.indexOf(title);
    if (c < 0) {
      throw new Error('Missing column "' + title +
        '" in tab "' + name + '"');
    }
    return c;
  };
  t.has = title => head.indexOf(title) >= 0;
  t.get = (i, title) => t.rows[i][t.col(title)];
  t.set = function (i, title, value) {
    t.rows[i][t.col(title)] = value;
    sheet.getRange(i + 2, t.col(title) + 1)
      .setValue(value);
  };
  return t;
}

function sendMail(to, subject, html) {
  if (SHOP.DRY_RUN) {
    Logger.log('DRY RUN to ' + to + ': ' + subject);
    return;
  }
  MailApp.sendEmail({ to: to, subject: subject,
    htmlBody: html, name: SHOP.NAME });
}

function ownerEmail() {
  return SHOP.OWNER_EMAIL ||
    Session.getEffectiveUser().getEmail();
}

function isEmail(v) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/
    .test(String(v).trim());
}

// is(cell, 'Paid') ignores spaces and capitals.
function is(value, word) {
  return String(value).trim().toLowerCase() ===
    String(word).trim().toLowerCase();
}

function money(n) {
  const s = Number(n || 0).toFixed(2);
  return SHOP.CURRENCY +
    s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function fmtDate(d) {
  return Utilities.formatDate(new Date(d),
    Session.getScriptTimeZone(), SHOP.DATE_FORMAT);
}

function today() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

// Whole days from date a to date b.
// Positive when b is later than a.
function daysFrom(a, b) {
  const x = new Date(a);
  const y = new Date(b);
  x.setHours(0, 0, 0, 0);
  y.setHours(0, 0, 0, 0);
  return Math.round((y - x) / 864e5);
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;' })[c]);
}

// Wraps email HTML in a simple, readable layout.
function box(html) {
  return '<div style="font-family:Arial,sans-serif;' +
    'color:#24344d;max-width:600px">' + html +
    '<p>' + esc(SHOP.NAME) + '</p></div>';
}

function cellText(v) {
  return v instanceof Date ? fmtDate(v) : String(v);
}

function htmlTable(head, rows) {
  const td = '<td style="padding:4px 8px;' +
    'border-bottom:1px solid #ddd">';
  const th = head.map(h => '<th align="left" ' +
    'style="padding:4px 8px;background:#eef3f9">' +
    esc(h) + '</th>').join('');
  const body = rows.map(r => '<tr>' + r.map(v =>
    td + esc(cellText(v)) + '</td>').join('') +
    '</tr>').join('');
  return '<table style="border-collapse:collapse">' +
    '<tr>' + th + '</tr>' + body + '</table>';
}

// Runs a function on a timer. Examples:
// schedule('fn', {hour: 9})        every day ~9:00
// schedule('fn', {hours: 1})       every hour
// schedule('fn', {weekday: 'MONDAY', hour: 8})
// schedule('fn', {monthDay: 1, hour: 6})
function schedule(fn, when) {
  unschedule(fn);
  let b = ScriptApp.newTrigger(fn).timeBased();
  if (when.hours) {
    b = b.everyHours(when.hours);
  } else if (when.weekday) {
    b = b.onWeekDay(ScriptApp.WeekDay[when.weekday])
      .atHour(when.hour);
  } else if (when.monthDay) {
    b = b.onMonthDay(when.monthDay).atHour(when.hour);
  } else {
    b = b.everyDays(1).atHour(when.hour);
  }
  b.create();
  Logger.log(fn + ' is now on a timer');
}

// Stops every trigger that runs this function.
function unschedule(fn) {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === fn)
    .forEach(t => ScriptApp.deleteTrigger(t));
}

// Runs by itself after every edit you make.
// Recipes 3 and 6 plug into it.
function onEdit(e) {
  if (typeof autoNumber === 'function') {
    autoNumber(e);
  }
  if (typeof stampDates === 'function') {
    stampDates(e);
  }
}
