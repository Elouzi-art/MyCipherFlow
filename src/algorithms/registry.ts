import {atbashAlgorithm} from './atbash';
import {base64Algorithm} from './base64';
import {binaryAlgorithm} from './binary';
import {caesarAlgorithm} from './caesar';
import {errorTrace} from './errors';
import {hexAlgorithm} from './hex';
import {reverseAlgorithm} from './reverse';
import {rot13Algorithm} from './rot13';
import {sha256Algorithm} from './sha256';
import type {AlgorithmTrace, AnyAlgorithm, ExecutedStep, PresetRecipe, RecipeStep} from './types';
import {urlAlgorithm} from './url';
import {vigenereAlgorithm} from './vigenere';
import {xorAlgorithm} from './xor';

/**
 * CENTRAL ALGORITHM REGISTRY
 * --------------------------
 * To plug a new algorithm into the workbench:
 * 1. Create a file in `src/algorithms/` exporting an `AlgorithmDefinition`.
 * 2. Import it above and add it to the `ALGORITHMS` array below.
 * The Add Operation popup, recipe pipeline, parameter controls, and
 * animation stage will automatically pick it up.
 */
export const ALGORITHMS: AnyAlgorithm[] = [
  // Ciphers
  caesarAlgorithm,
  rot13Algorithm,
  vigenereAlgorithm,
  atbashAlgorithm,
  // Encodings
  base64Algorithm,
  hexAlgorithm,
  binaryAlgorithm,
  urlAlgorithm,
  // Bitwise, text, hash
  xorAlgorithm,
  reverseAlgorithm,
  sha256Algorithm,
];

export const ALGORITHM_MAP: Record<string, AnyAlgorithm> = Object.fromEntries(
  ALGORITHMS.map((algo) => [algo.id, algo]),
);

export const PRESET_RECIPES: PresetRecipe[] = [
  {
    id: 'secret-envelope',
    name: 'Caesar + Base64',
    description: 'Shift letters by +3, then encode the shifted text into Base64.',
    sampleInput: 'HELLO LAB',
    mode: 'forward',
    steps: [
      {algorithmId: 'caesar-cipher', params: {shift: 3, decode: false}},
      {algorithmId: 'base64-encode', params: {decode: false}},
    ],
  },
  {
    id: 'obfuscate-xor',
    name: 'Reverse + XOR',
    description: 'Reverse the text with case swap, then XOR bytes with key "CS".',
    sampleInput: 'Packet42',
    mode: 'forward',
    steps: [
      {algorithmId: 'reverse-text', params: {swapCase: true}},
      {algorithmId: 'xor-cipher', params: {key: 'CS', hexOutput: true, decode: false}},
    ],
  },
  {
    id: 'caesar-roundtrip',
    name: 'Caesar + Reverse',
    description: 'Shift characters by +5 and reverse the output order.',
    sampleInput: 'CIPHER',
    mode: 'forward',
    steps: [
      {algorithmId: 'caesar-cipher', params: {shift: 5, decode: false}},
      {algorithmId: 'reverse-text', params: {swapCase: false}},
    ],
  },
];

export function executePipeline(
  initialInput: string,
  recipeSteps: RecipeStep[],
  isDecryptMode = false,
): {
  executedSteps: ExecutedStep[];
  finalOutput: string;
} {
  let currentText = initialInput;
  const executedSteps: ExecutedStep[] = [];
  const orderedSteps = isDecryptMode ? [...recipeSteps].reverse() : recipeSteps;

  for (const step of orderedSteps) {
    const algorithm = ALGORITHM_MAP[step.algorithmId];
    if (!algorithm) continue;

    // Merge over the defaults so every algorithm gets all the params its type declares,
    // even for steps saved before a parameter existed.
    const params = {...algorithm.defaultParams, ...step.params};
    const effectiveParams = isDecryptMode && algorithm.invertParams ? algorithm.invertParams(params) : params;

    if (!step.enabled) {
      // No trace is computed for a disabled step: the stage shows a "bypassed" placeholder.
      executedSteps.push({
        step,
        effectiveParams,
        isInverted: isDecryptMode,
        bypassed: true,
        algorithm,
        input: currentText,
        trace: {
          frames: [
            {
              title: `${algorithm.name} bypassed`,
              explanation: 'This step is currently disabled; input passes straight through unchanged.',
              outputSoFar: currentText,
              state: null,
            },
          ],
          finalOutput: currentText,
        },
        output: currentText,
      });
      continue;
    }

    const trace: AlgorithmTrace =
      isDecryptMode && algorithm.irreversible
        ? errorTrace(
            algorithm.name,
            `${algorithm.name} is a one-way operation: its output cannot be turned back into the input. Remove or disable this step to decrypt.`,
          )
        : algorithm.computeTrace(currentText, effectiveParams);
    executedSteps.push({
      step,
      effectiveParams,
      isInverted: isDecryptMode,
      bypassed: false,
      algorithm,
      input: currentText,
      trace,
      output: trace.finalOutput,
      error: trace.error,
    });
    currentText = trace.finalOutput;
  }

  return {
    executedSteps,
    finalOutput: currentText,
  };
}
