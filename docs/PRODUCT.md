# Product Overview – CallSignal

## Classification

- **Broad field**: Trading and investment analysis.
- **Subfield**: Event‑driven equity research with emphasis on earnings calls.
- **Specialised niche**: Longitudinal narrative intelligence for earnings calls – detecting changes in language and tone across quarters and peers.
- **Job‑to‑be‑done**: Help discretionary traders and analysts quickly identify when management’s narrative has materially shifted, filter the noise and decide which calls warrant deeper review.
- **Core promise**: Deliver a ranked board and detailed memos highlighting where management language has changed relative to prior quarters and peers, accompanied by evidence, confidence scores and caveats.
- **Target user**: Wealthy, busy men in discretionary trading roles, boutique research desks and event‑driven analysts who need actionable insight without sifting through hours of audio and transcripts.
- **Maturity target**: Private sellable product with a reproducible pipeline, evidence ledger, robust tests and minimal false positives.  The initial version is a working proof of concept; future versions can integrate richer audio analysis and machine learning models.

## Why This Should Exist

* **Information Overload**: Quarterly earnings season produces thousands of pages of transcripts and hours of audio.  Traders cannot manually read and compare all of them.  Existing tools either summarise a single call or provide generic sentiment scores.  There is a gap for longitudinal analysis that highlights narrative change.
* **Mispriced Signals**: Management often changes its tone, specificity or hedging language before the market fully prices the implications.  Detecting these shifts early can uncover mispriced opportunities.
* **Evidence and Accountability**: Analysts need to justify their decisions.  A structured report with excerpts, metrics and a persistent ledger of outcomes builds trust and supports compliance.
* **Modular, Extensible Architecture**: By leveraging agents and dependency‑injected providers, the system can grow to incorporate better audio analysis, third‑party data feeds, machine learning models or custom heuristics without breaking the core pipeline.

## Features and Capabilities

1. **Audio‑first ingestion**: When legally available, audio is downloaded and processed to extract cadence, emphasis and disfluencies.  When audio is missing or poor quality, the system degrades gracefully.
2. **Transcript comparison**: The transcript analyst computes lexical shift, hedging density changes, repetition anomalies and topic drift between current and prior calls.  A bounded feature model ensures only domain‑justified signals are used.
3. **Guidance and peer context**: The prior‑quarter comparator measures changes in guidance specificity and compares the market’s reaction to the narrative shift.  The peer‑context analyst flags idiosyncratic language changes relative to peers.
4. **Sceptic review**: A dedicated agent challenges conclusions, downgrades confidence when data is missing or contradictory, and determines whether manual review is required.
5. **Board and memo outputs**: The synthesis lead generates a ranked board of calls worth revisiting and detailed call memos.  The UI displays categories such as “tone drift without narrative support” and “narrative change with boring tone.”
6. **Evidence ledger**: A persistent ledger tracks whether previously flagged shifts were later validated by price, margins, guidance or business updates.  This enables calibration and accountability over time.
7. **Environment‑driven configuration**: All providers and secrets are configured via environment variables (`.env.example` shows accepted keys).  The system runs on‑prem or in a private cloud without sending data to third parties.
8. **Repository hygiene and CI**: The repository adheres to a clean clone standard.  GitHub Actions run `npm ci`, `npm run build`, `npm test`, `npm run smoke` and `npm start` across a Node LTS matrix.  A hygiene script prevents committing generated files or secrets.
9. **Docker support**: Provided Dockerfile and `docker-compose.yml` allow quick deployment of the web server and worker.  A scheduler can trigger the worker at regular intervals.

## Roadmap Highlights

1. **Enhanced audio analysis** – Integrate robust speech processing to detect subtle changes in prosody and speaker emotion.  Consider open‑source speech models with license compliance.
2. **Machine learning models** – Replace heuristic lexical comparison with trained models that learn industry‑specific language shifts.  Ensure transparency and calibration remain priorities.
3. **Natural‑language queries** – Allow users to ask questions like “show me calls where hedging increased and guidance decreased” through an LLM interface, building on existing agent infrastructure.
4. **Wider data coverage** – Expand beyond fixture data to ingest thousands of companies and multiple languages.  Support local or remote data providers with robust caching.
5. **Integration with trading systems** – Provide an API for integrating signals into existing risk models, dashboards or trade idea generation tools, always respecting compliance boundaries.

CallSignal occupies a niche underserved by existing products.  By focusing on narrative change detection with explicit evidence and risk control, it offers a disciplined tool for serious event‑driven trading strategies.