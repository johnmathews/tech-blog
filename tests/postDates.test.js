import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'

import SearchItem from '../components/SearchItem'
import { AppContext } from '../components/ContextProvider'
import ListLayout from '../layouts/ListLayout'
import { getAllFilesFrontMatter } from '../lib/mdx'
import formatDate from '../lib/utils/formatDate'
import parsePostDate from '../lib/utils/parsePostDate'

const zones = ['UTC', 'Europe/Amsterdam', 'America/New_York', 'Pacific/Kiritimati']
const originalZone = process.env.TZ

afterEach(() => {
  if (originalZone === undefined) delete process.env.TZ
  else process.env.TZ = originalZone
})

describe.each(zones)('post dates in %s', (zone) => {
  // The shapes used in the front matter. A date without a zone is UTC, as on the build server.
  it.each([
    ['2023-01-23', '2023-01-23T00:00:00.000Z'],
    ['2023-01-23 10:15:00', '2023-01-23T10:15:00.000Z'],
    ['2016-12-01 22:32', '2016-12-01T22:32:00.000Z'],
    ['2021-3-5 13:02', '2021-03-05T13:02:00.000Z'],
    ['2017-12-7 9:56', '2017-12-07T09:56:00.000Z'],
    ['2023-01-12T15:46:00.000Z', '2023-01-12T15:46:00.000Z'],
    [new Date('2023-01-12T15:46:00Z'), '2023-01-12T15:46:00.000Z'],
  ])('reads %s', (date, expected) => {
    process.env.TZ = zone
    expect(parsePostDate(date).toISOString()).toBe(expected)
  })

  it('shows the same day and month everywhere', () => {
    process.env.TZ = zone
    expect(formatDate('2022-12-31T23:30:00.000Z')).toBe('31 December 2022')
    expect(formatDate('2023-01-01T00:00:00.000Z')).toBe('1 January 2023')
    expect(formatDate('2023-01-01T00:00:00.000Z', { year: 'numeric', month: 'long' })).toBe(
      'January 2023'
    )
  })

  it('lists a post under the same year everywhere', () => {
    process.env.TZ = zone
    const post = (slug, date) => ({ slug, date, title: slug, category: ['technical'] })
    const html = renderToString(
      createElement(
        AppContext.Provider,
        { value: [{}, () => {}] },
        createElement(ListLayout, {
          title: 'Posts',
          posts: [
            post('new-year', '2023-01-01T00:00:00.000Z'),
            post('old-year', '2022-12-31T23:30:00.000Z'),
          ],
        })
      )
    )
    const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(text).toMatch(/\b2022 old-year 31 December 2022/)
    expect(text).toMatch(/\b2023 new-year 1 January 2023/)
  })

  it('shows the same month in a search result', () => {
    process.env.TZ = zone
    const html = (date) =>
      renderToString(
        createElement(SearchItem, { hit: { date }, components: { Highlight: () => null } })
      )
    expect(html('2023-01-01')).toContain('January 2023')
    expect(html('2022-12-31 23:30:00')).toContain('December 2022')
  })
})

it('gives every post the same date whatever the build machine’s timezone', async () => {
  const dates = async (zone) => {
    process.env.TZ = zone
    return (await getAllFilesFrontMatter('blog')).map(({ slug, date }) => [slug, date])
  }
  const utc = await dates('UTC')
  expect(utc.length).toBeGreaterThan(200)
  for (const zone of zones) expect(await dates(zone)).toEqual(utc)
})
