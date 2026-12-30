# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal portfolio / online CV for Paris Aguilera Moreno (Senior QA Automation Engineer). Static site: plain HTML + CSS, no build step, no dependencies, no tests. All visible content is in Spanish.

- `index.html` — all content (profile, experience, skills, GitHub projects, education, contact). Content is hand-written HTML, not generated from data.
- `styles.css` — all styling. Colors are CSS custom properties on `:root`, overridden in a `prefers-color-scheme: dark` block; change colors there, not inline.
- `foto.jpg` — profile photo (extracted from the CV PDF).
- `CV-Paris-Aguilera.pdf` — the source CV, linked by the "Descargar CV" button. It is the source of truth for CV content; keep `index.html` in sync with it.

## Running

Open `index.html` directly in a browser, or serve the folder: `python -m http.server 8000`.

## Conventions

- `styles.css` has an `@media print` block that turns the page into a printable CV (hides nav, buttons, projects and contact). Elements with class `no-print` are hidden when printing; check print output when adding sections.
- The user's current GitHub account is https://github.com/paris-aguilera (used for the header link and for hosting this site). Projects section shows its repos first, plus own (non-fork) repos from the older account https://github.com/parisaguilera.
- References (people's names) from the PDF are intentionally not published on the page — only "Referencias disponibles a solicitud".
