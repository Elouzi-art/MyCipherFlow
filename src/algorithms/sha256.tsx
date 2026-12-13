import {motion} from 'motion/react';
import {toHex2, utf8Encode} from './bytes';
import type {AlgorithmDefinition, AlgorithmTrace, AnimationFrame, VisualizerProps} from './types';

export type Sha256Params = Record<string, never>;

/**
 * SHA-256 (FIPS 180-4), implemented in plain TypeScript rather than with
 * crypto.subtle: subtle.digest is asynchronous, while traces are computed
 * synchronously, and a hand-written version lets the animation show the
 * internal rounds. Checked against Node's crypto in the tests.
 */

// First 32 bits of the fractional parts of the cube roots of the first 64 primes.
const K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98,
  0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8,
  0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819,
  0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
  0xc67178f2,
];

// First 32 bits of the fractional parts of the square roots of the first 8 primes.
const H0 = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];

const REGISTER_NAMES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
const hex32 = (x: number) => (x >>> 0).toString(16).padStart(8, '0');

/** Appends the 0x80 marker, zeros, and the 64-bit message length in bits. */
function pad(message: Uint8Array): Uint8Array {
  const paddedLength = Math.ceil((message.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLength);
  padded.set(message);
  padded[message.length] = 0x80;
  const view = new DataView(padded.buffer);
  const bitLength = message.length * 8;
  view.setUint32(paddedLength - 8, Math.floor(bitLength / 2 ** 32));
  view.setUint32(paddedLength - 4, bitLength >>> 0);
  return padded;
}

interface BlockRecord {
  schedule: number[];
  /** Registers a..h before round 0, then after each of the 64 rounds (65 entries). */
  rounds: number[][];
  hashAfter: number[];
}

function sha256WithRecord(message: Uint8Array): {digest: string; padded: Uint8Array; first: BlockRecord | null} {
  const padded = pad(message);
  const view = new DataView(padded.buffer);
  const H = [...H0];
  let first: BlockRecord | null = null;

  for (let offset = 0; offset < padded.length; offset += 64) {
    const W = new Array<number>(64);
    for (let t = 0; t < 16; t++) W[t] = view.getUint32(offset + t * 4);
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(W[t - 15], 7) ^ rotr(W[t - 15], 18) ^ (W[t - 15] >>> 3);
      const s1 = rotr(W[t - 2], 17) ^ rotr(W[t - 2], 19) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    const rounds = offset === 0 ? [[a, b, c, d, e, f, g, h]] : [];
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[t] + W[t]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
      if (offset === 0) rounds.push([a, b, c, d, e, f, g, h]);
    }

    [a, b, c, d, e, f, g, h].forEach((v, i) => {
      H[i] = (H[i] + v) >>> 0;
    });
    if (offset === 0) first = {schedule: W, rounds, hashAfter: [...H]};
  }

  return {digest: H.map(hex32).join(''), padded, first};
}

export function sha256Hex(text: string): string {
  return sha256WithRecord(utf8Encode(text)).digest;
}

type Phase = 'pad' | 'schedule' | 'round' | 'add' | 'more' | 'done';

interface Sha256State {
  phase: Phase;
  byteCount: number;
  blockCount: number;
  /** Hex of the first padded block (64 bytes). */
  blockBytes: string[];
  /** Words W0–W15 of the first block. */
  schedule: string[];
  round: number | null;
  registers: string[];
  previous: string[];
  hash: string[];
  digest: string;
}

const SHOWN_ROUNDS = [0, 1, 2, 3, 15, 31, 47, 63];

function computeSha256Trace(input: string): AlgorithmTrace<Sha256State> {
  const message = utf8Encode(input);
  const {digest, padded, first} = sha256WithRecord(message);
  const record = first!;
  const blockCount = padded.length / 64;

  const base: Sha256State = {
    phase: 'pad',
    byteCount: message.length,
    blockCount,
    blockBytes: Array.from(padded.slice(0, 64), toHex2),
    schedule: record.schedule.slice(0, 16).map(hex32),
    round: null,
    registers: record.rounds[0].map(hex32),
    previous: record.rounds[0].map(hex32),
    hash: H0.map(hex32),
    digest,
  };

  const frames: AnimationFrame<Sha256State>[] = [
    {
      title: `Pad ${message.length} bytes into ${blockCount} block(s) of 512 bits`,
      explanation: `Append the byte 0x80, then zeros, then the message length in bits (${message.length * 8}) on 64 bits, so the total is a multiple of 64 bytes.`,
      outputSoFar: '',
      state: base,
    },
    {
      title: 'Split block 1 into sixteen 32-bit words',
      explanation:
        'W0–W15 come straight from the block. W16–W63 are mixed from earlier words with rotations and XOR (σ0, σ1).',
      outputSoFar: '',
      state: {...base, phase: 'schedule'},
    },
  ];

  for (const t of SHOWN_ROUNDS) {
    frames.push({
      title: `Round ${t + 1} of 64`,
      explanation:
        t === 0
          ? 'Registers a–h start from the initial hash. Each round computes a new "a" and a new "e" from Σ, Ch, Maj, the constant K and the word W; the other registers shift down.'
          : `After round ${t + 1}: a = 0x${hex32(record.rounds[t + 1][0])}, e = 0x${hex32(record.rounds[t + 1][4])}.${
              t === 3 ? ' Rounds 5–15 work the same way.' : ''
            }`,
      outputSoFar: '',
      state: {
        ...base,
        phase: 'round',
        round: t,
        registers: record.rounds[t + 1].map(hex32),
        previous: record.rounds[t].map(hex32),
      },
    });
  }

  frames.push({
    title: 'Add the result to the hash',
    explanation: 'Each register is added (mod 2³²) to the matching word of the current hash value H0–H7.',
    outputSoFar: blockCount === 1 ? digest : '',
    state: {...base, phase: 'add', hash: record.hashAfter.map(hex32)},
  });

  if (blockCount > 1) {
    frames.push({
      title: `Process the ${blockCount - 1} remaining block(s)`,
      explanation:
        'Each following block goes through the same 64 rounds, starting from the hash left by the previous block.',
      outputSoFar: '',
      state: {...base, phase: 'more', hash: record.hashAfter.map(hex32)},
    });
  }

  frames.push({
    title: 'SHA-256 digest',
    explanation:
      'The 8 words H0–H7 written in hex form the 256-bit digest. Changing a single input bit changes about half of its bits, and it cannot be reversed.',
    outputSoFar: digest,
    state: {...base, phase: 'done'},
  });

  return {frames, finalOutput: digest};
}

