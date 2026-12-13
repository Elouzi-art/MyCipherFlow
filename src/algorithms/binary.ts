import {byteLabel, bytesToBinaryString, utf8DecodeStrict, utf8Encode} from './bytes';
import {errorTrace} from './errors';
import {buildTokenTrace, TokenMapVisualizer, type TokenMapState} from './tokenMap';
import type {AlgorithmDefinition} from './types';

export type BinaryParams = {decode: boolean};

function toBits(b: number): string {
  return b.toString(2).padStart(8, '0');
}

/** Parses "01001000 01101001" or "0100100001101001". Returns null if invalid. */
function parseBinary(text: string): Uint8Array | null {
  const compact = text.replace(/\s+/g, '');
  if (!/^[01]*$/.test(compact) || compact.length % 8 !== 0) return null;
  const bytes = new Uint8Array(compact.length / 8);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(compact.slice(i * 8, i * 8 + 8), 2);
  return bytes;
}

function placeValues(b: number): string {
  const parts = [128, 64, 32, 16, 8, 4, 2, 1].filter((v) => b & v);
  return parts.length ? parts.join(' + ') : '0';
}

function computeBinaryTrace(input: string, params: BinaryParams) {
  if (params.decode) {
    const bytes = parseBinary(input);
    if (bytes === null) {
      return errorTrace<TokenMapState>(
        'Binary',
        'Input is not valid binary. Expected groups of 8 bits like "01001000".',
      );
    }
    const finalOutput = utf8DecodeStrict(bytes) ?? bytesToBinaryString(bytes);
    return buildTokenTrace({
      caption: '8 bits → one byte (then read as UTF-8 text)',
      mappings: Array.from(bytes, (b) => ({from: toBits(b), to: byteLabel(b), note: `${placeValues(b)} = ${b}`})),
      finalOutput,
      joiner: ' ',
      startTitle: 'Read 8 bits per byte',
      startExplanation: 'Each bit has a place value: 128, 64, 32, 16, 8, 4, 2, 1. Add the values of the 1 bits.',
      stepTitle: (m) => `${m.from} → ${m.to}`,
      stepExplanation: (m) => `${m.note}.`,
      doneTitle: 'Binary decoding complete',
      doneExplanation: `Decoded ${bytes.length} bytes into "${finalOutput}".`,
    });
  }

  const bytes = utf8Encode(input);
  return buildTokenTrace({
    caption: 'UTF-8 bytes → 8 bits each',
    mappings: Array.from(bytes, (b) => ({from: byteLabel(b), to: toBits(b), note: `${b} = ${placeValues(b)}`})),
    finalOutput: Array.from(bytes, toBits).join(' '),
    joiner: ' ',
    startTitle: 'Convert text to UTF-8 bytes',
    startExplanation: 'Each byte (0–255) is written in base 2 with 8 digits.',
    stepTitle: (m) => `Byte ${m.from} → ${m.to}`,
    stepExplanation: (m) => `${m.note}.`,
    doneTitle: 'Binary encoding complete',
    doneExplanation: `Encoded ${bytes.length} bytes.`,
  });
}

export const binaryAlgorithm: AlgorithmDefinition<TokenMapState, BinaryParams> = {
  id: 'binary-encode',
  name: 'Binary',
  category: 'Encoding',
  summary: 'Writes each byte of the text as 8 bits (base 2), or decodes them back.',
  animationPattern: 'Byte → 8 Bits',
  complexity: 'O(n)',
  paramSchema: [{key: 'decode', label: 'Decode (Binary → Text)', type: 'boolean'}],
  defaultParams: {decode: false},
  invertParams: (params) => ({...params, decode: !params.decode}),
  computeTrace: computeBinaryTrace,
  Visualizer: TokenMapVisualizer,
};
