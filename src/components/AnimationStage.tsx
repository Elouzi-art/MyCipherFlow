import {
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import type {ExecutedStep} from '../algorithms/types';
import {useI18n} from '../i18n';
import {algorithmText} from '../i18n/algorithms';

interface AnimationStageProps {
  activeExecution: ExecutedStep | null;
  activeStepIndex: number;
  totalSteps: number;
  frameIndex: number;
  isPlaying: boolean;
  speed: 0.5 | 1 | 2;
  onSetFrameIndex: (idx: number) => void;
  onTogglePlay: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onResetFrame: () => void;
  onChangeSpeed: (speed: 0.5 | 1 | 2) => void;
  onSelectStep: (idx: number) => void;
}

const SPEEDS: Array<0.5 | 1 | 2> = [0.5, 1, 2];

export function AnimationStage({
  activeExecution,
  activeStepIndex,
  totalSteps,
  frameIndex,
  isPlaying,
  speed,
  onSetFrameIndex,
  onTogglePlay,
  onStepBack,
  onStepForward,
  onResetFrame,
  onChangeSpeed,
  onSelectStep,
}: AnimationStageProps) {
  const {lang, t} = useI18n();
  if (!activeExecution) {
    return (
      <section
        data-tour="animation"
        className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-ctp-surface0 bg-ctp-base p-8 text-center"
      >
        <h2 className="font-display text-lg font-semibold text-ctp-text">{t('stage.title')}</h2>
        <p className="mt-2 max-w-md text-sm text-ctp-subtext0">{t('stage.empty')}</p>
      </section>
    );
  }

  const {algorithm, trace, input, effectiveParams, isInverted} = activeExecution;
  const totalFrames = trace.frames.length;
  const safeFrameIndex = Math.min(frameIndex, Math.max(0, totalFrames - 1));
  const currentFrame = trace.frames[safeFrameIndex];
  const Visualizer = algorithm.Visualizer;

  return (
    <section
      data-tour="animation"
      className="flex flex-col overflow-hidden rounded-xl border border-ctp-surface0 bg-ctp-base"
    >
      {/* Stage Header */}
      <div
        data-tour="stage-header"
        className="flex flex-wrap items-center justify-between gap-4 border-b border-ctp-surface0 px-5 py-3.5"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-medium text-ctp-blue tabular-nums">
              {t('stage.position', {current: activeStepIndex + 1, total: totalSteps})}
            </span>
            <span aria-hidden="true" className="text-ctp-overlay1">
              ·
            </span>
            <h2 className="font-display text-base font-semibold text-ctp-text">
              {algorithmText(algorithm, lang).name} {isInverted ? t('stage.decryptSuffix') : ''}
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-ctp-subtext0">
            {t(`category.${algorithm.category}`)} · {algorithmText(algorithm, lang).animationPattern} ·{' '}
            {algorithm.complexity}
          </p>
        </div>

        {/* Multi-stage quick navigation */}
        {totalSteps > 1 && (
          <div data-tour="stage-nav" className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={activeStepIndex === 0}
              onClick={() => onSelectStep(activeStepIndex - 1)}
              className="inline-flex items-center gap-1 rounded-md border border-ctp-surface0 bg-ctp-base px-2.5 py-1.5 text-xs font-medium text-ctp-subtext1 hover:bg-ctp-mantle disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>{t('stage.prev')}</span>
            </button>
            <button
              type="button"
              disabled={activeStepIndex >= totalSteps - 1}
              onClick={() => onSelectStep(activeStepIndex + 1)}
              className="inline-flex items-center gap-1 rounded-md border border-ctp-surface0 bg-ctp-base px-2.5 py-1.5 text-xs font-medium text-ctp-subtext1 hover:bg-ctp-mantle disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <span>{t('stage.next')}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Animated Text Flow Transfer Strip: Input -> Stage -> Live Output */}
      <div className="border-b border-ctp-surface0 bg-ctp-mantle/70 px-5 py-3">
        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 flex-col rounded-md border border-ctp-surface0 bg-ctp-base px-3 py-2">
            <span className="text-[10px] font-medium text-ctp-subtext0">
              {t('stage.entering', {n: activeStepIndex + 1})}
            </span>
            <AnimatePresence mode="wait">
              <motion.code
                key={`in-${activeStepIndex}-${input}`}
                initial={{opacity: 0, x: -8}}
                animate={{opacity: 1, x: 0}}
                exit={{opacity: 0, x: 8}}
                transition={{duration: 0.2}}
                className="mt-0.5 truncate font-mono text-xs font-semibold text-ctp-text"
              >
                {input || '""'}
              </motion.code>
            </AnimatePresence>
          </div>

          {/* Animated directional transfer packet */}
          <div className="flex items-center justify-center gap-1.5 px-2">
            <motion.div
              key={`pulse-${activeStepIndex}-${safeFrameIndex}`}
              initial={{x: -10, opacity: 0.3}}
              animate={{x: 10, opacity: 1}}
              transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
              className="flex items-center gap-1 text-ctp-blue"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-ctp-blue" />
              <ArrowRight className="h-4 w-4" />
            </motion.div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col rounded-md border border-ctp-blue/30 bg-ctp-blue/10 px-3 py-2">
            <span className="text-[10px] font-medium text-ctp-blue">
              {t('stage.leaving', {n: activeStepIndex + 1, frame: safeFrameIndex + 1})}
            </span>
            <AnimatePresence mode="wait">
              <motion.code
                key={`out-${activeStepIndex}-${currentFrame.outputSoFar}`}
                initial={{opacity: 0, y: 4}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -4}}
                transition={{duration: 0.18}}
                className="mt-0.5 truncate font-mono text-xs font-semibold text-ctp-blue"
              >
                {currentFrame.outputSoFar || '""'}
              </motion.code>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Main Visualization Canvas */}
      <div className="min-h-60 bg-ctp-mantle/40 px-5 py-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={`viz-${activeExecution.step.instanceId}-${activeStepIndex}-${isInverted}`}
            initial={{opacity: 0, y: 6}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -6}}
            transition={{duration: 0.2}}
          >
            {activeExecution.error ? (
              <div
                role="alert"
                className="flex h-56 flex-col items-center justify-center gap-2 px-6 text-center text-sm text-ctp-red"
              >
                <AlertTriangle className="h-6 w-6" />
                <span className="font-medium">{activeExecution.error}</span>
              </div>
            ) : activeExecution.bypassed ? (
              <div className="flex h-56 items-center justify-center text-sm text-ctp-subtext0">
                {t('stage.disabled')}
              </div>
            ) : (
              <Visualizer
                frame={currentFrame}
                frameIndex={safeFrameIndex}
                totalFrames={totalFrames}
                input={input}
                params={effectiveParams}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Step Explanation & Playback Deck */}
      <div className="border-t border-ctp-surface0 bg-ctp-base px-5 py-4">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
          {/* Announced to screen readers when stepping frame by frame (silent while playing). */}
          <div className="min-w-0" aria-live={isPlaying ? 'off' : 'polite'} aria-atomic="true">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-ctp-blue tabular-nums">
                {t('stage.frame', {current: safeFrameIndex + 1, total: totalFrames})}
              </span>
              <span aria-hidden="true" className="text-ctp-overlay1">
                ·
              </span>
              <span className="text-sm font-semibold text-ctp-text">{currentFrame.title}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-ctp-subtext0">{currentFrame.explanation}</p>
          </div>
        </div>

        {/* Scrubber + Controls */}
        <div data-tour="playback" className="flex flex-col gap-3">
          <input
            type="range"
            min={0}
            max={Math.max(0, totalFrames - 1)}
            value={safeFrameIndex}
            onChange={(e) => onSetFrameIndex(Number(e.target.value))}
            aria-label={t('stage.scrubber')}
            className="h-1.5 w-full cursor-pointer accent-ctp-blue"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onResetFrame}
                aria-label={t('stage.reset')}
                aria-keyshortcuts="Home"
                title={t('stage.resetTitle')}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ctp-surface0 bg-ctp-base text-ctp-subtext1 hover:bg-ctp-mantle"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={safeFrameIndex === 0}
                onClick={onStepBack}
                aria-label={t('stage.back')}
                aria-keyshortcuts="ArrowLeft"
                title={t('stage.backTitle')}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ctp-surface0 bg-ctp-base text-ctp-subtext1 hover:bg-ctp-mantle disabled:opacity-40"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-keyshortcuts="Space"
                title={t('stage.playTitle')}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-ctp-text px-4 text-xs font-semibold text-ctp-base hover:bg-ctp-subtext1 whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isPlaying ? t('stage.pause') : t('stage.play')}</span>
              </button>
              <button
                type="button"
                disabled={safeFrameIndex >= totalFrames - 1}
                onClick={onStepForward}
                aria-label={t('stage.forward')}
                aria-keyshortcuts="ArrowRight"
                title={t('stage.forwardTitle')}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ctp-surface0 bg-ctp-base text-ctp-subtext1 hover:bg-ctp-mantle disabled:opacity-40"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>

            {/* Playback Speed */}
            <div data-tour="speed" className="flex items-center gap-1 rounded-lg bg-ctp-surface0 p-1">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChangeSpeed(s)}
                  aria-pressed={speed === s}
                  aria-label={t('stage.speed', {speed: s})}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors tabular-nums ${
                    speed === s ? 'bg-ctp-base text-ctp-text shadow-sm' : 'text-ctp-subtext0 hover:text-ctp-text'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-ctp-overlay2">
            {t('stage.keyboard')} <kbd className="font-mono">Space</kbd> {t('stage.kbPlay')} ·{' '}
            <kbd className="font-mono">←</kbd> <kbd className="font-mono">→</kbd> {t('stage.kbFrame')} ·{' '}
            <kbd className="font-mono">Shift</kbd> + <kbd className="font-mono">←</kbd>{' '}
            <kbd className="font-mono">→</kbd> {t('stage.kbStage')} · <kbd className="font-mono">Home</kbd>{' '}
            {t('stage.kbFirst')}
          </p>
        </div>
      </div>
    </section>
  );
}
