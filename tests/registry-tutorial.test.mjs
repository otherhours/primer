import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {expenseLabel} from '../examples/registry/expense-labels.js';

test('the registry tutorial and its downloadable example use the same source', () => {
  const guide = readFileSync('docs/registry.md', 'utf8');
  const blocks = [...guide.matchAll(/^```(?:json|js)\n([\s\S]*?)^```$/gm)].map(match => match[1]);
  for (const file of ['expense-labels.js', 'expense-status.js', 'registry.json']) {
    assert.ok(blocks.includes(readFileSync('examples/registry/' + file, 'utf8')), file);
  }
  assert.equal(readFileSync('examples/registry/LICENSE', 'utf8'), readFileSync('LICENSE', 'utf8'));
});

test('the example displays only recognized expense states', () => {
  assert.equal(expenseLabel('pending'), 'Pending review');
  assert.equal(expenseLabel('approved'), 'Approved');
  assert.equal(expenseLabel('rejected'), 'Rejected');
  for (const state of [null, '', 'toString', '<strong>Approved</strong>']) {
    assert.equal(expenseLabel(state), 'Unknown status');
  }
});
