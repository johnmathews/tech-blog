import { existsSync, readFileSync } from 'node:fs'
import { isBuiltin } from 'node:module'
import { describe, expect, it } from 'vitest'

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const pkg = JSON.parse(read('package.json'))
const declared = { ...pkg.dependencies, ...pkg.devDependencies }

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

    const packages = [...read(file).matchAll(/(?:require\(|from\s+)['"]([^'"./][^'"]*)['"]/g)]
      .map(([, name]) =>
        name
          .split('/')
          .slice(0, name.startsWith('@') ? 2 : 1)
          .join('/')
      )
      .filter((name) => !isBuiltin(name))
    expect(packages.filter((name) => !(name in declared))).toEqual([])
  })
})
