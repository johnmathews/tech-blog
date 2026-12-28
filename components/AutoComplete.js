import { autocomplete } from '@algolia/autocomplete-js'
import React, { createElement, Fragment, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { useRouter } from 'next/router'

import SearchItem from '@/components/SearchItem'
import algoliasearch from 'algoliasearch'
import { getAlgoliaResults } from '@algolia/autocomplete-js'
const appId = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID || '56G1FXZV4K'
const apiKey = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY || 'c9a76549bd2473401cb96c00b503698e'
const searchClient = algoliasearch(appId, apiKey)

import { createLocalStorageRecentSearchesPlugin } from '@algolia/autocomplete-plugin-recent-searches'

// https://www.algolia.com/doc/ui-libraries/autocomplete/introduction/getting-started/
export default function Autocomplete(props) {
  const containerRef = useRef(null)
  const router = useRouter()

  const plugins = React.useMemo(() => {
    const recentSearchesPlugin = createLocalStorageRecentSearchesPlugin({
      key: 'id',
      limit: 3,
      transformSource({ source }) {
        return {
          ...source,
          // the library fills in the search, then closes the panel: open it again to show the results
          onSelect({ setIsOpen }) {
            setIsOpen(true)
          },
        }
      },
    })

    return [recentSearchesPlugin]
  }, [])

  useEffect(() => {
    if (!containerRef.current) {
      return undefined
    }

    // The library asks for a render on every keystroke. React needs one root per panel, kept between them.
    // https://www.algolia.com/doc/ui-libraries/autocomplete/integrations/using-react/
    let panelRoot = null
    let panelElement = null

    const search = autocomplete({
      container: containerRef.current,
      openOnFocus: true,
      placeholder: 'Search',
      detachedMediaQuery: '',
      defaultActiveItemId: 0,
      // debug: true,
      plugins: plugins,
      routing: true,

      // this is the search results only
      // check the tailwind.css for other overrides for the serach box
      // https://www.algolia.com/doc/ui-libraries/autocomplete/api-reference/autocomplete-js/autocomplete/#param-classnames
      classNames: {
        item: 'relative text-lg font-semibold border-2 border-blue-400 py-3 px-1 my-2 ', // each item in the search results
        // detachedSearchButtonIcon: "hidden"
        // list: "",
        // panel: "bg-green-500",
        // root: "bg-gray-900", // this is the box you click on, maybe
      },
      renderer: { createElement, Fragment, render: () => {} },
      render({ children }, element) {
        if (panelElement !== element) {
          panelRoot?.unmount()
          panelRoot = createRoot(element)
          panelElement = element
        }
        panelRoot.render(children)
      },
      // number of search results
      getSources({ query }) {
        // nothing typed yet: 'No posts found' would be wrong
        if (!query.trim()) return []
        return [
          {
            sourceId: 'id',
            getItemUrl({ item }) {
              // not item.url: the index holds a vercel.app address
              return `/blog/${item.objectID}`
            },
            getItems({ query }) {
              return getAlgoliaResults({
                searchClient,
                queries: [
                  {
                    indexName: 'blogArticles',
                    query,
                    params: {
                      hitsPerPage: 14,
                      attributesToRetrieve: ['title', 'date', 'category'],
                      attributesToHighlight: ['title'],
                    },
                  },
                ],
              })
            },
            templates: {
              item({ item, components }) {
                return <SearchItem hit={item} components={components} />
              },
              noResults() {
                return 'No posts found'
              },
            },
          },
        ]
      },

      // Default Navigator API implementation
      // keyboard nav: https://www.algolia.com/doc/ui-libraries/autocomplete/core-concepts/keyboard-navigation/
      navigator: {
        navigate({ itemUrl }) {
          router.push(itemUrl)
        },
      },

      ...props,
    })

    return () => {
      search.destroy()
      // React refuses to unmount a root while it is still rendering another one
      setTimeout(() => panelRoot?.unmount())
    }
  }, [props])

  return <div id="componentWrapperDiv" className="mt-2" ref={containerRef} />
}
