# Cloudflare Web Analytics beacon on every page

**Date:** 2026-12-07

## Change

`pages/_document.js` now loads Cloudflare's beacon (`static.cloudflareinsights.com/beacon.min.js`,
deferred) at the end of every page's body, with the token of the `johnmathews.is` Web Analytics site.
The CSP already allowed it (`261207-csp-cloudflare-web-analytics.md`). A production `next build` puts it
on all 558 generated pages.

## Why a snippet and not Cloudflare's automatic setup

A `johnmathews.is` Web Analytics site had existed in the Cloudflare account since 2025-10-20, set to
inject the beacon automatically. It never counted anything: automatic injection only works on traffic
that passes through Cloudflare's proxy, and the blog is served by Vercel directly (`server: Vercel`,
a Vercel IP). The snippet reuses that site's token, so its history (empty) and settings stay in one
place.

## Part of a wider change

The home-server repo added Cloudflare Web Analytics to the apps showcase (`apps.itsa-pizza.com`, where
the blog is now a tile) and every app it links, plus a Traefik-log dashboard in Grafana
(`documentation/site-analytics.md` there).

## Tests

`tests/beacon.test.js` reads `_document.js` as text (vitest cannot import a page's JSX from a `.js`
file) and checks the token, the script source and `defer`, and that the script sits after
`<NextScript />` inside `<body>`.
