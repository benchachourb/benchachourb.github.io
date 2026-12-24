// CSV parsing and statistics. No page code here, so it can be tested with Node.

/** The separator that appears most in the first line, outside quotes. */
export function detectSeparator(text) {
  const line = text.replace(/"(?:[^"]|"")*"/g, '').split(/\r?\n/, 1)[0];
  return [',', ';', '\t'].map((s) => [line.split(s).length, s]).sort((a, b) => b[0] - a[0])[0][1];
}

export function parseCsv(text) {
  text = text.replace(/^\uFEFF/, '');
  const separator = detectSeparator(text);
  const rows = [];
  let row = [], cell = '', quoted = false;
  const endRow = () => { row.push(cell); if (row.length > 1 || row[0].trim()) rows.push(row); row = []; cell = ''; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === separator) { row.push(cell); cell = ''; }
    else if (c === '\n') endRow();
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) endRow();
  if (rows.length < 2) throw new Error('empty');
  const names = rows[0].map((name, i) => name.trim() || `#${i + 1}`);
  const headers = names.map((name, i) => (names.indexOf(name) === i ? name : `${name} (${i + 1})`));
  return { headers, rows: rows.slice(1).map((r) => headers.map((_, i) => (r[i] ?? '').trim())) };
}

export function toNumber(text) {
  const s = text.replace(/[\s\u00a0]/g, '');
  // Codes and phone numbers such as 0550 stay text.
  return /^-?(0|[1-9]\d*)([.,]\d+)?$/.test(s) ? Number(s.replace(',', '.')) : NaN;
}

/** YYYY-MM-DD or DD/MM/YYYY, returned as YYYY-MM-DD, else ''. */
export function toDate(text) {
  let m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ].*)?$/.exec(text);
  if (!m) { const d = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text); m = d && [0, d[3], d[2], d[1]]; }
  if (!m) return '';
  const iso = `${m[1]}-${m[2]}-${m[3]}`, date = new Date(`${iso}T00:00Z`);
  return !Number.isNaN(+date) && date.toISOString().startsWith(iso) ? iso : '';
}

export function describe({ headers, rows }) {
  return headers.map((name, i) => {
    const values = rows.map((r) => r[i]).filter(Boolean);
    const info = { name, missing: rows.length - values.length, unique: new Set(values).size, type: 'text' };
    if (values.length && values.every((v) => !Number.isNaN(toNumber(v)))) {
      const sorted = values.map(toNumber).sort((a, b) => a - b), half = sorted.length >> 1;
      Object.assign(info, {
        type: 'number', min: sorted[0], max: sorted.at(-1), mean: sorted.reduce((a, b) => a + b, 0) / sorted.length,
        median: sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2,
      });
    } else if (values.length && values.every(toDate)) {
      const sorted = values.map(toDate).sort();
      Object.assign(info, { type: 'date', min: sorted[0], max: sorted.at(-1) });
    }
    return info;
  });
}

export const duplicates = (rows) => rows.length - new Set(rows.map((r) => JSON.stringify(r))).size;

/** Total by group. Dates are grouped by month in time order, other groups from largest to smallest. */
export function summarize(rows, group, value, how, isDate) {
  const groups = new Map();
  for (const r of rows) {
    const key = isDate ? toDate(r[group]).slice(0, 7) : r[group];
    if (!key) continue;
    const n = how === 'count' ? 1 : toNumber(r[value]);
    if (Number.isNaN(n)) continue;
    const g = groups.get(key) ?? { key, sum: 0, count: 0 };
    g.sum += n; g.count++;
    groups.set(key, g);
  }
  const out = [...groups.values()].map((g) => ({ key: g.key, value: how === 'mean' ? g.sum / g.count : g.sum }));
  return out.sort(isDate ? (a, b) => (a.key < b.key ? -1 : 1) : (a, b) => b.value - a.value);
}

export function toCsv(headers, rows) {
  const cell = (v) => {
    if (/^[=+@\t\r]/.test(v) || (v.startsWith('-') && Number.isNaN(toNumber(v)))) v = `'${v}`; // no spreadsheet formulas
    return /[",\n\r]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v;
  };
  return '\uFEFF' + [headers, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}
