# Post dates in UTC

**Date:** 2026-12-28

## Problem

`/posts` logged React error #418 for readers outside UTC (#26). The page is built in UTC, and the browser wrote
the dates again in the reader's own timezone. When a date differed, React rebuilt the page, and the reader could
see another day.

## What changed

1. `lib/utils/formatDate.js` always shows a date in UTC. `layouts/PostLayout.js` uses it too, in place of its own
   call. Search results show the month in UTC.
2. `lib/utils/parsePostDate.js` reads front matter dates as UTC. The posts write dates in ten shapes, and
   `new Date()` reads most of them in the machine's timezone. A build in another timezone gave other dates.
3. `/posts` groups by the UTC year. A post dated 1 January was under the wrong year for readers in America.

## `/snippets`

It logged the same error in every timezone, for another reason. The embedded tweet in
`lightning-network-point-of-sale` had a bare address as the text of a link. Markdown made that a second link
inside the first, which is invalid HTML. Writing the text as `{'https://...'}` stops it, and
`tests/postLinks.test.js` finds any new case.

## How it was checked

- A build in New York time was compared with a UTC build from before the change. Of 560 pages, only the two that
  hold the repaired link differ, so the dates on the live site stay the same.
- `/posts`, `/snippets` and two posts were opened in UTC, Amsterdam, New York and Kiritimati time. All four showed
  the same dates and no React error.
