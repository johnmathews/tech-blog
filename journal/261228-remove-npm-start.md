# `npm start` removed

**Date:** 2026-12-28

## Decision

John chose to remove `npm start` rather than repair it (#25). It ran a dev server that reloaded the page when a
file in `data/` changed. It had crashed at start for some time without being missed, and `npm run dev` works: a
refresh shows an edited post.

## Cause of the crash

`scripts/next-remote-watch.js` used `commander`, `chalk`, `chokidar` and `express`, which `package.json` never
declared. It got whatever version another package brought in, and a newer `commander` exports something else, so
the first call failed. `tests/scripts.test.js` now fails when a script behind an npm command uses an undeclared package.

## What went

- The command, `scripts/next-remote-watch.js` and `components/ClientReload.js`, with its use in `pages/_app.js`
- The packages `next-remote-watch`, `socket.io` and `socket.io-client`
- `fuse.js`, which nothing imported
