import { CallInput, ComparisonArtefact, State } from '@callsignal/core';

/**
 * Compare the current call to its prior quarter.  Measures changes in guidance
 * specificity (approximated by the density of numeric tokens) and whether the
 * market reaction aligns with the direction of change.  If data is missing
 * the state is downgraded.
 */
export function comparePrior(call: CallInput): ComparisonArtefact {
  const numDensity = (text: string): number => {
    const tokens = text.split(/\s+/);
    const nums = tokens.filter((t) => /[0-9]/.test(t)).length;
    return tokens.length > 0 ? nums / tokens.length : 0;
  };
  let state: State = State.OK;
  const warnings: string[] = [];
  if (!call.priorTranscript) {
    state = State.LOW_CONFIDENCE;
    warnings.push('Prior transcript missing; guidance specificity change cannot be computed.');
  }
  const currentDensity = numDensity(call.transcript);
  const priorDensity = call.priorTranscript ? numDensity(call.priorTranscript) : currentDensity;
  const guidanceSpecificityChange = currentDensity - priorDensity;
  // Determine if market reaction mismatches the direction of narrative change
  let marketNarrativeMismatch = false;
  if (typeof call.priceReaction === 'number') {
    // If guidance specificity increased (positive change) but price reaction is negative, mismatch
    if ((guidanceSpecificityChange > 0 && call.priceReaction < 0) || (guidanceSpecificityChange < 0 && call.priceReaction > 0)) {
      marketNarrativeMismatch = true;
    }
  } else {
    warnings.push('Price reaction data not provided; cannot detect mismatches.');
  }
  let confidence = 1.0;
  if (state !== State.OK) {
    confidence *= 0.7;
  }
  if (warnings.length > 0) {
    confidence *= 0.8;
  }
  return {
    guidanceSpecificityChange,
    marketNarrativeMismatch,
    rationale: `Computed guidance specificity change ${guidanceSpecificityChange.toFixed(3)} and market mismatch ${marketNarrativeMismatch}.`,
    confidence,
    state,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}