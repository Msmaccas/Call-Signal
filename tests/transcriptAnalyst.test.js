const assert = require('assert');
const { loadFixtures } = require('../packages/data/dist');
const { analyzeTranscript } = require('../packages/agents/dist/transcriptAnalyst');

(() => {
  const calls = loadFixtures('fixtures/raw');
  const acme = calls.find((c) => c.id === 'ACME_2025Q1');
  const beta = calls.find((c) => c.id === 'BETA_2025Q1');
  const resAcme = analyzeTranscript(acme);
  assert.ok(resAcme.lexicalShift > 0.1, 'ACME lexical shift should be significant');
  assert.ok(resAcme.hedgingChange > 0, 'ACME hedging change should be positive');
  const resBeta = analyzeTranscript(beta);
  // The lexical shift for BETA may be moderate because quarter names and introduction lines differ.
  assert.ok(resBeta.lexicalShift < 0.5, 'BETA lexical shift should be within reasonable range');
  assert.ok(Math.abs(resBeta.hedgingChange) < 0.05, 'BETA hedging change should be small');
})();