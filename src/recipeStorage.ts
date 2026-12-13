import type {AlgorithmParams, PresetRecipe} from './algorithms/types';

export const SAVED_RECIPES_KEY = 'cipherflow_saved_recipes_v1';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Keeps only string / finite number / boolean values; returns undefined if nothing is left. */
function sanitizeParams(value: unknown): AlgorithmParams | undefined {
  if (!isPlainObject(value)) return undefined;
  const params: AlgorithmParams = {};
  for (const [key, v] of Object.entries(value)) {
    if (typeof v === 'string' || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) {
      params[key] = v;
    }
  }
  return Object.keys(params).length > 0 ? params : undefined;
}

/**
 * Validates one recipe read from localStorage. Returns null if it is unusable,
 * so corrupted or outdated data can never crash the workbench.
 */
export function sanitizeStoredRecipe(value: unknown): PresetRecipe | null {
  if (!isPlainObject(value)) return null;
  if (typeof value.id !== 'string' || typeof value.name !== 'string' || !Array.isArray(value.steps)) {
    return null;
  }

  const steps: PresetRecipe['steps'] = value.steps
    .filter(
      (s: unknown): s is Record<string, unknown> & {algorithmId: string} =>
        isPlainObject(s) && typeof s.algorithmId === 'string',
    )
    .map((s) => ({
      algorithmId: s.algorithmId,
      params: sanitizeParams(s.params),
      enabled: typeof s.enabled === 'boolean' ? s.enabled : true,
    }));

  return {
    id: value.id,
    name: value.name,
    description: typeof value.description === 'string' ? value.description : '',
    sampleInput: typeof value.sampleInput === 'string' ? value.sampleInput : '',
    mode: value.mode === 'decrypt' ? 'decrypt' : 'forward',
    isCustom: true,
    createdAt: typeof value.createdAt === 'string' ? value.createdAt : undefined,
    steps,
  };
}

export function loadStoredRecipes(): PresetRecipe[] {
  try {
    const raw = window.localStorage.getItem(SAVED_RECIPES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(sanitizeStoredRecipe).filter((r): r is PresetRecipe => r !== null);
  } catch {
    return [];
  }
}
