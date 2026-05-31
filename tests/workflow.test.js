const assert = require('assert');
const { loadFixtures } = require('../packages/data/dist');
const { runWorkflow } = require('../packages/workflows/dist');

(async () => {
  const calls = loadFixtures('fixtures/raw');
  const result = await runWorkflow(calls);
  assert.strictEqual(result.board.length, 2, 'Board should contain two entries');
  const first = result.board[0];
  const second = result.board[1];
  assert.strictEqual(first.id, 'ACME_2025Q1', 'ACME should be ranked first');
  assert.ok(first.score > second.score, 'First score should exceed second score');
  const categories = ['strong narrative change', 'tone drift without narrative support', 'hard narrative change with boring tone'];
  assert.ok(categories.includes(first.category), 'Category should be among expected');
})();