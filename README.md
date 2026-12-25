# kamcomer.github.io

Personal portfolio for Kameron Comer: a static [Astro](https://astro.build) site with
Tailwind CSS v4, deployed to GitHub Pages at **https://kamcomer.github.io**.

## Development

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # astro check + static build into dist/
npm run preview   # serve the production build
```

Requires Node 22.12+.

## Editing content

Nearly everything on the site comes from three files:

| File | Contains |
|------|----------|
| `src/data/profile.ts` | Name, headline, bio, `openToWork` flag, socials, skills, experience |
| `src/data/projects.ts` | Featured projects + case study content, "also built" side projects |
| `src/data/research.ts` | Research entries shown on the home page and at `/research/[slug]` |

- **Research drafts:** a research page shows a "Coming soon" box for each write-up field that is
  missing. Fill the fields in, then set `draft: false` to drop the "Write-up in progress" label
  and let search engines list the page. Reports go in `public/reports/`.
- **Resume PDF and link preview image:** `public/resume.pdf` is printed from the `/resume` page and
  `public/og-image.png` from `scripts/og-image.html`. Neither updates by itself: after changing
  the resume content or your role, run `npm run assets` (needs Chrome) and commit the results.
- **GitHub stats** (repo count, languages) are fetched at build time by `src/lib/github.ts`.
  If GitHub is unreachable the build still succeeds with fallback values. Set `GITHUB_TOKEN`
  to avoid anonymous rate limits.

## Structure

```
src/
├── components/
│   ├── bold/          # Current design: hero, work, experience, research, contact, nav
│   ├── industrial/    # Alternate design, served at /industrial (noindex)
│   └── shared/        # Theme toggle, ⌘K command palette, Raft diagram and demo
├── data/              # Site content (see above)
├── layouts/           # Base (head/SEO/theme) and Site (nav + footer + palette)
├── lib/github.ts      # Build-time GitHub stats
├── pages/             # /, /projects/[slug], /research/[slug], /resume, /industrial, 404
├── scripts/           # Flow-field canvas (industrial hero), Raft election simulation
└── styles/global.css  # Theme tokens (light/dark) and Tailwind setup
```

## Designs

Two directions were built. **Bold** is live at `/`. **Industrial** is still reachable at
`/industrial` and is preserved in full on the `design/industrial` branch and the
`checkpoint/two-directions` tag. To switch the home page back, render the industrial
components from `src/pages/index.astro` (see `src/pages/industrial.astro`).

The previous React version of the site lives on the `legacy/react-portfolio` branch.

## Deployment

Pushing to `main` runs `.github/workflows/deploy-gh-pages-branch.yml`, which builds the site
and publishes `dist/` to the `gh-pages` branch.
