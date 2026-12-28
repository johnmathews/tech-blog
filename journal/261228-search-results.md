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
2. Six faults that the empty panel had hidden were fixed too:
   - choosing a recent search threw an error, because it called a function that does not exist
   - matching words were not marked, because the index returns no highlighting unless the query asks for it
   - the "snippet" label never showed, because posts now say `technical.snippet`
   - dates were almost unreadable in dark mode. The selected row is also a little darker there, for contrast
   - a click near the edge of a result closed the search without opening the post
   - Ctrl+Enter or Cmd+Enter opened the post on an old vercel.app address, which is what the index stores. The
     link now comes from the post's id
3. A search with no matches says "No posts found". John asked for this.
4. The query asks for only the fields a result shows, so an answer no longer carries the full text of 14 posts.

## Tests

`tests/autoComplete.test.js` runs the real search library in jsdom with Algolia's answers faked. On the old
component its tests fail with the error visitors got. The colours and the click area were checked in a browser,
because jsdom has no layout.

The tests can now import components: `vitest.config.js` reads JSX in `.js` files and knows the `@/` alias.

## Known limits

- Choosing a recent search closes the panel until Algolia answers, then opens it again. The library does this,
  and on a slow connection it shows.
- When Algolia can't be reached, the panel keeps what it last showed, with no error message.
