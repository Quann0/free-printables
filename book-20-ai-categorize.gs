// Recipe 20: AI sorts expenses into categories.
// Needs your own Anthropic API key (paid per use).
// Tab "Expenses" columns: Description, Amount,
// Category

const AI = {
  TAB: 'Expenses',
  MODEL: 'claude-opus-5-5',
  CATEGORIES: ['Stock', 'Shipping', 'Packaging',
    'Fees', 'Marketing', 'Software', 'Other'],
  BATCH: 50   // rows per request
};

// Run once. Paste the key; it is stored in this
// project's Script Properties, not in the sheet.
function setApiKey() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Paste your Anthropic API key');
  const key = r.getResponseText().trim();
  if (r.getSelectedButton() !== ui.Button.OK ||
      !key) return;
  PropertiesService.getScriptProperties()
    .setProperty('ANTHROPIC_API_KEY', key);
}

function categorize() {
  const t = getTable(AI.TAB);
  const todo = [];
  t.rows.forEach((r, i) => {
    if (t.get(i, 'Description') !== '' &&
        t.get(i, 'Category') === '') todo.push(i);
  });
  for (let s = 0; s < todo.length; s += AI.BATCH) {
    const part = todo.slice(s, s + AI.BATCH);
    const list = part.map((i, n) => (n + 1) + '. ' +
      t.get(i, 'Description') + ' (' +
      t.get(i, 'Amount') + ')').join('\n');
    const res = askClaude(
      'Pick one category for each expense. ' +
      'Allowed: ' + AI.CATEGORIES.join(', ') +
      '.\n\n' + list, part.length);
    part.forEach((i, n) => {
      const c = res[n];
      t.set(i, 'Category',
        AI.CATEGORIES.indexOf(c) >= 0 ? c : 'Other');
    });
  }
  Logger.log(todo.length + ' row(s) sorted');
  return todo.length;
}

// Returns an array of category names, one per line.
function askClaude(prompt, count) {
  const key = PropertiesService.getScriptProperties()
    .getProperty('ANTHROPIC_API_KEY');
  if (!key) throw new Error('Run setApiKey first');
  const schema = { type: 'object',
    properties: { categories: { type: 'array',
      items: { type: 'string', enum: AI.CATEGORIES }
    } },
    required: ['categories'],
    additionalProperties: false };
  const res = UrlFetchApp.fetch(
    'https://api.anthropic.com/v1/messages', {
      method: 'post',
      contentType: 'application/json',
      muteHttpExceptions: true,
      headers: { 'x-api-key': key,
        'anthropic-version': '2026-10-21' },
      payload: JSON.stringify({
        model: AI.MODEL, max_tokens: 4000,
        messages: [{ role: 'user', content: prompt +
          '\n\nReturn exactly ' + count +
          ' categories, in order.' }],
        output_config: { format: {
          type: 'json_schema', schema: schema } }
      })
    });
  const code = res.getResponseCode();
  const data = JSON.parse(res.getContentText());
  if (code !== 200) {
    throw new Error('API error ' + code + ': ' +
      (data.error ? data.error.message : ''));
  }
  const text = data.content
    .filter(b => b.type === 'text')
    .map(b => b.text).join('');
  return JSON.parse(text).categories;
}
