const $ = id => document.getElementById(id);
const KEY = 'taskflow';
let tasks = [];
try { tasks = parseBackup(localStorage.getItem(KEY) || '[]'); } catch { tasks = []; }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(tasks)); }
  catch { alert('Could not save. Export a backup.'); }
  render();
}
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function button(text, label, action) {
  const b = el('button', text);
  b.type = 'button';
  b.setAttribute('aria-label', label);
  b.onclick = action;
  return b;
}
function render() {
  const now = new Date();
  const today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const shown = filterAndSort(tasks, $('search').value);
  $('board').replaceChildren(...COLUMNS.map((name, i) => {
    const list = shown.filter(t => t.column === i);
    const section = el('section');
    section.append(el('h2', `${name} (${list.length})`));
    if (!list.length) section.append(el('p', 'No tasks here.', 'empty'));
    for (const t of list) {
      const late = isOverdue(t, today);
      const card = el('article', '', `p${t.priority}`);
      const info = [['High', 'Medium', 'Low'][t.priority - 1] + ' priority'];
      if (t.due) info.push((late ? 'overdue since ' : 'due ') + t.due);
      card.append(el('h3', t.title), el('p', info.join(', '), late ? 'late' : ''));
      if (i > 0) card.append(button('Back', `Move ${t.title} back`, () => { tasks = moveTask(tasks, t.id, -1); save(); }));
      if (i < 2) card.append(button('Next', `Move ${t.title} forward`, () => { tasks = moveTask(tasks, t.id, 1); save(); }));
      card.append(button('Delete', `Delete ${t.title}`, () => {
        if (confirm('Delete this task?')) { tasks = tasks.filter(x => x.id !== t.id); save(); }
      }));
      section.append(card);
    }
    return section;
  }));
  const overdue = tasks.filter(t => isOverdue(t, today)).length;
  $('summary').textContent = `${tasks.filter(t => t.column < 2).length} open, ${overdue} overdue`;
}
$('add').onsubmit = e => {
  e.preventDefault();
  if (!$('title').value.trim()) return;
  tasks.push(createTask($('title').value, $('due').value, $('priority').value));
  e.target.reset();
  save();
};
$('search').oninput = render;
$('export').onclick = () => {
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(tasks)], { type: 'application/json' }));
  a.download = 'taskflow-backup.json';
  a.click();
  URL.revokeObjectURL(a.href);
};
$('import').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = parseBackup(await file.text());
    if (confirm('Replace current tasks with this backup?')) { tasks = data; save(); }
  } catch { alert('That file is not a TaskFlow backup.'); }
  e.target.value = '';
};
render();
