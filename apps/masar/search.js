// Path-finding on a grid. Cells: 0 = wall, otherwise the cost of entering the cell.

export class Heap {
  #items = [];
  get size() { return this.#items.length; }
  push(priority, value) {
    const a = this.#items;
    let i = a.push([priority, value]) - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (a[up][0] <= a[i][0]) break;
      [a[up], a[i]] = [a[i], a[up]];
      i = up;
    }
  }
  pop() {
    const a = this.#items, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let i = 0; ;) {
        const left = 2 * i + 1;
        let small = i;
        for (const child of [left, left + 1]) if (child < a.length && a[child][0] < a[small][0]) small = child;
        if (small === i) break;
        [a[small], a[i]] = [a[i], a[small]];
        i = small;
      }
    }
    return top[1];
  }
}

export const ALGORITHMS = {
  astar: (cost, guess) => cost + guess,
  dijkstra: (cost) => cost,
  greedy: (_, guess) => guess,
  bfs: (_, __, steps) => steps, // ignores the cost of cells
};

/** Returns the visited cells in order, the path (empty if none) and its cost. */
export function search(cells, width, from, to, algorithm) {
  const priority = ALGORITHMS[algorithm], height = cells.length / width;
  const guess = (i) => Math.abs((i % width) - (to % width)) + Math.abs(Math.floor(i / width) - Math.floor(to / width));
  const cost = new Map([[from, 0]]), steps = new Map([[from, 0]]), came = new Map(), done = new Set(), visited = [];
  const byCost = algorithm === 'astar' || algorithm === 'dijkstra';
  const heap = new Heap();
  heap.push(0, from);
  while (heap.size) {
    const here = heap.pop();
    if (done.has(here)) continue;
    done.add(here);
    visited.push(here);
    if (here === to) break;
    const x = here % width, y = Math.floor(here / width);
    for (const [nx, ny] of [[x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]]) {
      const next = ny * width + nx;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height || !cells[next] || done.has(next)) continue;
      const total = cost.get(here) + cells[next];
      if (cost.has(next) && (!byCost || total >= cost.get(next))) continue;
      cost.set(next, total);
      steps.set(next, steps.get(here) + 1);
      came.set(next, here);
      heap.push(priority(total, guess(next), steps.get(next)), next);
    }
  }
  if (!done.has(to)) return { visited, path: [], cost: Infinity };
  const path = [to];
  while (path[0] !== from) path.unshift(came.get(path[0]));
  return { visited, path, cost: cost.get(to) };
}

/** A maze with some extra openings, so there are several routes. Width and height must be odd. */
export function maze(width, height, random = Math.random) {
  const cells = Array(width * height).fill(0), stack = [[1, 1]];
  cells[width + 1] = 1;
  while (stack.length) {
    const [x, y] = stack.at(-1);
    const options = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([dx, dy]) => x + dx > 0 && y + dy > 0 && x + dx < width - 1 && y + dy < height - 1 && !cells[(y + dy) * width + x + dx]);
    if (!options.length) { stack.pop(); continue; }
    const [dx, dy] = options[Math.floor(random() * options.length)];
    cells[(y + dy / 2) * width + x + dx / 2] = 1;
    cells[(y + dy) * width + x + dx] = 1;
    stack.push([x + dx, y + dy]);
  }
  for (let i = 0; i < (width * height) / 25; i++) {
    const x = 1 + Math.floor(random() * (width - 2)), y = 1 + Math.floor(random() * (height - 2));
    cells[y * width + x] ||= 1;
  }
  return cells;
}
