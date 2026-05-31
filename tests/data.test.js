const assert = require('assert');
const { loadFixtures } = require('../packages/data/dist');

// Data loader test
(() => {
  const calls = loadFixtures('fixtures/raw');
  assert.strictEqual(calls.length, 2, 'Expected to load two calls');
  const ids = calls.map((c) => c.id).sort();
  assert.deepStrictEqual(ids, ['ACME_2025Q1', 'BETA_2025Q1'], 'Call IDs should match');
  const acme = calls.find((c) => c.id === 'ACME_2025Q1');
  assert.ok(acme.transcript.includes('softening'), 'ACME current transcript should include softening');
  assert.ok(acme.priorTranscript && acme.priorTranscript.includes('pricing power'), 'ACME prior transcript should include pricing power');
})();