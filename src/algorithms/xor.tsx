import {motion} from 'motion/react';
import {
  binaryStringToBytes,
  byteLabel,
  bytesToBinaryString,
  bytesToHex,
  isBinaryString,
  isPrintableByte,
  parseHex,
  toHex2,
  utf8DecodeStrict,
  utf8Encode,
} from './bytes';
import type {AlgorithmDefinition, AlgorithmTrace, AnimationFrame, VisualizerProps} from './types';

export type XorParams = {key: string; hexOutput: boolean; decode: boolean};

interface XorBitRow {
  inputBit: string;
  keyBit: string;
  outBit: string;
}

interface XorByteSnapshot {
  index: number;
  inputLabel: string;
  inputCode: number;
  keyChar: string;
  keyCode: number;
  outCode: number;
  outDisplay: string;
  bits: XorBitRow[];
}

interface XorState {
  activeByteIndex: number;
  key: string;
  decode: boolean;
  current: XorByteSnapshot | null;
  completedTokens: string[];
  streamLabels: string[];
  errorMessage?: string;
}

const PREVIEW_BYTES = 10;

function toBits8(num: number): string[] {
  return num.toString(2).padStart(8, '0').split('');
}

function errorTrace(key: string, decode: boolean, message: string): AlgorithmTrace<XorState> {
  return {
    frames: [
      {
        title: 'XOR cannot run',
        explanation: message,
        outputSoFar: '',
        state: {
          activeByteIndex: -1,
          key,
          decode,
          current: null,
          completedTokens: [],
          streamLabels: [],
          errorMessage: message,
        },
      },
    ],
    finalOutput: '',
    error: message,
  };
}

/**
 * Reads the input as bytes.
 * - Encrypt: the input is text, converted to UTF-8 bytes.
 * - Decrypt + hex: the input is hex ("A2 0F ...").
 * - Decrypt + text: the input is the raw byte string produced by text-mode encryption
 *   (one char per byte); text with chars above 0xFF is read as UTF-8.
 */
function readInputBytes(input: string, decode: boolean, hexOutput: boolean): Uint8Array | null {
  if (!decode) return utf8Encode(input);
  if (hexOutput) return input.trim() ? parseHex(input) : new Uint8Array();
  return isBinaryString(input) ? binaryStringToBytes(input) : utf8Encode(input);
}

/**
 * Formats XORed bytes as the step output.
 * - Encrypt + hex: "A2 0F ..."
 * - Encrypt + text: raw byte string (lossless, may contain non-printable chars).
 * - Decrypt: UTF-8 text when the bytes are valid UTF-8, else the raw byte string.
 */
function formatOutput(bytes: Uint8Array, decode: boolean, hexOutput: boolean): string {
  if (!decode) return hexOutput ? bytesToHex(bytes) : bytesToBinaryString(bytes);
  return utf8DecodeStrict(bytes) ?? bytesToBinaryString(bytes);
}

