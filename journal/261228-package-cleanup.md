# Package clean-up and two sitemap fixes

**Date:** 2026-12-28

## Packages

- **`jsdom` 26 to 29.** Version 26 brought in `parse5` 7.3.0, which has a denial-of-service fault
  (GHSA-wp8c-jm64-5g84). Only the tests use it. GitHub dismissed the alert by itself because it is a development
  package, so the open alerts did not show it; `npm audit` did.
- **Declared:** `js-yaml` and `mdast-util-to-string`. `lib/` imported them, but they were installed only because other
  packages need them. `tests/scripts.test.js` now checks every source file for this.
- **Removed, because nothing used them:** `builtin-modules`, `file-loader`, `lodash`, `source-map-loader`, `styled-jsx`,
  `ts-loader`, `ts-node`, `tsx` and `webpack`. Next.js has its own webpack and `styled-jsx`, and `recharts` brings its
  own `lodash`.
- **Removed:** `scripts/compose.js`, which could not start, and `dedent`, which only it used (#31).
- **Kept, though nothing imports it:** `search-insights`. The Algolia search box requires it to be installed.

No version of a package that the live site uses changed, and the 1,114 built pages are the same as before.

## Sitemap

- `/tags/github-pages` was listed as `/tags/github-`, a 404. The script removed the text `pages/` anywhere in a path,
  not only at the start.
- Addresses are now escaped, for the one post with spaces in its name and two tags with accented letters.

The address code moved to `scripts/sitemapRoute.js` so that a test can reach it.

## GitHub

Secret scanning and push protection are on for this repository since today.

## Next

Next.js 15 gets security releases until 31 January 2027. The move to 16 is separate work.
