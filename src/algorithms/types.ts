import type {ComponentType} from 'react';

export type AlgorithmCategory = 'Cipher' | 'Encoding' | 'Bitwise' | 'Text' | 'Hash';

/** A value an operation parameter can hold (number input, text input or checkbox). */
export type ParamValue = string | number | boolean;

/** Parameters of one operation, e.g. `{shift: 3, decode: false}` for Caesar. */
export type AlgorithmParams = Record<string, ParamValue>;

export interface ParamField<TParams extends AlgorithmParams = AlgorithmParams> {
  key: keyof TParams & string;
  label: string;
  type: 'number' | 'text' | 'boolean';
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  placeholder?: string;
}

export interface AnimationFrame<TState = unknown> {
  /** Short title shown in the playback bar (e.g., "Shift character 'H'") */
  title: string;
  /** Plain-language explanation of what happens during this step */
  explanation: string;
  /** Intermediate transformed string up to this step */
  outputSoFar: string;
  /** Algorithm-specific snapshot rendered by the Visualizer component */
  state: TState;
}

export interface AlgorithmTrace<TState = unknown> {
  frames: AnimationFrame<TState>[];
  finalOutput: string;
  /** Set when the step cannot run (invalid input, empty key...). Shown on the step card and the stage. */
  error?: string;
}

export interface VisualizerProps<TState = unknown, TParams extends AlgorithmParams = AlgorithmParams> {
  frame: AnimationFrame<TState>;
  frameIndex: number;
  totalFrames: number;
  input: string;
  params: TParams;
}

export interface AlgorithmDefinition<TState = unknown, TParams extends AlgorithmParams = AlgorithmParams> {
  id: string;
  name: string;
  category: AlgorithmCategory;
  summary: string;
  /** Short pattern tag explaining what animation technique this module demonstrates */
  animationPattern: string;
  complexity: string;
  paramSchema: ParamField<TParams>[];
  defaultParams: TParams;
  /** Pure function: takes input text + params and returns step-by-step frames + final output */
  computeTrace: (input: string, params: TParams) => AlgorithmTrace<TState>;
  /** Optional function returning inverted params when running a recipe in Decrypt mode */
  invertParams?: (params: TParams) => TParams;
  /** One-way operation (e.g. a hash): it fails with an explanation in Decrypt mode. */
  irreversible?: boolean;
  /** React component rendering a single frame using motion/react */
  Visualizer: ComponentType<VisualizerProps<TState, TParams>>;
}

/**
 * An algorithm of any state/params type, as stored in the registry.
 * The registry always calls an algorithm with params merged over its own
 * `defaultParams`, so each algorithm receives the params type it declares.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyAlgorithm = AlgorithmDefinition<any, any>;

export interface RecipeStep {
  instanceId: string;
  algorithmId: string;
  enabled: boolean;
  params: AlgorithmParams;
}

export interface ExecutedStep {
  step: RecipeStep;
  effectiveParams: AlgorithmParams;
  isInverted: boolean;
  /** True when the step is disabled: its input passes through unchanged and no trace is computed. */
  bypassed: boolean;
  algorithm: AnyAlgorithm;
  input: string;
  trace: AlgorithmTrace;
  output: string;
  /** Error message of this step, if it could not run. */
  error?: string;
}

export interface PresetRecipe {
  id: string;
  name: string;
  description: string;
  sampleInput: string;
  mode?: 'forward' | 'decrypt';
  isCustom?: boolean;
  createdAt?: string;
  steps: Array<{
    algorithmId: string;
    params?: AlgorithmParams;
    /** Defaults to true when missing (older saved recipes). */
    enabled?: boolean;
  }>;
}