function computeXorTrace(input: string, params: XorParams): AlgorithmTrace<XorState> {
  const {key, hexOutput, decode} = params;

  if (key.length === 0) {
    return errorTrace(key, decode, 'The XOR key is empty. Enter at least one character in the key field.');
  }

  const inputBytes = readInputBytes(input, decode, hexOutput);
  if (inputBytes === null) {
    return errorTrace(
      key,
      decode,
      'Input is not valid hex. Decrypting with "Hex Byte Format" expects bytes like "0A 2F 3C".',
    );
  }

  const keyBytes = utf8Encode(key);
  const outBytes = inputBytes.map((b, i) => b ^ keyBytes[i % keyBytes.length]);
  const finalOutput = formatOutput(outBytes, decode, hexOutput);
  const showHex = !decode && hexOutput;

  const previewCount = Math.min(inputBytes.length, PREVIEW_BYTES);
  const streamLabels = Array.from(inputBytes.slice(0, previewCount), byteLabel);

  const frames: AnimationFrame<XorState>[] = [
    {
      title: `Initialize XOR ${decode ? 'decryption' : 'encryption'} with key "${key}"`,
      explanation: `${decode ? 'The input' : 'The UTF-8 bytes of the input'} will be XORed against the repeating bytes of key "${key}" bit-by-bit (1 ^ 0 = 1, 1 ^ 1 = 0).`,
      outputSoFar: '',
      state: {
        activeByteIndex: -1,
        key,
        decode,
        current: null,
        completedTokens: [],
        streamLabels,
      },
    },
  ];

  const completedTokens: string[] = [];

  for (let idx = 0; idx < previewCount; idx++) {
    const inCode = inputBytes[idx];
    const keyCode = keyBytes[idx % keyBytes.length];
    const outCode = outBytes[idx];
    const outDisplay = showHex ? toHex2(outCode) : byteLabel(outCode);

    const inBits = toBits8(inCode);
    const keyBits = toBits8(keyCode);
    const outBits = toBits8(outCode);

    completedTokens.push(outDisplay);

    frames.push({
      title: `XOR byte #${idx} (${byteLabel(inCode)} ^ ${byteLabel(keyCode)})`,
      explanation: `0x${toHex2(inCode)} (${inBits.join('')}) XOR 0x${toHex2(keyCode)} (${keyBits.join('')}) = 0x${toHex2(outCode)} (${outBits.join('')}).`,
      outputSoFar: showHex
        ? bytesToHex(outBytes.slice(0, idx + 1))
        : new TextDecoder().decode(outBytes.slice(0, idx + 1)),
      state: {
        activeByteIndex: idx,
        key,
        decode,
        current: {
          index: idx,
          inputLabel: byteLabel(inCode),
          inputCode: inCode,
          keyChar: byteLabel(keyCode),
          keyCode,
          outCode,
          outDisplay,
          bits: inBits.map((b, bitIdx) => ({inputBit: b, keyBit: keyBits[bitIdx], outBit: outBits[bitIdx]})),
        },
        completedTokens: [...completedTokens],
        streamLabels,
      },
    });
  }

  const nonPrintable = !decode && !hexOutput ? outBytes.filter((b) => !isPrintableByte(b)).length : 0;
  const warning =
    nonPrintable > 0
      ? ` Warning: ${nonPrintable} output byte(s) are not printable characters; enable "Hex Byte Format" to read them.`
      : '';

  frames.push({
    title: `Bitwise XOR ${decode ? 'decryption' : 'encryption'} complete`,
    explanation: `Processed ${inputBytes.length} bytes with key "${key}".${warning}`,
    outputSoFar: finalOutput,
    state: {
      activeByteIndex: previewCount,
      key,
      decode,
      current: frames[frames.length - 1]?.state.current ?? null,
      completedTokens: [...completedTokens],
      streamLabels,
    },
  });

  return {frames, finalOutput};
}

