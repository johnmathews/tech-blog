# Search shows its results again

**Date:** 2026-12-28

## Problem

Search showed an empty panel for every query since April's move to React 19 (#24). Algolia found the posts, then
the page threw React error #299.

## Cause

The search library calls `render(content, element)`. `components/AutoComplete.js` gave it React's `createRoot`,
which takes the element first.

## What changed

1. The component keeps one React root per results panel and renders into it, as Algolia's guide for React 18
   describes. It works the same with React 19.
2. Five faults that the empty panel had hidden were fixed too:
   - choosing a recent search threw an error, because it called a function that does not exist
   - matching words were not marked, because the index returns no highlighting unless the query asks for it
   - the "snippet" label never showed, because posts now say `technical.snippet`
   - dates were almost unreadable in dark mode
   - a click near the edge of a result closed the search without opening the post
3. The query asks for only the fields a result shows, so an answer no longer carries the full text of 14 posts.

## Tests

`tests/autoComplete.test.js` runs the real search library in jsdom with Algolia's answers faked. All five tests
fail on the old component with the error visitors got. The colours and the click area were checked in a browser,
because jsdom has no layout.

The tests can now import components: `vitest.config.js` reads JSX in `.js` files and knows the `@/` alias.
