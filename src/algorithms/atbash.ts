import {buildTokenTrace, TokenMapVisualizer, type TokenMapState} from './tokenMap';
import type {AlgorithmDefinition} from './types';

export type AtbashParams = Record<string, never>;

/** Mirrors a letter in the alphabet: A↔Z, B↔Y... Other characters are unchanged. */
function atbashChar(ch: string): {out: string; note?: string} {
  const code = ch.charCodeAt(0);
  for (const base of [65, 97]) {
    if (code >= base && code < base + 26) {
      const idx = code - base;
      const out = String.fromCharCode(base + 25 - idx);
      return {out, note: `position ${idx} ↔ 25 − ${idx} = ${25 - idx}`};
    }
  }
  return {out: ch};
}

function computeAtbashTrace(input: string) {
  const mappings = Array.from(input, (ch) => {
    const {out, note} = atbashChar(ch);
    return {from: ch, to: out, note: note ?? 'not a letter: unchanged'};
  });
  const finalOutput = mappings.map((m) => m.to).join('');

  return buildTokenTrace({
    caption: 'Each letter is replaced by its mirror in the alphabet (A↔Z, B↔Y, …)',
    mappings,
    finalOutput,
    joiner: '',
    startTitle: 'Fold the alphabet in half',
    startExplanation:
      'Atbash pairs the alphabet with its reverse: A↔Z, B↔Y, C↔X… Applying it twice gives back the input.',
    stepTitle: (m) => (m.from === m.to ? `Keep '${m.from}'` : `Mirror '${m.from}' to '${m.to}'`),
    stepExplanation: (m) => (m.note === 'not a letter: unchanged' ? `'${m.from}' is not a letter.` : `${m.note}.`),
    doneTitle: 'Atbash complete',
    doneExplanation: `Mirrored ${input.length} characters.`,
  });
}

export const atbashAlgorithm: AlgorithmDefinition<TokenMapState, AtbashParams> = {
  id: 'atbash',
  name: 'Atbash',
  category: 'Cipher',
  summary: 'Replaces each letter with its mirror in the alphabet (A↔Z). Applying it twice restores the text.',
  animationPattern: 'Mirror Alphabet',
  complexity: 'O(n)',
  paramSchema: [],
  defaultParams: {},
  invertParams: (params) => params,
  computeTrace: computeAtbashTrace,
  Visualizer: TokenMapVisualizer,
};
