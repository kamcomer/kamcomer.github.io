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

Nearly everything on the site comes from four files:

| File | Contains |
|------|----------|
| `src/data/profile.ts` | Name, headline, bio, `openToWork` flag, socials, skills, jobs and the text of their pages |
| `src/data/work.ts` | Every project card, in order. The first three are featured on the home page |
| `src/data/projects.ts` | Software case studies, smaller GitHub projects |
| `src/data/research.ts` | Research write-ups at `/research/[slug]` |

- **Adding a project:** add a card to `src/data/work.ts`. Give it `sections` for a short page, or a
  matching entry in `projects.ts` or `research.ts` for a longer one. Its drawing goes in
  `src/components/site/Art.astro`.
- **Research drafts:** a research page shows a "Coming soon" box for each write-up field that is
  missing. Fill the fields in, then set `draft: false` to drop the "Write-up in progress" label
  and let search engines list the page. Reports go in `public/reports/`.
- **Resume PDF and link preview image:** `public/resume.pdf` is printed from the `/resume` page and
  `public/og-image.png` from `scripts/og-image.html`. Neither updates by itself: after changing
  the resume content or your role, run `npm run assets` (needs Chrome) and commit the results.
- **GitHub stats** (repo count, languages) on the industrial design are fetched at build time by `src/lib/github.ts`.
  If GitHub is unreachable the build still succeeds with fallback values. Set `GITHUB_TOKEN`
  to avoid anonymous rate limits.

## Structure

```
src/
├── components/
│   ├── site/          # Header, footer, cards, hero drawing, project illustrations
│   ├── industrial/    # Alternate design, served at /industrial (noindex)
│   └── shared/        # Theme toggle and the interactive demos
├── data/              # Site content (see above)
├── layouts/           # Base (head/SEO/theme), Site (header + footer), Detail (job and project pages)
├── lib/github.ts      # Build-time GitHub stats
├── pages/             # /, /employment, /projects, /research/[slug], /resume, /about, /industrial, 404
├── scripts/           # Flow-field canvas (industrial hero) and the demo simulations
└── styles/            # Theme tokens (light/dark), Tailwind setup, industrial overrides
```

## Designs

The design at `/` is modeled on simple portfolio sites with one place for each kind of information:
Home, Employment, Projects, Resume, and About. It follows the visitor's light or dark setting.

An earlier alternative, **Industrial**, is still reachable at `/industrial` and is preserved on the
`design/industrial` branch and the `checkpoint/two-directions` tag.

The previous React version of the site lives on the `legacy/react-portfolio` branch.

## Deployment

Pushing to `main` runs `.github/workflows/deploy-gh-pages-branch.yml`, which builds the site
and publishes `dist/` to the `gh-pages` branch.
