import fs from 'fs';
import path from 'path';
import { CallInput } from '@callsignal/core';

/**
 * Load fixture calls from a directory.  Looks for files matching
 * `<Ticker>_<Year>Q<Quarter>_current.txt` and corresponding `_prior.txt` files.
 *
 * @param fixtureDir Directory containing fixture transcript files
 */
export function loadFixtures(fixtureDir: string): CallInput[] {
  const inputs: CallInput[] = [];
  if (!fs.existsSync(fixtureDir)) {
    return inputs;
  }
  const files = fs.readdirSync(fixtureDir);
  for (const file of files) {
    if (!file.endsWith('_current.txt')) {
      continue;
    }
    const match = file.match(/^(.*?)_([0-9]{4}Q[1-4])_current\.txt$/);
    if (!match) {
      // Skip files that don't match the expected pattern
      continue;
    }
    const ticker = match[1];
    const quarter = match[2];
    const id = `${ticker}_${quarter}`;
    const currentPath = path.join(fixtureDir, file);
    const currentTranscript = fs.readFileSync(currentPath, 'utf8');
    // Look for prior transcript
    const priorFile = `${ticker}_${quarter}_prior.txt`;
    let priorTranscript: string | undefined;
    const priorPath = path.join(fixtureDir, priorFile);
    if (fs.existsSync(priorPath)) {
      priorTranscript = fs.readFileSync(priorPath, 'utf8');
    }
    inputs.push({
      id,
      ticker,
      quarter,
      transcript: currentTranscript,
      priorTranscript,
    });
  }
  return inputs;
}