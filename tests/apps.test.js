import assert from 'node:assert/strict';
import { test } from 'node:test';
import { add, clean, isLate, move, rename } from '../apps/lawha/board.js';
import { maze, search } from '../apps/masar/search.js';
import { cleanCv, exampleCv, split } from '../apps/sira/cv.js';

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
