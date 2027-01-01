# AGENTS.md

ktsu2i.dev — Kaito Tsutsui's personal blog and portfolio (https://ktsu2i.dev). It merges posts from three sources (local Markdown, Zenn, Bengo4) into one feed.

Stack: a static site generator written in [Blood](https://github.com/anomalyco/blood), plain CSS and browser JS, mise + hk for tools and git hooks, served by nginx on the homelab Kubernetes cluster (see [Container image](#container-image)). Node and pnpm are only used for the browser tests and for linting and formatting non-Blood files.

## Commands

```bash
mise install           # Once per clone: install Blood, Node and the CLI tools in mise.toml, and the hk pre-commit hook
pnpm install           # Once per clone: install the browser test and formatting tools
mise run dev           # Build with drafts into .cache/dev and serve on port 3000; no live reload, rerun after a change
mise run build         # Build the site into dist/
mise run serve         # Serve dist/ on port 4321
mise run fetch:bengo4  # Fetch Bengo4 posts (the build does not do this)
mise run test          # Blood tests
mise run lint          # blood check (types) and blood lint
pnpm lint              # Oxlint (type-aware) for the browser JS and the Playwright specs
pnpm format            # Oxfmt; does not cover .blood files
pnpm format:check
pnpm test:vrt          # Playwright VRT; needs Docker (browser runs in the official image)
pnpm test:vrt:update   # Update baselines in tests/vrt/__screenshots__/
pnpm test:a11y         # Playwright + axe-core, WCAG 2.2 AA, same Docker browser and 4 projects as VRT
pnpm test:lighthouse   # Lighthouse CI against a fresh build (config and budgets: lighthouserc.json)
hk check --all         # Run the pre-commit checks on the whole repo (`hk fix --all` applies fixes)
arbitre                # Lint workflows: correctness, security and policy
gh actions-lock --no-narrow  # Regenerate .github/workflows/actions.lock after changing an action SHA
```

Before finishing a change, run `mise run lint`, `mise run test`, `pnpm lint` and `pnpm format:check`; CI runs all of them. Run the Playwright suites too when UI changes.

## Conventions

- Code comments are in English and terse: one or two lines stating only the non-obvious constraint.
- Commits and PR titles/bodies are in English and follow Conventional Commits. Use the `commit` and `create-pr` skills.
- Blood tests sit next to the implementation as `*_tests.blood`. VRT is in `tests/vrt/` and a11y tests in `tests/a11y/`.
- Use the `.yaml` extension, never `.yml` (enforced by the `forbid_yml` hk step).
- Dependencies are pinned to exact versions (`savePrefix: ""`). pnpm 11 ignores `.npmrc`, so pnpm settings go in `pnpm-workspace.yaml`.
- Tools are managed by mise. Node is pinned in `.node-version` and pnpm by `packageManager`; Blood, hk, arbitre and shellcheck are pinned in `mise.toml` with checksums in `mise.lock`. After changing a version, run `mise lock --platform linux-x64,linux-arm64,macos-arm64,macos-x64`. Blood has no macOS x64 build, so delete the `macos-x64` entry that this writes for it. CI installs the workflow linters with `jdx/mise-action`. mise 2026.12.3 or later is required.
- Git hooks are managed by hk (`hk.pkl`) and installed by `mise install`. Pre-commit runs oxfmt, oxlint and arbitre on staged files and stages the fixes, and checks and lints the Blood package when a `.blood` file is staged. It does not run tests.

### GitHub Actions

- Set root `permissions: {}` and grant permissions per job. Give every job a `name:`.
- Pin actions to commit SHAs with a `# vX.Y.Z` comment; write no other comments.
- After changing a SHA, run `gh actions-lock --no-narrow`. Without `--no-narrow` it rewrites SHA pins into tags. CI runs `gh actions-lock --verify`.

## Architecture

- **Generator**: `src/main.blood` is the CLI and `src/build.blood` writes `dist/`. `mise run compile` builds it to `.cache/blog`. Dependencies are in `package.blood` and `package.lock`.
- **Unified `Post` type** (`src/model.blood`): every source maps to `Post`, and `merge_feed()` in `src/content.blood` merges them newest first.
- **Views** live in `src/views/`. Each page is a function that takes a locale and returns HTML.
- **CSS** is `src/assets/site.css`. It started as the compiled Tailwind output and is now edited by hand: a utility class that is not in the file does nothing until you add it.
- **Browser JS** is `src/assets/site.js` (theme toggle, post filter, mobile nav, talk slides), plus a small inline script that sets the theme before first paint.
- **MobileNav** is a native `<dialog>` opened with `showModal()`. The browser handles Esc and focus; background scroll is locked by `html:has(dialog:modal)` in the CSS.
- **Markdown** (`src/markdown.blood`): GFM, heading ids and syntax highlighting. CSS and Go have no highlighter yet and render as plain code.
  - ` ```mermaid ` blocks become inline SVG at build time. Flowchart, state, sequence and class diagrams work; anything else fails the build of a published post, and shows its source in a draft.
  - A URL alone in a paragraph becomes a link card, and an X post URL an oEmbed embed that falls back to a card (`src/web.blood`). Downloads are cached in `.cache/http`; delete it to refresh them.
- **Images** are emitted as JPEG or lossless WebP, whichever is smaller, under `/assets/<name>.<hash>.<ext>`. There is no lossy WebP encoder.
- **OG images** are drawn in `src/og.blood` with the fonts in `src/assets/og-fonts/`. They must be TrueType; CFF fonts do not load.
- **RSS** (`feed.xml`) includes local posts only.

## Container image

- https://ktsu2i.dev is served from the homelab Kubernetes cluster by an nginx image that contains `dist/`.
- `.github/workflows/image.yaml` builds and smoke-tests it on PRs that touch the image files, and publishes `ghcr.io/ktsu2i/blog:<run number>-<commit SHA>` for amd64 and arm64 on every push to `main`. Flux in the homelab repository deploys the highest run number to staging, so keep this tag format. It runs `mise run fetch:bengo4` before the build, so Bengo4 posts are included.
- `deploy/nginx.conf` handles localized 404 pages, trailing-slash redirects and `Cache-Control`. To check a change: `mise run build && docker build -t blog:test . && deploy/smoke-test.sh blog:test`.

## Content sources

### Local posts

- Markdown files in `src/content/posts/ja/` and `src/content/posts/en/`, named `YYYYMMDD-slug.md`. The slug is the part after the date.
- Every post must exist in both languages with the same file name and the same `draft` value, or the build fails. Mark unfinished posts `draft: true` in both.
- Frontmatter: `title` (required), `date` (required, `YYYY-MM-DD`), `description` (optional; generated from the body when missing or empty), `draft` (optional), `ogTitle` (optional). Unknown keys fail the build. The parser is in `src/content.blood`.
- OG images are served at `/og/[slug].png` and `/en/og/[slug].png`.

### Zenn posts

Add entries to `src/data/zenn.blood` by hand with `source: .Zenn`.

### External posts (Bengo4 and others)

- `mise run fetch:bengo4` reads https://creators.bengo4.com/feed, keeps posts by author `ktsu2i`, and writes `src/data/generated/bengo4.json` (gitignored).
- Other external posts are added to `src/data/external.blood` by hand.
- Both use `source: .External`.

## i18n

- Locales: `ja` (default, no prefix) and `en` (`/en/` prefix).
- UI strings live in `src/i18n.blood`; never hardcode them in views.
- Type locale parameters as `Locale`, not `str`.

## Gotchas

- **Trailing slashes**: `trailingSlash: "always"`. Every internal link must end with `/`, e.g. `l.path("/blog/")`. A missing slash causes a 301 redirect from nginx in production and a 308 in dev and serve.
- **Dates** are formatted in JST via `format_date` / `date_attr` in `src/dates.blood`; do not format dates with the host time zone.
- **Remote images**: the build downloads post and talk thumbnails from any host, resizes them and serves them from this site. Local `/og/*.png` images are used as they are.
- **VRT** masks the home page post list, since it changes whenever a post is added.
- **Lighthouse CI** requires 100 for accessibility and SEO, 95 for best practices, and fails on `resource-summary:*` budgets. Performance and Core Web Vitals only warn because they are noisy. Talk slides use a facade (thumbnail first, iframe on click) so the talks page fits the shared budget. Reports are saved as the `lighthouse-report` CI artifact.
