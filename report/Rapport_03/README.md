# Rapport 03 — Guide de l'application

**Sujet :** analyse et documentation de la page Guide de CipherFlow.  
**Équipe :** Mohamed El Bouchir, Bilal Akensouss, Mohammed Alhayane et **Salane Elouzi**.

## Fichiers

- [Rapport_03.pdf](./Rapport_03.pdf) — rapport compilé (généré automatiquement à partir de la source LaTeX).
- [main.tex](./main.tex) — source LaTeX.
- [images/](./images/) — emplacements réservés aux captures d'écran réelles.

## Captures à ajouter

Placer les fichiers PNG suivants dans le dossier `images/` :

- `guide-overview.png`
- `guide-navigation.png`
- `guide-introduction.png`
- `guide-getting-started.png`
- `guide-pipeline.png`
- `guide-algorithms.png`
- `guide-animations.png`
- `guide-recipes-faq.png`
- `guide-responsive-desktop.png`
- `guide-responsive-mobile.png`

La source LaTeX affiche un cadre de remplacement tant qu'une capture correspondante n'est pas présente.

## Compilation locale

Depuis ce dossier :

```bash
pdflatex main.tex
pdflatex main.tex
```

Le workflow GitHub Actions du dépôt compile également le PDF lorsqu'on modifie `main.tex` ou les images du rapport.
