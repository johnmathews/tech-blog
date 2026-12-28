# Architecture

## Overview

Next.js 16 (Pages Router) blog with MDX content, Algolia search, and keyboard-driven navigation.
Deployed on Vercel. Uses React 19 and Tailwind CSS v4.

## Content Pipeline

Blog posts are `.md`/`.mdx` files in `data/blog/` with YAML frontmatter. At build time, `lib/mdx.js`
processes them through `mdx-bundler` (v10) with remark plugins (GFM, math, code titles, image-to-JSX)
and rehype plugins (slug, autolink-headings, KaTeX, Prism highlighting, citation).

Category normalization is handled by `normalizeCategory()` in `lib/mdx.js` -- a shared helper used by
`getFileBySlug`, `getAllFilesFrontMatter`, and `getAllCategories` in `lib/categories.js`. Categories in
frontmatter can be strings or arrays; the normalizer converts separators (`/`, `,`, `>`) to dots and
always returns an array.

### Dates

Post dates are read and shown in UTC, on the build server and in the browser, so every reader sees the same date.
`lib/utils/parsePostDate.js` reads a front matter date: `new Date()` would read `2023-01-23 10:15` in the machine's
own timezone. `lib/utils/formatDate.js` shows one. Use these two for any post date: a date that differs between
the server and the browser makes React rebuild the page.

## State Management

Global UI state uses React Context (`components/ContextProvider.js`) with `useReducer` (`lib/reducer.js`).
State shape:

| Key             | Type    | Purpose                        |
| --------------- | ------- | ------------------------------ |
| `blogPostMeta`  | object  | Current post's frontmatter     |
| `showModal`     | boolean | Keyboard shortcuts modal       |
| `listPosition`  | number  | Keyboard nav cursor position   |
| `keyboardMode`  | boolean | Whether keyboard nav is active |
| `keyboardHints` | boolean | Show keyboard hint overlays    |
| `searchVisible` | boolean | Search UI visibility           |

## Keyboard Shortcuts

