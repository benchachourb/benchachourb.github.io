import { $, download, el, start } from '../../assets/base.js';
import { describe, duplicates, parseCsv, summarize, toCsv } from './data.js';

const TEXTS = {
  ar: { title: 'بيان: مستكشف البيانات', intro: 'افتح ملف CSV أو اسحبه إلى هنا. يُحلَّل داخل متصفحك ولا يُرسل إلى أي خادم.', open: 'فتح ملف', sample: 'بيانات تجريبية', sampleName: 'مبيعات مولّدة للتجربة', rows: 'الأسطر', columns: 'الأعمدة', missing: 'قيم ناقصة', duplicates: 'أسطر مكررة', chart: 'الرسم', group: 'التجميع حسب', measure: 'القيمة', how: 'الحساب', sum: 'المجموع', mean: 'المتوسط', count: 'العدد', others: 'أظهرنا أكبر 12 مجموعة من', about: 'وصف الأعمدة', name: 'الاسم', type: 'النوع', number: 'رقم', text: 'نص', date: 'تاريخ', unique: 'قيم مختلفة', min: 'الأدنى', median: 'الوسيط', max: 'الأعلى', data: 'البيانات', filter: 'تصفية الأسطر…', save: 'تصدير CSV', shown: 'أول 100 سطر من', bad: 'تعذرت قراءة الملف. يجب أن يحتوي على عناوين وسطر واحد على الأقل.', big: 'الملف أكبر من 20 ميغابايت.', nothing: 'لا توجد نتائج.' },
  en: { title: 'Bayan: data explorer', intro: 'Open a CSV file or drop it here. It is analysed in your browser and never sent to a server.', open: 'Open a file', sample: 'Sample data', sampleName: 'generated sales sample', rows: 'Rows', columns: 'Columns', missing: 'Missing values', duplicates: 'Duplicate rows', chart: 'Chart', group: 'Group by', measure: 'Value', how: 'Calculation', sum: 'Sum', mean: 'Average', count: 'Count', others: 'Showing the 12 largest groups of', about: 'Columns', name: 'Name', type: 'Type', number: 'Number', text: 'Text', date: 'Date', unique: 'Unique', min: 'Lowest', median: 'Median', max: 'Highest', data: 'Data', filter: 'Filter rows…', save: 'Export CSV', shown: 'First 100 rows of', bad: 'Could not read this file. It needs a header and at least one row.', big: 'The file is larger than 20 MB.', nothing: 'No results.' },
};
let t, lang, data, info, source = '', filter = '', pick;

function sample() {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cities = ['الجزائر', 'وهران', 'قسنطينة', 'عنابة', 'سطيف', 'تلمسان'], items = [['هاتف', 42000], ['حاسوب', 98000], ['سماعات', 5200], ['طابعة', 27000]];
  const lines = ['date,city,product,quantity,amount'];
  for (let i = 0; i < 480; i++) {
    const [item, price] = items[Math.floor(random() ** 1.4 * 4)], qty = 1 + Math.floor(random() * 4);
    const day = new Date(Date.UTC(2026, 0, 1 + Math.floor(random() * 330))).toISOString().slice(0, 10);
    lines.push([day, cities[Math.floor(random() ** 1.6 * 6)], item, qty, random() < 0.02 ? '' : Math.round(price * qty * (0.9 + random() * 0.2))].join(','));
  }
  return lines.join('\n');
}

function load(text, name) {
  try { data = parseCsv(text); } catch { $('#message').textContent = t.bad; return; }
  info = describe(data);
  source = name; filter = '';
  const texts = info.map((c, i) => [c, i]).filter(([c]) => c.type === 'text' && c.unique > 1).sort((a, b) => a[0].unique - b[0].unique);
  const value = info.findLastIndex((c) => c.type === 'number');
  pick = { group: texts[0]?.[1] ?? 0, value, how: value < 0 ? 'count' : 'sum' };
  render();
}

async function open(file) {
  if (!file) return;
  if (file.size > 20e6) { $('#message').textContent = t.big; return; }
  const bytes = await file.arrayBuffer();
  let text;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { text = new TextDecoder('windows-1256').decode(bytes); }
  load(text, file.name);
}

