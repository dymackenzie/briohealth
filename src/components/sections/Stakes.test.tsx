import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { home } from '@/lib/content/home'
import { site } from '@/lib/site'
import { Stakes } from './Stakes'

describe('Stakes', () => {
  const html = renderToStaticMarkup(<Stakes content={home.stakes} cta={site.ctaLabel} />)

  it('splits the eight statements into 48 words lit in reading order', () => {
    expect(html).toContain('class="lit-list')
    expect(html.match(/class="lit"/g)).toHaveLength(48)
    expect(html).toContain('style="--a:0.0000;--b:0.0600">You’re</span>')
    expect(html).toContain('style="--a:0.9400;--b:1.0000">unproductive</span>')
  })
})
