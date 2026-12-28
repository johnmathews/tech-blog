import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const folder = new URL('../data/blog/', import.meta.url)

// Markdown turns a bare address into a link, even inside an <a>. A link inside a link is invalid HTML, and
// React then rebuilds the page in the browser. Write the text as {'https://...'} instead.
function hasNestedLink(post) {
  const withoutCode = post.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '')
  return [...withoutCode.matchAll(/<a\s[^>]*>([\s\S]*?)<\/a>/g)].some(([, content]) => {
    const text = content.replace(/\{'[^']*'\}/g, '').replace(/<(?!a\s)[^>]*>/g, '')
    return /<a\s|https?:\/\/|www\.|[\w.+-]+@[\w-]+\.\w|\]\(/.test(text)
  })
}

describe('links inside links in posts', () => {
  it.each([
    '<a href="x">https://foo.com</a>',
    '<a href="x">see https://foo.com</a>',
    '<a href="x"><b>www.foo.com</b></a>',
    '<a href="x">me@foo.com</a>',
    '<a href="x">[t](https://foo.com)</a>',
  ])('finds %s', (post) => expect(hasNestedLink(post)).toBe(true))

  it.each(['<a href="x">{\'https://foo.com\'}</a>', '<a href="https://foo.com">Foo</a>'])(
    'accepts %s',
    (post) => expect(hasNestedLink(post)).toBe(false)
  )

  it('finds none in the posts', () => {
    const posts = readdirSync(folder).filter((file) => /\.mdx?$/.test(file))
    expect(posts.length).toBeGreaterThan(200)
    expect(
      posts.filter((file) => hasNestedLink(readFileSync(new URL(file, folder), 'utf8')))
    ).toEqual([])
  })
})
