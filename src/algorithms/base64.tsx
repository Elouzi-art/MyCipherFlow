import {motion} from 'motion/react';
import {byteLabel, bytesToBinaryString, utf8DecodeStrict, utf8Encode} from './bytes';
import type {AlgorithmDefinition, AlgorithmTrace, AnimationFrame, VisualizerProps} from './types';

const B64_TABLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export type Base64Params = {decode: boolean};

interface Base64Block {
  chars: string[];
  bytes8: string[];
  groups6: Array<{bits: string; index: number | null; b64Char: string}>;
  /** Encode: the 4 Base64 chars. Decode: labels of the decoded bytes. */
  encoded: string;
  /** Decode only: the raw decoded bytes of this block. */
  bytes?: number[];
}

interface Base64State {
  decode: boolean;
  phase: 'init' | 'bytes' | 'regroup' | 'lookup' | 'done';
  activeBlockIndex: number;
  blocks: Base64Block[];
  errorMessage?: string;
}

function encodeBase64Safe(bytes: Uint8Array): string {
  return btoa(bytesToBinaryString(bytes));
}

function decodeBase64Safe(cleaned: string): {ok: true; text: string} | {ok: false; error: string} {
  try {
    if (!cleaned) return {ok: true, text: ''};
    const bin = atob(cleaned);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    // Valid UTF-8 becomes text; other bytes (e.g. XOR output) are kept one char per byte.
    return {ok: true, text: utf8DecodeStrict(bytes) ?? bin};
  } catch {
    return {ok: false, error: 'Input is not valid Base64 text.'};
  }
}

/** Builds one encode block from up to 3 UTF-8 bytes. */
function buildEncodeBlock(chunk: Uint8Array): Base64Block {
  const bytes8 = Array.from(chunk, (b) => b.toString(2).padStart(8, '0'));
  const combined = bytes8.join('');
  const paddedLength = Math.ceil(combined.length / 6) * 6;
  const paddedBits = combined.padEnd(paddedLength, '0');

  const groups6: Base64Block['groups6'] = [];
  for (let i = 0; i < 4; i++) {
    const slice = paddedBits.slice(i * 6, i * 6 + 6);
    if (slice.length === 6) {
      const index = parseInt(slice, 2);
      groups6.push({bits: slice, index, b64Char: B64_TABLE[index]});
    } else {
      groups6.push({bits: '------', index: null, b64Char: '='});
    }
  }

  return {
    chars: Array.from(chunk, byteLabel),
    bytes8,
    groups6,
    encoded: groups6.map((g) => g.b64Char).join(''),
  };
}

function buildDecodeBlock(b64Chunk: string[]): Base64Block {
  const groups6 = b64Chunk.map((ch) => {
    if (ch === '=') {
      return {bits: '------', index: null, b64Char: '='};
    }
    const index = B64_TABLE.indexOf(ch);
    const safeIdx = index >= 0 ? index : 0;
    return {
      bits: safeIdx.toString(2).padStart(6, '0'),
      index: safeIdx,
      b64Char: ch,
    };
  });

  const validBits = groups6
    .filter((g) => g.index !== null)
    .map((g) => g.bits)
    .join('');

  const byteCount = Math.floor(validBits.length / 8);
  const bytes8: string[] = [];
  const bytes: number[] = [];
  for (let i = 0; i < byteCount; i++) {
    const b8 = validBits.slice(i * 8, i * 8 + 8);
    bytes8.push(b8);
    bytes.push(parseInt(b8, 2));
  }

  return {
    chars: bytes.map(byteLabel),
    bytes8,
    groups6,
    encoded: bytes.map(byteLabel).join(' '),
    bytes,
  };
}

