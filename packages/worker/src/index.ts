import path from 'path';
import fs from 'fs';
import { loadFixtures } from '../../data/src';
import { runWorkflow } from '../../workflows/src';
import { generateReports } from '../../reports/src';

// Load environment variables from .env manually if present
function loadEnvFile() {
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const [key, ...rest] = trimmed.split('=');
    const value = rest.join('=').trim();
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

/**
 * Execute a single run of the pipeline: load fixtures, run workflow, write reports.
 */
async function runOnce(): Promise<void> {
  const fixtureDir = process.env.FIXTURE_DIR || path.join(process.cwd(), 'fixtures', 'raw');
  const calls = loadFixtures(fixtureDir);
  const result = await runWorkflow(calls);
  const reportsDir = path.join(process.cwd(), 'reports');
  fs.mkdirSync(reportsDir, { recursive: true });
  await generateReports(result, reportsDir);
  console.log(`[${new Date().toISOString()}] Worker processed ${calls.length} calls.`);
}

/**
 * Start the worker loop.  Runs immediately then every interval specified by WORKER_INTERVAL.
 */
export function startWorker() {
  const interval = parseInt(process.env.WORKER_INTERVAL || '60000', 10);
  runOnce().catch((err) => console.error(err));
  setInterval(() => {
    runOnce().catch((err) => console.error(err));
  }, interval);
}

// If executed directly, start the worker
if (require.main === module) {
  startWorker();
}