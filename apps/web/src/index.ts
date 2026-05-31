import fs from 'fs';
import path from 'path';
// Import the HTTP server factory from the server package.  We reference the
// TypeScript sources directly rather than compiled output because the build
// process will compile this file alongside its dependencies.
// Import the HTTP server factory from the server workspace package.  Because
// `@callsignal/server` is a workspace dependency, npm will symlink it into
// node_modules so that TypeScript and Node can resolve it without relative paths.
import { createApp } from '@callsignal/server';

// Load environment variables manually from .env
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

const port = Number(process.env.PORT) || 3000;
const app = createApp();
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`CallSignal web app running on port ${port}`);
});