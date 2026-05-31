import { CallArtefacts, ScepticArtefact, State } from '@callsignal/core';

/**
 * Evaluate the artefacts produced by various agents and decide whether to
 * downgrade confidence or request manual review.
 */
export function runSceptic(artefacts: CallArtefacts): ScepticArtefact {
  const warnings: string[] = [];
  let lowConfidenceCount = 0;
  const states: State[] = [];
  if (artefacts.transcript) {
    states.push(artefacts.transcript.state);
    if (artefacts.transcript.state !== State.OK) lowConfidenceCount++;
    if (artefacts.transcript.hedgingChange > 0.2) {
      warnings.push('Large increase in hedging language detected.');
    }
  }
  if (artefacts.audio) {
    states.push(artefacts.audio.state);
    if (artefacts.audio.state !== State.OK) lowConfidenceCount++;
  }
  if (artefacts.comparison) {
    states.push(artefacts.comparison.state);
    if (artefacts.comparison.state !== State.OK) lowConfidenceCount++;
    if (artefacts.comparison.marketNarrativeMismatch) {
      warnings.push('Narrative change and market reaction mismatch detected.');
    }
  }
  if (artefacts.peerContext) {
    states.push(artefacts.peerContext.state);
    if (artefacts.peerContext.state !== State.OK) lowConfidenceCount++;
  }
  // Determine recommended state
  let recommendedState: State = State.OK;
  if (lowConfidenceCount >= 2) {
    recommendedState = State.MANUAL_REVIEW;
  }
  const downgraded = recommendedState !== State.OK;
  const rationaleParts = [];
  if (downgraded) {
    rationaleParts.push('Multiple agents reported low confidence or missing data.');
  }
  if (warnings.length > 0) {
    rationaleParts.push(...warnings);
  }
  return {
    downgraded,
    recommendedState,
    rationale: rationaleParts.join(' ') || 'All metrics within normal bounds.',
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}