function computeBase64Trace(input: string, params: Base64Params): AlgorithmTrace<Base64State> {
  const {decode} = params;

  if (decode) {
    const cleanedInput = input.replace(/\s+/g, '');
    const decodedResult = decodeBase64Safe(cleanedInput);
    if (decodedResult.ok === false) {
      return {
        frames: [
          {
            title: 'Invalid Base64 input',
            explanation: decodedResult.error,
            outputSoFar: '',
            state: {
              decode: true,
              phase: 'init',
              activeBlockIndex: -1,
              blocks: [],
              errorMessage: decodedResult.error,
            },
          },
        ],
        finalOutput: '',
        error: decodedResult.error,
      };
    }

    const cleaned = cleanedInput.slice(0, 12);
    const blocks: Base64Block[] = [];
    for (let i = 0; i < cleaned.length; i += 4) {
      const chunk = cleaned
        .slice(i, i + 4)
        .padEnd(4, '=')
        .split('');
      blocks.push(buildDecodeBlock(chunk));
    }

    if (blocks.length === 0) {
      return {
        frames: [
          {
            title: 'Waiting for Base64 input',
            explanation: 'Enter Base64 text to decode 6-bit symbols back into 8-bit bytes.',
            outputSoFar: '',
            state: {decode: true, phase: 'init', activeBlockIndex: -1, blocks: []},
          },
        ],
        finalOutput: '',
      };
    }

    const frames: AnimationFrame<Base64State>[] = [
      {
        title: 'Split Base64 into 4-character blocks',
        explanation: `Grouped "${cleaned}" into ${blocks.length} block(s) of 4 Base64 symbols.`,
        outputSoFar: '',
        state: {decode: true, phase: 'init', activeBlockIndex: 0, blocks},
      },
    ];

    let running = '';
    const streamDecoder = new TextDecoder();
    blocks.forEach((block, idx) => {
      frames.push({
        title: `Block ${idx + 1}: Look up 6-bit values`,
        explanation: `Mapped Base64 symbols (${block.groups6.map((g) => g.b64Char).join('')}) back to 6-bit indices.`,
        outputSoFar: running,
        state: {decode: true, phase: 'regroup', activeBlockIndex: idx, blocks},
      });

      running += streamDecoder.decode(Uint8Array.from(block.bytes ?? []), {stream: true});
      frames.push({
        title: `Block ${idx + 1}: Reassemble 8-bit bytes (${block.encoded})`,
        explanation: `Combined 6-bit chunks into 8-bit bytes: ${block.bytes8.join(' ')}.`,
        outputSoFar: running,
        state: {decode: true, phase: 'lookup', activeBlockIndex: idx, blocks},
      });
    });

    frames.push({
      title: 'Base64 decoding complete',
      explanation: `Decoded plaintext: "${decodedResult.text}".`,
      outputSoFar: decodedResult.text,
      state: {decode: true, phase: 'done', activeBlockIndex: blocks.length - 1, blocks},
    });

    return {frames, finalOutput: decodedResult.text};
  }

  // Encode mode
  const inputBytes = utf8Encode(input);
  const finalOutput = inputBytes.length > 0 ? encodeBase64Safe(inputBytes) : '';
  const previewBytes = inputBytes.slice(0, 9);
  const preview = new TextDecoder().decode(previewBytes);

  const blocks: Base64Block[] = [];
  for (let i = 0; i < previewBytes.length; i += 3) {
    blocks.push(buildEncodeBlock(previewBytes.slice(i, i + 3)));
  }

  if (blocks.length === 0) {
    return {
      frames: [
        {
          title: 'Waiting for input bytes',
          explanation: 'Enter text to see its 8-bit UTF-8 bytes regrouped into 6-bit Base64 symbols.',
          outputSoFar: '',
          state: {decode: false, phase: 'init', activeBlockIndex: -1, blocks: []},
        },
      ],
      finalOutput: '',
    };
  }

  const frames: AnimationFrame<Base64State>[] = [
    {
      title: 'Split input into 3-byte chunks',
      explanation: `Grouped the UTF-8 bytes of "${preview}" into ${blocks.length} block(s) of up to 24 bits each.`,
      outputSoFar: '',
      state: {decode: false, phase: 'init', activeBlockIndex: 0, blocks},
    },
  ];

  let running = '';
  blocks.forEach((block, idx) => {
    frames.push({
      title: `Block ${idx + 1}: Read bytes ${block.chars.join(' ')}`,
      explanation: `The text is converted to UTF-8 bytes (ASCII letters take 1 byte, accented letters and symbols 2–4): ${block.bytes8.join(' ')}.`,
      outputSoFar: running,
      state: {decode: false, phase: 'bytes', activeBlockIndex: idx, blocks},
    });

    frames.push({
      title: `Block ${idx + 1}: Re-slice 24 bits into four 6-bit groups`,
      explanation: `Instead of 3×8 bits, Base64 reads 4×6-bit indices (${block.groups6
        .map((g) => (g.index !== null ? g.index : 'pad'))
        .join(', ')}).`,
      outputSoFar: running,
      state: {decode: false, phase: 'regroup', activeBlockIndex: idx, blocks},
    });

    running += block.encoded;
    frames.push({
      title: `Block ${idx + 1}: Map indices to "${block.encoded}"`,
      explanation: `Looked up each 6-bit integer (0–63) in the Base64 table${
        block.encoded.includes('=') ? ' and padded with =' : ''
      }.`,
      outputSoFar: running,
      state: {decode: false, phase: 'lookup', activeBlockIndex: idx, blocks},
    });
  });

  frames.push({
    title: 'Base64 encoding complete',
    explanation: `Final Base64 output (${finalOutput.length} chars): "${finalOutput}".`,
    outputSoFar: finalOutput,
    state: {decode: false, phase: 'done', activeBlockIndex: blocks.length - 1, blocks},
  });

  return {frames, finalOutput};
}

