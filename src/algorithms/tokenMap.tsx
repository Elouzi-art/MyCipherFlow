import {motion} from 'motion/react';
import type {AlgorithmTrace, AnimationFrame, VisualizerProps} from './types';

/**
 * Shared trace + visualizer for operations that map input tokens one by one
 * (a char, a byte, a %XX sequence...) to output tokens: Atbash, Vigenère, Hex,
 * Binary, URL encoding.
 */

export interface TokenMapping {
  from: string;
  to: string;
  /** Short explanation shown under the active token, e.g. "+K (10)". */
  note?: string;
}

export interface TokenMapState {
  /** Header of the token strip, e.g. "UTF-8 bytes → hex". */
  caption: string;
  tokens: TokenMapping[];
  /** -1 before the first token, tokens.length when done. */
  activeIndex: number;
  /** Number of tokens in the whole input (only the first ones are animated). */
  total: number;
}

export const TOKEN_PREVIEW = 16;

interface TokenTraceOptions {
  caption: string;
  mappings: TokenMapping[];
  finalOutput: string;
  /** Joins the output tokens of the frames played so far. */
  joiner: string;
  startTitle: string;
  startExplanation: string;
  stepTitle: (m: TokenMapping, index: number) => string;
  stepExplanation: (m: TokenMapping, index: number) => string;
  doneTitle: string;
  doneExplanation: string;
}

export function buildTokenTrace(opts: TokenTraceOptions): AlgorithmTrace<TokenMapState> {
  const tokens = opts.mappings.slice(0, TOKEN_PREVIEW);
  const base = {caption: opts.caption, tokens, total: opts.mappings.length};

  const frames: AnimationFrame<TokenMapState>[] = [
    {title: opts.startTitle, explanation: opts.startExplanation, outputSoFar: '', state: {...base, activeIndex: -1}},
  ];

  tokens.forEach((m, i) => {
    frames.push({
      title: opts.stepTitle(m, i),
      explanation: opts.stepExplanation(m, i),
      outputSoFar: tokens
        .slice(0, i + 1)
        .map((t) => t.to)
        .join(opts.joiner),
      state: {...base, activeIndex: i},
    });
  });

  frames.push({
    title: opts.doneTitle,
    explanation: opts.doneExplanation,
    outputSoFar: opts.finalOutput,
    state: {...base, activeIndex: tokens.length},
  });

  return {frames, finalOutput: opts.finalOutput};
}

function show(token: string): string {
  if (token === ' ') return '␣';
  if (token === '\n') return '↵';
  if (token === '\t') return '⇥';
  return token;
}

export function TokenMapVisualizer({frame}: VisualizerProps<TokenMapState>) {
  const state = frame.state;
  if (!state || state.tokens.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-ctp-subtext0">
        Enter text in the Input box to see each piece being transformed.
      </div>
    );
  }

  const {caption, tokens, activeIndex, total} = state;
  const active = tokens[activeIndex];

  return (
    <div className="flex flex-col gap-6 py-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-ctp-subtext0">
          <span>{caption}</span>
          <span className="tabular-nums">
            Showing {tokens.length} of {total}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tokens.map((t, i) => {
            const isCurrent = i === activeIndex;
            const done = i < activeIndex;
            return (
              <motion.div
                key={i}
                animate={{y: isCurrent ? -4 : 0, scale: isCurrent ? 1.05 : 1}}
                transition={{duration: 0.18}}
                className={`flex min-w-10 flex-col items-center rounded-md border px-1.5 py-1.5 font-mono text-xs ${
                  isCurrent
                    ? 'border-ctp-blue bg-ctp-blue/10 text-ctp-blue shadow-sm'
                    : done
                      ? 'border-ctp-green/30 bg-ctp-green/10 text-ctp-text'
                      : 'border-ctp-surface0 bg-ctp-base text-ctp-overlay2'
                }`}
              >
                <span className="text-[11px] text-ctp-subtext0">{show(t.from)}</span>
                <span className="my-0.5 text-[10px] text-ctp-overlay2">↓</span>
                <span className="text-sm font-semibold">{done || isCurrent ? show(t.to) : '·'}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="flex min-h-24 items-center justify-center rounded-lg border border-ctp-surface0 bg-ctp-mantle/70 p-4">
        {active ? (
          <motion.div
            key={activeIndex}
            initial={{opacity: 0, y: 6}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.2}}
            className="flex flex-col items-center gap-2"
          >
            <div className="flex items-center gap-4 font-mono text-2xl font-semibold">
              <span className="rounded-md border border-ctp-surface1 bg-ctp-base px-3 py-1 text-ctp-text">
                {show(active.from)}
              </span>
              <span className="text-ctp-blue">→</span>
              <span className="rounded-md border border-ctp-green/40 bg-ctp-green/10 px-3 py-1 text-ctp-green">
                {show(active.to)}
              </span>
            </div>
            {active.note && <span className="font-mono text-xs text-ctp-subtext0">{active.note}</span>}
          </motion.div>
        ) : (
          <span className="text-sm text-ctp-subtext0">
            {activeIndex < 0 ? 'Ready: press play or step forward.' : 'Done: every piece has been transformed.'}
          </span>
        )}
      </div>
    </div>
  );
}
