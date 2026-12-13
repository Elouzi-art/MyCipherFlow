import {
  BookMarked,
  ChevronDown,
  Cpu,
  GripVertical,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {ALGORITHMS, PRESET_RECIPES} from '../algorithms/registry';
import type {AnyAlgorithm, PresetRecipe} from '../algorithms/types';
import {useI18n, type MessageKey} from '../i18n';
import {algorithmText, presetText} from '../i18n/algorithms';

export const DRAG_OP_MIME = 'application/x-cipherflow-op';
export const DRAG_RECIPE_MIME = 'application/x-cipherflow-recipe';

interface WorkbenchSidebarProps {
  savedRecipes: PresetRecipe[];
  recipeDropMode: 'replace' | 'add';
  onChangeRecipeDropMode: (mode: 'replace' | 'add') => void;
  onAddOperation: (algorithm: AnyAlgorithm) => void;
  onLoadPreset: (preset: PresetRecipe) => void;
  onDeleteSavedRecipe: (id: string) => void;
}

export function WorkbenchSidebar({
  savedRecipes,
  recipeDropMode,
  onChangeRecipeDropMode,
  onAddOperation,
  onLoadPreset,
  onDeleteSavedRecipe,
}: WorkbenchSidebarProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [operationsOpen, setOperationsOpen] = useState(true);
  const [recipesOpen, setRecipesOpen] = useState(true);
  const [query, setQuery] = useState('');
  const {lang, t, tp} = useI18n();

  const filteredAlgorithms = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALGORITHMS;
    // Matches the English and the displayed (possibly French) name, category and summary.
    return ALGORITHMS.filter((algo) => {
      const text = algorithmText(algo, lang);
      return [algo.name, algo.category, algo.summary, text.name, text.summary, t(`category.${algo.category}`)].some(
        (s) => s.toLowerCase().includes(q),
      );
    });
  }, [query, lang, t]);

  const allRecipes = useMemo(() => [...savedRecipes, ...PRESET_RECIPES], [savedRecipes]);

  // Retracted rail state
  if (!sidebarOpen) {
    return (
      <aside
        data-tour="sidebar"
        aria-label={t('sidebar.collapsedAria')}
        className="flex shrink-0 flex-row items-center justify-between gap-2 border-b border-ctp-surface0 bg-ctp-base px-3 py-2 lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:w-12 lg:flex-col lg:justify-start lg:border-r lg:border-b-0 lg:px-0 lg:py-3"
      >
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          title={t('sidebar.expand')}
          aria-label={t('sidebar.expand')}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ctp-subtext0 transition-colors hover:bg-ctp-surface0/60 hover:text-ctp-text"
        >
          <PanelLeftOpen className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 lg:mt-2 lg:flex-col">
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(true);
              setOperationsOpen(true);
            }}
            title={`${t('sidebar.operations')} (${ALGORITHMS.length})`}
            aria-label={t('sidebar.openOperations')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ctp-subtext0 transition-colors hover:bg-ctp-surface0/60 hover:text-ctp-blue"
          >
            <Cpu className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(true);
              setRecipesOpen(true);
            }}
            title={`${t('sidebar.recipes')} (${allRecipes.length})`}
            aria-label={t('sidebar.openRecipes')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ctp-subtext0 transition-colors hover:bg-ctp-surface0/60 hover:text-ctp-blue"
          >
            <BookMarked className="h-4 w-4" />
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside
      data-tour="sidebar"
      aria-label={t('sidebar.aria')}
      className="flex w-full shrink-0 flex-col border-b border-ctp-surface0 bg-ctp-base lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:w-72 lg:border-r lg:border-b-0"
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-ctp-surface0 px-4 py-2.5">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ctp-overlay2">
          {t('sidebar.library')}
        </span>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          title={t('sidebar.collapse')}
          aria-label={t('sidebar.collapse')}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-ctp-subtext0 transition-colors hover:bg-ctp-surface0/60 hover:text-ctp-text"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Sections */}
      <div className="flex-1 divide-y divide-ctp-surface0 overflow-y-auto">
        {/* Retractable Section 1: Operations */}
        <div data-tour="operations">
          <button
            type="button"
            onClick={() => setOperationsOpen((prev) => !prev)}
            aria-expanded={operationsOpen}
            className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-ctp-mantle/60"
          >
            <span className="flex items-center gap-2">
              <Cpu className="h-3.5 w-3.5 text-ctp-blue" />
              <span className="font-display text-xs font-semibold text-ctp-text">{t('sidebar.operations')}</span>
              <span className="rounded-full bg-ctp-surface0/70 px-1.5 py-0.5 font-mono text-[10px] text-ctp-subtext0 tabular-nums">
                {ALGORITHMS.length}
              </span>
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-ctp-subtext0 transition-transform ${
                operationsOpen ? 'rotate-0' : '-rotate-90'
              }`}
            />
          </button>

          {operationsOpen && (
            <div className="px-3 pb-4">
              <div className="relative mb-2.5">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ctp-overlay2" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('sidebar.filter')}
                  aria-label={t('sidebar.filterAria')}
                  className="w-full rounded-lg border border-ctp-surface0 bg-ctp-mantle py-1.5 pr-2.5 pl-8 text-xs text-ctp-text placeholder:text-ctp-overlay2 focus:border-ctp-blue focus:outline-none"
                />
              </div>

              {filteredAlgorithms.length === 0 ? (
                <p className="py-3 text-center text-xs text-ctp-subtext0">No operations match "{query}".</p>
              ) : (
                <ul className="space-y-1.5">
                  {filteredAlgorithms.map((algo) => (
                    <li
                      key={algo.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData(DRAG_OP_MIME, algo.id);
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      className="group flex cursor-grab items-center justify-between gap-2 rounded-lg border border-ctp-surface0/70 bg-ctp-mantle/60 px-2.5 py-2 transition-colors hover:border-ctp-blue/40 hover:bg-ctp-mantle active:cursor-grabbing"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <GripVertical className="h-3.5 w-3.5 shrink-0 text-ctp-overlay1 opacity-60 group-hover:opacity-100" />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-ctp-text">
                            {algorithmText(algo, lang).name}
                          </div>
                          <div className="font-mono text-[10px] text-ctp-overlay2">
                            {t(`category.${algo.category}` as MessageKey)}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAddOperation(algo)}
                        title={t('sidebar.add', {name: algorithmText(algo, lang).name})}
                        aria-label={t('sidebar.addAria', {name: algorithmText(algo, lang).name})}
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-ctp-blue/15 text-ctp-blue transition-colors hover:bg-ctp-blue hover:text-ctp-base"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Retractable Section 2: Recipes (below Operations) */}
        <div data-tour="recipes">
          <button
            type="button"
            onClick={() => setRecipesOpen((prev) => !prev)}
            aria-expanded={recipesOpen}
            className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-ctp-mantle/60"
          >
            <span className="flex items-center gap-2">
              <BookMarked className="h-3.5 w-3.5 text-ctp-blue" />
              <span className="font-display text-xs font-semibold text-ctp-text">{t('sidebar.recipes')}</span>
              <span className="rounded-full bg-ctp-surface0/70 px-1.5 py-0.5 font-mono text-[10px] text-ctp-subtext0 tabular-nums">
                {allRecipes.length}
              </span>
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-ctp-subtext0 transition-transform ${
                recipesOpen ? 'rotate-0' : '-rotate-90'
              }`}
            />
          </button>

          {recipesOpen && (
            <div className="px-3 pb-4">
              {/* Replace / Add mode toggle */}
              <div data-tour="recipe-mode" className="mb-2.5 flex items-center justify-between gap-2">
                <span className="text-[11px] text-ctp-subtext0">{t('sidebar.onDrop')}</span>
                <div className="inline-flex rounded-md bg-ctp-surface0/70 p-0.5">
                  <button
                    type="button"
                    onClick={() => onChangeRecipeDropMode('replace')}
                    className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      recipeDropMode === 'replace'
                        ? 'bg-ctp-base text-ctp-text shadow-sm'
                        : 'text-ctp-subtext0 hover:text-ctp-text'
                    }`}
                  >
                    {t('sidebar.replace')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeRecipeDropMode('add')}
                    className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      recipeDropMode === 'add'
                        ? 'bg-ctp-blue text-ctp-base shadow-sm'
                        : 'text-ctp-subtext0 hover:text-ctp-text'
                    }`}
                  >
                    {t('sidebar.addMode')}
                  </button>
                </div>
              </div>

              <ul className="space-y-1.5">
                {allRecipes.map((recipe) => (
                  <li
                    key={recipe.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData(DRAG_RECIPE_MIME, recipe.id);
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    className="group flex cursor-grab items-center justify-between gap-2 rounded-lg border border-ctp-surface0/70 bg-ctp-mantle/60 px-2.5 py-2 transition-colors hover:border-ctp-blue/40 hover:bg-ctp-mantle active:cursor-grabbing"
                  >
                    <button
                      type="button"
                      onClick={() => onLoadPreset(recipe)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      title={presetText(recipe, lang).description}
                    >
                      <GripVertical className="h-3.5 w-3.5 shrink-0 text-ctp-overlay1 opacity-60 group-hover:opacity-100" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-ctp-text">
                          {presetText(recipe, lang).name}
                        </div>
                        <div className="truncate font-mono text-[10px] text-ctp-overlay2">
                          {tp('sidebar.steps', recipe.steps.length)} ·{' '}
                          {recipe.isCustom ? t('sidebar.saved') : t('sidebar.preset')}
                        </div>
                      </div>
                    </button>

                    {recipe.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteSavedRecipe(recipe.id)}
                        title={t('sidebar.delete', {name: recipe.name})}
                        aria-label={t('sidebar.delete', {name: recipe.name})}
                        className="rounded p-1 text-ctp-subtext0 hover:bg-ctp-red/15 hover:text-ctp-red"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
