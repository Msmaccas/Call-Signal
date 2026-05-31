const fs = require('fs');
const path = require('path');

// Load environment variables from .env so tests can reference FIXTURE_DIR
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

const testDir = path.join(__dirname, '..', 'tests');
const files = fs.readdirSync(testDir).filter((f) => f.endsWith('.test.js'));
let total = 0;
let failures = 0;

for (const file of files) {
  total++;
  const filePath = path.join(testDir, file);
  try {
    require(filePath);
    console.log(`✔ ${file}`);
  } catch (err) {
    failures++;
    console.error(`✖ ${file}`);
    console.error(err && err.stack ? err.stack : err);
  }
}

console.log(`${total - failures}/${total} tests passed.`);
if (failures > 0) {
  process.exit(1);
}