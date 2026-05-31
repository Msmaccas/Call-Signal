# CallSignal

**CallSignal** is a background‑running application that turns each public earnings call into a structured change detection event.  It continuously monitors audio (when available), transcripts, prior‑quarter scripts, price reactions and guidance disclosures to flag when management’s language meaningfully shifts.  The objective is not to do generic sentiment analysis or infer psychological truth—it is to identify when the narrative itself has changed, and to track whether the market properly priced that change.

This repository is a full TypeScript monorepo designed to be cloned, installed and run with a single command.  It follows a strict clean‑clone gate: from a clean checkout the following sequence must succeed without modification:

```bash
rm -rf node_modules dist .tsbuildinfo packages/*/dist packages/*/*.tsbuildinfo fixtures/golden reports
npm ci
npm run build
npm test
npm run smoke
npm start
```

The project structure is organised around clear lifecycle entities (inputs, validated data, derived metrics, agent artefacts, workflow artefacts, reports, evidence ledger items, run manifests and change feeds).  Data flows through dependency‑injected providers into specialised agents that produce typed artefacts with confidence scores and warnings.  Workflows orchestrate these agents and produce ranked boards and call memos.  Tests exercise core domain logic, failure modes and smoke paths.  Docker and GitHub Actions are provided for reproducible execution.

## Contents

 - **`apps/web`** – A minimal web UI built with a custom Node HTTP server (no external framework) that serves the ranked board and detailed call memos.
- **`packages/core`** – Core domain types, enums and utilities used throughout the system.  This package defines lifecycle entities and explicit states.
- **`packages/data`** – Functions for loading and validating raw and prior‑quarter transcripts and price reactions from the fixture directory or other providers.
- **`packages/providers`** – Abstract interfaces and concrete implementations for data sources (e.g. transcript provider, audio provider, price provider).  Providers return a `ProviderResult<T>` carrying metadata, confidence and warnings.
- **`packages/agents`** – Specialised agents responsible for lexical shift detection, guidance specificity analysis, hedging density, repetition anomalies, Q&A defensiveness, cadence analysis and topic emphasis changes.  Each agent outputs a typed artefact with rationale and a recommended next action.
- **`packages/workflows`** – Orchestrations that compose agents into a multi‑agent workflow.  The default workflow compares current and prior transcripts, consults peer context and applies a sceptical lens to produce a ranked board of calls worth revisiting.
- **`packages/reports`** – Functions to convert workflow artefacts into human‑readable reports, including a dashboard, call memos and evidence ledger entries.
- **`packages/server`** – An HTTP API exposing endpoints for retrieving the board and detailed reports.  It also serves static assets for the web UI.
- **`packages/worker`** – A background worker that regularly ingests new fixtures, runs the workflow and stores results to disk.  It can be scheduled via cron or docker.
- **`fixtures`** – Sample input data used for smoke tests.  Includes both valid and hostile inputs.  Hostile inputs cover malformed transcripts, missing fields and enormous payloads.
 - **`tests`** – A suite of test cases run via a simple Node test runner (no external test framework) covering type validation, agent logic, provider failure, workflow composition, report generation and hygiene checks.
- **`scripts`** – Maintenance scripts.  Notably `check‑repo‑hygiene.ts` fails the build if forbidden files or directories are committed.
- **`docs`** – Additional documentation.  See `AGENTS.md` for an overview of each agent, `PRODUCT.md` for the business case, `DEMO.md` for a guided demonstration and `PRICING.md` if productised.

## Quick Start

1. Install dependencies using the bundled lockfile:

   ```bash
   npm ci
   ```

2. Build all packages:

   ```bash
   npm run build
   ```

3. Run tests and smoke the pipeline:

   ```bash
   npm test
   npm run smoke
   ```

4. Start the web server and navigate to http://localhost:3000 to view the dashboard:

   ```bash
   npm start
   ```

## Development Philosophy

CallSignal is built for serious discretionary traders, event‑driven analysts and boutique research desks.  It deliberately avoids overclaiming or offering financial advice.  It emphasises:

- **Evidence first** – All signals are accompanied by excerpts, metrics and confidence levels.  Degradation occurs visibly when input quality is low.
- **Explicit states** – Each result carries a state such as `OK`, `LOW_CONFIDENCE`, `MANUAL_REVIEW`, `NOT_AVAILABLE` or `UNKNOWN`.  Consumers should handle these states instead of assuming completeness.
- **Bounded feature model** – Only domain‑justified features (lexical shift, guidance specificity, hedging density, repetition anomalies, Q&A defensiveness, cadence, topic emphasis) are used.  There is no psychological lie detection or generic sentiment scoring.
- **Multi‑agent orchestration** – Specialised agents collaborate via a workflow, including a sceptic agent that challenges conclusions.  The synthesis lead produces a final ranked board.
- **Reproducible, secure runtime** – Configuration is via environment variables (`.env.example` shows accepted keys).  GitHub Actions uses least‑privilege permissions.  Hostile inputs are tested.  Docker images allow offline evaluation.

## Licensing

This repository is provided for research and demonstration purposes only.  It does not constitute financial advice.  Users should not make investment decisions solely based on the outputs of this system.