import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describe, duplicates, parseCsv, summarize, toCsv, toDate, toNumber } from '../apps/bayan/data.js';
import { add, clean, isLate, move, rename } from '../apps/lawha/board.js';
import { ahead, chain, checkTicket, cleanTicket, compare, newLog, replay, seal, ticketFor } from '../apps/dala/queue.js';
import { pack, unpack } from '../assets/pack.js';
import { clean as cleanImage, findCorners, homography, sheetSize, straighten, tiltOf } from '../assets/image.js';
import { fitSize, makePdf } from '../apps/milaffi/pdf.js';
import { isRight, makeQuiz, plain } from '../apps/raji/quiz.js';
import { addDays, cleanDeck, forecast, joinLines, makeCards, newCard, review, streak } from '../apps/raji/study.js';
import { SUBJECTS, check, makeSet, tooLong } from '../apps/raji/exercises.js';
import { readBoolean, simplest } from '../apps/raji/maths.js';
import { listen, punctuate } from '../apps/raji/speech.js';
import { maze, search } from '../apps/masar/search.js';
import { cleanCv, exampleCv, split } from '../apps/sira/cv.js';

test('bayan: quotes, separators, line breaks and uneven rows', () => {
  const { headers, rows } = parseCsv('\uFEFFname;note;name\r\n"a;b";"say ""hi""\nthere";1\r\nx\r\n\r\n');
  assert.deepEqual(headers, ['name', 'note', 'name (3)']);
  assert.deepEqual(rows, [['a;b', 'say "hi"\nthere', '1'], ['x', '', '']]);
  assert.throws(() => parseCsv('only,headers\n'));
});
test('bayan: numbers and dates', () => {
  assert.deepEqual(['1 234,5', '-3.2', '0', '0.5'].map(toNumber), [1234.5, -3.2, 0, 0.5]);
  assert.ok(['0550', '', '1,234.5', 'abc'].every((v) => Number.isNaN(toNumber(v))));
  assert.deepEqual(['2026-02-28', '28/02/2026', '2026-02-30', '2026'].map(toDate), ['2026-02-28', '2026-02-28', '', '']);
});
test('bayan: statistics and groups', () => {
  const data = parseCsv('city,day,n\na,2026-01-05,1\nb,2026-02-01,10\na,2026-01-09,4\na,2026-01-09,\na,2026-01-09,4');
  const [, day, n] = describe(data);
  assert.deepEqual([n.type, n.missing, n.min, n.median, n.mean, n.max, day.type], ['number', 1, 1, 4, 4.75, 10, 'date']);
  assert.equal(duplicates(data.rows), 1);
  assert.deepEqual(summarize(data.rows, 0, 2, 'sum'), [{ key: 'b', value: 10 }, { key: 'a', value: 9 }]);
  assert.deepEqual(summarize(data.rows, 1, 2, 'mean', true), [{ key: '2026-01', value: 3 }, { key: '2026-02', value: 10 }]);
});
test('bayan: export survives a round trip and blocks formulas', () => {
  const rows = [['a,"b"\nc', '-5'], ['=1+1', '-x']];
  assert.deepEqual(parseCsv(toCsv(['x', 'y'], rows)).rows, [rows[0], ["'=1+1", "'-x"]]);
});

test('masar: Dijkstra and A* agree on 300 random maps, others are never cheaper', () => {
  for (let n = 0; n < 300; n++) {
    const cells = Array.from({ length: 150 }, () => [0, 1, 1, 1, 5][Math.floor(Math.random() * 5)]);
    cells[0] = cells[149] = 1;
    const [a, d, g, b] = ['astar', 'dijkstra', 'greedy', 'bfs'].map((x) => search(cells, 15, 0, 149, x));
    assert.equal(a.cost, d.cost);
    assert.ok(g.cost >= d.cost && b.cost >= d.cost && b.path.length <= d.path.length);
    if (a.path.length) assert.equal(a.path.slice(1).reduce((s, i) => s + cells[i], 0), a.cost);
  }
});
test('masar: walls can block, and every maze has a route', () => {
  assert.deepEqual(search([1, 0, 1], 3, 0, 2, 'astar').path, []);
  for (let n = 0; n < 20; n++) assert.ok(search(maze(41, 21), 41, 42, 19 * 41 + 39, 'bfs').path.length);
});

test('lawha: add, move, rename and late tasks', () => {
  let tasks = add(add(add([], { text: ' a ' }, '1'), { text: 'b' }, '2'), { text: '  ' }, '3');
  assert.deepEqual(tasks.map((t) => t.text), ['a', 'b']);
  tasks = move(tasks, '2', 'doing', '1');
  assert.deepEqual(tasks.map((t) => [t.id, t.column]), [['2', 'doing'], ['1', 'todo']]);
  assert.equal(move(tasks, '1', 'nowhere'), tasks);
  assert.equal(rename(tasks, '1', ' '), tasks);
  assert.ok(isLate({ due: '2026-01-01', column: 'todo' }, '2026-01-02') && !isLate({ due: '2026-01-01', column: 'done' }, '2026-01-02'));
  assert.equal(clean([...tasks, { id: 4 }, null]).length, 2);
  assert.equal(clean('x'), null);
});

