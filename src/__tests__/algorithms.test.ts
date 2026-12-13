import {describe, expect, it} from 'vitest';
import {ALGORITHM_MAP, executePipeline} from '../algorithms/registry';
import type {RecipeStep} from '../algorithms/types';
import {sanitizeStoredRecipe} from '../recipeStorage';

const xor = ALGORITHM_MAP['xor-cipher'];
const b64 = ALGORITHM_MAP['base64-encode'];

function step(id: string, algorithmId: string, params: Record<string, any>, enabled = true): RecipeStep {
  return {instanceId: id, algorithmId, enabled, params};
}

const SAMPLES = ['', 'Hello World', 'é€', 'Ça va ? 🚀', 'A\tB\nC'];

describe('XOR (bug 1, 3, 4)', () => {
  it('works on UTF-8 bytes: every hex token is one byte', () => {
    const out = xor.computeTrace('é€', {key: 'K', hexOutput: true}).finalOutput;
    expect(out.split(' ')).toHaveLength(5); // é = 2 bytes, € = 3 bytes
    expect(out.split(' ').every((t) => /^[0-9A-F]{2}$/.test(t))).toBe(true);
  });

  it('shows exactly 8 bits per row, even for non-ASCII input or key', () => {
    const trace = xor.computeTrace('€', {key: 'ü', hexOutput: true});
    for (const frame of trace.frames) {
      if (frame.state.current) expect(frame.state.current.bits).toHaveLength(8);
    }
  });

  it.each(SAMPLES)('round-trips %j in hex and in text mode', (text) => {
    for (const hexOutput of [true, false]) {
      const enc = xor.computeTrace(text, {key: 'clé', hexOutput}).finalOutput;
      const dec = xor.computeTrace(enc, {key: 'clé', hexOutput, decode: true}).finalOutput;
      expect(dec).toBe(text);
    }
  });

  it('reports an empty key instead of silently using another key', () => {
    const trace = xor.computeTrace('abc', {key: '', hexOutput: true});
    expect(trace.finalOutput).toBe('');
    expect(trace.frames[0].state.errorMessage).toMatch(/key is empty/i);
  });

  it('reports invalid hex when decrypting', () => {
    const trace = xor.computeTrace('not hex', {key: 'K', hexOutput: true, decode: true});
    expect(trace.frames[0].state.errorMessage).toMatch(/not valid hex/i);
  });

  it('warns about non-printable bytes in text mode', () => {
    const trace = xor.computeTrace('Hi', {key: 'K', hexOutput: false});
    expect(trace.frames.at(-1)!.explanation).toMatch(/not printable/);
  });
});

describe('Base64 (bug 2)', () => {
  it('animation blocks match the real output for non-ASCII text', () => {
    const trace = b64.computeTrace('é', {decode: false});
    expect(trace.finalOutput).toBe('w6k=');
    const blocks = trace.frames.at(-1)!.state.blocks;
    expect(blocks.map((b: any) => b.encoded).join('')).toBe('w6k=');
  });

  it('blocks reproduce the output prefix for multi-byte text', () => {
    const text = 'Ça€';
    const trace = b64.computeTrace(text, {decode: false});
    const shown = trace.frames.at(-1)!.state.blocks.map((b: any) => b.encoded).join('');
    expect(trace.finalOutput.startsWith(shown)).toBe(true);
  });

  it.each(SAMPLES)('round-trips %j', (text) => {
    const enc = b64.computeTrace(text, {decode: false}).finalOutput;
    expect(b64.computeTrace(enc, {decode: true}).finalOutput).toBe(text);
  });

  it('decodes Base64 that contains line breaks', () => {
    expect(b64.computeTrace('SGVs\nbG8=', {decode: true}).finalOutput).toBe('Hello');
  });
});

describe('Pipeline', () => {
  const steps = [
    step('1', 'caesar-cipher', {shift: 3}),
    step('2', 'xor-cipher', {key: 'K', hexOutput: false}),
    step('3', 'base64-encode', {}),
    step('4', 'reverse-text', {swapCase: true}),
  ];

  it.each(SAMPLES)('decrypt mode undoes forward mode for %j', (text) => {
    const forward = executePipeline(text, steps).finalOutput;
    expect(executePipeline(forward, steps, true).finalOutput).toBe(text);
  });

  it('passes input through a disabled step without computing a trace (bug 7)', () => {
    const {executedSteps, finalOutput} = executePipeline('abc', [step('1', 'caesar-cipher', {shift: 1}, false)]);
    expect(finalOutput).toBe('abc');
    expect(executedSteps[0].bypassed).toBe(true);
    expect(executedSteps[0].trace.frames).toHaveLength(1);
  });
});

describe('Stored recipes (bug 6)', () => {
  it('keeps the enabled flag', () => {
    const r = sanitizeStoredRecipe({
      id: 'x',
      name: 'X',
      steps: [{algorithmId: 'caesar-cipher', params: {shift: 1}, enabled: false}],
    });
    expect(r?.steps[0].enabled).toBe(false);
  });

  it('defaults enabled to true for recipes saved by older versions', () => {
    const r = sanitizeStoredRecipe({id: 'x', name: 'X', steps: [{algorithmId: 'caesar-cipher'}]});
    expect(r?.steps[0].enabled).toBe(true);
  });

  it.each([null, 42, 'text', [], {}, {id: 1, name: 'X', steps: []}, {id: 'x', name: 'X', steps: 'oops'}])(
    'rejects corrupted entry %j',
    (value) => {
      expect(sanitizeStoredRecipe(value)).toBeNull();
    },
  );

  it('drops malformed steps but keeps valid ones', () => {
    const r = sanitizeStoredRecipe({
      id: 'x',
      name: 'X',
      steps: [null, {algorithmId: 3}, {algorithmId: 'reverse-text', params: 'bad'}],
    });
    expect(r?.steps).toEqual([{algorithmId: 'reverse-text', params: undefined, enabled: true}]);
  });
});
