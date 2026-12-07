# Allow Cloudflare Web Analytics in the CSP

**Date:** 2026-12-07

## Change

Added `https://static.cloudflareinsights.com` to `script-src` in the Content-Security-Policy built in
`next.config.js`, so Cloudflare Web Analytics' beacon script can load. The beacon reports to
`https://cloudflareinsights.com`; `connect-src *` already allows that, so `connect-src` is unchanged.
Every other directive is unchanged.

## Not done yet

The beacon snippet itself is not on the page. It needs the site token Cloudflare issues when the site
is added to Web Analytics, which does not exist yet.

## Tests

`tests/csp.test.js` loads the real `headers()` from `next.config.js` and checks that `script-src` holds
the Cloudflare origin and that `connect-src` allows `cloudflareinsights.com`. It fails with the
`next.config.js` change reverted.
