import { CallInput, TranscriptAnalysisArtefact, State } from '@callsignal/core';

/**
 * Analyse a call transcript relative to its prior transcript.  Returns metrics for
 * lexical shift, hedging density change, repetition anomalies and topic drift.
 */
export function analyzeTranscript(call: CallInput): TranscriptAnalysisArtefact {
  const hedgingWords = [
    'maybe',
    'possibly',
    'likely',
    'uncertain',
    'believe',
    'think',
    'hope',
    'could',
    'would',
    'should',
    'might',
  ];
  const topicKeywords = {
    demand: ['demand', 'bookings', 'orders'],
    pricing: ['price', 'pricing', 'inflation'],
    execution: ['execution', 'operating', 'operations'],
    backlog: ['backlog', 'pipeline'],
    customer: ['customer', 'client', 'buyer'],
    capital: ['capital', 'capex', 'allocation'],
    guidance: ['guidance', 'outlook', 'forecast'],
  } as const;

  const tokenise = (text: string): string[] => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 0);
  };

  const currentTokens = tokenise(call.transcript);
  const priorTokens = call.priorTranscript ? tokenise(call.priorTranscript) : undefined;

  // Lexical shift: Jaccard distance between unique token sets
  const currentSet = new Set(currentTokens);
  let lexicalShift = 0;
  let state: State = State.OK;
  let warnings: string[] = [];
  if (priorTokens && priorTokens.length > 0) {
    const priorSet = new Set(priorTokens);
    const intersection = new Set([...currentSet].filter((x) => priorSet.has(x)));
    const union = new Set([...currentSet, ...priorSet]);
    lexicalShift = 1 - intersection.size / (union.size || 1);
  } else {
    lexicalShift = 0;
    state = State.LOW_CONFIDENCE;
    warnings.push('No prior transcript available; lexical shift cannot be computed.');
  }

  // Hedging density change: difference in hedging word frequency per thousand tokens
  const hedgingCount = (tokens: string[]) =>
    tokens.reduce((acc, t) => (hedgingWords.includes(t) ? acc + 1 : acc), 0);
  let hedgingChange = 0;
  if (priorTokens && priorTokens.length > 0) {
    const currentRate = hedgingCount(currentTokens) / Math.max(currentTokens.length, 1);
    const priorRate = hedgingCount(priorTokens) / Math.max(priorTokens.length, 1);
    hedgingChange = currentRate - priorRate;
  } else {
    hedgingChange = 0;
    state = State.LOW_CONFIDENCE;
    warnings.push('No prior transcript available; hedging change cannot be computed.');
  }

  // Repetition anomaly: proportion of consecutive duplicate tokens
  const repetitionAnomaly = (() => {
    let repeats = 0;
    for (let i = 1; i < currentTokens.length; i++) {
      if (currentTokens[i] === currentTokens[i - 1]) repeats++;
    }
    return currentTokens.length > 0 ? repeats / currentTokens.length : 0;
  })();

  // Topic drift: per topic difference in frequency (current minus prior) normalised by total words
  /**
   * `topicDrift` stores the relative change in frequency for each defined topic.
   * We explicitly type the keys based on the keys of `topicKeywords` to avoid
   * type widening issues where the compiler infers `never` for index types.
   */
  const topicDrift: Record<keyof typeof topicKeywords, number> = {} as Record<keyof typeof topicKeywords, number>;
  (Object.keys(topicKeywords) as Array<keyof typeof topicKeywords>).forEach((key) => {
    // When using `as const` above, TypeScript infers each keyword array as a tuple of
    // specific string literals. Casting to a generic string array widens the element type
    // to `string`, allowing us to call `.includes` with arbitrary tokens. Without this
    // cast, `kw.includes(t)` would error because `t` is `string` and not a union of
    // the literal types in the tuple.
    const kw = topicKeywords[key] as readonly string[];
    const countTokens = (tokens: string[]) => tokens.reduce((acc, t) => (kw.includes(t) ? acc + 1 : acc), 0);
    const currentCount = countTokens(currentTokens);
    const priorCount = priorTokens ? countTokens(priorTokens) : 0;
    const diff = currentCount - priorCount;
    // Assign to topicDrift using the same key type; avoid casting to never
    topicDrift[key] = diff / Math.max(currentTokens.length, 1);
  });

  // Compute confidence: degrade if transcripts are small
  let confidence = 1.0;
  if (currentTokens.length < 200) {
    confidence *= 0.7;
    warnings.push('Current transcript is short; metrics may be unstable.');
  }
  if (!priorTokens || priorTokens.length < 200) {
    confidence *= 0.7;
  }

  // Additional degrade if warnings exist
  if (warnings.length > 0) {
    confidence *= 0.8;
  }

  return {
    lexicalShift,
    hedgingChange,
    repetitionAnomaly,
    topicDrift,
    rationale: `Computed lexical shift ${lexicalShift.toFixed(3)}, hedging change ${hedgingChange.toFixed(3)} and repetition anomaly ${repetitionAnomaly.toFixed(3)}.`,
    confidence,
    state,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}