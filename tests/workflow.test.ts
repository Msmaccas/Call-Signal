import { loadFixtures } from '../packages/data/src';
import { runWorkflow } from '../packages/workflows/src';

describe('Workflow', () => {
  it('ranks calls with larger narrative change higher', async () => {
    const calls = loadFixtures('fixtures/raw');
    const result = await runWorkflow(calls);
    expect(result.board.length).toBe(2);
    const first = result.board[0];
    const second = result.board[1];
    // ACME should have a higher score than BETA because of larger shifts
    expect(first.id).toBe('ACME_2025Q1');
    expect(first.score).toBeGreaterThan(second.score);
    // Category should reflect strong narrative change or tone drift
    expect(['strong narrative change', 'tone drift without narrative support', 'hard narrative change with boring tone']).toContain(
      first.category,
    );
  });
});