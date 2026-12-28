// The site address of a page, a post or a tag feed, from its file path
const sitemapRoute = (file) => {
  const route = file
    .replace(/^(pages|public)\//, '/')
    .replace(/^data\/blog\//, '/blog/')
    .replace(/\/feed\.xml$/, '')
    .replace(/\.(jsx?|tsx?|mdx?)$/, '')
  return route === '/index' ? '' : route.split('/').map(encodeURIComponent).join('/')
}

module.exports = sitemapRoute
