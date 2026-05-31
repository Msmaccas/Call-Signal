import fs from 'fs';
import { ProviderResult, State } from '@callsignal/core';

/** Transcript provider interface. */
export interface TranscriptProvider {
  getTranscript(id: string, filePath: string): ProviderResult<string>;
}

/**
 * Read a transcript from a local file.  If the file does not exist or cannot
 * be read, returns a ProviderResult with state NOT_AVAILABLE.
 */
export function fileTranscriptProvider(id: string, filePath: string): ProviderResult<string> {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return {
      data,
      source: 'file',
      providerTimestamp: new Date().toISOString(),
      receivedTimestamp: new Date().toISOString(),
      confidence: 1.0,
      state: State.OK,
      version: '1',
    };
  } catch (err) {
    return {
      data: null,
      source: 'file',
      providerTimestamp: new Date().toISOString(),
      receivedTimestamp: new Date().toISOString(),
      confidence: 0,
      state: State.NOT_AVAILABLE,
      version: '1',
      missingReason: (err as Error).message,
    };
  }
}