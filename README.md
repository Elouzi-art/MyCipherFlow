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
## Updating Your Local Repository

To keep your local copy up to date with the latest project improvements, follow the workflow below.

### 1. Check your current state

Before updating, make sure you are on the correct branch and that your local changes are safe.

```bash
git status
git branch --show-current
```

Commit or stash your unfinished work before proceeding.

### 2. Fetch the latest changes

If you are working from a fork, make sure the original repository is configured as `upstream`.

```bash
git remote -v
git fetch upstream
```

### 3. Update your local main branch

```bash
git switch main
git pull --ff-only upstream main
```

The `--ff-only` option prevents Git from creating an unexpected merge commit.

### 4. Update your working branch

If you are working on a feature branch, integrate the latest stable `main` changes:

```bash
git switch your-feature-branch
git merge main
```

Resolve any conflicts carefully, then run the project checks.

### 5. Verify the application

Before continuing development, make sure the updated project remains stable:

```bash
npm install
npm run lint
npm run format:check
npm test
npm run build
```

Start the application locally to verify that the main features still work:

```bash
npm run dev
```

### Important: Keep a Stable Local Version

- Always fetch and review upstream changes before integrating them.
- Never work directly on `main`; use dedicated feature branches.
- Do not merge unverified changes into your stable local branch.
- Keep unfinished work committed or safely stashed before updating.
- If an update introduces regressions, return to the last known stable commit rather than continuing development on a broken state.
- Run all project checks after every update.
- Do not force-push or reset branches containing work you want to preserve.

**Recommended practice:** Keep `main` synchronized with the latest verified upstream version and perform development on separate feature branches. This ensures that your local environment remains recoverable and that new contributions do not compromise a working version.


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
MyCipherFlow/
│
├── index.html                  # Landing page
├── app.html                    # Playground entry point (React)
├── guide.html                  # Guide entry point (React)
│
├── package.json                # Dependencies and scripts
├── package-lock.json
├── vite.config.ts               # Vite configuration
├── tsconfig.json                # TypeScript configuration
├── metadata.json
├── .gitignore
│
├── public/
│   ├── favicon.ico
│   └── favicon.svg
│
├── src/
│   │
│   ├── algorithms/             # Algorithm contracts, registry and implementations
│   │   ├── types.ts            # Algorithm interfaces and types
│   │   ├── registry.ts         # Algorithm registry
│   │   ├── base64.tsx          # Base64 encoding / decoding
│   │   ├── caesar.tsx          # Caesar cipher
│   │   ├── reverse.tsx         # Reverse transformation
│   │   └── xor.tsx             # XOR transformation
│   │
│   ├── components/             # Shared React UI components
│   │   ├── AddOperationModal.tsx
│   │   ├── AnimationStage.tsx
│   │   ├── IOPanels.tsx
│   │   ├── PresetsView.tsx
│   │   ├── RecipePipeline.tsx
│   │   ├── SiteHeader.tsx
│   │   ├── ThemeToggle.tsx
│   │   ├── TopBar.tsx
│   │   └── WorkbenchSidebar.tsx
│   │
│   ├── pages/
│   │   └── Guide/
│   │       ├── GuidePage.tsx    # Interactive guide content
│   │       └── guide.css        # Guide-specific styles
│   │
│   ├── App.tsx                  # Main Playground application
│   ├── GuideApp.tsx             # Guide application shell
│   │
│   ├── main.tsx                 # Playground React entry point
│   ├── guide-main.tsx           # Guide React entry point
│   │
│   ├── index.css                # Global styles, Tailwind and theme tokens
│   ├── theme.ts                 # Theme management (get / set / toggle)
│   └── landing.ts               # Landing page interactions:
│                                # theme switch, TOC scroll-spy,
│                                # Matrix background
│
├── report/
│   ├── README.md                # Reports documentation and guidelines
│   │
│   ├── Rapport_01/
│   │   └── ...
│   │
│   ├── Rapport_02/
│   │   ├── assets/
│   │   │   ├── branding/
│   │   │   └── images/
│   │   ├── main.tex
│   │   ├── report.tex
│   │   └── ...
│   │
│   ├── Rapport_03/
│   │   ├── assets/
│   │   │   └── branding/
│   │   ├── images/
│   │   ├── main.tex
│   │   ├── README.md
│   │   └── ...
│   │
│   ├── Rapport_04/
│   │   ├── assets/
│   │   │   └── branding/
│   │   ├── images/
│   │   ├── main.tex
│   │   ├── README.md
│   │   └── ...
│   │
│   └── Rapport_05/
│       ├── assets/
│       │   └── branding/
│       ├── images/
│       ├── README.md
│       └── ...
│
└── .github/
    └── workflows/
        └── build-report-03.yml  # Report 03 build workflow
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
