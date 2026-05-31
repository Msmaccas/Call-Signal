import { CallInput, AudioCueAnalysisArtefact, State } from '@callsignal/core';

/**
 * Analyse audio cues from an earnings call.  This reference implementation
 * returns stubbed values because audio processing is out of scope.  When
 * audio is unavailable the state is set to NOT_AVAILABLE.
 */
export function analyzeAudio(call: CallInput): AudioCueAnalysisArtefact {
  // In a real implementation, audio data would be loaded from the provider
  // and analysed for cadence, emphasis and disfluency.  Here we degrade to
  // NOT_AVAILABLE because fixtures do not include audio.
  return {
    cadenceChange: 0,
    emphasisAnomaly: 0,
    disfluency: 0,
    rationale: 'Audio analysis not implemented; no audio data provided.',
    confidence: 0,
    state: State.NOT_AVAILABLE,
    warnings: ['Audio analysis is stubbed in this implementation.'],
  };
}