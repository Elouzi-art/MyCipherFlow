/**
 * INTERACTIVE GUIDE — tour definitions
 * ------------------------------------
 * A tour is an ordered list of steps. Each step spotlights a real element of the
 * Workbench, found through `data-tour="..."` attributes placed on the components.
 *
 * To add a step: put a `data-tour="my-anchor"` attribute on the element,
 * declare a step below, then reference it from one or more tours.
 * To add a topic: add an entry to `TOURS` — the menu picks it up automatically.
 *
 * Text supports **bold** for emphasis.
 */

export type TourIconKey = 'sparkles' | 'workflow' | 'film' | 'bookmark' | 'undo' | 'compass';

export interface TourStep {
  id: string;
  /** CSS selectors tried in order; the first visible element is spotlighted. */
  targets: string[];
  title: string;
  body: string;
  /** Preferred popover side. The overlay falls back to any side that fits. */
  placement?: 'top' | 'bottom' | 'left' | 'right';
}

export interface TourDefinition {
  id: string;
  /** Goal-oriented sentence shown in the menu ("I want to…"). */
  goal: string;
  title: string;
  description: string;
  icon: TourIconKey;
  minutes: number;
  steps: TourStep[];
}

const at = (name: string) => `[data-tour="${name}"]`;

const S = {
  welcome: {
    id: 'welcome',
    targets: [],
    title: 'Welcome to the Workbench',
    body: 'This quick tour highlights each part of CipherFlow. Use **Next** or the arrow keys, and press **Esc** to leave at any time.',
  },
  input: {
    id: 'input',
    targets: [at('input')],
    title: 'Start with your data',
    body: 'Type or paste text here. The counters show characters and bytes, and the sample chips fill the box in one click.',
    placement: 'bottom',
  },
  operations: {
    id: 'operations',
    targets: [at('operations'), at('sidebar')],
    title: 'Pick an operation',
    body: 'The **Operations** library lists every algorithm. Filter by name or category, then click **+** or drag an operation onto the recipe.',
    placement: 'right',
  },
  pipeline: {
    id: 'pipeline',
    targets: [at('pipeline')],
    title: 'Your recipe',
    body: 'A recipe is an ordered chain of operations. Data flows through the cards **left to right**, and each card receives the previous output.',
    placement: 'bottom',
  },
  stepCard: {
    id: 'step-card',
    targets: [at('step-card'), at('pipeline')],
    title: 'An operation card',
    body: 'Each card shows its input → output preview. **Click a card** to select it and inspect its animation below.',
    placement: 'bottom',
  },
  stepParams: {
    id: 'step-params',
    targets: [at('step-params'), at('pipeline')],
    title: 'Tune the parameters',
    body: 'Parameters are generated from each algorithm (shift, key, decode…). The pipeline recomputes instantly when you change them.',
    placement: 'bottom',
  },
  stepActions: {
    id: 'step-actions',
    targets: [at('step-actions'), at('pipeline')],
    title: 'Reorder, bypass or remove',
    body: 'Use the arrows (or drag the card) to reorder, the **eye** to bypass a step without deleting it, and the bin to remove it. Order changes the result.',
    placement: 'bottom',
  },
  reverseOrder: {
    id: 'reverse-order',
    targets: [at('reverse-order'), at('pipeline')],
    title: 'Reverse the order',
    body: '**Reverse Order** flips the whole chain in one click — handy to build the inverse of a recipe by hand.',
    placement: 'bottom',
  },
  play: {
    id: 'play',
    targets: [at('play')],
    title: 'Run the recipe',
    body: '**Start Recipe** plays every stage one after the other. Press it again to pause.',
    placement: 'bottom',
  },
  stage: {
    id: 'stage',
    targets: [at('animation')],
    title: 'The Animation Stage',
    body: 'This is where each transformation becomes visible. The panel shows the selected operation, its explanation, and the data moving through it.',
    placement: 'top',
  },
  stageNav: {
    id: 'stage-nav',
    targets: [at('stage-nav'), at('stage-header')],
    title: 'Switch between stages',
    body: 'With several operations, **Prev stage** and **Next stage** jump between them. You can also click a card in the recipe.',
    placement: 'bottom',
  },
  playback: {
    id: 'playback',
    targets: [at('playback'), at('animation')],
    title: 'Navigate the frames',
    body: 'Drag the **scrubber** or use step back / play / step forward to inspect one frame at a time. Each frame explains what just happened.',
    placement: 'top',
  },
  speed: {
    id: 'speed',
    targets: [at('speed'), at('animation')],
    title: 'Playback speed',
    body: 'Slow it down to **0.5x** to study a tricky step, or speed up to **2x** to get through it faster.',
    placement: 'top',
  },
  output: {
    id: 'output',
    targets: [at('output')],
    title: 'Read the result',
    body: 'The final output appears here. Switch between **Text** and **Hex**, copy it, or compare it with the active stage value.',
    placement: 'top',
  },
  sendToInput: {
    id: 'send-to-input',
    targets: [at('send-to-input'), at('output')],
    title: 'Send it back as input',
    body: '**Send to Input** moves the output into the Input box so you can test a round trip.',
    placement: 'top',
  },
  decryptToggle: {
    id: 'decrypt-toggle',
    targets: [at('decrypt-toggle'), at('pipeline')],
    title: 'Switch to Decrypt',
    body: '**Decrypt** runs the recipe in reverse order and inverts each step’s parameters, so the original text comes back.',
    placement: 'bottom',
  },
  roundTripDone: {
    id: 'round-trip-done',
    targets: [],
    title: 'Check the round trip',
    body: 'With the encrypted text as input and **Decrypt** on, the output should match your original message. If it doesn’t, an operation may not be reversible.',
  },
  saveRecipe: {
    id: 'save-recipe',
    targets: [at('save-recipe'), at('pipeline')],
    title: 'Save your recipe',
    body: '**Save as Recipe** stores the current chain, its parameters and your input under a name you choose. It is kept in your browser.',
    placement: 'bottom',
  },
  recipes: {
    id: 'recipes',
    targets: [at('recipes'), at('sidebar')],
    title: 'Your recipe library',
    body: 'Saved recipes and built-in presets live in the **Recipes** section. Click one to load it, or drag it onto the pipeline.',
    placement: 'right',
  },
  recipeMode: {
    id: 'recipe-mode',
    targets: [at('recipe-mode'), at('recipes'), at('sidebar')],
    title: 'Replace or Add',
    body: '**Replace** swaps your current pipeline and input. **Add** inserts the recipe’s steps into your chain — at the card you drop it on.',
    placement: 'right',
  },
  done: {
    id: 'done',
    targets: [],
    title: 'You’re ready',
    body: 'That’s the whole Workbench. Reopen this guide any time from the **Guide** button in the top bar.',
  },
} satisfies Record<string, TourStep>;

