/*
 * Core domain types and utilities for CallSignal
 */
export enum State {
  /** Unknown state – processing has not been attempted. */
  UNKNOWN = 'UNKNOWN',
  /** Data is not available (e.g. missing audio). */
  NOT_AVAILABLE = 'NOT_AVAILABLE',
  /** Result is present but confidence is low; treat cautiously. */
  LOW_CONFIDENCE = 'LOW_CONFIDENCE',
  /** Manual review is recommended; conflicting or missing data. */
  MANUAL_REVIEW = 'MANUAL_REVIEW',
  /** Processing succeeded with acceptable confidence. */
  OK = 'OK',
}

/**
 * Standard wrapper returned by providers.  Carries metadata, confidence and warnings.
 */
export interface ProviderResult<T> {
  data: T | null;
  source: string;
  providerTimestamp: string;
  receivedTimestamp: string;
  confidence: number;
  state: State;
  warnings?: string[];
  version: string;
  missingReason?: string;
}

/**
 * Representation of an earnings call input.  Minimal fields for this reference implementation.
 */
export interface CallInput {
  /** Unique identifier, e.g. "AAPL_2025Q1" */
  id: string;
  /** Stock ticker */
  ticker: string;
  /** Quarter identifier, e.g. "2025Q1" */
  quarter: string;
  /** Current quarter transcript text */
  transcript: string;
  /** Prior quarter transcript text (optional) */
  priorTranscript?: string;
  /** Mapping of peer tickers to transcripts (optional) */
  peers?: Record<string, string>;
  /** Price reaction as a percentage change (call day to next day).  Positive values reflect price increase. */
  priceReaction?: number;
}

/**
 * Derived metrics for transcript analysis.
 */
export interface TranscriptAnalysisArtefact {
  lexicalShift: number;
  hedgingChange: number;
  repetitionAnomaly: number;
  topicDrift: Record<string, number>;
  rationale: string;
  confidence: number;
  state: State;
  warnings?: string[];
}

/** Audio analysis artefact.  In this reference implementation audio metrics are stubbed. */
export interface AudioCueAnalysisArtefact {
  cadenceChange: number;
  emphasisAnomaly: number;
  disfluency: number;
  rationale: string;
  confidence: number;
  state: State;
  warnings?: string[];
}

/** Prior quarter comparison artefact. */
export interface ComparisonArtefact {
  guidanceSpecificityChange: number;
  marketNarrativeMismatch: boolean;
  rationale: string;
  confidence: number;
  state: State;
  warnings?: string[];
}

/** Peer context analysis artefact. */
export interface PeerContextArtefact {
  peerDrift: number;
  rationale: string;
  confidence: number;
  state: State;
  warnings?: string[];
}

/** Sceptic artefact evaluating other agents. */
export interface ScepticArtefact {
  downgraded: boolean;
  rationale: string;
  recommendedState: State;
  warnings?: string[];
}

/** Combined artefacts for a call. */
export interface CallArtefacts {
  transcript?: TranscriptAnalysisArtefact;
  audio?: AudioCueAnalysisArtefact;
  comparison?: ComparisonArtefact;
  peerContext?: PeerContextArtefact;
  sceptic?: ScepticArtefact;
}

/** Board item summarising a call for ranking. */
export interface CallBoardItem {
  id: string;
  ticker: string;
  quarter: string;
  score: number;
  confidence: number;
  category: string;
  summary: string;
}

/** Workflow result containing board and memo map. */
export interface WorkflowResult {
  board: CallBoardItem[];
  artefacts: Record<string, CallArtefacts>;
}