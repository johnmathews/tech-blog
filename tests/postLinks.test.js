import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const folder = new URL('../data/blog/', import.meta.url)

// Markdown turns a bare address into a link, even inside an <a>. A link inside a link is invalid HTML, and
// React then rebuilds the page in the browser. Write the text as {'https://...'} instead.
it('has no post with a bare address as the text of an <a>', () => {
  const posts = readdirSync(folder).filter((file) => /\.mdx?$/.test(file))
  expect(posts.length).toBeGreaterThan(200)

  const nested = posts.filter((file) =>
    /<a\s[^>]*>\s*(https?:\/\/|www\.)/.test(readFileSync(new URL(file, folder), 'utf8'))
  )
  expect(nested).toEqual([])
})
