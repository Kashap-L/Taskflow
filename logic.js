const COLUMNS = ['To do', 'Doing', 'Done'];

function createTask(title, due = '', priority = 2) {
  const clean = String(title).trim();
  if (!clean) throw new Error('Title is required');
  return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    title: clean, due, priority: Number(priority), column: 0 };
}
function moveTask(tasks, id, step) {
  return tasks.map(t => t.id === id
    ? { ...t, column: Math.min(2, Math.max(0, t.column + step)) } : t);
}
function isOverdue(task, today) {
  return Boolean(task.due) && task.column < 2 && task.due < today;
}
function filterAndSort(tasks, query = '') {
  const q = query.toLowerCase();
  return tasks.filter(t => t.title.toLowerCase().includes(q))
    .sort((a, b) => a.priority - b.priority || (a.due || '9999').localeCompare(b.due || '9999'));
}
function parseBackup(text) {
  const data = JSON.parse(text);
  const valid = Array.isArray(data) && data.every(t => t && typeof t.id === 'string' &&
    typeof t.title === 'string' && typeof t.due === 'string' &&
    [1, 2, 3].includes(t.priority) && [0, 1, 2].includes(t.column));
  if (!valid) throw new Error('Not a TaskFlow backup');
  return data;
}
if (typeof module !== 'undefined') module.exports = { createTask, moveTask, isOverdue, filterAndSort, parseBackup };