function Base64Visualizer({frame}: VisualizerProps<Base64State, Base64Params>) {
  const {decode, phase, activeBlockIndex, blocks, errorMessage} = frame.state;

  if (errorMessage) {
    return <div className="flex h-56 items-center justify-center text-sm font-medium text-ctp-red">{errorMessage}</div>;
  }

  if (blocks.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-ctp-subtext0">
        Enter text in the Input box to animate Base64 bit regrouping.
      </div>
    );
  }

  const block = blocks[Math.max(0, activeBlockIndex)] ?? blocks[0];
  const showBytes = phase !== 'init';
  const showRegroup = phase === 'regroup' || phase === 'lookup' || phase === 'done';
  const showLookup = phase === 'lookup' || phase === 'done';

  return (
    <div className="flex flex-col gap-5 py-4">
      <div className="flex items-center justify-between text-xs text-ctp-subtext0">
        <span>
          Active chunk {Math.max(0, activeBlockIndex) + 1} of {blocks.length}
        </span>
        <span className="font-mono">
          {decode
            ? '4 Base64 chars (4 × 6 bits) → 3 bytes (24 bits)'
            : '3 bytes (24 bits) → 4 Base64 chars (4 × 6 bits)'}
        </span>
      </div>

      {decode ? (
        <>
          {/* Decode: 4x 6-bit Base64 symbols on top -> 3x 8-bit bytes below */}
          <div className="grid grid-cols-4 gap-3">
            {block.groups6.map((group, idx) => (
              <div
                key={`dec-g-${activeBlockIndex}-${idx}`}
                className="flex flex-col items-center rounded-lg border border-ctp-surface0 bg-ctp-base p-3"
              >
                <span className="font-mono text-base font-bold text-ctp-blue">{group.b64Char}</span>
                <span className="mt-1 font-mono text-[11px] text-ctp-subtext0 tabular-nums">
                  {group.index !== null ? `Idx ${group.index}` : 'Padding'}
                </span>
                <motion.span
                  animate={{opacity: showRegroup ? 1 : 0.3}}
                  className="mt-2 rounded bg-ctp-surface0 px-2 py-0.5 font-mono text-xs text-ctp-text"
                >
                  {group.bits}
                </motion.span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((slotIdx) => {
              const ch = block.chars[slotIdx];
              const bits = block.bytes8[slotIdx];
              return (
                <motion.div
                  key={`dec-b-${activeBlockIndex}-${slotIdx}`}
                  animate={{opacity: showLookup ? 1 : 0.35, y: showLookup ? 0 : 4}}
                  className={`rounded-lg border p-3 ${
                    ch ? 'border-ctp-green/30 bg-ctp-green/10' : 'border-dashed border-ctp-surface0 bg-ctp-mantle'
                  }`}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-base font-semibold text-ctp-text">
                      {ch ? (ch.length > 1 ? ch : `'${ch}'`) : 'Empty'}
                    </span>
                    <span className="font-mono text-[11px] text-ctp-subtext0">
                      {ch && bits ? `Byte ${parseInt(bits, 2)}` : 'Pad'}
                    </span>
                  </div>
                  <div className="mt-2 rounded bg-ctp-base px-2 py-1 text-center font-mono text-xs text-ctp-text">
                    {bits ?? '--------'}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          {/* Encode: 3x 8-bit bytes -> 4x 6-bit Base64 symbols */}
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((slotIdx) => {
              const ch = block.chars[slotIdx];
              const bits = block.bytes8[slotIdx];
              return (
                <div
                  key={slotIdx}
                  className={`rounded-lg border p-3 ${
                    ch ? 'border-ctp-surface0 bg-ctp-base' : 'border-dashed border-ctp-surface0 bg-ctp-mantle/50'
                  }`}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-base font-semibold text-ctp-text">
                      {ch ? (ch.length > 1 ? ch : `'${ch}'`) : 'Empty'}
                    </span>
                    <span className="font-mono text-[11px] text-ctp-overlay2">
                      {ch && bits ? `Byte ${parseInt(bits, 2)}` : 'Pad'}
                    </span>
                  </div>
                  <motion.div
                    animate={{opacity: showBytes ? 1 : 0.25}}
                    transition={{duration: 0.2}}
                    className="mt-2 rounded bg-ctp-surface0 px-2 py-1 text-center font-mono text-xs tracking-wider text-ctp-text"
                  >
                    {bits ?? '00000000'}
                  </motion.div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-4 gap-3">
            {block.groups6.map((group, idx) => (
              <motion.div
                key={`${activeBlockIndex}-${idx}`}
                initial={{opacity: 0.4, y: 6}}
                animate={{
                  opacity: showRegroup ? 1 : 0.35,
                  y: showRegroup ? 0 : 6,
                }}
                transition={{duration: 0.22, delay: idx * 0.05}}
                className={`flex flex-col items-center rounded-lg border p-3 ${
                  showLookup ? 'border-ctp-blue/40 bg-ctp-blue/10' : 'border-ctp-surface0 bg-ctp-base'
                }`}
              >
                <span className="font-mono text-xs font-medium text-ctp-subtext1">{group.bits}</span>
                <span className="mt-1 font-mono text-[11px] text-ctp-subtext0 tabular-nums">
                  {group.index !== null ? `Idx ${group.index}` : 'Padding'}
                </span>
                <motion.div
                  animate={{scale: showLookup ? 1 : 0.9, opacity: showLookup ? 1 : 0.3}}
                  className="mt-2 flex h-9 w-9 items-center justify-center rounded-md border border-ctp-blue/30 bg-ctp-base font-mono text-base font-bold text-ctp-blue"
                >
                  {showLookup ? group.b64Char : '?'}
                </motion.div>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export const base64Algorithm: AlgorithmDefinition<Base64State, Base64Params> = {
  id: 'base64-encode',
  name: 'Base64',
  category: 'Encoding',
  summary: 'Converts between 8-bit bytes (UTF-8 text) and 6-bit Base64 alphabet symbols.',
  animationPattern: 'Multi-Phase Bit Regrouping',
  complexity: 'O(n)',
  paramSchema: [
    {
      key: 'decode',
      label: 'Decode Mode',
      type: 'boolean',
    },
  ],
  defaultParams: {
    decode: false,
  },
  invertParams: (params) => ({
    ...params,
    decode: !params.decode,
  }),
  computeTrace: computeBase64Trace,
  Visualizer: Base64Visualizer,
};