Implemented using [Mousetrap](https://craig.is/killing/mice) (v1.6.5) in `components/KeyboardShortcuts.js`.
Supports single keys, modifier combos, key sequences, and alternate bindings. See `docs/keyboard-shortcuts.md`
for full documentation.

## Search

- **Search box:** Algolia with `@algolia/autocomplete-js` (`components/AutoComplete.js`). The library asks for a
  render on every keystroke, so the component keeps one React root per panel and renders the results into it
- **Results:** `components/SearchItem.js` draws each one. The query asks Algolia for only the fields it shows, and
  for the title with the matching words marked
- **Build-time indexing:** `scripts/searchCache.js` reads all posts and uploads to Algolia

## Styling

Tailwind CSS v4 with CSS-based configuration (`css/tailwind.css`). Dark mode uses class-based
switching via `next-themes`. See `docs/css-and-design.md` for full documentation.

Key CSS files:

- `css/tailwind.css` -- theme config, prose styles, layout utilities, code block styles
- `css/prism.css` -- xonokai syntax highlighting theme
- `css/algolia.css` -- search UI dark mode styles
- `css/notebook.css` -- Jupyter notebook viewer
- `css/analytics.css` -- metrics dashboard table

## Dev Server

Turbopack, the default in Next.js 16, runs both `next dev` and `next build`. `turbopack.rules` in `next.config.js`
loads SVG files as components. A `webpack` setting there makes the build fail.

`next dev` writes to `.next/dev` and `next build` to `.next`, so the two can run at once. Both rewrite
`next-env.d.ts`, so git ignores it.

In development the browser refuses `_clientMiddlewareManifest.js`: Next.js sends it with the wrong file type, and the
site's `nosniff` header is strict about that. It has no effect, because the site has no middleware.

## Build Pipeline

```
next build → generate-sitemap.js → searchCache.js
```

1. Next.js statically generates all pages from MDX content
2. `generate-sitemap.js` creates the XML sitemap
3. `searchCache.js` builds the Algolia search index from post content

## Key Files

| File                          | Purpose                                                                      |
| ----------------------------- | ---------------------------------------------------------------------------- |
| `data/siteMetadata.js`        | Global site config (CommonJS `module.exports`)                               |
| `lib/mdx.js`                  | MDX bundling, frontmatter parsing, file listing                              |
| `pages/_app.js`               | Theme setup, global state, layout wrapper, Vercel Analytics & Speed Insights |
| `pages/_document.js`          | HTML shell: favicons, fonts, Cloudflare Web Analytics beacon                 |
| `next.config.js`              | Security headers, image domains, redirects                                   |
| `scripts/searchCache.js`      | Algolia index builder                                                        |
| `scripts/generate-sitemap.js` | XML sitemap generator                                                        |
| `scripts/sitemapRoute.js`     | The sitemap address of a page, post or tag, from its file path               |
| `css/tailwind.css`            | Tailwind v4 theme and custom styles                                          |
| `postcss.config.js`           | PostCSS with `@tailwindcss/postcss`                                          |

## Routing

- `pages/blog/[...slug].js` -- catch-all route for individual blog posts
- `pages/*.js` -- collection/category pages (posts, engineering, snippets, etc.)
- `pages/index.js` -- landing page (uses different layout, no sidebar)

`pages/_document.js` sets `scroll-smooth`, for links within a page, and `data-scroll-behavior="smooth"`, which makes
Next.js jump to the top of a new page. Without the second, every page change scrolls up visibly.

## Layout Components

In `layouts/`:

- `PostLayout` -- individual blog posts with sidebar metadata
- `ListLayout` -- paginated post lists
- `SnippetLayout` / `SnippetCardLayout` -- snippet display
- `AboutPageLayout` -- about page
- `ExperienceLayout` -- experience/CV page

Posts select their layout via the frontmatter `layout` field.

## Analytics & Monitoring

- **Vercel Analytics** (`@vercel/analytics/react`) -- page view and visitor tracking
- **Vercel Speed Insights** (`@vercel/speed-insights/next`) -- Core Web Vitals (LCP, CLS, FID, TTFB, INP)
- **Custom analytics** -- `homeBrewAnalytics()` in `pages/_app.js` sends beacons to a Cloud Function

Both Vercel components are rendered in `pages/_app.js` and require no configuration beyond deployment on Vercel.

- **Cloudflare Web Analytics** -- cookieless page views and visits, kept 6 months in the Cloudflare
  dashboard (Analytics & Logs > Web Analytics > johnmathews.is). `pages/_document.js` puts the beacon
  script at the end of every page's body with the site token (`CF_BEACON_TOKEN`; public by design).
  Vercel serves the blog, not Cloudflare's proxy, so Cloudflare's automatic injection never reaches it:
  the snippet is the only way in. The CSP in `next.config.js` allows the script
  (`https://static.cloudflareinsights.com` in `script-src`); `connect-src *` covers its reports to
  `cloudflareinsights.com`. Ad blockers and DNS blocklists (the home network's AdGuard among them)
  block the beacon, so it undercounts.

## Testing

- Framework: Vitest (`npm run test`)
- Tests cover: category normalization (`normalizeCategory()`), state reducer, the CSP allowing
  Cloudflare Web Analytics (`tests/csp.test.js`), the beacon on every page (`tests/beacon.test.js`),
  the size given to local images in posts (`tests/remarkImgToJsx.test.js`), the search box
  (`tests/autoComplete.test.js`), post dates in several timezones (`tests/postDates.test.js`), links inside
  links in posts (`tests/postLinks.test.js`), and the footer of a page built last year (`tests/footer.test.js`)
- A test that renders a component starts with `// @vitest-environment jsdom`. `vitest.config.js` reads JSX in `.js`
  files and knows the `@/` import alias
- `tests/scripts.test.js` checks that the source files, and the scripts behind npm commands, use only packages that
  `package.json` declares
- `tests/document.test.js` checks that a new page opens at the top
- `tests/sitemapRoute.test.js` checks how a file path becomes a sitemap address
- `tests/eslintConfig.test.js` checks that `eslint.config.mjs` still reports a problem from each set of rules
- Linting: ESLint + Prettier. `npm run lint` covers the whole repository, and the pre-commit hook (Husky +
  lint-staged) covers the staged files
