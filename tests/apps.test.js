import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describe, duplicates, parseCsv, summarize, toCsv, toDate, toNumber } from '../apps/bayan/data.js';
import { add, clean, isLate, move, rename } from '../apps/lawha/board.js';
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
