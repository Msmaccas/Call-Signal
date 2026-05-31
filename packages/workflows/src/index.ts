import {
  CallInput,
  WorkflowResult,
  CallBoardItem,
  CallArtefacts,
  State,
} from '@callsignal/core';
import {
  analyzeTranscript,
  analyzeAudio,
  comparePrior,
  analyzePeerContext,
  runSceptic,
} from '@callsignal/agents';

/**
 * Run the full multi‑agent workflow on a list of calls.  Returns a board of ranked calls
 * and a mapping of call IDs to artefacts.
 */
export async function runWorkflow(calls: CallInput[]): Promise<WorkflowResult> {
  const board: CallBoardItem[] = [];
  const artefactsMap: Record<string, CallArtefacts> = {};
  for (const call of calls) {
    // Run each agent
    const transcript = analyzeTranscript(call);
    const audio = analyzeAudio(call);
    const comparison = comparePrior(call);
    const peerContext = analyzePeerContext(call);
    // Gather artefacts
    const artefacts: CallArtefacts = {
      transcript,
      audio,
      comparison,
      peerContext,
    };
    // Run sceptic
    const sceptic = runSceptic(artefacts);
    artefacts.sceptic = sceptic;
    // Compute aggregate score
    let score = 0;
    let confidence = 1;
    // Lexical shift and hedging change may be undefined if transcript agent degraded
    if (transcript) {
      score += 0.5 * transcript.lexicalShift;
      score += 0.3 * Math.abs(transcript.hedgingChange);
      score += 0.1 * transcript.repetitionAnomaly;
      // Topic drift magnitude: sum absolute differences across topics.  Cast values to number[]
      const topicValues = Object.values(transcript.topicDrift) as number[];
      const topicMagnitude = topicValues.reduce((acc: number, v: number) => acc + Math.abs(v), 0);
      score += 0.1 * topicMagnitude;
      confidence = Math.min(confidence, transcript.confidence);
    }
    if (comparison) {
      score += 0.2 * Math.abs(comparison.guidanceSpecificityChange);
      confidence = Math.min(confidence, comparison.confidence);
    }
    if (peerContext) {
      // smaller peer drift reduces score (idiosyncratic drift is more important)
      score += 0.1 * peerContext.peerDrift;
      confidence = Math.min(confidence, peerContext.confidence);
    }
    // degrade based on sceptic recommendation
    if (sceptic && sceptic.recommendedState !== State.OK) {
      score *= 0.5;
      confidence *= 0.7;
    }
    // Determine category
    let category = 'minor change';
    if (transcript) {
      const ls = transcript.lexicalShift;
      const hedge = Math.abs(transcript.hedgingChange);
      if (ls > 0.3 && hedge < 0.05) category = 'hard narrative change with boring tone';
      else if (hedge > 0.15 && ls < 0.2) category = 'tone drift without narrative support';
      else if (ls > 0.3 && hedge > 0.05) category = 'strong narrative change';
    }
    // Create board item
    const item: CallBoardItem = {
      id: call.id,
      ticker: call.ticker,
      quarter: call.quarter,
      score,
      confidence,
      category,
      summary: transcript
        ? `Lexical shift ${(transcript.lexicalShift * 100).toFixed(1)}%, hedging change ${(transcript.hedgingChange * 100).toFixed(1)}%.`
        : 'No transcript analysis available.',
    };
    board.push(item);
    artefactsMap[call.id] = artefacts;
  }
  // Sort board by descending score
  board.sort((a, b) => b.score - a.score);
  return { board, artefacts: artefactsMap };
}