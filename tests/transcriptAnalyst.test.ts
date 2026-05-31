import { loadFixtures } from '../packages/data/src';
import { analyzeTranscript } from '../packages/agents/src/transcriptAnalyst';

describe('TranscriptAnalyst', () => {
  const calls = loadFixtures('fixtures/raw');
  const acme = calls.find((c) => c.id === 'ACME_2025Q1')!;
  const beta = calls.find((c) => c.id === 'BETA_2025Q1')!;

  it('detects larger lexical shift and hedging increase for ACME', () => {
    const result = analyzeTranscript(acme);
    expect(result.lexicalShift).toBeGreaterThan(0.1);
    expect(result.hedgingChange).toBeGreaterThan(0);
    expect(result.state).toBeDefined();
  });

  it('detects minor shift and little hedging change for BETA', () => {
    const result = analyzeTranscript(beta);
    expect(result.lexicalShift).toBeLessThan(0.2);
    expect(Math.abs(result.hedgingChange)).toBeLessThan(0.05);
  });
});