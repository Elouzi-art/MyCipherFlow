import {CaesarVisualizer, computeCaesarTrace, type CaesarState} from './caesar';
import type {AlgorithmDefinition, VisualizerProps} from './types';

export type Rot13Params = Record<string, never>;

const ROT13_PARAMS = {shift: 13, decode: false};

/** ROT13 is a Caesar shift of 13: since 13 + 13 = 26, applying it twice gives back the text. */
function Rot13Visualizer(props: VisualizerProps<CaesarState, Rot13Params>) {
  return <CaesarVisualizer {...props} params={ROT13_PARAMS} />;
}

export const rot13Algorithm: AlgorithmDefinition<CaesarState, Rot13Params> = {
  id: 'rot13',
  name: 'ROT13',
  category: 'Cipher',
  summary: 'Caesar shift of 13. Because the alphabet has 26 letters, the same operation encrypts and decrypts.',
  animationPattern: 'Character Tape + Lookup Ruler',
  complexity: 'O(n)',
  paramSchema: [],
  defaultParams: {},
  invertParams: (params) => params,
  computeTrace: (input) => computeCaesarTrace(input, ROT13_PARAMS),
  Visualizer: Rot13Visualizer,
};
