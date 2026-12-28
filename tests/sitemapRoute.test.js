import { describe, expect, it } from 'vitest'
import sitemapRoute from '../scripts/sitemapRoute'

describe('sitemapRoute', () => {
  it.each([
    ['pages/index.js', ''],
    ['pages/posts.js', '/posts'],
    ['data/blog/decide-once.md', '/blog/decide-once'],
    ['data/blog/nested/a-post.mdx', '/blog/nested/a-post'],
    ['public/tags/github/feed.xml', '/tags/github'],
    // Only the folder at the start is removed: this tag used to become /tags/github-, a 404
    ['public/tags/github-pages/feed.xml', '/tags/github-pages'],
    ['data/blog/next.js-notes.md', '/blog/next.js-notes'],
    // A sitemap address must be escaped
    ['data/blog/Hacking Millions of Modems.md', '/blog/Hacking%20Millions%20of%20Modems'],
    ['data/blog/salt & pepper.md', '/blog/salt%20%26%20pepper'],
  ])('%s becomes "%s"', (file, route) => {
    expect(sitemapRoute(file)).toBe(route)
  })
})
