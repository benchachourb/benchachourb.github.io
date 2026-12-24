// The board's rules. Every change returns a new list, so undo only has to keep the old one.
export const COLUMNS = ['todo', 'doing', 'done'];
export const PRIORITIES = ['high', 'normal', 'low'];

export function add(tasks, { text, priority = 'normal', due = '' }, id) {
  return text.trim() ? [...tasks, { id, text: text.trim(), priority, due, column: 'todo' }] : tasks;
}
export const remove = (tasks, id) => tasks.filter((t) => t.id !== id);
export const rename = (tasks, id, text) => (text.trim() ? tasks.map((t) => (t.id === id ? { ...t, text: text.trim() } : t)) : tasks);

/** Move a task to a column, before another task or at the end. */
export function move(tasks, id, column, before = null) {
  const task = tasks.find((t) => t.id === id);
  if (!task || !COLUMNS.includes(column) || before === id) return tasks;
  const rest = remove(tasks, id), at = rest.findIndex((t) => t.id === before);
  rest.splice(at < 0 ? rest.length : at, 0, { ...task, column });
  return rest;
}

export const isLate = (task, today) => Boolean(task.due) && task.due < today && task.column !== 'done';

/** Saved data may be old or damaged: keep only valid tasks. */
export function clean(saved) {
  if (!Array.isArray(saved)) return null;
  return saved.filter((t) => t && typeof t.id === 'string' && typeof t.text === 'string' && COLUMNS.includes(t.column) && PRIORITIES.includes(t.priority) && typeof t.due === 'string');
}
