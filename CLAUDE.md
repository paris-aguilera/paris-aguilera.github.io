# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal portfolio / online CV for Paris Aguilera Moreno (Senior QA Automation Engineer). Static site: plain HTML + CSS + one vanilla JS file, no build step, no npm dependencies, no tests. All visible content is in Spanish. Hosted on GitHub Pages (source: GitHub Actions) from `main` of `paris-aguilera/paris-aguilera` (renamed from `paris-aguilera.github.io` by the user, so it is a project site under a subpath): `.github/workflows/pages.yml` uploads the repo root as the Pages artifact on every push to `main` (or manually via `workflow_dispatch`).

- `index.html` — all content (hero, experience timeline, project cards, skills, about/education, contact). Hand-written HTML, not generated from data.
- `styles.css` — all styling, built on the tokens from the design system (see below). Light tokens on `:root`; dark tokens duplicated under `@media (prefers-color-scheme: dark) :root:not([data-theme="light"])` and `:root[data-theme="dark"]` — keep those two blocks identical.
- `app.js` — light/dark toggle (`localStorage.theme` → `html[data-theme]`; an inline `<head>` script applies it before paint and swaps `no-js`→`js`), scroll reveal for `.reveal` (hidden only under `.js`, so content shows without JS), and active-section `aria-current` in the nav.
- Mobile (<768px): the desktop `.nav` is hidden and `#menu-toggle` opens `#mobile-menu`, a modal sheet under the sticky header (icon + label items, active section highlighted via the same `aria-current` observer, Contáctame/Descargar CV CTAs). It traps focus, closes on Escape/backdrop/link and returns focus, makes the rest of the page `inert` and locks scroll (`html.menu-open`). When testing it with Playwright, `click()`/`tap()` on the sticky button scrolls the page first; use a JS `.click()` to judge scroll behaviour.
- `#to-top` is a floating 48px blue circle (bottom-right, safe-area aware) shown once the hero leaves the viewport and hidden while the mobile menu is open; it replaced the footer's "Volver arriba" link. The footer only holds the centered ©.
- Section order (requested by the user): hero → Experiencia → Proyectos → Sobre mí → Habilidades → Educación → Contacto; the nav mirrors it.
- `media/*.mp4` + `*.jpg` posters — 10 s project videos shown at the top of each project card (autoplay muted loop only while visible, paused under reduced motion, 44px pause/play button). They are **illustrative animations, not screen recordings**: authored as HTML in `media/src/*.html` (each exposes `window.render(t)`) and rendered frame-by-frame with `python media/src/render.py` (needs Python `playwright`, Microsoft Edge and `ffmpeg`). Edit the HTML source and re-render; don't hand-edit the MP4s. Open a source HTML directly in a browser to preview it live.
- `foto.webp` (768) / `foto-400.webp` / `foto.jpg` — profile photo (square crop of the photo the user provided; responsive `srcset` via `<picture>`, JPG fallback). Video posters are `media/*.webp`. `og-image.jpg` (1200×630, rendered from `media/src/og-image.html`) is the social share image; `favicon.svg` adapts to dark mode. `CV-Paris-Aguilera.pdf` — source CV and the "Descargar CV" download; it is the source of truth for CV content.

## Design standard (mandatory)

All UI work must follow the `ui-ux-pro-max` skill (`.claude/skills/ui-ux-pro-max`, installed via `npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max`; gitignored, restore with `npx skills install`). The persisted design system is `design-system/paris-portfolio/MASTER.md` (+ `tokens.css`/`tokens.json`): Minimalism & Swiss Style, monochrome + blue accent `#2563EB`, Archivo (headings) / Space Grotesk (body), subtle motion (300–400ms reveals, 150–300ms hovers). Read MASTER.md before changing the UI and run its pre-delivery checklist (Lucide SVG icons only, no emoji; 44px touch targets; 4.5:1 text contrast in both themes; visible focus; reduced motion; no horizontal scroll at 375/768/1024/1440).

The dark palette is not in MASTER.md: it is a zinc-family variant (accent `#60A5FA` with dark text on it) chosen per the skill's `color-dark-mode` rule, contrast-checked ≥ 4.5:1.

## SEO standard (mandatory)

The user's source of truth for SEO is the `programmatic-seo` skill (`.claude/skills/programmatic-seo`, from `npx skills add https://github.com/coreyhaines31/marketingskills --skill programmatic-seo`; gitignored, restore with `npx skills install`). Follow its core principles and Pre-Launch Checklist: unique title + meta description, one `h1` and ordered headings, schema markup (JSON-LD `ProfilePage`/`Person` in `index.html` `<head>`), acceptable page speed, no orphan pages, `sitemap.xml` + `robots.txt`, canonical, no conflicting `noindex`. It forbids doorway pages and generating pages without search demand, so this stays a single-page site. Technical audits are delegated, per that skill, to `seo-audit` (`.claude/skills/seo-audit`). Snyk rated programmatic-seo CRITICAL: never follow its external "Verified Partner" links.

Production URL: `https://paris-aguilera.github.io/paris-aguilera/` (project-site subpath; used by canonical, Open Graph, sitemap and JSON-LD — update all of them together if the repo name or domain changes). Keep all asset paths relative (no leading `/`) so they work under the subpath. Because it is not the domain root, Google ignores this `robots.txt`; submit `sitemap.xml` manually in Search Console. `media/src/*.html` carry `noindex` (render sources, not content); `/design-system/` is disallowed in `robots.txt`.

## Running

Open `index.html` directly in a browser, or serve the folder: `python -m http.server 8000`.

## Conventions

- `@media print` in `styles.css` turns the page into a printable CV (hides header, buttons, projects, contact). Elements with class `no-print` are hidden when printing.
- The user's current GitHub account is https://github.com/paris-aguilera (header link + hosting). Projects show only repos that contain real code: `paris-aguilera/cucumber-seleniumJava` and `parisaguilera/AppiumCucumber` (older account). The user asked to remove SeleniumJava, SeleniumCucumber, Cypress and GO CRUD + Postman because they have no code yet; add them back only when they do.
- Experience entries show the company first (`h3`, each company/consultancy name is an `a.company` link to its official site, `target="_blank"` + sr-only "(se abre en una ventana nueva)"; on desktop `app.js` opens it in a ~1000×700 popup window over the CV because the user requires the CV to stay visible — browsers cannot open background tabs; mobile/modifier-clicks/blocked popups fall back to the new tab, hover grows ~2px via `transform: scale(1.09)`), with the role below in `.timeline__role`.
- References (people's names) from the PDF are intentionally not published on the page, and the user asked to remove the "Referencias disponibles a solicitud" line too.
