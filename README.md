# CipherFlow
### Animated Algorithm Pipeline Workbench

CipherFlow is an educational web application for exploring data transformation and introductory cryptographic operations. Inspired by CyberChef, it makes each transformation visible through an animated, step-by-step pipeline rather than hiding the process behind an immediate result.

Users can provide input data, configure operations, inspect intermediate states, control playback, and combine operations into reusable recipes.

---

## Project Overview

| Item | Description |
|---|---|
| Purpose | Educational exploration of data transformations and cryptographic concepts |
| Interface | Interactive workbench with animated execution traces |
| Main workflow | Input → Configure operations → Inspect trace → Build a recipe |
| Application guide | Dedicated in-app Guide page |
| Development server | Vite, default port 3000 |

## Features

- **Interactive Workbench**: enter input data and configure algorithms.
- **Retractable Library Sidebar**: collapsible sidebar with retractable **Operations** and **Recipes** sections.
- **Drag-and-Drop Pipeline**: drag operations or recipes from the sidebar onto the pipeline, and drag operation cards to reorder steps.
- **Replace / Add Recipe Mode**: toggle whether dropping or clicking a recipe replaces the current pipeline or inserts its steps at the drop target.
- **Share and export recipes**: copy a link that reopens the same input and recipe (`app.html#recipe=...`), or export / import it as a JSON file.
- **Clear errors**: a step that cannot run (invalid Base64, empty key, hash in Decrypt mode...) shows why on its card.
- **Animated execution trace**: follow each transformation step by step with playback controls.
- **Application Guide**: standalone guide page with a Notion-style side table of contents.
- **Keyboard and accessibility**: `Space` play/pause, `←` `→` frame by frame, `Shift` + `←` `→` stage by stage, `Home` first frame; animations follow the system "reduce motion" setting; the output and frame explanations are announced to screen readers.
- **French / English interface**: switch from the top bar; the choice is remembered and French is used by default for French-language browsers. The step-by-step frame explanations, guided tours, Guide page and home page are still in English.
- **Light / dark mode**: Catppuccin Latte and Mocha, remembered between visits.
- **Extensible algorithm structure**: algorithms use shared TypeScript contracts and a registry.

## Built-in Operations

| Operation | Category | Description |
|---|---|---|
| Caesar Cipher | Cipher | Shifts letters in the alphabet using a configurable key |
| ROT13 | Cipher | Caesar shift of 13; the same operation encrypts and decrypts |
| Vigenère Cipher | Cipher | Shifts each letter by the matching letter of a repeating keyword |
| Atbash | Cipher | Replaces each letter with its mirror in the alphabet (A↔Z) |
| Base64 Encode / Decode | Encoding | Converts data between text and Base64 representation |
| Hex | Encoding | Writes each UTF-8 byte as two hexadecimal digits |
| Binary | Encoding | Writes each UTF-8 byte as 8 bits |
| URL Encode / Decode | Encoding | Percent-encodes characters that are not safe in a URL |
| XOR Cipher | Bitwise | Applies a bitwise XOR operation using a key |
| Reverse Text | Text | Reverses the order of characters |
| SHA-256 | Hash | One-way 256-bit fingerprint, with the compression rounds animated |

## Technology Stack

- **Frontend:** React 18, TypeScript
- **Build tooling:** Vite
- **Styling:** Tailwind CSS 4, Catppuccin theme (Latte light / Mocha dark)
- **Animation:** Motion
- **Icons:** Lucide React

## Getting Started

### Requirements

- Node.js
- npm
- A modern web browser

### 1. Clone the repository

```bash
git clone https://github.com/mohamed-el-bouchir/cipherflow.git
cd cipherflow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Vite serves the application at:

```text
http://localhost:3000
```

### 4. Run project checks

The same checks run in CI (`.github/workflows/ci.yml`) on every pull request:

```bash
npm run lint
npm run format:check
npm test
npm run build
```

## How to Use

1. Open the **Workbench** (`app.html`) and enter the data you want to transform.
2. Drag an operation from the **Operations** sidebar (or click `+`) and configure its parameters.
3. Drag operation cards inside the pipeline to reorder steps, or toggle **Replace / Add** in the **Recipes** sidebar to load or insert saved recipes.
4. Inspect the generated trace and use playback controls to follow the transformation.
5. Open the **Guide** (`guide.html`) from the landing page for a full walkthrough.

## Pages

| Page | File | Description |
|---|---|---|
| Landing | `index.html` | Static presentation page with subtle Matrix background, Notion-style TOC, and links to Guide & Workbench |
| Workbench | `app.html` | React workbench: retractable Library sidebar, draggable recipe pipeline, animation stage, I/O panels |
| Guide | `guide.html` | Standalone user guide (React) with Notion-style side TOC and Workbench CTA |

The CipherFlow logo in the playground and the guide returns to the landing page.

## Theme (Catppuccin)

Light mode uses **Catppuccin Latte**, dark mode uses **Mocha**. The palette lives in `src/index.css` as CSS variables and is exposed as Tailwind utilities (`bg-ctp-base`, `text-ctp-text`, `border-ctp-surface0`, `text-ctp-blue`...). The active theme is stored on `<html data-theme="light|dark">` and saved in `localStorage` (`cipherflow-theme`); it defaults to the OS preference. Use the `ctp-*` classes instead of raw Tailwind colors (`slate-*`, `sky-*`) so both modes keep working.

## Project Structure

```text
index.html            # Landing page
app.html              # Playground entry (React)
guide.html            # Guide entry (React)
src/
├── algorithms/       # Algorithm contracts, registry, and implementations
├── components/       # Shared UI (TopBar, SiteHeader, WorkbenchSidebar, RecipePipeline, AnimationStage, ThemeToggle...)
├── pages/
│   └── Guide/        # Guide content (GuidePage.tsx + guide.css)
├── index.css         # Tailwind + Catppuccin tokens
├── theme.ts          # Theme helper (get / set / toggle)
├── landing.ts        # Theme switch, side TOC scroll-spy, and Matrix background for index.html
├── App.tsx           # Playground shell and navigation
├── GuideApp.tsx      # Guide page shell
└── main.tsx, guide-main.tsx  # React entry points

public/               # Static assets
report/               # Progress reports and report resources
```

## Project Reports

Progress reports prepared for academic supervision are maintained separately from the application documentation.

- [Open the progress reports index](./report/README.md)
- The index tracks the existing reports and the structure for upcoming reports.

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server on port 3000 |
| `npm run lint` | Type-check with TypeScript (strict) and lint with ESLint |
| `npm run typecheck` | Type-check only |
| `npm test` | Run the Vitest test suite |
| `npm run format` | Format the code with Prettier |
| `npm run format:check` | Check formatting without changing files |
| `npm run build` | Build the production application |
| `npm run preview` | Preview the production build |
| `npm run clean` | Remove the generated build output (`dist/`) |

---

*CipherFlow is an educational project. Its built-in operations are intended to demonstrate transformation workflows and should not be treated as a production cryptographic security toolkit.*
