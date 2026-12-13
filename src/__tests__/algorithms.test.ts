import {describe, expect, it} from 'vitest';
import {ALGORITHM_MAP, ALGORITHMS, executePipeline} from '../algorithms/registry';
import {createHash} from 'node:crypto';
import {sha256Hex} from '../algorithms/sha256';
import {createId} from '../id';
import {parseRecipeJson, recipeFromHash, recipeToHash, serializeRecipe, type SharedRecipe} from '../recipeShare';
import type {AlgorithmParams, RecipeStep} from '../algorithms/types';
import {sanitizeStoredRecipe} from '../recipeStorage';

const xor = ALGORITHM_MAP['xor-cipher'];
const b64 = ALGORITHM_MAP['base64-encode'];

/** The Base64 output shown by the animation: its blocks put together. */
function animatedBase64(text: string): string {
  const blocks: Array<{encoded: string}> = b64.computeTrace(text, {decode: false}).frames.at(-1)!.state.blocks;
  return blocks.map((b) => b.encoded).join('');
}

function step(id: string, algorithmId: string, params: AlgorithmParams, enabled = true): RecipeStep {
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
    expect(b64.computeTrace('é', {decode: false}).finalOutput).toBe('w6k=');
    expect(animatedBase64('é')).toBe('w6k=');
  });

  it('blocks reproduce the output prefix for multi-byte text', () => {
    const text = 'Ça€';
    expect(b64.computeTrace(text, {decode: false}).finalOutput.startsWith(animatedBase64(text))).toBe(true);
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

describe('Every algorithm', () => {
  // Hashes are excluded: the hash of an empty input is a well-defined value.
  it.each(ALGORITHMS.filter((a) => !a.irreversible).map((a) => [a.id, a] as const))(
    '%s returns empty output for empty input',
    (_id, algo) => {
      const trace = algo.computeTrace('', algo.defaultParams);
      expect(trace.finalOutput).toBe('');
      expect(trace.frames.length).toBeGreaterThan(0);
    },
  );

  it.each(ALGORITHMS.filter((a) => a.invertParams).map((a) => [a.id, a] as const))(
    '%s: decode(encode(x)) === x with its default params',
    (_id, algo) => {
      for (const text of SAMPLES) {
        const enc = algo.computeTrace(text, algo.defaultParams).finalOutput;
        const dec = algo.computeTrace(enc, algo.invertParams!(algo.defaultParams)).finalOutput;
        expect(dec).toBe(text);
      }
    },
  );
});

describe('Caesar', () => {
  const caesar = ALGORITHM_MAP['caesar-cipher'];

  it('shifts letters and keeps everything else', () => {
    expect(caesar.computeTrace('Hello, World!', {shift: 3, decode: false}).finalOutput).toBe('Khoor, Zruog!');
  });

  it.each([-25, -1, 0, 1, 13, 25])('round-trips with shift %i', (shift) => {
    for (const text of SAMPLES) {
      const enc = caesar.computeTrace(text, {shift, decode: false}).finalOutput;
      expect(caesar.computeTrace(enc, {shift, decode: true}).finalOutput).toBe(text);
    }
  });

  it('treats a NaN shift as 0 instead of producing garbage', () => {
    expect(caesar.computeTrace('ABC', {shift: Number.NaN, decode: false}).finalOutput).toBe('ABC');
  });
});

describe('Reverse', () => {
  const reverse = ALGORITHM_MAP['reverse-text'];

  it('reverses and optionally swaps case', () => {
    expect(reverse.computeTrace('AbC', {swapCase: false}).finalOutput).toBe('CbA');
    expect(reverse.computeTrace('AbC', {swapCase: true}).finalOutput).toBe('cBa');
  });

  it.each([true, false])('is its own inverse (swapCase=%s)', (swapCase) => {
    for (const text of ['', 'Hello World', 'A\tB\nC']) {
      const once = reverse.computeTrace(text, {swapCase}).finalOutput;
      expect(reverse.computeTrace(once, {swapCase}).finalOutput).toBe(text);
    }
  });
});

describe('Pipeline params', () => {
  it('fills params missing from a step with the algorithm defaults', () => {
    const {executedSteps} = executePipeline('ABC', [step('1', 'caesar-cipher', {})]);
    expect(executedSteps[0].effectiveParams).toEqual({shift: 3, decode: false});
    expect(executedSteps[0].output).toBe('DEF');
  });
});

describe('Stored recipe params', () => {
  it('keeps only string, finite number and boolean values', () => {
    const r = sanitizeStoredRecipe({
      id: 'x',
      name: 'X',
      steps: [{algorithmId: 'xor-cipher', params: {key: 'K', hexOutput: true, n: Infinity, o: {}, a: [1]}}],
    });
    expect(r?.steps[0].params).toEqual({key: 'K', hexOutput: true});
  });
});

describe('createId', () => {
  it('returns unique ids, with or without crypto.randomUUID', () => {
    const ids = new Set(Array.from({length: 100}, createId));
    expect(ids.size).toBe(100);

    const original = crypto.randomUUID;
    try {
      // Simulate an insecure context (plain HTTP on the LAN).
      Object.defineProperty(crypto, 'randomUUID', {value: undefined, configurable: true});
      expect(createId()).toMatch(/^[0-9a-f]{32}$/);
    } finally {
      Object.defineProperty(crypto, 'randomUUID', {value: original, configurable: true});
    }
  });
});

describe('Step errors', () => {
  it('exposes the error of a step that cannot run, and keeps running the next steps', () => {
    const {executedSteps} = executePipeline('not base64!', [
      step('1', 'base64-encode', {decode: true}),
      step('2', 'reverse-text', {swapCase: false}),
    ]);
    expect(executedSteps[0].error).toMatch(/not valid Base64/);
    expect(executedSteps[0].output).toBe('');
    expect(executedSteps[1].error).toBeUndefined();
  });

  it('reports an empty XOR key on the step', () => {
    const {executedSteps} = executePipeline('abc', [step('1', 'xor-cipher', {key: ''})]);
    expect(executedSteps[0].error).toMatch(/key is empty/i);
  });
});

describe('New algorithms', () => {
  const run = (id: string, input: string, params: AlgorithmParams = {}) =>
    ALGORITHM_MAP[id].computeTrace(input, {...ALGORITHM_MAP[id].defaultParams, ...params});

  it('ROT13 matches the reference and is its own inverse', () => {
    expect(run('rot13', 'Hello, World!').finalOutput).toBe('Uryyb, Jbeyq!');
    expect(run('rot13', run('rot13', 'Ça va ?').finalOutput).finalOutput).toBe('Ça va ?');
  });

  it('Atbash mirrors letters and keeps case', () => {
    expect(run('atbash', 'Abc xyz!').finalOutput).toBe('Zyx cba!');
  });

  it('Vigenère matches the classic example and decrypts', () => {
    expect(run('vigenere-cipher', 'ATTACKATDAWN', {key: 'LEMON'}).finalOutput).toBe('LXFOPVEFRNHR');
    expect(run('vigenere-cipher', 'Attack at dawn!', {key: 'lemon'}).finalOutput).toBe('Lxfopv ef rnhr!');
    expect(run('vigenere-cipher', 'LXFOPVEFRNHR', {key: 'LEMON', decode: true}).finalOutput).toBe('ATTACKATDAWN');
  });

  it('Vigenère rejects a key without letters', () => {
    expect(run('vigenere-cipher', 'abc', {key: '123 é'}).error).toMatch(/at least one letter/);
  });

  it('Hex and Binary encode UTF-8 bytes', () => {
    expect(run('hex-encode', 'Hé').finalOutput).toBe('48 C3 A9');
    expect(run('binary-encode', 'A').finalOutput).toBe('01000001');
    expect(run('hex-encode', '48c3a9', {decode: true}).finalOutput).toBe('Hé');
    expect(run('binary-encode', '0100100001101001', {decode: true}).finalOutput).toBe('Hi');
  });

  it('Hex and Binary report invalid input', () => {
    expect(run('hex-encode', 'xyz', {decode: true}).error).toMatch(/not valid hex/);
    expect(run('binary-encode', '0101', {decode: true}).error).toMatch(/not valid binary/);
  });

  it('URL encoding matches encodeURIComponent and reports malformed input', () => {
    expect(run('url-encode', 'a b&é🚀').finalOutput).toBe(encodeURIComponent('a b&é🚀'));
    expect(run('url-encode', 'caf%C3%A9%20ok', {decode: true}).finalOutput).toBe('café ok');
    expect(run('url-encode', '%E0%A4%A', {decode: true}).error).toMatch(/not valid URL encoding/);
  });

  it.each(['', 'abc', 'Ça va ? 🚀', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'y'.repeat(1000)])(
    'SHA-256 of %j matches Node crypto',
    (text) => {
      expect(sha256Hex(text)).toBe(createHash('sha256').update(text, 'utf8').digest('hex'));
      expect(run('sha256', text).finalOutput).toBe(sha256Hex(text));
    },
  );

  it('SHA-256 cannot be reversed in Decrypt mode', () => {
    const {executedSteps} = executePipeline('abc', [step('1', 'sha256', {})], true);
    expect(executedSteps[0].error).toMatch(/one-way/);
  });

  it.each(['rot13', 'atbash', 'vigenere-cipher', 'hex-encode', 'binary-encode', 'url-encode'])(
    '%s round-trips through a decrypt pipeline',
    (id) => {
      const steps = [step('1', id, {}), step('2', 'base64-encode', {})];
      for (const text of SAMPLES) {
        const forward = executePipeline(text, steps).finalOutput;
        expect(executePipeline(forward, steps, true).finalOutput).toBe(text);
      }
    },
  );
});

describe('Recipe sharing', () => {
  const recipe: SharedRecipe = {
    input: 'Ça va ? 🚀 & co',
    mode: 'decrypt',
    steps: [
      {algorithmId: 'vigenere-cipher', params: {key: 'CLÉ', decode: false}, enabled: true},
      {algorithmId: 'xor-cipher', params: {key: 'K', hexOutput: true, decode: false}, enabled: false},
    ],
  };

  it('round-trips through a share link', () => {
    const hash = recipeToHash(recipe);
    expect(hash).toMatch(/^#recipe=[A-Za-z0-9_-]+$/); // safe in a URL without escaping
    expect(recipeFromHash(hash)).toEqual(recipe);
  });

  it('round-trips through the JSON export', () => {
    expect(parseRecipeJson(serializeRecipe(recipe))).toEqual(recipe);
  });

  it.each(['', '#', '#other=1', '#recipe=', '#recipe=!!!', '#recipe=e30', `#recipe=${btoa('[1,2]')}`])(
    'ignores an invalid link %j',
    (hash) => {
      expect(recipeFromHash(hash)).toBeNull();
    },
  );

  it.each(['', 'not json', '[]', '{"format":"something-else","steps":[]}', '{"steps":"x"}'])(
    'rejects an invalid JSON file %j',
    (text) => {
      expect(parseRecipeJson(text)).toBeNull();
    },
  );

  it('drops invalid steps and params from an edited file', () => {
    const parsed = parseRecipeJson(
      JSON.stringify({input: 42, steps: [{algorithmId: 'rot13', params: {x: {}}}, {nope: true}]}),
    );
    expect(parsed).toEqual({
      input: '',
      mode: 'forward',
      steps: [{algorithmId: 'rot13', params: undefined, enabled: true}],
    });
  });
});
