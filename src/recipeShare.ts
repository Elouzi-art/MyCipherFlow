import type {PresetRecipe} from './algorithms/types';
import {sanitizeStoredRecipe} from './recipeStorage';

/**
 * Sharing a workbench state as a link (app.html#recipe=...) or as a JSON file.
 * Everything read back goes through the same validation as saved recipes, so a
 * hand-edited or truncated link can never crash the app.
 */

export interface SharedRecipe {
  input: string;
  mode: 'forward' | 'decrypt';
  steps: PresetRecipe['steps'];
}

export const RECIPE_FILE_FORMAT = 'cipherflow-recipe';
const HASH_KEY = 'recipe=';

export function serializeRecipe(recipe: SharedRecipe): string {
  return JSON.stringify({format: RECIPE_FILE_FORMAT, version: 1, ...recipe}, null, 2);
}

/** Parses an exported JSON file. Returns null if it is not a CipherFlow recipe. */
export function parseRecipe(value: unknown): SharedRecipe | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const obj = value as Record<string, unknown>;
  if (obj.format !== undefined && obj.format !== RECIPE_FILE_FORMAT) return null;

  const sanitized = sanitizeStoredRecipe({
    id: 'shared',
    name: 'shared',
    steps: obj.steps,
    sampleInput: obj.input,
    mode: obj.mode,
  });
  if (!sanitized) return null;

  return {input: sanitized.sampleInput, mode: sanitized.mode ?? 'forward', steps: sanitized.steps};
}

export function parseRecipeJson(text: string): SharedRecipe | null {
  try {
    return parseRecipe(JSON.parse(text));
  } catch {
    return null;
  }
}

/** UTF-8 safe base64url (no +, / or = so the link needs no escaping). */
function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(data: string): string | null {
  try {
    const b64 = data.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder('utf-8', {fatal: true}).decode(bytes);
  } catch {
    return null;
  }
}

/** Builds the "#recipe=..." fragment. The fragment is never sent to the server. */
export function recipeToHash(recipe: SharedRecipe): string {
  const compact = {
    i: recipe.input,
    m: recipe.mode === 'decrypt' ? 1 : 0,
    s: recipe.steps.map((s) => [s.algorithmId, s.params ?? {}, s.enabled === false ? 0 : 1]),
  };
  return `#${HASH_KEY}${toBase64Url(JSON.stringify(compact))}`;
}

/** Reads a "#recipe=..." fragment. Returns null if there is none or it is invalid. */
export function recipeFromHash(hash: string): SharedRecipe | null {
  const raw = hash.replace(/^#/, '');
  if (!raw.startsWith(HASH_KEY)) return null;
  const json = fromBase64Url(raw.slice(HASH_KEY.length));
  if (json === null) return null;

  try {
    const compact: unknown = JSON.parse(json);
    if (typeof compact !== 'object' || compact === null) return null;
    const {i, m, s} = compact as {i?: unknown; m?: unknown; s?: unknown};
    if (!Array.isArray(s)) return null;
    return parseRecipe({
      input: i,
      mode: m === 1 ? 'decrypt' : 'forward',
      steps: s.map((step: unknown) =>
        Array.isArray(step) ? {algorithmId: step[0], params: step[1], enabled: step[2] !== 0} : null,
      ),
    });
  } catch {
    return null;
  }
}
