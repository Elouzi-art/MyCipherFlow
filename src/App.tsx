import {lazy, Suspense, useEffect, useMemo, useRef, useState} from 'react';
import {ALGORITHM_MAP, executePipeline, PRESET_RECIPES} from './algorithms/registry';
import type {AlgorithmParams, AnyAlgorithm, ParamValue, PresetRecipe, RecipeStep} from './algorithms/types';
import {AnimationStage} from './components/AnimationStage';
import {InputPanel, OutputPanel} from './components/IOPanels';
import {RecipePipeline} from './components/RecipePipeline';
import {TopBar} from './components/TopBar';
import {WorkbenchSidebar} from './components/WorkbenchSidebar';
import {createId} from './id';
import {ShareMenu} from './components/ShareMenu';
import {parseRecipeJson, recipeFromHash, recipeToHash, serializeRecipe, type SharedRecipe} from './recipeShare';
import {loadStoredRecipes, SAVED_RECIPES_KEY} from './recipeStorage';
// Tour data is small and needed at startup (?tour=...); the tour UI is loaded on first use.
import {clearTourFromUrl, getTourFromUrl, TOUR_MAP, type TourDefinition} from './tour/tours';

const TourMenu = lazy(() => import('./tour/TourMenu').then((m) => ({default: m.TourMenu})));
const TourOverlay = lazy(() => import('./tour/TourOverlay').then((m) => ({default: m.TourOverlay})));

function createStepInstance(algo: AnyAlgorithm, overrideParams?: AlgorithmParams, enabled = true): RecipeStep {
  return {
    instanceId: `${algo.id}-${createId()}`,
    algorithmId: algo.id,
    enabled,
    params: {
      ...algo.defaultParams,
      ...(overrideParams ?? {}),
    },
  };
}

function stepsFromPreset(preset: Pick<PresetRecipe, 'steps'>): RecipeStep[] {
  return preset.steps
    .map((s) => {
      const algo = ALGORITHM_MAP[s.algorithmId];
      return algo ? createStepInstance(algo, s.params, s.enabled ?? true) : null;
    })
    .filter((s): s is RecipeStep => s !== null);
}

function downloadFile(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], {type: 'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function clampInsertIndex(insertIndex: number | undefined, length: number): number {
  return insertIndex === undefined || insertIndex < 0 || insertIndex > length ? length : insertIndex;
}

