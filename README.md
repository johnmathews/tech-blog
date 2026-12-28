# Pro Blog

Personal technical blog at [johnmathews.is](https://johnmathews.is), built with Next.js 15 (Pages Router), React 19,
Tailwind CSS v4 and MDX.

## Local development

```bash
npm ci             # Install the locked dependencies (Node 22, see .nvmrc)
npm run dev        # Next.js dev server
npm run test       # Tests
npm run lint       # Lint, fixing what it can
```

Then visit http://localhost:3000. `npm start`, a dev server that reloads on content changes, is broken: see
[#25](https://github.com/johnmathews/tech-blog/issues/25).

## Build and deploy

```bash
npx next build     # Build the site
```

Merging to `main` deploys to production on Vercel. Each pull request gets a preview build.

Vercel runs `npm run build`, which also writes the sitemap and updates the live Algolia search index. Avoid it on a
development machine: it uploads to the same index whenever the Algolia keys are in the shell (`.envrc`) or in `.env`.

```bash
npm run buildSitemap      # Sitemap only
npm run buildSearchIndex  # Live search index only
```

## Keyboard shortcuts

- `?` shows the keyboard shortcuts
- `Cmd+K` or `/` opens search
- `j` and `k` scroll down and up

## Documentation

- [Architecture](docs/architecture.md)
- [CSS and design](docs/css-and-design.md)
- [Keyboard shortcuts](docs/keyboard-shortcuts.md)
- [Migration guide](docs/migration-guide.md), with the reason for each dependency override
- [Dependency upgrade run book](run-books/dependency-upgrade.md)
- [Development journal](journal/)
