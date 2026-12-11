# Interactive Guide

## Overview

CipherFlow includes an interactive guide that helps users understand the
Workbench directly in the application. Instead of relying only on static
instructions, users can choose a topic and follow contextual steps that
highlight the relevant interface elements.

## Available tours

The guide currently provides six goal-oriented tours:

| Tour | Purpose |
|---|---|
| First transformation | Enter text, choose an operation, run it and inspect the output. |
| Build a pipeline | Chain operations, reorder steps and reverse their order. |
| Animations | Explore animation stages, frames and playback speed. |
| Recipes | Save, load and reuse recipes. |
| Decrypt a message | Send an output back to the input and run the recipe in reverse. |
| Full tour | Follow a broader walkthrough of the Workbench. |

Each tour displays an estimated duration and the number of steps.

## User interaction

- Open the interactive guide from the Workbench's top bar.
- Select a topic to start its guided walkthrough.
- Use **Next** and **Back** to navigate between steps.
- Use the **Topics** control to return to the tour list.
- Press **Esc** to leave the active tour.
- Close the guide using its close control.

The overlay highlights the targeted interface element and displays a contextual
explanation. If the preferred popover placement does not fit, the overlay can
fall back to another available side.

## Implementation

The feature is implemented in `src/tour/`:

| File | Responsibility |
|---|---|
| `index.ts` | Public exports for the tour components, definitions and types. |
| `tours.ts` | Tour definitions, step descriptions, target selectors and URL helpers. |
| `TourMenu.tsx` | Topic-selection dialog. |
| `TourOverlay.tsx` | Guided-step overlay, spotlight and navigation controls. |

The Workbench components expose target elements through `data-tour` attributes.
Tour steps reference these elements using CSS selectors.

### Adding a target

1. Add a unique `data-tour` attribute to the relevant interface element.
2. Reference it in a step's `targets` array in `src/tour/tours.ts`.
3. Provide the step title, explanatory text and optional preferred placement.

Example:

```tsx
<section data-tour="my-feature">
  {/* Feature content */}
</section>

