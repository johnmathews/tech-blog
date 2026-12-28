import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { isBuiltin } from 'node:module'
import { describe, expect, it } from 'vitest'

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const pkg = JSON.parse(read('package.json'))
const declared = { ...pkg.dependencies, ...pkg.devDependencies }

const undeclaredPackages = (file) =>
  [
    ...read(file).matchAll(
      /(?:\b(?:require|import)\(\s*|\bfrom\s+|^import\s+)['"]([^'"./][^'"]*)['"]/gm
    ),
  ]
    .map(([, name]) => name)
    .filter((name) => !name.startsWith('@/') && !isBuiltin(name))
    .map((name) =>
      name
        .split('/')
        .slice(0, name.startsWith('@') ? 2 : 1)
        .join('/')
    )
    .filter((name) => !(name in declared))

const sourceFiles = ['pages', 'components', 'layouts', 'lib', 'scripts', 'tests'].flatMap(
  (folder) =>
    readdirSync(new URL(`../${folder}`, import.meta.url), { recursive: true })
      .filter((file) => /\.[jt]sx?$/.test(file))
      .map((file) => `${folder}/${file}`)
)

const commands = Object.entries(pkg.scripts).flatMap(([name, command]) =>
  [...command.matchAll(/(?:\.\/)?(scripts\/[\w.-]+)/g)].map(([, path]) => [
    name,
    `${path.replace(/\.js$/, '')}.js`,
  ])
)

// npm start crashed for months: its script used packages that package.json did not declare (#25)
describe('npm commands that run a file in scripts/', () => {
  it.each(commands)('npm run %s: %s uses only declared packages', (_name, file) => {
    expect(existsSync(new URL(`../${file}`, import.meta.url))).toBe(true)

    expect(undeclaredPackages(file)).toEqual([])
  })
})

// js-yaml and mdast-util-to-string worked only because other packages brought them in
describe('source files', () => {
  it('use only declared packages', () => {
    expect(sourceFiles.length).toBeGreaterThan(50)
    const undeclared = sourceFiles.flatMap((file) =>
      undeclaredPackages(file).map((name) => `${file}: ${name}`)
    )
    expect(undeclared).toEqual([])
  })
})
