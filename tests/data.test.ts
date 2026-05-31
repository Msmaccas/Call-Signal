import { loadFixtures } from '../packages/data/src';

describe('Data loader', () => {
  it('loads fixture calls with current and prior transcripts', () => {
    const calls = loadFixtures('fixtures/raw');
    expect(calls.length).toBe(2);
    const ids = calls.map((c) => c.id).sort();
    expect(ids).toEqual(['ACME_2025Q1', 'BETA_2025Q1']);
    const acme = calls.find((c) => c.id === 'ACME_2025Q1')!;
    expect(acme.transcript).toContain('softening');
    expect(acme.priorTranscript).toContain('pricing power');
  });
});