# Agents

This document describes the specialised agents that power **CallSignal**.  Each agent is responsible for a narrow, well‑defined task.  Agents operate on validated inputs and return typed artefacts containing results, rationale, confidence, warnings, next actions and rule identifiers.  The multi‑agent workflow orchestrates these agents to produce a ranked board of calls worth revisiting.

## Lifecycle Entities

Before describing individual agents it is important to understand the lifecycle entities used throughout the system:

- **Raw Input** – Original earnings call audio, transcript text, price reaction data and metadata (company ticker, call date, peers, etc.).
- **Validated Input** – Structured representation of the raw input after passing schema validation and basic sanity checks.  Malformed or missing fields produce structured rejections with explicit reasons and states (`NOT_AVAILABLE`, `UNKNOWN`).
- **Normalised Entity** – A cross‑quarter representation of the call with aligned sections (prepared remarks, Q&A, guidance remarks) and tokenised text.  Contains links to prior‑quarter transcripts and peer transcripts.
- **Derived Metric** – A computed value (e.g. hedging density, lexical shift score, cadence change) accompanied by units, thresholds, warnings and missing‑data flags.
- **Agent Artefact** – An object returned by an agent containing the derived metrics relevant to that agent along with rationale, confidence, rule version and recommended next actions.
- **Workflow Artefact** – A collection of agent artefacts combined with cross‑agent reasoning and a sceptic review.  It includes a final ranking and categories (e.g. “tone drift without narrative support”).
- **Report Artefact** – A human‑readable summary produced by `packages/reports` for display in the UI or API response.  Reports include excerpts, charts, confidence annotations and a persistent ledger entry referencing prior outcomes.

## Agent Roles

### Transcript Analyst

* **Purpose**: Analyse the current transcript against the prior‑quarter transcript for lexical shift, guidance specificity, hedging density (frequency of words like “maybe”, “we believe”, “uncertain”), repetition anomalies and topic emphasis changes.
* **Input**: Normalised entity containing current and prior transcripts.
* **Output**: A `TranscriptAnalysisArtefact` with fields such as `lexicalShiftScore`, `hedgingDensityChange`, `repetitionAnomalyScore`, `topicDriftVector`, rationale text, confidence and next suggested action.
* **Behaviour**: Uses statistical text comparison (e.g. Jaccard similarity for vocabulary drift, relative term frequency changes for hedging) and domain heuristics.  If the prior transcript is unavailable or invalid, the state is downgraded to `LOW_CONFIDENCE` with warnings.

### Audio‑Cue Analyst

* **Purpose**: When audio is available, analyse voice cues to detect changes in cadence, emphasis, pausing patterns and confidence signals.  Recognise poor audio quality and speaker segmentation issues.
* **Input**: Audio data and segmentation metadata from the provider.
* **Output**: An `AudioCueAnalysisArtefact` containing cadence change metrics, emphasis anomalies, speech disfluencies and a confidence score.  If audio quality is poor or segmentation fails, the state is set to `NOT_AVAILABLE` or `LOW_CONFIDENCE` with warnings.
* **Behaviour**: Uses simple energy and pause detection algorithms on low‑sample‑rate audio.  In this reference implementation the audio analysis is mocked; however the architecture supports plugging in a real signal processing module.

### Prior‑Quarter Comparator

* **Purpose**: Align the current call with the most recent prior‑quarter call for the same company and compute changes in guidance specificity, operating metrics discussion, backlog commentary and capital allocation narrative.
* **Input**: Normalised entities for current and prior calls, price reaction data.
* **Output**: A `ComparisonArtefact` capturing positive or negative direction of change for guidance specificity and other metrics.  It includes the market reaction (price change on call day vs. call day +1) and whether the reaction aligns with the narrative change.
* **Behaviour**: Computes deltas and flags mismatches between narrative change and market reaction (e.g. narrative pessimism but positive price reaction), prompting sceptic review.

### Peer‑Context Analyst

* **Purpose**: Compare the company’s narrative with peers or industry benchmarks to determine whether changes are idiosyncratic or sector‑wide.  Detect topic emphasis changes relative to peers.
* **Input**: Normalised entity of the current call and a collection of peer transcripts.
* **Output**: A `PeerContextArtefact` with relative topic drift vectors and commentary on whether management language diverges from peers.  Includes warnings if peer data is missing.
* **Behaviour**: Uses simple vector averages over peer topic distributions.  If no peers are available, state is `NOT_AVAILABLE`.

### Sceptic

* **Purpose**: Critically evaluate the artefacts produced by other agents.  Identify over‑confidence, missing data, or contradictory signals.  Request manual review when appropriate.
* **Input**: Collection of agent artefacts.
* **Output**: A `ScepticArtefact` that downgrades confidence scores, flags open questions and suggests whether the call should be included in the final board.
* **Behaviour**: Applies simple rules (e.g. if three or more agents report `LOW_CONFIDENCE` then overall state is `MANUAL_REVIEW`).  Adds disconfirming evidence to the rationale.

### Synthesis Lead

* **Purpose**: Combine all artefacts and sceptic feedback into a ranked board of calls worth revisiting.  Annotate each call with categories (tone drift without narrative support, narrative change with boring tone, etc.), excerpts and recommended next actions.
* **Input**: Workflow artefact containing all agent outputs.
* **Output**: A final `CallBoard` ranking with summary scores, categories, confidence labels and pointers to supporting evidence.
* **Behaviour**: Uses a weighted aggregation of agent signals and sceptic adjustments.  Sorts calls by absolute narrative change magnitude adjusted by confidence.  Maintains a persistent ledger mapping call IDs to outcomes (later confirmed or disconfirmed).  When running the smoke path, the ledger is stored under `reports/call‑ledger.json`.

## Running and Building Agents

### Building

Agents are compiled as part of the TypeScript monorepo.  Run the following to build all packages:

```bash
npm run build
```

This will emit compiled JavaScript and declaration files to each package’s `dist` directory.  Do not commit compiled files; `.gitignore` prohibits them.

### Testing

Unit tests live in the `tests` directory.  Tests cover type validation, individual agent logic, provider failures and workflow composition.  Execute tests via:

```bash
npm test
```

### Smoke Path

To verify end‑to‑end functionality on fixture data, run the smoke path:

```bash
npm run smoke
```

This will:

1. Load fixture companies from `fixtures/raw` and `fixtures/golden`.
2. Run the workflow to produce a ranked board and at least one detailed call memo.
3. Write the board and memo to the `reports` directory and log a summary to the console.
4. Exit with status code 0 if the pipeline completes without unhandled errors.

### Done Criteria

An agent run is considered **done** when:

1. All mandatory agents have produced artefacts with a defined state (`OK`, `LOW_CONFIDENCE`, etc.).
2. The sceptic has evaluated these artefacts and produced either an `OK` or `MANUAL_REVIEW` recommendation.
3. The synthesis lead has generated a `CallBoard` entry and at least one call memo.
4. All warnings and confidence downgrades have been propagated into the final report.
5. No unresolved exceptions have occurred and the host process is stable.

If any of the above conditions fail, the workflow produces a degraded result but still returns a structured artefact.  Consumers can decide whether to act or request manual review.