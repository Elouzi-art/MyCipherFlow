import {errorTrace} from './errors';
import {buildTokenTrace, TokenMapVisualizer, type TokenMapState} from './tokenMap';
import type {AlgorithmDefinition} from './types';

export type UrlParams = {decode: boolean};

function computeUrlTrace(input: string, params: UrlParams) {
  if (params.decode) {
    let finalOutput: string;
    try {
      finalOutput = decodeURIComponent(input);
    } catch {
      return errorTrace<TokenMapState>(
        'URL',
        'Input is not valid URL encoding: every % must be followed by two hex digits forming valid UTF-8.',
      );
    }
    // A run of %XX is decoded together (one accented char can take 2–4 bytes).
    const tokens = input.match(/(?:%[0-9A-Fa-f]{2})+|[\s\S]/gu) ?? [];
    return buildTokenTrace({
      caption: '%XX sequences → characters',
      mappings: tokens.map((t) => {
        const to = decodeURIComponent(t);
        return {
          from: t,
          to,
          note: t.startsWith('%') ? `bytes ${t.slice(1).split('%').join(' ')} (UTF-8) = '${to}'` : 'kept as is',
        };
      }),
      finalOutput,
      joiner: '',
      startTitle: 'Find the %XX escape sequences',
      startExplanation: 'Each %XX is one byte in hex; consecutive bytes are read together as UTF-8.',
      stepTitle: (m) => (m.from === m.to ? `Keep '${m.from}'` : `${m.from} → '${m.to}'`),
      stepExplanation: (m) => `${m.note}.`,
      doneTitle: 'URL decoding complete',
      doneExplanation: `Decoded into "${finalOutput}".`,
    });
  }

  const chars = Array.from(input); // code points, so emoji stay whole
  return buildTokenTrace({
    caption: 'Unsafe characters → %XX (their UTF-8 bytes in hex)',
    mappings: chars.map((ch) => {
      const to = encodeURIComponent(ch);
      return {
        from: ch,
        to,
        note: to === ch ? 'safe in a URL: kept as is' : `UTF-8 bytes ${to.slice(1).split('%').join(' ')}`,
      };
    }),
    finalOutput: encodeURIComponent(input),
    joiner: '',
    startTitle: 'Check each character',
    startExplanation:
      "Letters, digits and - _ . ! ~ * ' ( ) are safe. Everything else becomes %XX for each of its UTF-8 bytes.",
    stepTitle: (m) => (m.from === m.to ? `Keep '${m.from}'` : `'${m.from}' → ${m.to}`),
    stepExplanation: (m) => `${m.note}.`,
    doneTitle: 'URL encoding complete',
    doneExplanation: `Encoded ${chars.length} characters.`,
  });
}

export const urlAlgorithm: AlgorithmDefinition<TokenMapState, UrlParams> = {
  id: 'url-encode',
  name: 'URL Encode',
  category: 'Encoding',
  summary: 'Percent-encodes characters that are not safe in a URL (space → %20, é → %C3%A9), or decodes them.',
  animationPattern: 'Percent Escapes',
  complexity: 'O(n)',
  paramSchema: [{key: 'decode', label: 'Decode (%XX → Text)', type: 'boolean'}],
  defaultParams: {decode: false},
  invertParams: (params) => ({...params, decode: !params.decode}),
  computeTrace: computeUrlTrace,
  Visualizer: TokenMapVisualizer,
};