export default function App() {
  const [recipeDropMode, setRecipeDropMode] = useState<'replace' | 'add'>('replace');

  // A shared link (app.html#recipe=...) replaces the default recipe on load.
  const [sharedAtLoad] = useState(() => recipeFromHash(window.location.hash));
  const [input, setInput] = useState(() => sharedAtLoad?.input ?? PRESET_RECIPES[0].sampleInput);
  const [recipeSteps, setRecipeSteps] = useState<RecipeStep[]>(() =>
    stepsFromPreset(sharedAtLoad ?? PRESET_RECIPES[0]),
  );
  const [isDecryptMode, setIsDecryptMode] = useState(() => sharedAtLoad?.mode === 'decrypt');
  const [savedRecipes, setSavedRecipes] = useState<PresetRecipe[]>(() => loadStoredRecipes());
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);

  // Interactive guide: started from the Guide page (?tour=<id>) or from the top bar.
  const [activeTour, setActiveTour] = useState<TourDefinition | null>(() => getTourFromUrl());
  const [tourMenuOpen, setTourMenuOpen] = useState(false);
  // Mounted once first opened, then kept so its closing animation still plays.
  const [tourMenuLoaded, setTourMenuLoaded] = useState(false);
  useEffect(() => {
    if (tourMenuOpen) setTourMenuLoaded(true);
  }, [tourMenuOpen]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_RECIPES_KEY, JSON.stringify(savedRecipes));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedRecipes]);

  // Remove "#recipe=..." once loaded so later edits are not confused with the shared version,
  // and load a link pasted into this tab's address bar.
  useEffect(() => {
    function clearRecipeHash() {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    if (sharedAtLoad) clearRecipeHash();

    function onHashChange() {
      const shared = recipeFromHash(window.location.hash);
      if (!shared) return;
      applySharedRecipe(shared);
      clearRecipeHash();
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [sharedAtLoad]);

  const {executedSteps, finalOutput} = useMemo(
    () => executePipeline(input, recipeSteps, isDecryptMode),
    [input, recipeSteps, isDecryptMode],
  );

  const safeStepIndex = executedSteps.length === 0 ? 0 : Math.min(activeStepIndex, executedSteps.length - 1);
  const activeExecution = executedSteps[safeStepIndex] ?? null;
  const totalFrames = activeExecution?.trace.frames.length ?? 0;

  useEffect(() => {
    if (totalFrames > 0 && frameIndex >= totalFrames) {
      setFrameIndex(totalFrames - 1);
    }
  }, [totalFrames, frameIndex]);

  useEffect(() => {
    if (!isPlaying || !activeExecution) return;

    // One timeout per frame: each tick reads the current frame/step from this render,
    // so no state setter is called from inside another setter's updater.
    const timer = window.setTimeout(
      () => {
        if (frameIndex < totalFrames - 1) {
          setFrameIndex(frameIndex + 1);
        } else if (safeStepIndex < executedSteps.length - 1) {
          setActiveStepIndex(safeStepIndex + 1);
          setFrameIndex(0);
        } else {
          setIsPlaying(false);
        }
      },
      Math.round(900 / speed),
    );

    return () => window.clearTimeout(timer);
  }, [isPlaying, speed, frameIndex, totalFrames, safeStepIndex, executedSteps.length, activeExecution]);

  function handleAddOperation(algo: AnyAlgorithm, insertIndex?: number) {
    const newStep = createStepInstance(algo);
    const target = clampInsertIndex(insertIndex, recipeSteps.length);
    setRecipeSteps((prev) => {
      const next = [...prev];
      next.splice(Math.min(target, next.length), 0, newStep);
      return next;
    });
    setActiveStepIndex(isDecryptMode ? 0 : target);
    setFrameIndex(0);
    setIsPlaying(false);
  }

  function handleUpdateParam(instanceId: string, key: string, value: ParamValue) {
    setRecipeSteps((prev) =>
      prev.map((step) => (step.instanceId === instanceId ? {...step, params: {...step.params, [key]: value}} : step)),
    );
    setFrameIndex(0);
    setIsPlaying(false);
  }

  function handleToggleStep(instanceId: string) {
    setRecipeSteps((prev) =>
      prev.map((step) => (step.instanceId === instanceId ? {...step, enabled: !step.enabled} : step)),
    );
    setFrameIndex(0);
    setIsPlaying(false);
  }

  function handleMoveStep(index: number, direction: -1 | 1) {
    handleReorderStep(index, index + direction);
  }

  function handleReorderStep(fromIndex: number, toIndex: number) {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      fromIndex >= recipeSteps.length ||
      toIndex < 0 ||
      toIndex >= recipeSteps.length
    ) {
      return;
    }
    setRecipeSteps((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    });
    setActiveStepIndex(toIndex);
    setFrameIndex(0);
    setIsPlaying(false);
  }

  function handleReverseOperations() {
    setRecipeSteps((prev) => [...prev].reverse());
    setActiveStepIndex(0);
    setFrameIndex(0);
    setIsPlaying(false);
  }

  function handleToggleDecryptMode(decrypt: boolean) {
    setIsDecryptMode(decrypt);
    setActiveStepIndex(0);
    setFrameIndex(0);
    setIsPlaying(false);
  }

  function handleRemoveStep(instanceId: string) {
    setRecipeSteps((prev) => prev.filter((s) => s.instanceId !== instanceId));
    setFrameIndex(0);
    setIsPlaying(false);
  }

  function handleClearRecipe() {
    setRecipeSteps([]);
    setIsDecryptMode(false);
    setActiveStepIndex(0);
    setFrameIndex(0);
    setIsPlaying(false);
  }

  function handleSaveRecipe(name: string, description: string) {
    const newRecipe: PresetRecipe = {
      id: `custom-${createId()}`,
      name,
      description:
        description ||
        `Custom chain of ${recipeSteps.length} ${recipeSteps.length === 1 ? 'operation' : 'operations'}.`,
      sampleInput: input,
      mode: isDecryptMode ? 'decrypt' : 'forward',
      isCustom: true,
      createdAt: new Date().toISOString(),
      steps: recipeSteps.map((s) => ({
        algorithmId: s.algorithmId,
        params: {...s.params},
        enabled: s.enabled,
      })),
    };
    setSavedRecipes((prev) => [newRecipe, ...prev]);
  }

  function handleDeleteSavedRecipe(id: string) {
    setSavedRecipes((prev) => prev.filter((r) => r.id !== id));
  }

  function handleSelectStep(index: number) {
    setActiveStepIndex(index);
    setFrameIndex(0);
    setIsPlaying(false);
  }

  function currentSharedRecipe(): SharedRecipe {
    return {
      input,
      mode: isDecryptMode ? 'decrypt' : 'forward',
      steps: recipeSteps.map((s) => ({algorithmId: s.algorithmId, params: {...s.params}, enabled: s.enabled})),
    };
  }

  function applySharedRecipe(shared: SharedRecipe) {
    setInput(shared.input);
    setRecipeSteps(stepsFromPreset(shared));
    setIsDecryptMode(shared.mode === 'decrypt');
    setActiveStepIndex(0);
    setFrameIndex(0);
    setIsPlaying(false);
  }

  function handleImportRecipe(text: string): string | null {
    const shared = parseRecipeJson(text);
    if (!shared) return 'This file is not a CipherFlow recipe (JSON exported from CipherFlow expected).';
    if (stepsFromPreset(shared).length === 0) return 'This recipe has no operation that CipherFlow knows.';
    applySharedRecipe(shared);
    return null;
  }

  function handleLoadPreset(preset: PresetRecipe, insertIndex?: number) {
    const steps = stepsFromPreset(preset);

    if (recipeDropMode === 'add') {
      const target = clampInsertIndex(insertIndex, recipeSteps.length);
      setRecipeSteps((prev) => {
        const next = [...prev];
        next.splice(Math.min(target, next.length), 0, ...steps);
        return next;
      });
      setActiveStepIndex(isDecryptMode ? 0 : target);
    } else {
      setInput(preset.sampleInput);
      setRecipeSteps(steps);
      setIsDecryptMode(preset.mode === 'decrypt');
      setActiveStepIndex(0);
    }
    setFrameIndex(0);
    setIsPlaying(false);
  }

  function handleDropAlgorithmId(algoId: string, insertIndex?: number) {
    const algo = ALGORITHM_MAP[algoId];
    if (algo) handleAddOperation(algo, insertIndex);
  }

  function handleDropRecipeId(recipeId: string, insertIndex?: number) {
    const recipe = [...savedRecipes, ...PRESET_RECIPES].find((r) => r.id === recipeId);
    if (recipe) handleLoadPreset(recipe, insertIndex);
  }

  function handleStartTour(tourId: string) {
    const tour = TOUR_MAP[tourId];
    if (!tour) return;
    setIsPlaying(false);
    setTourMenuOpen(false);
    setActiveTour(tour);
  }

  function handleCloseTour() {
    setActiveTour(null);
    clearTourFromUrl();
  }

  function handleStepBack() {
    setIsPlaying(false);
    setFrameIndex((f) => Math.max(0, f - 1));
  }

  function handleStepForward() {
    setIsPlaying(false);
    setFrameIndex((f) => Math.min(totalFrames - 1, f + 1));
  }

  function handleResetFrame() {
    setIsPlaying(false);
    setFrameIndex(0);
  }

  // Keyboard shortcuts. The ref always holds this render's handler, so the
  // listener is attached once and never reads stale state.
  const shortcutHandler = useRef<(e: KeyboardEvent) => void>(() => {});
  shortcutHandler.current = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (activeTour || tourMenuOpen) return;
    const target = e.target instanceof HTMLElement ? e.target : null;
    // Typing in a field, or Space/Enter on a focused button, keeps its normal behavior.
    if (target?.closest('input, textarea, select, [contenteditable="true"], [role="menu"], [role="dialog"]')) return;
    if ((e.key === ' ' || e.key === 'Enter') && target?.closest('button, [role="button"], a')) return;

    if (e.key === ' ') handleTogglePlay();
    else if (e.key === 'ArrowLeft' && e.shiftKey) handleSelectStep(Math.max(0, safeStepIndex - 1));
    else if (e.key === 'ArrowRight' && e.shiftKey)
      handleSelectStep(Math.min(executedSteps.length - 1, safeStepIndex + 1));
    else if (e.key === 'ArrowLeft') handleStepBack();
    else if (e.key === 'ArrowRight') handleStepForward();
    else if (e.key === 'Home') handleResetFrame();
    else return;
    e.preventDefault();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => shortcutHandler.current(e);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function handleTogglePlay() {
    if (!activeExecution) return;
    if (!isPlaying && frameIndex >= totalFrames - 1 && safeStepIndex >= executedSteps.length - 1) {
      setActiveStepIndex(0);
      setFrameIndex(0);
    }
    setIsPlaying((prev) => !prev);
  }

  return (
    <div className="flex min-h-screen flex-col bg-ctp-mantle text-ctp-text">
      <TopBar
        isPlaying={isPlaying}
        canPlay={Boolean(activeExecution)}
        onTogglePlay={handleTogglePlay}
        onOpenGuide={() => setTourMenuOpen(true)}
      />

      <div className="flex flex-1 flex-col lg:flex-row">
        <WorkbenchSidebar
          savedRecipes={savedRecipes}
          recipeDropMode={recipeDropMode}
          onChangeRecipeDropMode={setRecipeDropMode}
          onAddOperation={(algo) => handleAddOperation(algo)}
          onLoadPreset={(preset) => handleLoadPreset(preset)}
          onDeleteSavedRecipe={handleDeleteSavedRecipe}
        />
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 p-4 sm:p-6">
          {/* 1. Input Box on Top */}
          <InputPanel
            input={input}
            onChangeInput={(val) => {
              setInput(val);
              setFrameIndex(0);
              setIsPlaying(false);
            }}
          />

          {/* 2. Recipe Under Input (Drag & Drop, Decrypt Mode, Reverse Order, Save as Recipe) */}
          <RecipePipeline
            executedSteps={executedSteps}
            activeStepIndex={safeStepIndex}
            isDecryptMode={isDecryptMode}
            onToggleDecryptMode={handleToggleDecryptMode}
            onReverseOperations={handleReverseOperations}
            onSelectStep={handleSelectStep}
            onUpdateParam={handleUpdateParam}
            onToggleStep={handleToggleStep}
            onMoveStep={handleMoveStep}
            onReorderStep={handleReorderStep}
            onDropAlgorithm={handleDropAlgorithmId}
            onDropRecipe={handleDropRecipeId}
            onRemoveStep={handleRemoveStep}
            onClearRecipe={handleClearRecipe}
            onSaveRecipe={handleSaveRecipe}
            shareMenu={
              <ShareMenu
                canShare={recipeSteps.length > 0}
                getShareUrl={() =>
                  `${window.location.origin}${window.location.pathname}${recipeToHash(currentSharedRecipe())}`
                }
                onExport={() => downloadFile('cipherflow-recipe.json', serializeRecipe(currentSharedRecipe()))}
                onImport={handleImportRecipe}
              />
            }
          />

          {/* 3. Animation Stage Under Recipe */}
          <AnimationStage
            activeExecution={activeExecution}
            activeStepIndex={safeStepIndex}
            totalSteps={executedSteps.length}
            frameIndex={frameIndex}
            isPlaying={isPlaying}
            speed={speed}
            onSetFrameIndex={(idx) => {
              setIsPlaying(false);
              setFrameIndex(idx);
            }}
            onTogglePlay={handleTogglePlay}
            onStepBack={handleStepBack}
            onStepForward={handleStepForward}
            onResetFrame={handleResetFrame}
            onChangeSpeed={setSpeed}
            onSelectStep={handleSelectStep}
          />

          {/* 4. Output Box Under Animation */}
          <OutputPanel
            finalOutput={finalOutput}
            stageOutput={activeExecution ? activeExecution.output : null}
            stageName={activeExecution ? activeExecution.algorithm.name : null}
            isDecryptMode={isDecryptMode}
            onUseAsInput={(val) => {
              setInput(val);
              setFrameIndex(0);
              setIsPlaying(false);
            }}
          />
        </main>
      </div>

      <Suspense fallback={null}>
        {tourMenuLoaded && (
          <TourMenu open={tourMenuOpen} onClose={() => setTourMenuOpen(false)} onSelect={handleStartTour} />
        )}

        {activeTour && (
          <TourOverlay
            key={activeTour.id}
            tour={activeTour}
            onClose={handleCloseTour}
            onOpenMenu={() => {
              handleCloseTour();
              setTourMenuOpen(true);
            }}
          />
        )}
      </Suspense>
    </div>
  );
}
