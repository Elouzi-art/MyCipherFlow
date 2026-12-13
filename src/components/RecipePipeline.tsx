import {
  AlertTriangle,
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  Bookmark,
  Check,
  Eye,
  EyeOff,
  GripVertical,
  Lock,
  Trash2,
  Unlock,
} from 'lucide-react';
import {motion} from 'motion/react';
import {useState} from 'react';
import type {ExecutedStep, ParamValue} from '../algorithms/types';
import {useI18n} from '../i18n';
import {algorithmText} from '../i18n/algorithms';
import {DRAG_OP_MIME, DRAG_RECIPE_MIME} from './WorkbenchSidebar';

const DRAG_STEP_MIME = 'application/x-cipherflow-step';

interface RecipePipelineProps {
  executedSteps: ExecutedStep[];
  activeStepIndex: number;
  isDecryptMode: boolean;
  onToggleDecryptMode: (decrypt: boolean) => void;
  onReverseOperations: () => void;
  onSelectStep: (index: number) => void;
  onUpdateParam: (instanceId: string, key: string, value: ParamValue) => void;
  onToggleStep: (instanceId: string) => void;
  onMoveStep: (index: number, direction: -1 | 1) => void;
  onReorderStep: (fromIndex: number, toIndex: number) => void;
  onDropAlgorithm: (algorithmId: string, insertIndex?: number) => void;
  onDropRecipe: (recipeId: string, insertIndex?: number) => void;
  onRemoveStep: (instanceId: string) => void;
  onClearRecipe: () => void;
  onSaveRecipe: (name: string, description: string) => void;
  /** Share / export / import menu, shown even when the recipe is empty (for Import). */
  shareMenu?: React.ReactNode;
}

function truncateMiddle(text: string, max = 14): string {
  if (!text) return '""';
  if (text.length <= max) return text;
  return `${text.slice(0, max - 3)}...`;
}

