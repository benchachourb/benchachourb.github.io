import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describe, duplicates, parseCsv, summarize, toCsv, toDate, toNumber } from '../apps/bayan/data.js';
import { add, clean, isLate, move, rename } from '../apps/lawha/board.js';
import { ahead, chain, checkTicket, cleanTicket, compare, newLog, replay, seal, ticketFor } from '../apps/dala/queue.js';
import { pack, unpack } from '../assets/pack.js';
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

