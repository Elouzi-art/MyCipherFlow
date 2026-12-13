import {ArrowUpFromLine, Check, Copy} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useEffect, useState} from 'react';
import {useI18n} from '../i18n';

interface InputPanelProps {
  input: string;
  onChangeInput: (val: string) => void;
}

const SAMPLE_INPUTS = ['HELLO LAB', 'Packet42', 'CipherFlow'];

export function InputPanel({input, onChangeInput}: InputPanelProps) {
  const {t} = useI18n();
  return (
    <section data-tour="input" className="flex flex-col rounded-xl border border-ctp-surface0 bg-ctp-base p-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <h2 className="font-display text-sm font-semibold text-ctp-text">{t('input.title')}</h2>
          <span className="font-mono text-xs text-ctp-subtext0 tabular-nums">
            {t('input.stats', {chars: input.length, bytes: new TextEncoder().encode(input).length})}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {SAMPLE_INPUTS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => onChangeInput(sample)}
              className="rounded px-2 py-1 text-xs font-medium text-ctp-subtext0 hover:bg-ctp-surface0 hover:text-ctp-text whitespace-nowrap shrink-0"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      <textarea
        value={input}
        onChange={(e) => onChangeInput(e.target.value)}
        rows={2}
        placeholder={t('input.placeholder')}
        aria-label={t('input.aria')}
        className="w-full resize-none rounded-lg border border-ctp-surface0 bg-ctp-mantle p-3 font-mono text-sm text-ctp-text placeholder:text-ctp-overlay2 focus:border-ctp-blue focus:bg-ctp-base focus:outline-none"
      />
    </section>
  );
}

interface OutputPanelProps {
  finalOutput: string;
  stageOutput: string | null;
  stageName: string | null;
  isDecryptMode: boolean;
  onUseAsInput: (val: string) => void;
}

function toHexString(text: string): string {
  return Array.from(new TextEncoder().encode(text))
    .map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
    .join(' ');
}

export function OutputPanel({finalOutput, stageOutput, stageName, isDecryptMode, onUseAsInput}: OutputPanelProps) {
  const {t} = useI18n();
  const [outputFormat, setOutputFormat] = useState<'text' | 'hex'>('text');
  const [copied, setCopied] = useState(false);

  const displayedOutput = outputFormat === 'hex' ? toHexString(finalOutput) : finalOutput;

  // Screen readers hear the new output once typing pauses, not on every keystroke.
  const [announcedOutput, setAnnouncedOutput] = useState(finalOutput);
  useEffect(() => {
    const timer = window.setTimeout(() => setAnnouncedOutput(finalOutput), 800);
    return () => window.clearTimeout(timer);
  }, [finalOutput]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(displayedOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <section data-tour="output" className="flex flex-col rounded-xl border border-ctp-surface0 bg-ctp-base p-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="font-display text-sm font-semibold text-ctp-text">
            {isDecryptMode ? t('output.decrypted') : t('output.title')}
          </h2>
          <span className="font-mono text-xs text-ctp-subtext0 tabular-nums">
            {t('output.chars', {count: finalOutput.length})}
            {stageName && stageOutput !== null && stageOutput !== finalOutput
              ? t('output.activeStage', {name: stageName, value: stageOutput})
              : ''}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-0.5 rounded-md bg-ctp-surface0 p-0.5">
            <button
              type="button"
              onClick={() => setOutputFormat('text')}
              aria-pressed={outputFormat === 'text'}
              className={`rounded px-2 py-1 text-xs font-medium ${
                outputFormat === 'text' ? 'bg-ctp-base text-ctp-text shadow-sm' : 'text-ctp-subtext0'
              }`}
            >
              {t('output.text')}
            </button>
            <button
              type="button"
              onClick={() => setOutputFormat('hex')}
              aria-pressed={outputFormat === 'hex'}
              className={`rounded px-2 py-1 text-xs font-medium ${
                outputFormat === 'hex' ? 'bg-ctp-base text-ctp-text shadow-sm' : 'text-ctp-subtext0'
              }`}
            >
              {t('output.hex')}
            </button>
          </div>

          <button
            type="button"
            disabled={!finalOutput}
            onClick={() => onUseAsInput(finalOutput)}
            data-tour="send-to-input"
            title={t('output.sendToInputTitle')}
            className="inline-flex items-center gap-1.5 rounded-md border border-ctp-surface0 bg-ctp-base px-2.5 py-1 text-xs font-medium text-ctp-subtext1 hover:bg-ctp-mantle disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <ArrowUpFromLine className="h-3.5 w-3.5" />
            <span>{t('output.sendToInput')}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-ctp-surface0 bg-ctp-base px-2.5 py-1 text-xs font-medium text-ctp-subtext1 hover:bg-ctp-mantle whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-ctp-green" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? t('output.copied') : t('output.copy')}</span>
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcedOutput
          ? t('output.announce', {
              count: announcedOutput.length,
              text: `${announcedOutput.slice(0, 200)}${announcedOutput.length > 200 ? '…' : ''}`,
            })
          : t('output.empty')}
      </p>

      <AnimatePresence mode="wait">
        <motion.div
          key={displayedOutput}
          initial={{opacity: 0.55, y: 3}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.18}}
        >
          <textarea
            readOnly
            value={displayedOutput}
            rows={2}
            aria-label={t('output.aria')}
            className="w-full resize-none rounded-lg border border-ctp-surface0 bg-ctp-mantle p-3 font-mono text-sm text-ctp-text focus:outline-none"
          />
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