export function RecipePipeline({
  executedSteps,
  activeStepIndex,
  isDecryptMode,
  onToggleDecryptMode,
  onReverseOperations,
  onSelectStep,
  onUpdateParam,
  onToggleStep,
  onMoveStep,
  onReorderStep,
  onDropAlgorithm,
  onDropRecipe,
  onRemoveStep,
  onClearRecipe,
  onSaveRecipe,
  shareMenu,
}: RecipePipelineProps) {
  const {lang, t, tp} = useI18n();
  const [isSaving, setIsSaving] = useState(false);
  const [recipeName, setRecipeName] = useState('');
  const [recipeDesc, setRecipeDesc] = useState('');
  const [justSavedName, setJustSavedName] = useState<string | null>(null);
  const [isContainerDragOver, setIsContainerDragOver] = useState(false);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  function handleContainerDragOver(e: React.DragEvent) {
    const types = e.dataTransfer.types;
    if (types.includes(DRAG_OP_MIME) || types.includes(DRAG_RECIPE_MIME) || types.includes(DRAG_STEP_MIME)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = types.includes(DRAG_STEP_MIME) ? 'move' : 'copy';
      setIsContainerDragOver(true);
    }
  }

  function handleContainerDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsContainerDragOver(false);
    setDragOverIdx(null);

    const recipeId = e.dataTransfer.getData(DRAG_RECIPE_MIME);
    if (recipeId) {
      onDropRecipe(recipeId);
      return;
    }

    const opId = e.dataTransfer.getData(DRAG_OP_MIME);
    if (opId) {
      onDropAlgorithm(opId);
      return;
    }

    const stepStr = e.dataTransfer.getData(DRAG_STEP_MIME);
    if (stepStr !== '' && !isDecryptMode) {
      const fromIdx = Number(stepStr);
      if (!Number.isNaN(fromIdx) && executedSteps.length > 0) {
        onReorderStep(fromIdx, executedSteps.length - 1);
      }
    }
  }

  function handleConfirmSave(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = recipeName.trim();
    if (!trimmed) return;
    onSaveRecipe(trimmed, recipeDesc.trim());
    setJustSavedName(trimmed);
    setRecipeName('');
    setRecipeDesc('');
    setIsSaving(false);
    window.setTimeout(() => setJustSavedName(null), 3500);
  }

  return (
    <section
      data-tour="pipeline"
      onDragOver={handleContainerDragOver}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setIsContainerDragOver(false);
          setDragOverIdx(null);
        }
      }}
      onDrop={handleContainerDrop}
      className={`rounded-xl border bg-ctp-base p-4 transition-colors ${
        isContainerDragOver ? 'border-ctp-blue ring-2 ring-ctp-blue/25' : 'border-ctp-surface0'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div className="flex flex-wrap items-baseline gap-3">
          <h2 className="font-display text-sm font-semibold text-ctp-text">{t('recipe.title')}</h2>
          <span className="text-xs text-ctp-subtext0 tabular-nums">
            {tp('recipe.operations', executedSteps.length)}
            {isDecryptMode ? t('recipe.decrypting') : t('recipe.executing')}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {justSavedName && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-ctp-green">
              <Check className="h-3.5 w-3.5" />
              <span>{t('recipe.saved', {name: justSavedName})}</span>
            </span>
          )}

          {executedSteps.length > 0 && (
            <>
              {/* Encrypt / Decrypt Mode Toggle */}
              <div data-tour="decrypt-toggle" className="flex items-center gap-0.5 rounded-md bg-ctp-surface0 p-0.5">
                <button
                  type="button"
                  onClick={() => onToggleDecryptMode(false)}
                  aria-pressed={!isDecryptMode}
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    !isDecryptMode ? 'bg-ctp-base text-ctp-text shadow-sm' : 'text-ctp-subtext0 hover:text-ctp-text'
                  }`}
                >
                  <Lock className="h-3 w-3" />
                  <span>{t('recipe.encrypt')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleDecryptMode(true)}
                  aria-pressed={isDecryptMode}
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    isDecryptMode ? 'bg-ctp-peach text-ctp-base shadow-sm' : 'text-ctp-subtext0 hover:text-ctp-text'
                  }`}
                >
                  <Unlock className="h-3 w-3" />
                  <span>{t('recipe.decrypt')}</span>
                </button>
              </div>

              {/* Reverse Operations Order */}
              {executedSteps.length > 1 && (
                <button
                  type="button"
                  data-tour="reverse-order"
                  onClick={onReverseOperations}
                  title={t('recipe.reverseOrderTitle')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-ctp-surface0 bg-ctp-base px-2.5 py-1.5 text-xs font-medium text-ctp-subtext1 transition-colors hover:bg-ctp-mantle whitespace-nowrap shrink-0"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5 text-ctp-subtext0" />
                  <span>{t('recipe.reverseOrder')}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsSaving((prev) => !prev);
                  setJustSavedName(null);
                }}
                data-tour="save-recipe"
                className="inline-flex items-center gap-1.5 rounded-md border border-ctp-blue/30 bg-ctp-blue/10 px-2.5 py-1.5 text-xs font-semibold text-ctp-blue transition-colors hover:border-ctp-blue hover:bg-ctp-blue/20 whitespace-nowrap shrink-0"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{t('recipe.saveAs')}</span>
              </button>
            </>
          )}

          {shareMenu}

          {executedSteps.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setIsSaving(false);
                onClearRecipe();
              }}
              className="px-2 py-1.5 text-xs font-medium text-ctp-subtext0 transition-colors hover:text-ctp-red whitespace-nowrap shrink-0"
            >
              {t('recipe.clear')}
            </button>
          )}
        </div>
      </div>

      {/* Inline Save as Recipe form */}
      {isSaving && executedSteps.length > 0 && (
        <form
          onSubmit={handleConfirmSave}
          className="mb-3 flex flex-col gap-2.5 rounded-lg border border-ctp-blue/30 bg-ctp-blue/10 p-3 sm:flex-row sm:items-end"
        >
          <label className="flex flex-1 flex-col gap-1 text-xs">
            <span className="font-medium text-ctp-subtext1">{t('recipe.name')}</span>
            <input
              type="text"
              required
              autoFocus
              value={recipeName}
              onChange={(e) => setRecipeName(e.target.value)}
              placeholder={t('recipe.namePlaceholder')}
              className="rounded-md border border-ctp-surface0 bg-ctp-base px-2.5 py-1.5 text-xs text-ctp-text placeholder:text-ctp-overlay2 focus:border-ctp-blue focus:outline-none"
            />
          </label>
          <label className="flex flex-1 flex-col gap-1 text-xs">
            <span className="font-medium text-ctp-subtext1">{t('recipe.description')}</span>
            <input
              type="text"
              value={recipeDesc}
              onChange={(e) => setRecipeDesc(e.target.value)}
              placeholder={t('recipe.descriptionPlaceholder')}
              className="rounded-md border border-ctp-surface0 bg-ctp-base px-2.5 py-1.5 text-xs text-ctp-text placeholder:text-ctp-overlay2 focus:border-ctp-blue focus:outline-none"
            />
          </label>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="submit"
              className="rounded-md bg-ctp-blue px-3 py-1.5 text-xs font-semibold text-ctp-base hover:bg-ctp-lavender whitespace-nowrap"
            >
              {t('recipe.save')}
            </button>
            <button
              type="button"
              onClick={() => setIsSaving(false)}
              className="rounded-md border border-ctp-surface0 bg-ctp-base px-3 py-1.5 text-xs font-medium text-ctp-subtext1 hover:bg-ctp-mantle whitespace-nowrap"
            >
              {t('recipe.cancel')}
            </button>
          </div>
        </form>
      )}

      {executedSteps.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-ctp-surface0 bg-ctp-mantle/60 px-4 py-8 text-center">
          <p className="text-xs text-ctp-subtext0">{t('recipe.empty')}</p>
        </div>
      ) : (
        <div className="flex flex-wrap items-stretch gap-3">
          {executedSteps.map((item, idx) => {
            const isSelected = idx === activeStepIndex;
            const isCardDragOver = dragOverIdx === idx;
            const {step, effectiveParams, isInverted, algorithm, trace, input, output, error} = item;

            return (
              <div key={`${step.instanceId}-${idx}`} className="flex items-center gap-3">
                <div
                  draggable={!isDecryptMode}
                  onDragStart={(e) => {
                    if (isDecryptMode) return;
                    e.stopPropagation();
                    e.dataTransfer.setData(DRAG_STEP_MIME, String(idx));
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    const types = e.dataTransfer.types;
                    if (
                      types.includes(DRAG_STEP_MIME) ||
                      types.includes(DRAG_OP_MIME) ||
                      types.includes(DRAG_RECIPE_MIME)
                    ) {
                      e.preventDefault();
                      e.stopPropagation();
                      setDragOverIdx(idx);
                    }
                  }}
                  onDragLeave={() => {
                    if (dragOverIdx === idx) setDragOverIdx(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsContainerDragOver(false);
                    setDragOverIdx(null);

                    const recipeId = e.dataTransfer.getData(DRAG_RECIPE_MIME);
                    if (recipeId) {
                      onDropRecipe(recipeId, idx);
                      return;
                    }

                    const opId = e.dataTransfer.getData(DRAG_OP_MIME);
                    if (opId) {
                      onDropAlgorithm(opId, idx);
                      return;
                    }

                    const stepStr = e.dataTransfer.getData(DRAG_STEP_MIME);
                    if (stepStr !== '' && !isDecryptMode) {
                      const fromIdx = Number(stepStr);
                      if (!Number.isNaN(fromIdx)) {
                        onReorderStep(fromIdx, idx);
                      }
                    }
                  }}
                  onClick={() => onSelectStep(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectStep(idx);
                    }
                  }}
                  data-tour={idx === 0 ? 'step-card' : undefined}
                  className={`flex min-w-60 max-w-72 cursor-pointer flex-col justify-between rounded-lg border p-3 transition-colors ${
                    isCardDragOver
                      ? 'border-ctp-blue ring-2 ring-ctp-blue/40 bg-ctp-blue/10'
                      : error
                        ? `border-ctp-red ${isSelected ? 'bg-ctp-red/10' : 'bg-ctp-base'}`
                        : isSelected
                          ? isDecryptMode
                            ? 'border-ctp-peach bg-ctp-yellow/10'
                            : 'border-ctp-blue bg-ctp-blue/10'
                          : step.enabled
                            ? 'border-ctp-surface0 bg-ctp-base hover:border-ctp-surface1'
                            : 'border-ctp-surface0 bg-ctp-mantle opacity-65'
                  }`}
                >
                  {/* Step Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {!isDecryptMode && (
                          <GripVertical className="h-3.5 w-3.5 shrink-0 cursor-grab text-ctp-overlay1 active:cursor-grabbing" />
                        )}
                        <span className="font-mono text-xs font-medium text-ctp-overlay2 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="truncate text-sm font-semibold text-ctp-text">
                          {algorithmText(algorithm, lang).name}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-ctp-subtext0 tabular-nums">
                        {step.enabled ? t('step.frames', {count: trace.frames.length}) : t('step.bypassed')} ·{' '}
                        {isInverted ? t('step.inverted') : t(`category.${algorithm.category}`)}
                      </p>
                    </div>

                    {/* Step Actions (disabled reordering while in auto-reversed Decrypt preview to keep source order clean) */}
                    <div
                      data-tour={idx === 0 ? 'step-actions' : undefined}
                      className="flex items-center gap-0.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {!isDecryptMode && (
                        <>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onMoveStep(idx, -1)}
                            aria-label={t('step.moveEarlier')}
                            className="rounded p-1 text-ctp-overlay2 hover:bg-ctp-surface0 hover:text-ctp-subtext1 disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === executedSteps.length - 1}
                            onClick={() => onMoveStep(idx, 1)}
                            aria-label={t('step.moveLater')}
                            className="rounded p-1 text-ctp-overlay2 hover:bg-ctp-surface0 hover:text-ctp-subtext1 disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleStep(step.instanceId)}
                        aria-label={step.enabled ? t('step.disable') : t('step.enable')}
                        className="rounded p-1 text-ctp-overlay2 hover:bg-ctp-surface0 hover:text-ctp-subtext1"
                      >
                        {step.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveStep(step.instanceId)}
                        aria-label={t('step.remove')}
                        className="rounded p-1 text-ctp-overlay2 hover:bg-ctp-red/10 hover:text-ctp-red"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Mini animated text pass-through preview */}
                  <div className="mt-2.5 flex items-center justify-between gap-1.5 rounded-md border border-ctp-surface0 bg-ctp-mantle px-2.5 py-1.5 font-mono text-[11px]">
                    <span className="truncate text-ctp-subtext0">{truncateMiddle(input, 10)}</span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-ctp-blue" />
                    <span className="truncate font-semibold text-ctp-text">{truncateMiddle(output, 10)}</span>
                  </div>
                  {error && (
                    <p role="alert" className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-ctp-red">
                      <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" />
                      <span>{error}</span>
                    </p>
                  )}

                  {/* Auto-generated parameter controls */}
                  {algorithm.paramSchema.length > 0 && (
                    <div
                      data-tour={idx === 0 ? 'step-params' : undefined}
                      className="mt-3 flex flex-col gap-2 border-t border-ctp-surface0 pt-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {algorithm.paramSchema.map((field) => {
                        const value = effectiveParams[field.key];
                        if (field.type === 'number') {
                          return (
                            <label key={field.key} className="flex flex-col gap-1 text-xs">
                              <div className="flex items-center justify-between text-ctp-subtext0">
                                <span>{algorithmText(algorithm, lang).paramLabel(field.key, field.label)}</span>
                                <span className="font-mono font-semibold text-ctp-text tabular-nums">
                                  {value}{' '}
                                  {field.unit
                                    ? algorithmText(algorithm, lang).paramLabel(`${field.key}.unit`, field.unit)
                                    : ''}
                                </span>
                              </div>
                              <input
                                type="range"
                                min={field.min ?? -25}
                                max={field.max ?? 25}
                                step={field.step ?? 1}
                                value={Number(value ?? 0)}
                                onChange={(e) => onUpdateParam(step.instanceId, field.key, Number(e.target.value))}
                                className="h-1.5 w-full cursor-pointer accent-ctp-blue"
                              />
                            </label>
                          );
                        }

                        if (field.type === 'text') {
                          return (
                            <label key={field.key} className="flex items-center justify-between gap-2 text-xs">
                              <span className="text-ctp-subtext0 whitespace-nowrap">
                                {algorithmText(algorithm, lang).paramLabel(field.key, field.label)}
                              </span>
                              <input
                                type="text"
                                value={String(value ?? '')}
                                placeholder={field.placeholder}
                                onChange={(e) => onUpdateParam(step.instanceId, field.key, e.target.value)}
                                className="w-24 rounded border border-ctp-surface0 bg-ctp-base px-2 py-1 font-mono text-xs text-ctp-text focus:border-ctp-blue focus:outline-none"
                              />
                            </label>
                          );
                        }

                        return (
                          <label key={field.key} className="flex items-center justify-between gap-2 text-xs">
                            <span className="text-ctp-subtext0">
                              {algorithmText(algorithm, lang).paramLabel(field.key, field.label)}
                            </span>
                            <input
                              type="checkbox"
                              disabled={isDecryptMode && field.key === 'decode'}
                              checked={Boolean(value)}
                              onChange={(e) => onUpdateParam(step.instanceId, field.key, e.target.checked)}
                              className="h-4 w-4 cursor-pointer rounded border-ctp-surface1 accent-ctp-blue disabled:opacity-60"
                            />
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Animated connector arrow between stages */}
                {idx < executedSteps.length - 1 && (
                  <div className="hidden flex-col items-center gap-1 sm:flex">
                    <motion.div
                      animate={{
                        x: isSelected ? [0, 4, 0] : 0,
                        opacity: isSelected ? 1 : 0.45,
                      }}
                      transition={{repeat: isSelected ? Infinity : 0, duration: 1.2}}
                      className="flex items-center text-ctp-blue"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </motion.div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