test('sira: damaged files are cleaned', () => {
  const cv = cleanCv({ name: 5, color: 'red;}', lang: 'xx', work: [null, { title: 'a', evil: 1 }], study: 'no', extra: 1 });
  assert.deepEqual([cv.name, cv.color, cv.lang, cv.study, 'extra' in cv], ['', '#1d63b8', 'ar', [], false]);
  assert.deepEqual(cv.work[1], { title: 'a', place: '', dates: '', details: '' });
  assert.equal(cleanCv([]), null);
  assert.deepEqual(split('a, b،ج\n'), ['a', 'b', 'ج']);
  assert.ok(exampleCv('ar').name && exampleCv('en').name);
});

test('dala: numbers, roll calls, leaving and coming back', () => {
  const log = [...newLog('abcdef0123', 'x', 2, 1), ['j', 2, 'a'], ['j', 3, 'b'], ['j', 4, 'c'], ['r', 5, [2]], ['r', 6, [2, 3]], ['s', 7, 1]];
  const q = replay(log);
  assert.deepEqual(q.people.map((p) => p.status), ['served', 'absent', 'waiting']);
  assert.equal(ahead(q, 3), 0);
  assert.equal(ahead(replay([...log, ['b', 8, 2]]), 3), 1);
  assert.equal(replay([...log, ['r', 8, []]]).people[2].misses, 0);
});
test('dala: impossible or hostile lists are refused', () => {
  const g = newLog('abcdef0123', 'x', 2, 1), j = ['j', 2, 'a'];
  for (const bad of [[], {}, [j], [...g, ...g], [...g, ['j', 2, ' ']], [...g, ['j', 2, 'a'.repeat(41)]], [...g, ['s', 2, 1]], [...g, j, ['s', 3, 1], ['s', 4, 1]], [...g, j, ['r', 3, [1, 1]]], [...g, j, ['b', 3, 1]], [...g, ['z', 2, 1]], [...g, ['j', 2, 'a', 1]], [['g', 1, '<b>', 'x', 2]]]) assert.throws(() => replay(bad));
  assert.equal(cleanTicket({ id: 'abcdef0123' }), null);
});
test('dala: any change before a person breaks their seal, later events do not', async () => {
  const log = [...newLog('abcdef0123', 'x', 2, 1), ...[...'abcdefgh'].map((name, i) => ['j', i + 2, name])];
  const hashes = await chain(log), ticket = ticketFor(replay(log), hashes, 5);
  assert.deepEqual(cleanTicket(ticket), ticket);
  assert.equal(checkTicket(ticket, await chain([...log, ['j', 99, 'z'], ['s', 100, 1]])), 'same');
  assert.equal(checkTicket(ticket, hashes.slice(0, 3)), 'older');
  const forged = [log.toSpliced(2, 0, ['j', 2, 'friend']), log.toSpliced(2, 1), log.with(2, log[3]).with(3, log[2]), log.with(1, ['j', 2, 'friend']), log.with(5, ['j', 6, 'E'])];
  for (const f of forged) assert.equal(checkTicket(ticket, await chain(f)), 'changed');
  // The seal written on paper changes for the forged list too.
  assert.notEqual(seal((await chain(forged[0]))[5]), seal(ticket.hash));
  assert.match(seal(ticket.hash), /^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
  assert.deepEqual(compare(hashes, await chain(forged[0])), { result: 'changed', at: 2 });
  assert.equal(compare(hashes, hashes.slice(0, 4)).result, 'older');
});
test('dala: links survive the round trip, and oversized data is refused', async () => {
  const log = [...newLog('abcdef0123', 'القنصلية', 2, 1766570000000), ...Array.from({ length: 200 }, (_, i) => ['j', 1766570000000 + i * 60000, `محمد ${i}`])];
  const text = await pack(log);
  assert.match(text, /^[01][\w-]+$/);
  assert.deepEqual(await unpack(text), log);
  await assert.rejects(async () => unpack(await pack('a'.repeat(2e6))));
  await assert.rejects(() => unpack('9abc'));
});

/** A white sheet with these corners on a dark table, with a shadow and dark lines of text. */
function photo(w, h, corners, shade = 0.35) {
  const d = new Uint8ClampedArray(w * h * 4), inside = (x, y) => corners.every(([ax, ay], i) => { const [bx, by] = corners[(i + 1) % 4]; return (bx - ax) * w * (y - ay * h) - (by - ay) * h * (x - ax * w) >= 0; });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = inside(x, y) ? (y % 40 < 4 && x % 9 < 6 ? 60 : 230) * (1 - (shade * (x / w + y / h)) / 2) : 45; d.set([v, v, v, 255], (y * w + x) * 4); }
  return d;
}
test('milaffi: finds a tilted sheet, and gives up when there is none', () => {
  const corners = [[0.2, 0.1], [0.85, 0.16], [0.8, 0.9], [0.12, 0.82]], found = findCorners(photo(600, 800, corners), 600, 800);
  found.forEach(([x, y], i) => assert.ok(Math.hypot(x - corners[i][0], y - corners[i][1]) < 0.02, `${i}: ${x} ${y}`));
  findCorners(photo(600, 800, corners, 0.75), 600, 800).forEach(([x, y], i) => assert.ok(Math.hypot(x - corners[i][0], y - corners[i][1]) < 0.02, `shadow ${i}`));
  assert.equal(findCorners(new Uint8ClampedArray(400 * 400 * 4).fill(200), 400, 400), null);
});
test('milaffi: straightens the sheet and removes the shadow', () => {
  const corners = [[0.2, 0.1], [0.85, 0.16], [0.8, 0.9], [0.12, 0.82]], [w, h] = sheetSize(corners, 600, 800, 500);
  assert.equal(Math.max(w, h), 500);
  const flat = straighten(photo(600, 800, corners), 600, 800, corners, w, h), at = (d, x, y) => d[(Math.floor(y * h) * w + Math.floor(x * w)) * 4];
  assert.ok([[0.03, 0.03], [0.97, 0.03], [0.97, 0.97], [0.03, 0.97]].every(([x, y]) => at(flat, x, y) > 50)); // no table left
  const white = (d) => { let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 235) n++; return n / (d.length / 4); };
  assert.ok(white(flat) < 0.01 && white(cleanImage(flat, w, h, 'scan')) > 0.7 && white(cleanImage(flat, w, h, 'ink')) > 0.7);
  assert.equal(cleanImage(flat, w, h, 'photo'), flat);
  const p = homography([[0, 0], [1, 0], [1, 1], [0, 1]], [[3, 4], [9, 5], [8, 11], [2, 10]]), k = p[6] + p[7] + 1;
  assert.ok(Math.abs((p[0] + p[1] + p[2]) / k - 8) < 1e-9 && Math.abs((p[3] + p[4] + p[5]) / k - 11) < 1e-9);
});
test('milaffi: the PDF index points at every object', () => {
  const file = makePdf([{ jpeg: new Uint8Array([1, 2, 3]), width: 100, height: 200 }, { jpeg: new Uint8Array(500), width: 200, height: 100 }]), text = Buffer.from(file).toString('latin1');
  const rows = [...text.slice(text.lastIndexOf('xref\n0')).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
  assert.equal(rows.length, 8);
  rows.forEach((offset, i) => assert.ok(text.startsWith(`${i + 1} 0 obj`, offset)));
  assert.ok(text.startsWith('xref', Number(/startxref\n(\d+)/.exec(text)[1])) && text.includes('/MediaBox [0 0 595.28 841.89]') && text.includes('/MediaBox [0 0 841.89 595.28]'));
});
test('milaffi: picks the best quality under the limit', async () => {
  const build = async (level) => new Uint8Array(1000 - level * 80);
  assert.equal((await fitSize(build, 500)).level, 7);
  assert.equal((await fitSize(build, 5000)).level, 0);
  const no = await fitSize(build, 100);
  assert.ok(!no.fits && no.file.length === 200);
});

test('raji: makes cards from each kind of line', () => {
  const cards = makeCards(['س: ما عاصمة الجزائر؟', 'ج: مدينة الجزائر', 'التركيب الضوئي: عملية تصنع بها النباتات غذاءها', 'الخلية هي أصغر وحدة في الكائن الحي.', '1. استقلت الجزائر في 5 جويلية 1962.', 'Water boils at 99.5 degrees here', 'The cell is the smallest unit of life', 'La cellule est la plus petite unité', 'المصادر:', 'قصير'].join('\n'));
  assert.deepEqual(cards.map((c) => [c.front, c.back]), [
    ['ما عاصمة الجزائر؟', 'مدينة الجزائر'], ['ما المقصود بـ«التركيب الضوئي»؟', 'عملية تصنع بها النباتات غذاءها'], ['ما هي الخلية؟', 'أصغر وحدة في الكائن الحي'],
    ['استقلت الجزائر في 5 جويلية ____', '1962'], ['Water boils at ____ degrees here', '99.5'], ['What is the cell?', 'the smallest unit of life'], ["Qu'est-ce que : La cellule ?", 'la plus petite unité']]);
  assert.deepEqual(makeCards(''), []);
  assert.equal(makeCards('تؤثر الجاذبية على حركة الكواكب، والجاذبية تجعل الأجسام تسقط نحو الأرض دائمًا').length, 1);
});
test('raji: intervals grow, forgetting resets, and the exam is respected', () => {
  let c = newCard({ front: 'a', back: 'b' }, '2026-12-30');
  const seen = [];
  for (let i = 0; i < 5; i++) { c = review(c, 2, c.due); seen.push(c.interval); }
  assert.deepEqual(seen, [1, 3, 8, 20, 50]);
  const lost = review(c, 0, c.due);
  assert.deepEqual([lost.interval, lost.due, lost.reps, lost.lapses], [0, c.due, 0, 1]);
  assert.ok([1, 2, 3].map((g) => review(c, g, c.due).interval).every((v, i, a) => i === 0 || v > a[i - 1]));
  assert.equal(review(c, 3, '2027-05-01', '2027-06-07').due, '2027-06-06');
  assert.equal(review(c, 3, '2027-06-06', '2027-06-07').due, '2027-06-07');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
});
test('raji: forecast, streak and damaged files', () => {
  const cards = ['2026-12-01', '2026-12-24', '2026-12-26', '2027-03-01'].map((due) => ({ due }));
  assert.deepEqual(forecast(cards, '2026-12-24', 3).map((d) => d.count), [2, 0, 1]);
  assert.equal(streak({ '2026-12-23': 3, '2026-12-22': 1, '2026-12-20': 1 }, '2026-12-24'), 2);
  assert.equal(cleanDeck({ name: 'x', cards: [{ front: 1 }] }, '2026-12-24'), null);
  const deck = cleanDeck({ name: 'x', exam: 'no', cards: [null, { front: 'a', back: 'b', ease: 99, due: 'z', interval: -4, evil: 1 }] }, '2026-12-24');
  assert.deepEqual(deck, { name: 'x', exam: '', cards: [{ front: 'a', back: 'b', due: '2026-12-24', interval: 0, ease: 5, reps: 0, lapses: 0 }] });
});

test('raji: joins the lines of a photographed page', () => {
  const ar = [['الدرس الأول: الخلية', 400, 900], ['الخلية هي أصغر وحدة بنائية ووظيفية', 102, 900], ['في الكائن الحي.', 600, 900], ['النواة: مركز \u200fالتحكم في الخلية وفيها المادة', 100, 900], ['الوراثية', 700, 900], ['— —', 100, 200], ['سنة ١٩٦٢', 600, 900]].map(([text, x0, x1]) => ({ text, x0, x1 }));
  assert.equal(joinLines(ar), 'الدرس الأول: الخلية\nالخلية هي أصغر وحدة بنائية ووظيفية في الكائن الحي.\nالنواة: مركز التحكم في الخلية وفيها المادة الوراثية\nسنة 1962');
  assert.equal(joinLines([{ text: 'La cellule est la plus petite uni-', x0: 0, x1: 100 }, { text: 'té du vivant', x0: 0, x1: 40 }, { text: 'Titre', x0: 0, x1: 20 }]), 'La cellule est la plus petite unité du vivant\nTitre');
  const short = [{ text: 'Photosynthesis: how plants make food', x0: 100, x1: 700 }, { text: 'Water boils at 100 degrees.', x0: 100, x1: 500 }];
  assert.equal(joinLines(short, 1200).split('\n').length, 2); // a long line, not a cut one
  assert.equal(joinLines([short[0], { text: 'using sunlight', x0: 100, x1: 300 }], 800).split('\n').length, 1);
  assert.equal(joinLines([]), '');
  assert.deepEqual(makeCards(joinLines(ar)).map((c) => c.front), ['ما هي الخلية؟', 'ما المقصود بـ«النواة»؟']);
});
test('raji: quiz questions always have one right answer', () => {
  const cards = makeCards('اندلعت الثورة في أول نوفمبر 1954.\nاستقلت الجزائر في 5 جويلية 1962.\nالنواة: مركز التحكم في الخلية وفيها المادة الوراثية\nالميتوكوندريا: عضية تنتج الطاقة داخل الخلية\nالخلية هي أصغر وحدة في الكائن الحي.\nما عاصمة الجزائر؟\nمدينة الجزائر');
  const kinds = new Set();
  for (let i = 0; i < 300; i++) for (const q of makeQuiz(cards)) {
    kinds.add(q.type);
    if (q.type === 'choice') { assert.equal(q.options[q.answer], q.back); assert.equal(new Set(q.options.map(plain)).size, q.options.length); assert.ok(q.options.length >= 3); }
    if (q.type === 'truefalse') assert.equal(q.answer, plain(q.shown) === plain(q.back));
    assert.ok(isRight(q, q.answer) && cards[q.at].front === q.front);
  }
  assert.equal(kinds.size, 3);
  assert.equal(makeQuiz(cards, 3).length, 3);
  assert.equal(makeQuiz([{ front: 'a', back: 'a long answer that stands alone' }]).length, 0);
  assert.equal(makeQuiz(cards.map((c, i) => ({ ...c, lapses: i === 4 ? 3 : 0 })))[0].at, 4);
});
test('raji: typed answers forgive spelling, not facts', () => {
  const ok = (answer, given) => isRight({ type: 'type', answer }, given);
  assert.ok(ok('مدينة الجزائر', 'مدينه جزائر') && ok('الأوراس', 'الاوراس') && ok('Énergie', 'energie') && ok('1962', '١٩٦٢') && ok('Oxygen', 'oxigen') && ok('la cellule', 'Cellule'));
  assert.ok(!ok('1962', '1961') && !ok('1962', '') && !ok('نواة', 'خلية') && !ok('Oxygen', 'hydrogen'));
});

test('raji: measures how much the lines lean', () => {
  const page = (degrees) => { const w = 600, h = 500, d = new Uint8ClampedArray(w * h * 4).fill(235), k = Math.tan((degrees * Math.PI) / 180); for (let y = 0; y < h; y++) for (let x = 60; x < 540; x++) if ((((y - k * (x - 300)) % 30) + 30) % 30 < 5 && x % 11 < 7) d.set([30, 30, 30], (y * w + x) * 4); return tiltOf(d, w, h); };
  for (const a of [-10, -3, 0, 6, 12]) assert.ok(Math.abs(page(a) - a) < 0.6, `${a}: ${page(a)}`);
  assert.equal(tiltOf(new Uint8ClampedArray(400 * 400 * 4).fill(255), 400, 400), 0);
});

// The exercises are checked from what the student sees: the shown formula is evaluated, and the shown algorithm is run.
const ASCII = { '−': '-', '×': '*', '·': '*', '√': 'Math.sqrt' };
const toJs = (s) => s.replace(/[−×·√]/g, (c) => ASCII[c]).replace(/([⁰¹²³⁴-⁹])/g, (c) => `**${'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)}`).replace(/eˣ/g, 'Math.exp(x)').replace(/e\^\(/g, 'Math.exp(').replace(/\b(sin|cos)\(/g, 'Math.$1(').replace(/\bln\(/g, 'Math.log(')
  .replace(/(\d)([xni](?![a-z]))/g, '$1*$2').replace(/(\d|\)|x)\s*(\((?!\*)|Math)/g, (m, a, b, at, all) => (/Math\.\w*$/.test(all.slice(0, at + 1)) ? m : `${a}*${b}`)).replace(/-(\w+)\*\*/g, '-1*$1**').replace(/\*-1\*/g, '*-1*');
const evaluate = (s, x) => Function('x', 'n', `return ${toJs(s)}`)(x, x);
const value = (s) => { const [n, d = 1] = s.split('/').map(Number); return n / d; };
const near = (a, b, e = 1e-4) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b));
const run = (code, result) => { // turns the shown algorithm into JavaScript
  const out = [], js = code.replace(/−/g, '-').split('\n').map((l) => l.trim()).map((l) => {
    let m;
    if ((m = /^function (\w)\(/.exec(l))) return `function ${m[1]}(n) {`;
    if ((m = /^if (.*) then return (.*)$/.exec(l))) return `if (${m[1].replace('=', '===')}) return ${m[2]};`;
    if ((m = /^return (.*)$/.exec(l))) return `return ${m[1]};`;
    if ((m = /^for (\w) from (.*) to (\w+) do$/.exec(l))) return `for (let ${m[1]} = ${m[2]}; ${m[1]} <= ${m[3]}; ${m[1]}++) {`;
    if ((m = /^while (.*) do$/.exec(l))) return `while (${m[1].replace('≥', '>=').replace('≠', '!==')}) {`;
    if ((m = /^if (.*) then$/.exec(l))) return `if (${m[1].replace('mod', '%').replace(' = ', ' === ')}) {`;
    if (l === 'else') return '} else {';
    if (/^end/.test(l)) return '}';
    if ((m = /^(\w) ← (.*)$/.exec(l))) return `${m[1]} = ${m[2].includes('div') ? `Math.trunc(${m[2].replace('div', '/')})` : m[2].replace('mod', '%')};`;
    if ((m = /^(?:push|enqueue)\(\w, (\d+)\)$/.exec(l))) return `held.push(${m[1]});`;
    if (/^write\(pop/.test(l)) return 'out.push(held.pop());';
    if (/^write\(dequeue/.test(l)) return 'out.push(held.shift());';
    throw new Error(`cannot run: ${l}`);
  }).join('\n');
  return Function('out', `let a, b, c, i, n, q, s, t; const held = [];\n${js}\nreturn ${result};`)(out);
};
const LETTER = { A: 0, B: 1, C: 2, D: 3 };
const determinantOf = (m) => (m.length === 1 ? m[0][0] : m[0].reduce((s, v, j) => s + (j % 2 ? -v : v) * determinantOf(m.slice(1).map((row) => row.filter((_, k) => k !== j))), 0));
const twos = (n, w) => BigInt.asUintN(w, BigInt(n)).toString(2).padStart(w, '0');
const subsets = (n, k) => (k === 0 ? [[]] : n < k ? [] : [...subsets(n - 1, k), ...subsets(n - 1, k - 1).map((s) => [...s, n - 1])]);
const PROOF = {
  toBase: (e) => parseInt(e.answer, Number({ '₂': 2, '₈': 8, '₁₆': 16 }[e.show[0].split(')').at(-1)])) === Number(/\d+/.exec(e.show[0])[0]),
  fromBase: (e) => { const [, d, b] = /\((\w+)\)([₀-₉]+)/.exec(e.show[0]); return parseInt(d, { '₂': 2, '₈': 8, '₁₆': 16 }[b]) === Number(e.answer); },
  binHex: (e) => { const [, d, b, c] = /\(([\w ]+)\)([₀-₉]+) = \( \? \)([₀-₉]+)/.exec(e.show[0]), B = { '₂': 2, '₈': 8, '₁₆': 16 }; return parseInt(d.replace(/ /g, ''), B[b]) === parseInt(e.answer, B[c]); },
  binaryMaths: (e) => { const [, a, op, b] = /^\s*(\d+)\n(\S)\s+(\d+)$/.exec(e.show[0].code.en), x = parseInt(a, 2), y = parseInt(b, 2); return parseInt(e.answer, 2) === { '+': x + y, '−': x - y, '×': x * y }[op]; },
  codes: (e) => { if (/Gray/.test(e.ask.en)) { let n = parseInt(e.answer, 2), b = 0; for (; n; n >>= 1) b ^= n; return b === parseInt(e.show[0].slice(1), 2); } const add = /excess/.test(e.ask.en) ? 3 : 0; return e.answer.match(/.{4}/g).map((x) => parseInt(x, 2) - add).join('') === e.show[0]; },
  negative: (e) => { const w = e.answer.length, n = Number(e.show[0].replace('−', '-')), v = parseInt(e.answer, 2); return w === Number(/on (\d+) bits/.exec(e.ask.en)[1]) && (/two’s/.test(e.ask.en) ? e.answer === twos(n, w) : /one’s/.test(e.ask.en) ? v === 2 ** w - 1 + n : e.answer[0] === '1' && v - 2 ** (w - 1) === -n); },
  decode: (e) => { const raw = e.show[0].replace(' ', ''); return Number(BigInt.asIntN(raw.length, BigInt(`0b${raw}`))) === Number(e.answer); },
  ieee: (e) => { const v = new DataView(new ArrayBuffer(4)); v.setFloat32(0, Number(e.show[0].replace('−', '-'))); return v.getUint32(0) === parseInt(e.answer, 16); },
  boole: (e) => { const ones = /Σ\((.*)\)/.exec(e.show[0])[1].split(', ').map(Number), w = e.names.length; for (let n = 0; n < 2 ** w; n++) { const bit = (c) => (n >> (w - 1 - LETTER[c])) & 1; if (e.answer.split(' + ').some((t) => (t.match(/[A-D]'?/g) ?? []).every((x) => bit(x[0]) === (x[1] ? 0 : 1))) !== ones.includes(n)) return false; } return true; },
  loop: (e) => run(e.show[0].code.en, 's') === Number(e.answer), while: (e) => run(e.show[0].code.en, /`(\w)`/.exec(e.ask.en)[1]) === Number(e.answer), nested: (e) => run(e.show[0].code.en, 'c') === Number(e.answer), recursion: (e) => run(e.show[0].code.en, /`(.*)`/.exec(e.ask.en)[1]) === Number(e.answer), stack: (e) => run(e.show[0].code.en, 'out').join(' ') === e.answer,
  sorting: (e) => { const a = [...e.show[0].m[0]], b = e.answer.split(' ').map(Number), up = [...a].sort((x, y) => x - y), k = /first pass/.test(e.ask.en) ? 1 : 2; if (/selection/.test(e.ask.en)) return b.slice(0, k).join() === up.slice(0, k).join(); if (/insertion/.test(e.ask.en)) return b.join() === [...a.slice(0, k + 1).sort((x, y) => x - y), ...a.slice(k + 1)].join(); for (let p = 0; p < k; p++) for (let i = 1; i < a.length; i++) if (a[i - 1] > a[i]) a.splice(i - 1, 2, a[i], a[i - 1]); return a.join() === b.join(); },
  binarySearch: (e) => { const a = e.show[0].m[1], x = Number(/`(\d+)`/.exec(e.ask.en)[1]), look = (g, d) => { if (g > d) return 0; const m = Math.floor((g + d) / 2); return a[m] === x ? 1 : 1 + (a[m] < x ? look(m + 1, d) : look(g, m - 1)); }; return look(0, a.length - 1) === Number(e.answer); },
  cost: (e) => e.options.length === 4 && new Set(e.options).size === 4 && e.options[e.answer] === e.steps[0][1],
  sequenceLimit: (e) => { const n = 1e6; return near(e.show[0].includes('√') ? evaluate(e.show[0].split(' = ')[1], 1e5) : evaluate(e.show[0].split(' = ')[1], n), value(e.answer), 1e-3); },
  recurrence: (e) => { let u = Number(e.show[0].split(' = ')[1]); for (let i = 0; i < 400; i++) u = evaluate(e.show[1].split(' = ')[1].replace('uₙ', 'x').replace(')x', ')*x'), u); return near(u, value(e.answer)); },
  functionLimit: (e) => { const h = 1e-4, f = e.show[0]; return near((evaluate(f, e.at + h) + evaluate(f, e.at - h)) / 2, value(e.answer), 1e-3); },
  derivative: (e) => { const f = e.show[0].split(' = ')[1], h = 1e-5; return near((evaluate(f, e.at + h) - evaluate(f, e.at - h)) / (2 * h), value(e.answer)); },
  tangent: (e) => { const f = e.show[0].split(' = ')[1], [m, p] = e.answer.split(' ').map(Number), h = 1e-5; return near(evaluate(f, e.at), m * e.at + p) && near((evaluate(f, e.at + h) - evaluate(f, e.at - h)) / (2 * h), m); },
  integral: (e) => { const f = e.show[0].replace(/^∫₀?¹? ?/, '').replace(/ dx.*/, ''), n = 400, h = (e.to - e.from) / n; let s = 0; for (let i = 0; i <= n; i++) s += evaluate(f, e.from + i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); return near((s * h) / 3, value(e.answer)); },
  taylor: (e) => { const f = e.show[0].split(' = ')[1], k = e.order, R = 0.1; // the polynomial through points near 0 has almost the same coefficients
    const deg = 9, xs = Array.from({ length: deg + 1 }, (_, i) => R * Math.cos((Math.PI * (2 * i + 1)) / (2 * deg + 2))), c = xs.map((x) => evaluate(f, x)); for (let j = 1; j <= deg; j++) for (let i = deg; i >= j; i--) c[i] = (c[i] - c[i - 1]) / (xs[i] - xs[i - j]);
    const p = Array(deg + 1).fill(0); for (let i = deg; i >= 0; i--) { for (let j = deg; j > 0; j--) p[j] = p[j - 1] - xs[i] * p[j]; p[0] = c[i] - xs[i] * p[0]; } return near(p[k], value(e.answer), 2e-2); },
  series: (e) => { const [a, b, f] = e.sum; let s = 0; for (let k = a; k <= b; k++) s += f(k); const m = /(?:(\d+)·)?\((\d+)\/(\d+)\)ᵏ/.exec(e.show[0]); return near(s, value(e.answer)) && (m ? near(f(3), Number(m[1] ?? 1) * (m[2] / m[3]) ** 3) : e.show[0].includes(`${b}×${b + 1}`)); },
  relation: (e) => { const p = [...e.show[1].matchAll(/\((\d),(\d)\)/g)].map((m) => [m[1], m[2]]), has = (a, b) => p.some(([x, y]) => x === a && y === b), E = e.show[0].match(/\d/g), all = (f) => E.every((a) => E.every((b) => f(a, b))), eq = E.every((a) => has(a, a)) && all((a, b) => E.every((c) => !has(a, b) || !has(b, c) || has(a, c))), sym = all((a, b) => has(a, b) === has(b, a)), anti = all((a, b) => a === b || !has(a, b) || !has(b, a)); return (eq && sym ? 0 : eq && anti ? 1 : 2) === e.answer; },
  arithmetic: (e) => { const [a, b] = e.show[0].match(/\d+/g).map(Number), x = Number(e.answer); if (e.modulo) return (a * x) % e.modulo[1] === 1 && x < e.modulo[1] && a === e.modulo[0]; let g = 1; for (let d = 1; d <= b; d++) if (a % d === 0 && b % d === 0) g = d; return g === x; },
  complexNumbers: (e) => { const read = (s) => { const t = s.replace(/−/g, '-').replace(/\s/g, ''), im = /([+-]?\d*)i$/.exec(t), b = im ? (im[1] === '' || im[1] === '+' ? 1 : im[1] === '-' ? -1 : Number(im[1])) : 0; return [Number(im ? t.slice(0, im.index) || 0 : t), b]; }, mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], z = [...e.show[0].matchAll(/\(([^)]*)\)/g)].map((m) => read(m[1])), a = read(e.answer); if (e.show[0].includes('/')) return mul(a, z[1]).join() === z[0].join(); if (z.length === 2) return mul(...z).join() === a.join(); const n = '⁰¹²³⁴⁵⁶'.indexOf(e.show[0].at(-1)); let p = [1, 0]; for (let i = 0; i < n; i++) p = mul(p, z[0]); return near(p[0], a[0]) && near(p[1], a[1]); },
  remainder: (e) => { const P = e.show[0].split(' = ')[1], D = e.show[1].split(' = ')[1], [m, p] = e.kind === 'list' ? e.answer.split(' ').map(Number) : [0, Number(e.answer)]; let roots = 0; for (let x = -9; x <= 9; x++) if (evaluate(D, x) === 0) { roots++; if (!near(evaluate(P, x), m * x + p)) return false; } return roots === (e.kind === 'list' ? 2 : 1); },
  determinant: (e) => determinantOf(e.show[0].m.map((r) => r.map((v) => Number(v.replace('−', '-'))))) === Number(e.answer),
  product: (e) => { const [a, b] = e.show.map((l) => l.m.map((r) => r.map((v) => Number(v.replace('−', '-'))))), v = [3, -2], bv = b.map((r) => r[0] * v[0] + r[1] * v[1]), left = a.map((r) => r.reduce((s, x, i) => s + x * bv[i], 0)), c = e.answer.split(' ').map(Number); return left[0] === c[0] * v[0] + c[1] * v[1] && left[1] === c[2] * v[0] + c[3] * v[1] && c.length === 4; },
  system: (e) => { const x = e.answer.split(' ').map(Number); return determinantOf(e.system.map((r) => r.slice(0, -1))) !== 0 && e.show.every((l) => { const [left, right] = l.replace(/−/g, '-').split(' = '); return Function('x', 'y', 'z', `return ${left.replace(/(\d)([xyz])/g, '$1*$2')}`)(...x) === Number(right); }); },
  rank: (e) => { const m = e.matrix, minor = (k) => subsets(m.length, k).some((R) => subsets(m[0].length, k).some((C) => determinantOf(R.map((i) => C.map((j) => m[i][j]))) !== 0)); return [3, 2, 1].find(minor) === Number(e.answer); },
  eigen: (e) => { const m = e.show[0].m.map((r) => r.map((v) => Number(v.replace('−', '-')))), v = e.answer.split(' ').map(Number); return v[0] !== v[1] && v.every((l) => determinantOf([[m[0][0] - l, m[0][1]], [m[1][0], m[1][1] - l]]) === 0); },
};
for (const subject of SUBJECTS) test(`raji: every ${subject.id} exercise has the right answer`, () => {
  let seed = 7; const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (const [type] of subject.types) for (const level of [1, 2, 3]) for (let i = 0; i < 150; i++) {
    const [e] = makeSet(subject.id, type, level, 1, rand), seen = `${type} ${level} ${JSON.stringify([e.show, e.answer])}`;
    assert.equal(PROOF[type](e), true, seen); assert.equal(check(e, e.answer), true, seen);
    assert.ok(e.ask.ar && e.ask.en && e.steps.length && !/NaN|undefined|Infinity|\[object/.test(JSON.stringify(e)), seen);
  }
});
test('raji: sets of exercises do not repeat and cover the subject', () => {
  assert.equal(new Set(makeSet('algebra', '', 2, 9).map((e) => e.type)).size, 9);
  assert.equal(new Set(makeSet('machine', 'toBase', 1, 5).map((e) => e.show[0])).size, 5);
  assert.equal(makeSet('algo', 'cost', 1, 5).length, 5); // only three exist, so some come back
});
test('raji: exercise answers can be written in several ways', () => {
  const as = (kind, answer, more) => (given) => check({ kind, answer, ...more }, given), n = as('number', '-3/4'), bits = as('bits', '00001010'), digits = as('digits', '2F'), list = as('list', '3 -2'), set = as('set', '-1 5'), z = as('complex', '3 − i');
  assert.deepEqual(['-3/4', '−0,75', '-6/8', ' - 3 / 4 ', '-(3/4)', '3/4', 'abc', '', '1/0'].map(n), [true, true, true, true, true, false, null, null, null]);
  assert.deepEqual(['0000 1010', '1010', '00001011', 'x'].map(bits), [true, false, false, null]);
  assert.deepEqual(['2f', '0x2F', '02F', '(2F)₁₆', '2G'].map(digits), [true, true, true, true, null]);
  assert.deepEqual(['3 -2', '(3; −2)', 'x = 3, y = -2', '-2 3', '3', '3 -2 1'].map(list), [true, true, true, false, false, false]);
  assert.deepEqual(['5 -1', 'λ1 = -1, λ2 = 5'].map(set), [true, true]);
  assert.deepEqual(['3-i', '3 − 1i', '-i+3', '3', '3-j'].map(z), [true, true, true, false, null]);
  assert.equal(as('number', '12')('١٢'), true);
});
test('raji: boolean answers are compared by meaning and length', () => {
  const e = { kind: 'boolean', names: ['A', 'B', 'C'], ones: [2, 3, 6, 7, 4], size: 4, answer: "B + AC'" }; // B + AC'
  assert.equal(simplest(e.ones, 3).size, 3); e.size = 3;
  assert.deepEqual(["B + AC'", 'F = !C.A + b', "(B + A)(B + C')", "A'B + AB + AC'", 'B', 'B + ', 'X'].map((s) => check(e, s)), [true, true, false, false, false, null, null]);
  assert.deepEqual([tooLong(e, "A'B + AB + AC'"), tooLong(e, 'A + B + C + A')], [true, false]);
  assert.equal(readBoolean('A B)', ['A', 'B']), null);
});
test('raji: dictation writes lines and explains why it stops', async () => {
  assert.equal(punctuate(' الخلية  نقطتان أصغر وحدة'), 'الخلية: أصغر وحدة');
  assert.equal(punctuate('la cellule deux points unité'), 'la cellule: unité'); assert.equal(punctuate('a colony lives'), 'a colony lives');
  const make = () => { const ears = []; return [ears, class { constructor() { ears.push(this); this.starts = 0; } start() { this.starts++; this.onstart?.(); } stop() { this.onend(); } }]; };
  const results = (...list) => ({ results: list.map((transcript) => Object.assign([{ transcript }], { isFinal: true })) });
  let [ears, Ear] = make(), lines = [], ends = []; const on = { text: (l) => lines.push(l), end: (p) => ends.push(p) };
  let stop = listen('ara+fra', on, Ear); assert.equal(ears[0].lang, 'ar-DZ');
  ears[0].onresult(results('one')); ears[0].onresult(results('one', 'two')); ears[0].onend(); ears[0].onresult(results('three')); assert.deepEqual([lines, ears[0].starts, ends], [['one', 'two', 'three'], 2, []]);
  stop(); await new Promise((done) => setTimeout(done, 750)); assert.deepEqual(ends, ['']);
  for (const [error, problem] of [['not-allowed', 'denied'], ['network', 'network'], ['language-not-supported', 'language'], ['other', 'failed']]) { [ears, Ear] = make(); ends = []; stop = listen('fra', on, Ear); ears[0].onerror({ error }); ears[0].onend(); assert.deepEqual(ends, [problem]); }
  [ears, Ear] = make(); ends = []; listen('eng', on, Ear); for (let i = 0; i < 3; i++) { ears[0].onerror({ error: 'no-speech' }); ears[0].onend(); } assert.deepEqual(ends, ['silent']);
  assert.equal(listen('ara', on, null), null);
});
