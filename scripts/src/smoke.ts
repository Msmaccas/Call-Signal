import fs from 'fs';
import path from 'path';
// Removed dotenv dependency; environment variables are loaded manually from .env.

// Load environment variables from .env manually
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

// Lazy imports from compiled packages.  During compilation the module resolution uses
// the `main` field from each package’s package.json (dist/index.js).  When run via ts-jest
// during tests, these imports resolve to the TypeScript sources automatically.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { loadFixtures } = require('../../packages/data');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { runWorkflow } = require('../../packages/workflows');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { generateReports } = require('../../packages/reports');

async function smoke() {
  const fixtureDir = process.env.FIXTURE_DIR || 'fixtures/raw';
  if (!fs.existsSync(fixtureDir)) {
    console.error(`Fixture directory not found: ${fixtureDir}`);
    process.exit(1);
  }
  const calls = loadFixtures(fixtureDir);
  console.log(`Loaded ${calls.length} calls from fixtures`);
  const workflowResult = await runWorkflow(calls);
  console.log(`Generated ${workflowResult.board.length} analysis artefacts`);
  const reportsDir = path.join('reports');
  fs.mkdirSync(reportsDir, { recursive: true });
  await generateReports(workflowResult, reportsDir);
  console.log('Smoke run completed.');
}

smoke().catch((err) => {
  console.error(err);
  process.exit(1);
});