function XorVisualizer({frame}: VisualizerProps<XorState, XorParams>) {
  const {current, completedTokens, activeByteIndex, key, streamLabels, decode, errorMessage} = frame.state;

  if (errorMessage) {
    return (
      <div className="flex h-56 items-center justify-center px-6 text-center text-sm font-medium text-ctp-red">
        {errorMessage}
      </div>
    );
  }

  if (streamLabels.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-ctp-subtext0">
        Enter text in the Input box to inspect bitwise XOR gates.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-4">
      {current ? (
        <div className="rounded-lg border border-ctp-surface0 bg-ctp-base p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ctp-subtext0">
            <span>
              Byte #{current.index} · Input <code className="font-semibold text-ctp-text">{current.inputLabel}</code>{' '}
              (0x{toHex2(current.inputCode)})
            </span>
            <span>
              Key <code className="font-semibold text-ctp-blue">{current.keyChar}</code> (0x{toHex2(current.keyCode)}) →
              Output{' '}
              <code className="font-semibold text-ctp-green">
                {current.outDisplay === ' ' ? '␣' : current.outDisplay}
              </code>{' '}
              (0x{toHex2(current.outCode)})
            </span>
          </div>

          <div className="grid grid-cols-[88px_repeat(8,minmax(0,1fr))] items-center gap-2 font-mono text-sm">
            <span className="text-xs font-medium text-ctp-subtext0">Input bits</span>
            {current.bits.map((b, i) => (
              <motion.div
                key={`in-${current.index}-${i}`}
                initial={{opacity: 0, y: -6}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: i * 0.03}}
                className="flex h-10 items-center justify-center rounded border border-ctp-surface0 bg-ctp-mantle font-semibold text-ctp-text"
              >
                {b.inputBit}
              </motion.div>
            ))}

            <span className="text-xs font-medium text-ctp-blue">XOR Key</span>
            {current.bits.map((b, i) => (
              <motion.div
                key={`key-${current.index}-${i}`}
                initial={{opacity: 0, y: -6}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.05 + i * 0.03}}
                className="flex h-10 items-center justify-center rounded border border-ctp-blue/30 bg-ctp-blue/10 font-semibold text-ctp-blue"
              >
                {b.keyBit}
              </motion.div>
            ))}

            <span className="text-xs font-medium text-ctp-green">Result</span>
            {current.bits.map((b, i) => {
              const differs = b.inputBit !== b.keyBit;
              return (
                <motion.div
                  key={`out-${current.index}-${i}`}
                  initial={{scale: 0.85, opacity: 0}}
                  animate={{scale: 1, opacity: 1}}
                  transition={{delay: 0.14 + i * 0.04, type: 'spring', stiffness: 300, damping: 24}}
                  className={`flex h-10 items-center justify-center rounded border font-semibold ${
                    differs
                      ? 'border-ctp-green/50 bg-ctp-green/10 text-ctp-green'
                      : 'border-ctp-surface0 bg-ctp-base text-ctp-subtext0'
                  }`}
                >
                  {b.outBit}
                </motion.div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-ctp-surface0 bg-ctp-mantle/50 text-sm text-ctp-subtext0">
          Ready to XOR bytes ({decode ? 'Decode' : 'Encode'}) against repeating key "{key}"
        </div>
      )}

      {/* Byte stream strip */}
      <div className="flex flex-col gap-2">
        <span className="text-xs text-ctp-subtext0">{decode ? 'Decoded character stream' : 'Encoded byte stream'}</span>
        <div className="flex flex-wrap gap-1.5">
          {streamLabels.map((label, idx) => {
            const outTok = completedTokens[idx];
            const isCurrent = idx === activeByteIndex;
            return (
              <div
                key={idx}
                className={`flex min-w-12 flex-col items-center rounded border px-2 py-1.5 font-mono text-xs ${
                  isCurrent
                    ? 'border-ctp-blue bg-ctp-blue/10 text-ctp-blue'
                    : outTok
                      ? 'border-ctp-green/30 bg-ctp-green/10 text-ctp-text'
                      : 'border-ctp-surface0 bg-ctp-base text-ctp-overlay2'
                }`}
              >
                <span className="text-[11px] text-ctp-subtext0">{label}</span>
                <span className="font-semibold">{outTok === ' ' ? '␣' : (outTok ?? '--')}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export const xorAlgorithm: AlgorithmDefinition<XorState, XorParams> = {
  id: 'xor-cipher',
  name: 'XOR Cipher',
  category: 'Bitwise',
  summary: 'Applies bitwise exclusive-OR between each byte of text and a repeating key.',
  animationPattern: '8-Bit Gate Matrix',
  complexity: 'O(n)',
  paramSchema: [
    {
      key: 'key',
      label: 'XOR Key',
      type: 'text',
      placeholder: 'KEY',
    },
    {
      key: 'hexOutput',
      label: 'Hex Byte Format',
      type: 'boolean',
    },
    {
      key: 'decode',
      label: 'Decrypt',
      type: 'boolean',
    },
  ],
  defaultParams: {
    key: 'K',
    hexOutput: true,
    decode: false,
  },
  invertParams: (params) => ({
    ...params,
    decode: !params.decode,
  }),
  computeTrace: computeXorTrace,
  Visualizer: XorVisualizer,
};
