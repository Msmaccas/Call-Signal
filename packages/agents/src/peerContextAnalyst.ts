import { CallInput, PeerContextArtefact, State } from '@callsignal/core';

/**
 * Analyse peer context by comparing the current call’s vocabulary to peer transcripts.
 * Computes an average lexical drift relative to peers.  If no peer transcripts
 * are provided the state is NOT_AVAILABLE.
 */
export function analyzePeerContext(call: CallInput): PeerContextArtefact {
  if (!call.peers || Object.keys(call.peers).length === 0) {
    return {
      peerDrift: 0,
      rationale: 'No peer transcripts provided.',
      confidence: 0,
      state: State.NOT_AVAILABLE,
      warnings: ['Peer context analysis skipped due to missing peers.'],
    };
  }
  const tokenise = (text: string): Set<string> => {
    return new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length > 0),
    );
  };
  const currentSet = tokenise(call.transcript);
  let totalDrift = 0;
  let count = 0;
  // Cast Object.values result to string[] to avoid `unknown` element type when iterating
  for (const peerTranscript of Object.values(call.peers) as string[]) {
    const peerSet = tokenise(peerTranscript);
    const intersection = new Set([...currentSet].filter((x) => peerSet.has(x)));
    const union = new Set([...currentSet, ...peerSet]);
    const drift = 1 - intersection.size / (union.size || 1);
    totalDrift += drift;
    count++;
  }
  const peerDrift = count > 0 ? totalDrift / count : 0;
  return {
    peerDrift,
    rationale: `Computed average lexical drift versus ${count} peers: ${peerDrift.toFixed(3)}.`,
    confidence: 1.0,
    state: State.OK,
  };
}