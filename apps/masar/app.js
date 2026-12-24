import { $, el, start } from '../../assets/base.js';
import { ALGORITHMS, maze, search } from './search.js';

const TEXTS = {
  ar: { title: 'مسار: خوارزميات الطريق', intro: 'ارسم جدرانًا أو رمالًا بطيئة، حرّك البداية والنهاية، وشاهد كيف تبحث كل خوارزمية عن الطريق.', algorithm: 'الخوارزمية', run: 'ابدأ البحث', maze: 'متاهة', scatter: 'عوائق عشوائية', clear: 'مسح', draw: 'أداة الرسم', wall: 'جدار', sand: 'رمل (تكلفة 5)', erase: 'ممحاة', begin: 'البداية', end: 'النهاية', seen: 'خلايا مفحوصة', path: 'الطريق', compare: 'مقارنة على الخريطة نفسها', visited: 'خلايا مفحوصة', cost: 'تكلفة الطريق', steps: 'الخطوات', none: 'لا يوجد طريق', note: 'Dijkstra و*A يجدان دائمًا أرخص طريق. BFS يجد أقل عدد من الخطوات ويتجاهل الرمل. Greedy سريع لكن طريقه قد يكون أغلى.' },
  en: { title: 'Masar: path-finding', intro: 'Draw walls or slow sand, move the start and the goal, and watch how each algorithm looks for a route.', algorithm: 'Algorithm', run: 'Search', maze: 'Maze', scatter: 'Random obstacles', clear: 'Clear', draw: 'Drawing tool', wall: 'Wall', sand: 'Sand (cost 5)', erase: 'Eraser', begin: 'Start', end: 'Goal', seen: 'Checked cells', path: 'Route', compare: 'Compared on the same map', visited: 'Checked cells', cost: 'Route cost', steps: 'Steps', none: 'No route', note: 'Dijkstra and A* always find the cheapest route. BFS finds the fewest steps and ignores sand. Greedy is quick, but its route may cost more.' },
};
const NAMES = { astar: 'A*', dijkstra: 'Dijkstra', greedy: 'Greedy', bfs: 'BFS' };
const W = 41, H = 21, SIZE = 24, VALUE = { wall: 0, sand: 5, erase: 1 };
let t, cells = Array(W * H).fill(1), from = 10 * W + 4, to = 10 * W + 36, tool = 'wall', algorithm = 'astar', result = null, shown = 0, timer = 0, held = null, last = null;
const canvas = $('#grid'), ctx = canvas.getContext('2d');
canvas.width = W * SIZE; canvas.height = H * SIZE;

function draw() {
  const style = getComputedStyle(document.documentElement), color = (name) => style.getPropertyValue(`--${name}`);
  const fill = (i, c, gap = 1) => { ctx.fillStyle = c; ctx.fillRect((i % W) * SIZE + gap, Math.floor(i / W) * SIZE + gap, SIZE - 2 * gap, SIZE - 2 * gap); };
  const seen = new Set(result?.visited.slice(0, shown)), finished = result && shown >= result.visited.length;
  ctx.fillStyle = color('line'); ctx.fillRect(0, 0, canvas.width, canvas.height);
  cells.forEach((c, i) => { fill(i, color(c === 0 ? 'wall' : c > 1 ? 'sand' : 'surface'), c ? 0.5 : 0); if (seen.has(i)) fill(i, color('seen'), c > 1 ? 5 : 0.5); });
  if (finished) for (const i of result.path) fill(i, color('path'), 5);
  fill(from, color('begin'), 2); fill(to, color('end'), 2);
}

function reset() { cancelAnimationFrame(timer); result = null; shown = 0; draw(); compare(); }

function run() {
  cancelAnimationFrame(timer);
  result = search(cells, W, from, to, algorithm);
  shown = matchMedia('(prefers-reduced-motion: reduce)').matches ? result.visited.length : 0;
  const step = () => { shown += 4; draw(); if (shown < result.visited.length) timer = requestAnimationFrame(step); };
  step();
}

function compare() {
  const rows = Object.keys(ALGORITHMS).map((name) => [name, search(cells, W, from, to, name)]);
  $('#stats').replaceChildren(el('table', {}, el('thead', {}, el('tr', {}, [t.algorithm, t.visited, t.cost, t.steps].map((h) => el('th', { textContent: h })))),
    el('tbody', {}, rows.map(([name, r]) => el('tr', {}, el('td', {}, el('b', {}, el('bdi', { textContent: NAMES[name] }))), el('td', { textContent: r.visited.length }), el('td', { textContent: r.path.length ? r.cost : t.none }), el('td', { textContent: r.path.length ? r.path.length - 1 : '—' }))))));
}

const at = (e) => {
  const box = canvas.getBoundingClientRect(), clamp = (n, max) => Math.min(max - 1, Math.max(0, n));
  return [clamp(Math.floor(((e.clientX - box.left) / box.width) * W), W), clamp(Math.floor(((e.clientY - box.top) / box.height) * H), H)];
};
function paint([x, y]) {
  const steps = Math.max(Math.abs(x - last[0]), Math.abs(y - last[1]), 1); // fill the gaps of a fast stroke
  for (let s = 0; s <= steps; s++) {
    const i = Math.round(last[1] + ((y - last[1]) * s) / steps) * W + Math.round(last[0] + ((x - last[0]) * s) / steps);
    if (held === 'from' && i !== to) { from = i; cells[i] ||= 1; } else if (held === 'to' && i !== from) { to = i; cells[i] ||= 1; } else if (held === 'draw' && i !== from && i !== to) cells[i] = VALUE[tool];
  }
  last = [x, y];
  reset();
}
canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); last = at(e); const i = last[1] * W + last[0]; held = i === from ? 'from' : i === to ? 'to' : 'draw'; paint(last); });
canvas.addEventListener('pointermove', (e) => { if (held) paint(at(e)); });
for (const name of ['pointerup', 'pointercancel']) canvas.addEventListener(name, () => { held = null; });
$('#run').onclick = run;
$('#algorithm').onchange = (e) => { algorithm = e.target.value; run(); };
$('#maze').onclick = () => { cells = maze(W, H); from = W + 1; to = (H - 2) * W + W - 2; reset(); run(); };
$('#scatter').onclick = () => { cells = cells.map((_, i) => { const r = Math.random(); return i === from || i === to ? 1 : r < 0.24 ? 0 : r < 0.42 ? 5 : 1; }); reset(); run(); };
$('#clear').onclick = () => { cells.fill(1); reset(); };

start(TEXTS, (texts) => {
  t = texts;
  $('#algorithm').replaceChildren(...Object.entries(NAMES).map(([value, textContent]) => el('option', { value, textContent, selected: value === algorithm })));
  const tools = () => $('#tools').replaceChildren(...Object.keys(VALUE).map((k) => el('button', { type: 'button', textContent: t[k], 'aria-pressed': String(k === tool), onclick: () => { tool = k; tools(); } })));
  tools();
  $('#legend').replaceChildren(...['begin', 'end', 'wall', 'sand', 'seen', 'path'].map((k) => el('span', {}, el('i', { style: `background:var(--${k})` }), t[k])));
  draw(); compare();
});
