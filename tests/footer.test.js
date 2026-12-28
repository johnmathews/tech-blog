// @vitest-environment jsdom
import { createElement } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'

import Footer from '../components/Footer'

afterEach(() => vi.useRealTimers())

it('accepts a page built last year', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-28T12:00:00Z') })
  const container = document.createElement('div')
  container.innerHTML = renderToString(createElement(Footer))
  expect(container.textContent).toContain('2026')

  vi.setSystemTime(new Date('2027-01-02T12:00:00Z'))
  const onRecoverableError = vi.fn()
  const root = hydrateRoot(container, createElement(Footer), { onRecoverableError })
  await new Promise((resolve) => setTimeout(resolve, 100))

  expect(onRecoverableError).not.toHaveBeenCalled()
  root.unmount()
})
