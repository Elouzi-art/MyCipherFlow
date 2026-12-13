/**
 * Unique id for recipe steps and saved recipes.
 * `crypto.randomUUID` only exists in secure contexts (HTTPS or localhost), so the
 * dev server opened over the LAN in plain HTTP falls back to `getRandomValues`,
 * which is available everywhere.
 */
export function createId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
