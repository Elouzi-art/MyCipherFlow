import {errorTrace} from './errors';
import {buildTokenTrace, TokenMapVisualizer, type TokenMapState} from './tokenMap';
import type {AlgorithmDefinition} from './types';

export type VigenereParams = {key: string; decode: boolean};

function letterIndex(ch: string): {index: number; base: number} | null {
  const code = ch.charCodeAt(0);
  if (code >= 65 && code <= 90) return {index: code - 65, base: 65};
  if (code >= 97 && code <= 122) return {index: code - 97, base: 97};
  return null;
}

function computeVigenereTrace(input: string, params: VigenereParams) {
  const {decode} = params;
  // Only the letters of the key matter: "Clé 1" -> "CL" is not what users expect,
  // so non A–Z characters (accents, digits, spaces) are ignored.
  const shifts = Array.from(params.key)
    .map(letterIndex)
    .filter((l): l is NonNullable<typeof l> => l !== null)
    .map((l) => l.index);
  const keyLetters = shifts.map((s) => String.fromCharCode(65 + s)).join('');

  if (shifts.length === 0) {
    return errorTrace<TokenMapState>('Vigenère', 'The Vigenère key must contain at least one letter A–Z.');
  }

  let k = 0;
  const mappings = Array.from(input, (ch) => {
    const letter = letterIndex(ch);
    if (!letter) return {from: ch, to: ch, note: 'not a letter: unchanged, key does not advance'};
    const shift = shifts[k % shifts.length];
    const keyChar = keyLetters[k % shifts.length];
    k++;
    const outIdx = (((letter.index + (decode ? -shift : shift)) % 26) + 26) % 26;
    return {
      from: ch,
      to: String.fromCharCode(letter.base + outIdx),
      note: `${letter.index} ${decode ? '−' : '+'} ${keyChar}(${shift}) mod 26 = ${outIdx}`,
    };
  });
  const finalOutput = mappings.map((m) => m.to).join('');

  return buildTokenTrace({
    caption: `Key "${keyLetters}" repeated over the letters (${decode ? 'subtract' : 'add'} each key letter)`,
    mappings,
    finalOutput,
    joiner: '',
    startTitle: `Repeat key "${keyLetters}" over the text`,
    startExplanation: `Each letter is shifted by the matching key letter (A = 0, B = 1, … Z = 25). The key advances only on letters.`,
    stepTitle: (m) => (m.from === m.to && !letterIndex(m.from) ? `Keep '${m.from}'` : `Shift '${m.from}' to '${m.to}'`),
    stepExplanation: (m) => `${m.note}.`,
    doneTitle: `Vigenère ${decode ? 'decryption' : 'encryption'} complete`,
    doneExplanation: `Processed ${input.length} characters with key "${keyLetters}".`,
  });
}

export const vigenereAlgorithm: AlgorithmDefinition<TokenMapState, VigenereParams> = {
  id: 'vigenere-cipher',
  name: 'Vigenère Cipher',
  category: 'Cipher',
  summary: 'Shifts each letter by the matching letter of a repeating keyword: a Caesar cipher whose shift changes.',
  animationPattern: 'Repeating Key Tape',
  complexity: 'O(n)',
  paramSchema: [
    {key: 'key', label: 'Key (letters)', type: 'text', placeholder: 'LEMON'},
    {key: 'decode', label: 'Decrypt', type: 'boolean'},
  ],
  defaultParams: {key: 'LEMON', decode: false},
  invertParams: (params) => ({...params, decode: !params.decode}),
  computeTrace: computeVigenereTrace,
  Visualizer: TokenMapVisualizer,
};
