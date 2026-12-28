import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

const source = readFileSync(new URL('../pages/_document.js', import.meta.url), 'utf8')

describe('the <html> tag', () => {
  // Next.js 16 scrolls up visibly on every page change if a site with scroll-smooth leaves this out
  it('makes a new page open at the top', () => {
    const [html] = source.match(/<Html [^>]*>/)
    expect(html).toContain('scroll-smooth')
    expect(html).toContain('data-scroll-behavior="smooth"')
  })
})