export const TOURS: TourDefinition[] = [
  {
    id: 'first-transformation',
    goal: 'Run my first transformation',
    title: 'First transformation',
    description: 'From typing some text to reading the encrypted result.',
    icon: 'sparkles',
    minutes: 2,
    steps: [S.input, S.operations, S.stepParams, S.play, S.stage, S.output],
  },
  {
    id: 'pipeline',
    goal: 'Chain and reorder several operations',
    title: 'Build a pipeline',
    description: 'Add operations, change their order and bypass steps.',
    icon: 'workflow',
    minutes: 2,
    steps: [S.operations, S.pipeline, S.stepCard, S.stepActions, S.reverseOrder],
  },
  {
    id: 'animations',
    goal: 'Understand the animations',
    title: 'Animations',
    description: 'Navigate frames, change speed and switch between stages.',
    icon: 'film',
    minutes: 1,
    steps: [S.stage, S.stageNav, S.playback, S.speed, S.play],
  },
  {
    id: 'recipes',
    goal: 'Save and reuse a recipe',
    title: 'Recipes',
    description: 'Save a chain, then load it or insert it into another one.',
    icon: 'bookmark',
    minutes: 1,
    steps: [S.pipeline, S.saveRecipe, S.recipes, S.recipeMode],
  },
  {
    id: 'decrypt',
    goal: 'Decode a message (round trip)',
    title: 'Decrypt a message',
    description: 'Send the output back as input and reverse the recipe.',
    icon: 'undo',
    minutes: 1,
    steps: [S.pipeline, S.output, S.sendToInput, S.decryptToggle, S.roundTripDone],
  },
  {
    id: 'full',
    goal: 'See everything, step by step',
    title: 'Full tour',
    description: 'A complete walkthrough of the whole Workbench.',
    icon: 'compass',
    minutes: 4,
    steps: [
      S.welcome,
      S.input,
      S.operations,
      S.pipeline,
      S.stepCard,
      S.stepParams,
      S.stepActions,
      S.play,
      S.stage,
      S.playback,
      S.output,
      S.saveRecipe,
      S.recipes,
      S.decryptToggle,
      S.done,
    ],
  },
];

export const TOUR_MAP: Record<string, TourDefinition> = Object.fromEntries(TOURS.map((t) => [t.id, t]));

/** Query parameter used to start a tour on page load: app.html?tour=<id> */
export const TOUR_QUERY_PARAM = 'tour';

export function getTourFromUrl(): TourDefinition | null {
  try {
    const id = new URLSearchParams(window.location.search).get(TOUR_QUERY_PARAM);
    return id ? (TOUR_MAP[id] ?? null) : null;
  } catch {
    return null;
  }
}

export function clearTourFromUrl(): void {
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has(TOUR_QUERY_PARAM)) return;
    url.searchParams.delete(TOUR_QUERY_PARAM);
    window.history.replaceState({}, '', url.pathname + url.search + url.hash);
  } catch {
    // History API unavailable: harmless, the tour simply is not re-run on reload.
  }
}
