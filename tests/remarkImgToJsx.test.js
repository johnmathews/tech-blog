import { describe, it, expect } from 'vitest'
import remarkImgToJsx from '../lib/remark-img-to-jsx.js'

function transform(url) {
  const tree = {
    type: 'root',
    children: [{ type: 'paragraph', children: [{ type: 'image', url, alt: 'An image' }] }],
  }
  remarkImgToJsx()(tree)
  return tree.children[0]
}

function attributes(node) {
  return Object.fromEntries(node.attributes.map(({ name, value }) => [name, value]))
}

// Real files, one per format the posts use, so a change in how image-size is called shows up here.
describe('remarkImgToJsx', () => {
  it.each([
    ['png', '/static/images/rich-python.png', { width: 742, height: 512 }],
    ['jpeg', '/static/images/landing/roofs.jpeg', { width: 3004, height: 2907 }],
  ])('turns a local %s into an Image with its real size', (_format, url, size) => {
    const wrapper = transform(url)
    expect(wrapper.type).toBe('div')

    const [image] = wrapper.children
    expect(image.type).toBe('mdxJsxFlowElement')
    expect(image.name).toBe('Image')
    expect(attributes(image)).toEqual({ alt: 'An image', src: url, ...size })
  })

  it('leaves a remote image as it is', () => {
    const node = transform('https://example.com/picture.png')
    expect(node.type).toBe('paragraph')
    expect(node.children[0].type).toBe('image')
  })
})
