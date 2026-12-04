import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import type { WPPost } from '@/lib/wp/types'
import { PostList } from './PostList'

function post(id: number, date: string): WPPost {
  const text = { rendered: `<p>Post ${id}</p>` }
  return {
    id,
    slug: `post-${id}`,
    status: 'publish',
    link: `https://yourbriohealth.com/post-${id}/`,
    date,
    date_gmt: date,
    modified: date,
    modified_gmt: date,
    title: { rendered: `Post ${id}` },
    content: text,
    excerpt: text,
    type: 'post',
    author: 1,
    featured_media: 0,
    categories: [],
  }
}

// Two posts in September, one in August: two month groups.
const posts = [post(1, '2026-09-28T09:00:00'), post(2, '2026-09-10T09:00:00'), post(3, '2026-08-15T09:00:00')]

describe('PostList', () => {
  it('draws the first month at once on later pages, and reveals the rest', () => {
    const html = renderToStaticMarkup(<PostList posts={posts} firstNow />)
    expect(html).toContain('arrive-now')
    expect(html.indexOf('arrive-now')).toBeLessThan(html.indexOf('data-reveal="parts"'))
    expect(html.match(/data-reveal="parts"/g)).toHaveLength(1)
  })

  it('reveals every month on the first page', () => {
    const html = renderToStaticMarkup(<PostList posts={posts} />)
    expect(html).not.toContain('arrive-now')
    expect(html.match(/data-reveal="parts"/g)).toHaveLength(2)
  })

  it('numbers the rows for the stagger', () => {
    const html = renderToStaticMarkup(<PostList posts={posts} />)
    expect(html.match(/<li class="rule-b" style="--r:1">/g)).toHaveLength(2)
    expect(html).toContain('<li class="rule-b" style="--r:2">')
  })
})