function WordGrid({words, highlight, labels}: {words: string[]; highlight?: Set<number>; labels?: string[]}) {
  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
      {words.map((w, i) => (
        <motion.div
          key={`${i}-${w}`}
          initial={{opacity: 0.4, y: 3}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.2, delay: i * 0.02}}
          className={`flex items-center justify-between gap-2 rounded border px-2 py-1 font-mono text-xs ${
            highlight?.has(i)
              ? 'border-ctp-blue bg-ctp-blue/10 text-ctp-blue'
              : 'border-ctp-surface0 bg-ctp-base text-ctp-text'
          }`}
        >
          <span className="text-[10px] text-ctp-subtext0">{labels ? labels[i] : `W${i}`}</span>
          <span>{w}</span>
        </motion.div>
      ))}
    </div>
  );
}

function Sha256Visualizer({frame}: VisualizerProps<Sha256State, Sha256Params>) {
  const s = frame.state;
  const messageEnd = Math.min(s.byteCount, 64);

  return (
    <div className="flex flex-col gap-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ctp-subtext0">
        <span>
          {s.byteCount} bytes · {s.blockCount} block(s) of 64 bytes
        </span>
        {s.round !== null && <span className="font-mono">Round {s.round + 1} / 64</span>}
      </div>

      {(s.phase === 'pad' || s.phase === 'schedule') && (
        <div className="flex flex-col gap-2">
          <span className="text-xs text-ctp-subtext0">
            Block 1: <span className="text-ctp-text">message</span> · <span className="text-ctp-peach">0x80</span> ·{' '}
            <span className="text-ctp-overlay2">zeros</span>
            {s.blockCount === 1 && (
              <>
                {' '}
                · <span className="text-ctp-mauve">length in bits</span>
              </>
            )}
          </span>
          <div className="grid grid-cols-8 gap-1 font-mono text-[11px] sm:grid-cols-16">
            {s.blockBytes.map((b, i) => {
              const color =
                i < messageEnd
                  ? 'text-ctp-text border-ctp-surface1'
                  : i === s.byteCount
                    ? 'text-ctp-peach border-ctp-peach/50'
                    : s.blockCount === 1 && i >= 56
                      ? 'text-ctp-mauve border-ctp-mauve/40'
                      : 'text-ctp-overlay2 border-ctp-surface0';
              return (
                <span key={i} className={`rounded border bg-ctp-base py-0.5 text-center ${color}`}>
                  {b}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {s.phase === 'schedule' && (
        <div className="flex flex-col gap-2">
          <span className="text-xs text-ctp-subtext0">Message schedule: words W0–W15 (32 bits each)</span>
          <WordGrid words={s.schedule} />
        </div>
      )}

      {s.phase === 'round' && (
        <div className="flex flex-col gap-2">
          <span className="text-xs text-ctp-subtext0">
            Working registers: only <span className="text-ctp-blue">a</span> and{' '}
            <span className="text-ctp-blue">e</span> get new values, the others shift down
          </span>
          <WordGrid words={s.registers} labels={REGISTER_NAMES} highlight={new Set([0, 4])} />
        </div>
      )}

      {(s.phase === 'add' || s.phase === 'more' || s.phase === 'done') && (
        <div className="flex flex-col gap-2">
          <span className="text-xs text-ctp-subtext0">Hash value H0–H7</span>
          <WordGrid
            words={s.phase === 'done' ? s.digest.match(/.{8}/g)! : s.hash}
            labels={REGISTER_NAMES.map((_, i) => `H${i}`)}
            highlight={s.phase === 'done' ? new Set([0, 1, 2, 3, 4, 5, 6, 7]) : undefined}
          />
        </div>
      )}

      {s.phase === 'done' && (
        <div className="break-all rounded-lg border border-ctp-green/40 bg-ctp-green/10 p-3 font-mono text-sm text-ctp-green">
          {s.digest}
        </div>
      )}
    </div>
  );
}

export const sha256Algorithm: AlgorithmDefinition<Sha256State, Sha256Params> = {
  id: 'sha256',
  name: 'SHA-256',
  category: 'Hash',
  summary: 'Computes a 256-bit fingerprint of the text. One-way: the hash cannot be turned back into the text.',
  animationPattern: 'Padding + Compression Rounds',
  complexity: 'O(n)',
  paramSchema: [],
  defaultParams: {},
  irreversible: true,
  computeTrace: computeSha256Trace,
  Visualizer: Sha256Visualizer,
};
