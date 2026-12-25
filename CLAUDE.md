# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Static Astro 6 + Tailwind CSS v4 portfolio, served at https://kamcomer.github.io.

## Commands

Requires Node 22.12+.

```bash
npm ci
npm run dev       # http://localhost:4321
npm run check     # astro check (types), the quickest check
npm run build     # astro check, then a static build into dist/
npm run preview   # serve dist/
npm run assets    # regenerate public/resume.pdf and public/og-image.png (needs Chrome, or CHROME_PATH)
```

There is no test suite or linter. `npm run build` is the check to pass before merging.

**Merging to `main` publishes the site.** `.github/workflows/deploy-gh-pages-branch.yml` builds on every push to `main` and force-replaces the `gh-pages` branch with `dist/`. No workflow runs on pull requests, so build locally first.

## Architecture

### Content is data; pages are templates

Site text lives in `src/data/`, and the pages in `src/pages/` mostly just lay it out:

- `work.ts`: every project card. Array order is display order, and the first three appear on the home page.
- `projects.ts`: long case studies for software projects, plus the short GitHub-only list.
- `research.ts`: long write-ups for `/research/[slug]`.
- `profile.ts`: bio, skills, `openToWork`, and `roles` (jobs and education). A role with a `slug` gets its own page at `/employment/[slug]`, with its body in `page`. This file also re-exports `projects` and `sideProjects`.

A project page joins two files by URL:

- `/projects/[slug]` routes come from the `work.ts` entries whose `href` starts with `/projects/`. The body is the card's own `sections`, a case study with the same `slug` in `projects.ts`, or both.
- `/research/[slug]` routes come from `research.ts`, and each one also needs a `work.ts` card with the `href` `/research/<slug>/`. Without it `findWork()` throws and the build fails. The trailing slash matters.

Every card also needs an `art` name, which is a drawing in `src/components/site/Art.astro` (add it to `ArtName`, `background`, and the SVG).

`draft: true` on a research entry adds a "Write-up in progress" label, sets noindex, and drops the page from the sitemap (`astro.config.mjs` reads `research.ts` for this). Missing write-up fields show "Coming soon" boxes whether or not the entry is a draft.

### Layouts and the two designs

`Base` (head, SEO, theme script) is wrapped by `Site` (header and footer), which is wrapped by `Detail` (job and project pages: colored header, optional demo, then the write-up beside its facts).

`/industrial` is an older alternate design kept on purpose and marked noindex. It uses `Base` directly with `src/components/industrial/`, and `src/styles/industrial.css` overrides the theme tokens for that page only. It reads the same data files, so changing a data shape affects both designs.

### Colors and dark mode

`src/styles/global.css` defines CSS variables in `:root` and `.dark` and maps them to Tailwind names such as `bg-bg`, `text-fg`, `bg-band` and `text-primary`. Use those names instead of raw colors or `dark:` variants. The site follows the device theme until the visitor uses the toggle, which saves the choice in `localStorage`.

### Interactive demos

The Raft, victim cache and waiting instruction buffer demos are each split in two: a simulation class with no DOM access in `src/scripts/*Sim.ts`, and a component in `src/components/shared/` that steps it and draws the result. The adder demo is simple enough to live entirely in its component. Demos are hooked to pages by slug in `research/[slug].astro`, or by `visual: "raft"` in `projects.ts`.

### Generated files that go stale

- `public/resume.pdf` is printed from the `/resume` page, which is built from `profile.ts` and `work.ts`.
- `public/og-image.png` is rendered from `scripts/og-image.html`, which hard-codes its own text and colors. Update that file by hand when the headline or header color changes.

The build regenerates neither. Run `npm run assets` after such changes and commit the results.

### GitHub stats

`src/lib/github.ts` fetches repo stats at build time for `/industrial`. A "stats unavailable, using fallback" warning during a build is harmless. Set `GITHUB_TOKEN` to avoid the anonymous rate limit.

## Other branches

`legacy/react-portfolio` holds the previous React site. `design/industrial` and the `checkpoint/two-directions` tag preserve the earlier design work.
