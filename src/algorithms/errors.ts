import type {AlgorithmTrace} from './types';

/**
 * A one-frame trace for a step that cannot run. The stage and the step card show
 * `error`; the step outputs an empty string so the rest of the pipeline still runs.
 */
export function errorTrace<TState = null>(title: string, message: string, state?: TState): AlgorithmTrace<TState> {
  return {
    frames: [
      {
        title: `${title}: cannot run`,
        explanation: message,
        outputSoFar: '',
        state: (state ?? null) as TState,
      },
    ],
    finalOutput: '',
    error: message,
  };
}
