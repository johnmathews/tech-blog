// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { ESLint } from 'eslint'

// Next.js 16 does not lint during a build, so the pre-commit hook is the only place these rules run.
const eslint = new ESLint()

async function rulesReported(code, filePath) {
  const [result] = await eslint.lintText(code, { filePath })
  return result.messages.map((message) => message.ruleId)
}

// Loading every plugin takes a few seconds, and longer on a busy machine
describe('eslint.config.mjs', { timeout: 30_000 }, () => {
  it('reports a problem from each set of rules', async () => {
    const code = `import { useEffect } from 'react'

function Page({ open, posts }) {
  if (open) {
    useEffect(() => {}, [])
  }
  return (
    <a href="/posts/">
      <img src="/cover.png" />
      {posts.map((post) => <b>{post.title}</b>)}
      {missing}
    </a>
  )
}

export default { Page }
`
    expect(await rulesReported(code, 'pages/example.js')).toEqual(
      expect.arrayContaining([
        'no-undef',
        'react-hooks/rules-of-hooks',
        '@next/next/no-html-link-for-pages',
        'react/jsx-key',
        'jsx-a11y/alt-text',
        'import/no-anonymous-default-export',
        'prettier/prettier',
      ])
    )
  })

  it('reads TypeScript', async () => {
    const code = `import { useEffect } from 'react'

export default function Page({ open }: { open: boolean }) {
  if (open) {
    useEffect(() => {}, [])
  }
  return null
}
`
    expect(await rulesReported(code, 'components/Example.tsx')).toEqual([
      'react-hooks/rules-of-hooks',
    ])
  })

  it.each(['public/example.js', '.next/server/example.js', 'components/AutoComplete.js'])(
    'skips %s',
    async (filePath) => {
      expect(await eslint.isPathIgnored(filePath)).toBe(true)
    }
  )
})
