# Rupak Learns

A blog for documenting what I learn, built with [Astro](https://astro.build) and deployed to GitHub Pages.

**Live site:** https://rlamsal1256.github.io/rupak-learns/

## Local development

Node is pinned in `.tool-versions` (asdf: `asdf install`).

```bash
npm install
npm run dev       # http://localhost:4321/rupak-learns/
npm run build     # astro build, then Pagefind indexes dist/
npm run preview   # serve dist/ locally
npm test          # unit tests, build, build-output tests, Playwright
```

Search only works on a built site (`npm run build` then `npm run preview`). `npm run dev` has no search index.

The first time you run the Playwright tests, install the browser: `npx playwright install chromium`.

## Adding a post

Create a folder in `src/content/posts/` named `YYYY-MM-DD-slug`, with an `index.md` and any SVG diagrams beside it:

```
src/content/posts/2026-12-03-topic-name/
  index.md
  diagram.svg
```

Front matter:

```markdown
---
title: "Title of What I Learned"
description: "One line on what the post sets out to find or show."
date: 2026-12-03
draft: false
tags: ["claude", "ai"]
---
```

`description` is the dek: it shows under the title and is the post's link-preview and RSS description. The build fails without one.

Reference diagrams with a relative path: `![Alt text describing the diagram](diagram.svg)`. A single-file post (`src/content/posts/YYYY-MM-DD-slug.md`) works too when it has no images.

The folder name is the URL: `/rupak-learns/posts/YYYY-MM-DD-slug/`. Diagrams are also served unchanged at `/rupak-learns/posts/YYYY-MM-DD-slug/diagram.svg`.

## Analytics

[Umami Cloud](https://umami.is), cookieless, so there is no consent banner. It is off until the `UMAMI_WEBSITE_ID` repository variable is set (Settings → Secrets and variables → Actions → Variables). It counts views per post, referrers, and the "Was this useful?" votes, which appear as `useful` events with `post` and `vote` properties.

## Deployment

Every push to `main` runs the "Deploy site to Pages" workflow: install, build, run all tests, then publish `dist/` to GitHub Pages. A failing test stops the deploy.
