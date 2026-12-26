const test = require('node:test');
const assert = require('node:assert');
const { createTask, moveTask, isOverdue, filterAndSort, parseBackup } = require('./logic.js');

test('rejects an empty title', () => assert.throws(() => createTask('  ')));
test('keeps tasks inside the three columns', () => {
  const t = createTask('a');
  assert.equal(moveTask([t], t.id, -1)[0].column, 0);
  assert.equal(moveTask([t], t.id, 9)[0].column, 2);
});
test('finds overdue tasks', () => assert.ok(isOverdue(createTask('a', '2020-01-01'), '2020-01-02')));
test('sorts by priority', () =>
  assert.equal(filterAndSort([createTask('low', '', 3), createTask('high', '', 1)])[0].title, 'high'));
test('rejects a bad backup', () => assert.throws(() => parseBackup('[{}]')));
