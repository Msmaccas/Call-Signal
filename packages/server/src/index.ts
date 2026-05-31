import http from 'http';
import fs from 'fs';
import path from 'path';
import { URL } from 'url';
import { loadFixtures } from '@callsignal/data';
import { runWorkflow } from '@callsignal/workflows';
import { generateReports } from '@callsignal/reports';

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

export function createApp() {
  // In-memory cache of board and artefacts
  let board: any[] = [];
  let artefacts: any = {};
  let lastUpdated = 0;

  async function reload() {
    const fixtureDir = process.env.FIXTURE_DIR || path.join(process.cwd(), 'fixtures', 'raw');
    const calls = loadFixtures(fixtureDir);
    const result = await runWorkflow(calls);
    board = result.board;
    artefacts = result.artefacts;
    lastUpdated = Date.now();
    // Write reports to disk
    const reportsDir = path.join(process.cwd(), 'reports');
    await generateReports(result, reportsDir);
  }
  // Initial load
  reload().catch((err) => {
    console.error('Failed to load fixtures on startup:', err);
  });

  // Create HTTP server
  const server = http.createServer(async (req, res) => {
    const method = req.method || 'GET';
    const requestUrl = new URL(req.url || '/', `http://${req.headers.host}`);
    const pathname = requestUrl.pathname;
    // Simple routing
    if (method === 'GET' && pathname === '/') {
      // Dashboard
      const rows = board
        .map((item) => {
          return `<tr><td><a href="/call/${item.id}">${item.ticker} ${item.quarter}</a></td><td>${item.category}</td><td>${(
            item.score * 100
          ).toFixed(1)}</td><td>${(item.confidence * 100).toFixed(1)}%</td></tr>`;
        })
        .join('');
      const html = `<!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <title>CallSignal Dashboard</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { padding: 8px 12px; border: 1px solid #ddd; }
            th { background-color: #f4f4f4; }
          </style>
        </head>
        <body>
          <h1>CallSignal Dashboard</h1>
          <p>Last updated: ${new Date(lastUpdated).toLocaleString()}</p>
          <table>
            <thead>
              <tr><th>Company</th><th>Category</th><th>Score</th><th>Confidence</th></tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </body>
        </html>`;
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(html);
      return;
    }
    if (method === 'GET' && pathname.startsWith('/call/')) {
      const id = decodeURIComponent(pathname.slice('/call/'.length));
      const reportsDir = path.join(process.cwd(), 'reports');
      const memoPath = path.join(reportsDir, `${id}_memo.md`);
      if (!fs.existsSync(memoPath)) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Memo not found');
        return;
      }
      const memo = fs.readFileSync(memoPath, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/markdown' });
      res.end(memo);
      return;
    }
    if (method === 'GET' && pathname === '/api/board') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(board));
      return;
    }
    if (method === 'GET' && pathname.startsWith('/api/memo/')) {
      const id = decodeURIComponent(pathname.slice('/api/memo/'.length));
      const artefact = artefacts[id];
      if (!artefact) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not found' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(artefact));
      return;
    }
    if (method === 'POST' && pathname === '/api/reload') {
      // Check header token
      const token = process.env.RELOAD_TOKEN;
      const headerToken = req.headers['x-reload-token'];
      if (!token || headerToken !== token) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Forbidden' }));
        return;
      }
      await reload();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'reloaded' }));
      return;
    }
    // Fallback 404
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  });
  return {
    listen: (port: number, callback?: () => void) => {
      server.listen(port, callback);
    },
  };
}

// If executed directly, start the server
if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const app = createApp();
  app.listen(port, () => {
    console.log(`CallSignal server listening on port ${port}`);
  });
}