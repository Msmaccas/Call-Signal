# Demo – Running CallSignal

This demo walks through building, testing and using **CallSignal** on the included fixture data.  It assumes a clean clone of the repository and a working Node.js installation (see `.github/workflows/ci.yml` for the Node LTS versions used in CI).

## 1. Install and Build

Install dependencies using the provided `package‑lock.json`.  This ensures deterministic installation across environments.

```bash
npm ci
```

Build all packages and applications.  Compiled JavaScript files are emitted into each package’s `dist` directory; these are not committed to source control.

```bash
npm run build
```

## 2. Run Tests

Execute the Jest test suite to verify type checking, agent logic, provider failure handling and workflow composition.

```bash
npm test
```

Tests should complete without failures.  A failing test indicates a logic or contract error that must be fixed before proceeding.

## 3. Smoke the Pipeline

The smoke script exercises the full pipeline on the included fixture companies (e.g. `CompanyA` and `CompanyB`).  It loads the raw transcripts from `fixtures/raw`, compares them with prior quarter transcripts, runs the agent workflow and generates a ranked board and detailed call memos under the `reports` directory.

```bash
npm run smoke
```

On completion the script prints a summary of the ranked board:

```
Loaded 2 calls from fixtures
Generated 2 analysis artefacts
Ranked board:
1. CompanyA – Large lexical shift and increased hedging
2. CompanyB – Minor topic drift

Detailed memo written to reports/CompanyA_memo.md
```

It also writes JSON representations of the board and ledger to the `reports` directory.  These outputs are ignored by `.gitignore`.

## 4. Start the Web Server

Start the Express web server to view the board and memos in your browser:

```bash
npm start
```

By default the server listens on port 3000 (configured via `PORT` environment variable).  Open `http://localhost:3000` to see the dashboard.  You should see a table with two companies ranked by narrative change magnitude and confidence.  Click on a company name to view its detailed memo, which includes excerpts, topic drift charts (simple bar charts for demonstration) and warnings about missing data.

## 5. REST API

The server exposes a small JSON API for integration:

- `GET /api/board` – Returns the current ranked board.
- `GET /api/memo/:id` – Returns the detailed memo for a given call ID (e.g. `CompanyA_2025Q1`).
- `POST /api/reload` – Reloads raw inputs and reruns the workflow.  Protected by a simple token set via `RELOAD_TOKEN` environment variable.  Use caution when enabling external access.

Example using `curl`:

```bash
curl http://localhost:3000/api/board

curl http://localhost:3000/api/memo/CompanyA_2025Q1
```

## 6. Docker and Compose

To run CallSignal in a containerised environment, build the Docker image and start the services using `docker‑compose.yml`:

```bash
docker compose up --build
```

This spins up two services:

- **app** – The web server serving the UI and API.
- **worker** – A background worker that periodically scans the `fixtures` directory and updates the reports.  The default interval is controlled by the `WORKER_INTERVAL` environment variable.

Use `docker compose logs -f worker` to view worker output.

## 7. Extending the Demo

To try your own transcripts, place new files under `fixtures/raw` following the naming convention `Ticker_current.txt` and `Ticker_prior.txt`.  The smoke and worker scripts will automatically pick them up.  You can also simulate hostile inputs by adding malformed or excessively large files under `fixtures/hostile`.  Tests will exercise the hostile cases to ensure the pipeline degrades gracefully without crashing.

This demo emphasises that the current implementation is a proof of concept.  The audio analysis is mocked and the lexical comparisons use simple heuristics.  Nevertheless, the architecture mirrors a production system: agents produce typed artefacts with explicit states, a sceptic challenges them, the synthesis lead ranks calls and a ledger records outcomes for future calibration.  You are encouraged to extend the agents with more sophisticated algorithms and to plug in real data providers under `packages/providers`.