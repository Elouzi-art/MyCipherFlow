# Reports — Contributor Guide

This directory contains the progress reports and technical documentation for the CipherFlow project.

This guide explains how to build the reports locally, organize their resources, and use AI assistants to help create or update them.

## Reports index

| Report | Document / Source | Status |
|---|---|---|
| 01 | `CipherFlow_EtatAvancement.pdf` | Completed |
| 02 | `CipherFlow_EtatAvancement_V2.pdf` | Completed |
| 03 | `Rapport_03/Etat_d_avancement_Guide_Statique.pdf` | Completed |
| 04 | `Rapport_04/` | To prepare |
| 05 | `Rapport_05/` | To prepare |

Reports 01 and 02 retain their historical locations. Report 03 documents the CipherFlow application guide.

## Report management rules

- Never overwrite a report already submitted; create a numbered version.
- Keep LaTeX sources with their corresponding deliverables.
- Store report-specific screenshots in the report's `images/` directory.
- Only report results that can be verified.
- Confirm compilation and inspect the PDF before submission.

## 1. Directory structure

Each report is maintained in its own directory.

```text
report/
├── README.md
├── Rapport_01/
│   ├── main.tex
│   ├── assets/
│   │   └── branding/
│   └── images/
├── Rapport_02/
│   ├── main.tex
│   ├── assets/
│   │   └── branding/
│   └── images/
├── Rapport_03/
│   ├── main.tex
│   ├── assets/
│   │   └── branding/
│   └── images/
├── Rapport_04/
│   ├── main.tex
│   ├── assets/
│   │   └── branding/
│   └── images/
└── Rapport_05/
    ├── main.tex
    ├── assets/
    │   └── branding/
    └── images/
```

The structure may vary depending on the report.

### Resource organization

- `main.tex`: main LaTeX source file.
- `assets/branding/`: institutional branding resources.
- `images/`: screenshots, diagrams and report-specific illustrations.
- `main.pdf`: default PDF output produced during compilation (ignored by Git, like the other LaTeX build files).

Branding resources include:

- `LOGO_FSTM.png`
- `LOGO_UCA.png`
- `background.jpg`

Each report should use its own local resource copies when possible. This avoids dependencies on another report's directory.

## 2. Requirements

On Debian-based distributions, including Ubuntu and Parrot OS:

```bash
sudo apt update
sudo apt install -y texlive-latex-base texlive-latex-recommended \
    texlive-latex-extra texlive-fonts-recommended \
    texlive-lang-french latexmk poppler-utils
```

The reports may use packages such as `graphicx`, `hyperref`, `geometry`, `listings`, `tcolorbox`, `wallpaper` and `caption`.

If compilation reports a missing LaTeX package, install the corresponding TeX Live package.

## 3. Generate a PDF

Always compile from the report's own directory. This ensures that relative paths to images and branding resources resolve correctly.

Example: Rapport 03.

```bash
cd report/Rapport_03

pdflatex -halt-on-error -file-line-error main.tex
pdflatex -halt-on-error -file-line-error main.tex
```

The second compilation updates references, the table of contents and page numbering.

Check the generated PDF:

```bash
pdfinfo main.pdf
```

Check the number of pages and page format:

```bash
pdfinfo main.pdf | grep -E 'Pages|Page size|File size'
```

Open the PDF:

```bash
xdg-open main.pdf
```

### Name the final PDF

Use a descriptive filename for the final deliverable. For example:

```bash
cp main.pdf Etat_d_avancement_Guide_Statique.pdf
```

Keep `main.tex` as the source of truth. If the report needs to be compiled again, LaTeX will generate a new `main.pdf`.
Only the final, named PDF (for example `Rapport_04.pdf`) is committed; `main.pdf` and the other build files are ignored by Git.

### Automatic builds (GitHub Actions)

The `Reports` workflow (`.github/workflows/reports.yml`) compiles every `report/Rapport_XX/main.tex`. It never commits to the repository:

- **Pull request or push to `main`** that changes a report folder: only that report is compiled. Download the PDF from the run's **Artifacts** section to check it.
- **Manual run** (Actions tab → Reports → Run workflow): every report is compiled.
- **Publish a report**: push a tag named `rapport-XX`. The workflow compiles `Rapport_XX` and attaches `Rapport_XX.pdf` to a GitHub Release.

```bash
git tag rapport-04
git push origin rapport-04
```

## 4. Before submitting a report

Check the following elements:

- [ ] The cover page follows the project's institutional style.
- [ ] FSTM and UCA logos are visible.
- [ ] The background image is displayed correctly.
- [ ] The title, contributors and module information are correct.
- [ ] The table of contents is up to date.
- [ ] Screenshots and diagrams are visible and correctly positioned.
- [ ] Figures have appropriate captions and numbering.
- [ ] No text or images are cut off.
- [ ] The PDF opens correctly and has the expected page size.
- [ ] The LaTeX source compiles without fatal errors.

## 5. LaTeX build artifacts

Compilation creates temporary files such as:

- `.aux`
- `.log`
- `.out`
- `.toc`
- `.lof`
- `.lot`
- `.fls`
- `.fdb_latexmk`
- `.synctex.gz`

These are build artifacts, not report sources.

To remove temporary files while preserving the generated PDF:

```bash
latexmk -c
```

Do not remove `main.tex`, screenshots, branding resources or the final PDF.

Only commit the final PDF when it is intended to be part of the project's deliverables.

## 6. Working with AI assistants

AI assistants can help contributors:

- Create or update LaTeX report sections.
- Improve grammar and technical explanations.
- Insert screenshots and diagrams.
- Fix LaTeX compilation errors.
- Harmonize the cover page and document formatting.
- Review the generated PDF for layout issues.

### Recommended AI workflow

1. Identify the report directory and its current branch.
2. Read `main.tex` and inspect the existing report structure.
3. Inspect the branding resources and screenshots before editing.
4. Use Rapport 02 as a visual and formatting reference when appropriate.
5. Make targeted changes while preserving existing content.
6. Compile the report locally.
7. Review the resulting PDF.
8. Check `git diff` and `git status` before committing.

### Reusable AI prompt

Copy and adapt this prompt when working on a report:

> I am contributing to the CipherFlow project.
>
> Work on `report/Rapport_XX/`.
>
> First, inspect the existing `main.tex`, images, branding resources and report structure.
>
> Use Rapport 02 as a formatting reference when relevant.
>
> Preserve existing technical content, contributor names, screenshots and section numbering unless a change is explicitly requested.
>
> Keep image paths relative to the report directory. Do not invent screenshots, results, contributors or project information.
>
> Make the necessary LaTeX changes, explain the modifications and provide the exact commands to compile the PDF locally.
>
> Check for missing resources, compilation errors, outdated references and layout problems.
>
> Do not modify other reports or Git branches without explicit authorization.

## 7. Git contribution guidelines

Before committing:

```bash
git status --short
git diff --check
git diff --stat
```

Keep changes limited to the intended report and its documentation.

Do not commit temporary LaTeX build artifacts. Include the final PDF only when required by the contribution.

Contributors should work on their own feature branch and submit changes through a Pull Request.

---

**CipherFlow — Reports Documentation**
