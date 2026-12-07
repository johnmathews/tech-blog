import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

// Cloudflare Web Analytics (cookieless). The blog is served by Vercel, not proxied by Cloudflare, so
// Cloudflare cannot inject the beacon: the page carries it. Token of the johnmathews.is site in the
// Cloudflare account (home-server documentation/site-analytics.md).
const source = readFileSync(new URL('../pages/_document.js', import.meta.url), 'utf8')

describe('Cloudflare Web Analytics beacon', () => {
  it('carries the johnmathews.is site token', () => {
    // Read as text: vitest cannot import a page's JSX from a .js file.
    expect(source).toContain("const CF_BEACON_TOKEN = '2b627cd767ab4fd3b490b0087e43b5f5'")
  })

  it('loads the beacon from static.cloudflareinsights.com, deferred', () => {
    expect(source).toMatch(
      /<script\s+defer\s+src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js"/
    )
    expect(source).toContain('data-cf-beacon={JSON.stringify({ token: CF_BEACON_TOKEN })}')
  })

  it('sits in the body after the Next.js scripts', () => {
    expect(source.indexOf('beacon.min.js')).toBeGreaterThan(source.indexOf('<NextScript />'))
    expect(source.indexOf('beacon.min.js')).toBeLessThan(source.indexOf('</body>'))
  })
})