const number = (n) => new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ-u-nu-latn' : 'en-GB', { maximumFractionDigits: 2 }).format(n);
const visible = () => { const q = filter.toLowerCase(); return q ? data.rows.filter((r) => r.some((v) => v.toLowerCase().includes(q))) : data.rows; };
const table = (head, rows) => el('div', { className: 'table', tabIndex: 0 }, el('table', {}, el('thead', {}, el('tr', {}, head.map((h) => el('th', { textContent: h })))), el('tbody', {}, rows.map((r) => el('tr', {}, r.map((v) => el('td', { textContent: v, dir: 'auto' })))))));
const select = (label, options, value, change) => el('label', { className: 'field' }, el('span', { textContent: label }), el('select', { onchange: (e) => { change(e.target.value); drawRows(); } }, options.map(([v, name]) => el('option', { value: v, textContent: name, selected: String(v) === String(value) }))));

function chart(rows) {
  const isDate = info[pick.group].type === 'date';
  const all = summarize(rows, pick.group, pick.value, pick.how, isDate), shown = isDate ? all.slice(-36) : all.slice(0, 12);
  const max = Math.max(...shown.map((g) => Math.abs(g.value)), 1e-9);
  if (!shown.length) return el('p', { className: 'muted', textContent: t.nothing });
  return el('div', {}, el('div', { className: 'bars' }, shown.flatMap((g) => [el('span', { textContent: g.key, dir: 'auto' }), el('div', { title: `${g.key}: ${number(g.value)}` }, el('i', { style: `width:${(100 * Math.abs(g.value)) / max}%` })), el('b', {}, el('bdi', { textContent: number(g.value) }))])),
    !isDate && all.length > 12 && el('p', { className: 'muted small', textContent: `${t.others} ${number(all.length)}` }));
}

function drawRows() { // everything that depends on the filter or the chart choices
  const rows = visible();
  $('#chart').replaceChildren(chart(rows));
  $('#rows').replaceChildren(el('p', { className: 'muted small', textContent: `${t.shown} ${number(rows.length)}` }), table(data.headers, rows.slice(0, 100)));
}

function render() {
  $('#message').textContent = data ? (source || t.sampleName) : '';
  if (!data) return;
  const columns = info.map((c, i) => [i, c.name]), numbers = columns.filter(([i]) => info[i].type === 'number');
  const show = (v) => (v === undefined ? '—' : typeof v === 'number' ? number(v) : v);
  $('#result').replaceChildren(
    el('div', { className: 'tiles' }, [[t.rows, data.rows.length], [t.columns, info.length], [t.missing, info.reduce((n, c) => n + c.missing, 0)], [t.duplicates, duplicates(data.rows)]].map(([k, v]) => el('div', { className: 'card' }, el('span', { className: 'muted', textContent: k }), el('strong', { textContent: number(v) })))),
    el('section', { className: 'card' }, el('h2', { textContent: t.chart }), el('div', { className: 'controls' },
      select(t.group, columns, pick.group, (v) => { pick.group = Number(v); }),
      select(t.how, [...(numbers.length ? [['sum', t.sum], ['mean', t.mean]] : []), ['count', t.count]], pick.how, (v) => { pick.how = v; }),
      numbers.length > 0 && select(t.measure, numbers, pick.value, (v) => { pick.value = Number(v); })), el('div', { id: 'chart' })),
    el('section', { className: 'card' }, el('h2', { textContent: t.about }), table([t.name, t.type, t.missing, t.unique, t.min, t.median, t.mean, t.max], info.map((c) => [c.name, t[c.type], number(c.missing), number(c.unique), show(c.min), show(c.median), show(c.mean), show(c.max)]))),
    el('section', { className: 'card' }, el('div', { className: 'row between' }, el('h2', { textContent: t.data }), el('button', { type: 'button', textContent: t.save, onclick: () => download('bayan.csv', toCsv(data.headers, visible()), 'text/csv') })),
      el('input', { type: 'search', value: filter, placeholder: t.filter, 'aria-label': t.filter, oninput: (e) => { filter = e.target.value; drawRows(); } }), el('div', { id: 'rows' })));
  drawRows();
}

$('#file').addEventListener('change', (e) => { void open(e.target.files[0]); e.target.value = ''; });
$('#sample').addEventListener('click', () => load(sample(), ''));
const drop = $('#drop');
addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
addEventListener('dragleave', () => drop.classList.remove('over'));
addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); void open(e.dataTransfer.files[0]); });
start(TEXTS, (texts, l) => { t = texts; lang = l; render(); });
