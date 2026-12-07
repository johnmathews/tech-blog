import { describe, it, expect } from 'vitest'
import nextConfig from '../next.config.js'

async function csp() {
  const rules = await nextConfig.headers()
  const header = rules
    .flatMap((rule) => rule.headers)
    .find((h) => h.key === 'Content-Security-Policy')
  return new Map(
    header.value
      .split(';')
      .map((directive) => directive.trim().split(/\s+/))
      .filter(([name]) => name)
      .map(([name, ...sources]) => [name, sources])
  )
}

describe('Content-Security-Policy', () => {
  it("allows Cloudflare Web Analytics' beacon script", async () => {
    expect((await csp()).get('script-src')).toContain('https://static.cloudflareinsights.com')
  })

  it('lets the beacon report to cloudflareinsights.com', async () => {
    const connectSrc = (await csp()).get('connect-src')
    expect(connectSrc.includes('*') || connectSrc.includes('https://cloudflareinsights.com')).toBe(
      true
    )
  })
})
