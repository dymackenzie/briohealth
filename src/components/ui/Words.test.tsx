import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { LitWords, litRange, RiseWords, splitWords } from './Words'

describe('splitWords', () => {
  it('splits on any whitespace and keeps punctuation on its word', () => {
    expect(splitWords('  Don’t Let  Fatigue\nControl ')).toEqual(['Don’t', 'Let', 'Fatigue', 'Control'])
    expect(splitWords('Diet & Nutrition')).toEqual(['Diet', '&', 'Nutrition'])
  })
})

describe('litRange', () => {
  it('spreads the words over the window with a three-word soft edge, the last one done at its end', () => {
    expect(litRange(0, 48)).toEqual([0, 3 / 50])
    expect(litRange(47, 48)).toEqual([47 / 50, 1])
  })
})

describe('RiseWords', () => {
  const html = renderToStaticMarkup(<RiseWords as="h2" id="value-heading" className="text-h2" text="Live with Lasting Energy" />)

  it('puts the words in the page once, with the heading named by them for screen readers', () => {
    expect(html).toMatch(/^<h2 id="value-heading" class="text-h2" aria-label="Live with Lasting Energy"><span aria-hidden="true" class="rise">/)
    expect(html.replace(/<[^>]+>/g, '')).toBe('Live with Lasting Energy')
  })

  it('masks each word and numbers it for the stagger', () => {
    expect(html.match(/class="rise-w"/g)).toHaveLength(4)
    expect(html).toContain('<span class="rise-w"><span style="--i:3">Energy</span></span>')
  })

  it('starts on first paint when asked, at an optional delay', () => {
    const now = renderToStaticMarkup(<RiseWords as="h1" text="Services" now start={450} />)
    expect(now).toContain('<h1 aria-label="Services"><span aria-hidden="true" class="rise arrive-now" style="--rise-start:450ms">')
  })

  it('escapes an ampersand', () => {
    const amp = renderToStaticMarkup(<RiseWords as="h2" text="Diet & Nutrition" />)
    expect(amp).toContain('aria-label="Diet &amp; Nutrition"')
    expect(amp).toContain('<span style="--i:1">&amp;</span>')
  })
})

describe('LitWords', () => {
  it('places each word in the order of the whole list', () => {
    expect(renderToStaticMarkup(<LitWords text="Frequent illness" from={2} total={10} />)).toBe(
      '<span class="lit" style="--a:0.1667;--b:0.4167">Frequent</span> <span class="lit" style="--a:0.2500;--b:0.5000">illness</span>',
    )
  })
})
