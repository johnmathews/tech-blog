# Dependency security updates

**Date:** 2026-12-28

## Problem

GitHub listed 118 open Dependabot alerts, all in `package-lock.json`. Five Dependabot pull requests had
waited since May and June.

## What changed

1. Next.js moved from 15.5.15 to 15.5.31 on its own, and went live first (#22).
2. `npm update` brought the other packages to the newest version in their ranges. It cleared most of the rest,
   development packages included.
3. Eight dependencies that other packages pin got an entry in `overrides`.
4. image-size moved to version 2, which takes the file's bytes instead of a path. `lib/remark-img-to-jsx.js`
   changed to match, with a test that sizes real images.
5. The direct sharp dependency went, because nothing imports it. katex became a direct dependency.

`docs/migration-guide.md` lists each override and when it can go.

## Decisions

- **Stay on Next.js 15.** Its patched releases cover every alert. Next.js 16 is a separate decision.
- **One pull request for the runtime and development packages.** One `npm update` changes both.
- **Agents merge in this project**, once the checks pass and another agent has reviewed the change. John chose
  this; `CLAUDE.md` records it under Shipping.

## How it was checked

- The generated HTML of 557 pages was compared with the old build. 554 were identical. The other three hold
  maths, where KaTeX renamed its CSS classes, and look the same in a browser.
- 13 pages were compared in a browser, in light and dark mode.
- The dev server, image optimisation, the sitemap script and the bundle analyzer were run.

## Found on the way

Both predate this work, as a build of the previous commit showed:

- **Search shows no results.** Algolia returns them, but `components/AutoComplete.js` passes React's
  `createRoot` where the search library expects a render function.
- **`npm start` crashes at once.** `scripts/next-remote-watch.js` imports `commander` without declaring it,
  and gets a version that no longer has the method it calls.
