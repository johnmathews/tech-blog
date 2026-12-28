// @vitest-environment jsdom
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { push, search } = vi.hoisted(() => ({ push: vi.fn(), search: vi.fn() }))

vi.mock('next/router', () => ({ useRouter: () => ({ push }) }))
vi.mock('algoliasearch', () => ({ default: () => ({ addAlgoliaAgent() {}, search }) }))

import Autocomplete from '../components/AutoComplete'

const hits = [
  {
    objectID: 'powerful-python',
    url: 'https://example.com/blog/powerful-python',
    title: 'Powerful Python',
    date: '2021-11-29 13:23:47',
    category: 'Technical>Engineering',
    _highlightResult: {
      title: { value: 'Powerful __aa-highlight__Python__/aa-highlight__' },
    },
  },
  {
    objectID: 'wtf-python',
    url: 'https://example.com/blog/wtf-python',
    title: 'WTF Python',
    date: '2021-08-02 10:30:55',
    category: 'technical.snippet',
    _highlightResult: { title: { value: 'WTF __aa-highlight__Python__/aa-highlight__' } },
  },
]

const recentSearches = 'AUTOCOMPLETE_RECENT_SEARCHES:id'
const results = () => [
  ...document.querySelectorAll('[data-autocomplete-source-id="id"] [role="option"]'),
]
const input = () => document.querySelector('.aa-Input')

const openSearch = () => document.querySelector('.aa-DetachedSearchButton').click()

function type(query) {
  input().value = query
  input().dispatchEvent(new Event('input', { bubbles: true }))
}

function press(key, modifiers) {
  input().dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...modifiers })
  )
}

describe('search box', () => {
  let root
  let consoleError

  beforeEach(async () => {
    // jsdom has neither of these
    window.HTMLElement.prototype.scrollIntoView = () => {}
    window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} })
    window.localStorage.clear()
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    push.mockClear()
    search.mockReset().mockImplementation(async (requests) => ({
      results: requests.map(() => ({ hits, nbHits: hits.length })),
    }))

    const container = document.body.appendChild(document.createElement('div'))
    root = createRoot(container)
    root.render(createElement(Autocomplete))
    await vi.waitFor(() =>
      expect(document.querySelector('.aa-DetachedSearchButton')).not.toBeNull()
    )
  })

  afterEach(() => {
    root.unmount()
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('lists the posts that match', async () => {
    openSearch()
    type('python')

    await vi.waitFor(() => expect(results()).toHaveLength(2))
    expect(results()[0].textContent).toContain('Powerful Python')
    expect(consoleError).not.toHaveBeenCalled()
  })

  it('keeps listing posts as the query changes', async () => {
    openSearch()
    type('python')
    await vi.waitFor(() => expect(results()).toHaveLength(2))

    search.mockImplementation(async () => ({ results: [{ hits: [hits[1]], nbHits: 1 }] }))
    type('wtf python')

    await vi.waitFor(() => expect(results()).toHaveLength(1))
    expect(results()[0].textContent).toContain('WTF Python')
    expect(consoleError).not.toHaveBeenCalled()
  })

  it('marks the matching words, and labels snippets', async () => {
    openSearch()
    type('python')

    await vi.waitFor(() => expect(results()).toHaveLength(2))
    expect(search.mock.calls.at(-1)[0][0].params).toMatchObject({
      attributesToHighlight: ['title'],
      attributesToRetrieve: ['title', 'date', 'category'],
    })
    expect(results()[0].querySelector('mark').textContent).toBe('Python')
    expect(results()[0].textContent).not.toContain('snippet')
    expect(results()[1].textContent).toContain('snippet')
  })

  it('opens the selected post from the keyboard', async () => {
    openSearch()
    type('python')
    await vi.waitFor(() => expect(results()).toHaveLength(2))

    press('ArrowDown')
    press('Enter')

    await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/blog/wtf-python'))
  })

  it('opens the post on this site in a new tab with ctrl+enter', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    openSearch()
    type('python')
    await vi.waitFor(() => expect(results()).toHaveLength(2))

    press('Enter', { ctrlKey: true })

    await vi.waitFor(() => expect(open).toHaveBeenCalled())
    expect(open.mock.calls[0][0]).toBe('/blog/powerful-python')
  })

  it('draws nothing before anything is typed', async () => {
    openSearch()
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(input()).not.toBeNull()
    expect(document.querySelector('.aa-Source')).toBeNull()

    type('  ')
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(document.querySelector('.aa-Source')).toBeNull()

    type('python')
    await vi.waitFor(() => expect(results()).toHaveLength(2))
  })

  it('says so when no post matches', async () => {
    search.mockImplementation(async () => ({ results: [{ hits: [], nbHits: 0 }] }))
    openSearch()
    type('zzqqxx')

    await vi.waitFor(() =>
      expect(document.querySelector('.aa-Panel')?.textContent).toBe('No posts found')
    )
  })

  it('clears the panel when the search box goes away', async () => {
    openSearch()
    type('python')
    await vi.waitFor(() => expect(results()).toHaveLength(2))
    const panel = document.querySelector('.aa-Panel')

    root.unmount()

    await vi.waitFor(() => expect(panel.childElementCount).toBe(0))
  })

  it('searches again for a recent search', async () => {
    window.localStorage.setItem(recentSearches, JSON.stringify([{ id: 'python', label: 'python' }]))
    openSearch()
    type('pyth')

    const recent = '[data-autocomplete-source-id="recentSearchesPlugin"] [role="option"]'
    await vi.waitFor(() => expect(document.querySelector(recent)).not.toBeNull())
    document.querySelector(recent).click()

    await vi.waitFor(() => {
      expect(input()?.value).toBe('python')
      expect(search.mock.calls.at(-1)[0][0].query).toBe('python')
    })
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(results()).toHaveLength(2)
  })
})
