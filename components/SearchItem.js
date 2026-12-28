import React from 'react'

import parsePostDate from '@/lib/utils/parsePostDate'

export default function SearchItem({ hit, components }) {
  var catString = ''

  // category could be an array of categories (some posts have category as an array in their frontmatter),
  // but a snippet will never have multiple categories, so this if statement will never not label a snippet correctly
  if (typeof hit.category == 'string') {
    // the front matter says 'technical.snippet'
    if (hit.category.toLowerCase().split('.').includes('snippet')) {
      catString = 'snippet'
    }
  }
  var options = { year: 'numeric', month: 'long', timeZone: 'UTC' }

  var _date = parsePostDate(hit.date || undefined)
  try {
    var date = new Intl.DateTimeFormat('en', options).format(_date)
  } catch (error) {
    date = ''
  }
  return (
    <a
      id="searchResultCandidate"
      className="mx-1 after:absolute after:-inset-0.5"
      href={`/blog/${hit.objectID}`}
    >
      <div className="flex">
        <div className="grow align-middle text-xl">
          <components.Highlight hit={hit} attribute="title" />
        </div>
        <div className="my-auto mr-5 flex-none text-sm font-normal text-gray-700 uppercase italic dark:text-gray-200">
          {catString}
        </div>
        <div className="my-auto mr-2 flex-none text-lg font-bold text-gray-700 dark:text-gray-200">
          {date}
        </div>
      </div>
    </a>
  )
}
