import {byteLabel, bytesToBinaryString, bytesToHex, parseHex, toHex2, utf8DecodeStrict, utf8Encode} from './bytes';
import {errorTrace} from './errors';
import {buildTokenTrace, TokenMapVisualizer, type TokenMapState} from './tokenMap';
import type {AlgorithmDefinition} from './types';

export type HexParams = {decode: boolean};

function computeHexTrace(input: string, params: HexParams) {
  if (params.decode) {
    const bytes = input.trim() ? parseHex(input) : new Uint8Array();
    if (bytes === null) {
      return errorTrace<TokenMapState>('Hex', 'Input is not valid hex. Expected bytes like "48 65 6C" or "48656C".');
    }
    const finalOutput = utf8DecodeStrict(bytes) ?? bytesToBinaryString(bytes);
    return buildTokenTrace({
      caption: 'Hex pairs → bytes (then read as UTF-8 text)',
      mappings: Array.from(bytes, (b) => ({from: toHex2(b), to: byteLabel(b), note: `0x${toHex2(b)} = ${b}`})),
      finalOutput,
      joiner: ' ',
      startTitle: 'Read two hex digits per byte',
      startExplanation: 'Each pair of hex digits (0–9, A–F) is one byte: 16 × first digit + second digit.',
      stepTitle: (m) => `Hex ${m.from} → byte ${m.to}`,
      stepExplanation: (m) => `${m.note}.`,
      doneTitle: 'Hex decoding complete',
      doneExplanation: `Decoded ${bytes.length} bytes into "${finalOutput}".`,
    });
  }

  const bytes = utf8Encode(input);
  return buildTokenTrace({
    caption: 'UTF-8 bytes → two hex digits each',
    mappings: Array.from(bytes, (b) => ({
      from: byteLabel(b),
      to: toHex2(b),
      note: `${b} = ${Math.floor(b / 16)} × 16 + ${b % 16}`,
    })),
    finalOutput: bytesToHex(bytes),
    joiner: ' ',
    startTitle: 'Convert text to UTF-8 bytes',
    startExplanation: 'Each byte (0–255) is written as two base-16 digits (00–FF).',
    stepTitle: (m) => `Byte ${m.from} → ${m.to}`,
    stepExplanation: (m) => `${m.note} → ${m.to}.`,
    doneTitle: 'Hex encoding complete',
    doneExplanation: `Encoded ${bytes.length} bytes.`,
  });
}

export const hexAlgorithm: AlgorithmDefinition<TokenMapState, HexParams> = {
  id: 'hex-encode',
  name: 'Hex',
  category: 'Encoding',
  summary: 'Writes each byte of the text as two hexadecimal digits (00–FF), or decodes them back.',
  animationPattern: 'Byte → Hex Pair',
  complexity: 'O(n)',
  paramSchema: [{key: 'decode', label: 'Decode (Hex → Text)', type: 'boolean'}],
  defaultParams: {decode: false},
  invertParams: (params) => ({...params, decode: !params.decode}),
  computeTrace: computeHexTrace,
  Visualizer: TokenMapVisualizer,
};
