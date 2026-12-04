import type { CSSProperties } from 'react'

import { Button } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { RiseWords } from '@/components/ui/Words'
import type { HomeContent } from '@/lib/content/home'
import { BOOKING_PATH } from '@/lib/site'

// The first row's two top rules; below sm the second item starts a row of its own.
const topRule = ['rule-t', 'rule-t max-sm:before:hidden']

/**
 * Wireframe section 2: the serif heading with the italic question under
 * it, then the eight statements in two columns between 1px ink rules, row
 * by row like the wireframe's table, and the booking link. From lg it is
 * the left half beside Value, problem then answer, its text on the page's
 * left edge (the pair is a `container-edge`). The rules draw in row by
 * row as the list arrives, each statement following its rule.
 */
export function Stakes({ content, cta }: { content: HomeContent['stakes']; cta: string }) {
  return (
    <section aria-labelledby="stakes-heading" className="container-x section-y lg:max-w-none lg:pr-12 lg:pl-[var(--edge)]">
      <Reveal variant="parts">
        <RiseWords as="h2" id="stakes-heading" className="text-h2" text={content.heading} />
        <p className="text-tagline follow mt-3">{content.sentence}</p>
      </Reveal>
      <Reveal variant="parts">
        <ul className="mt-8 grid sm:grid-cols-2 sm:gap-x-7">
          {content.points.map((point, i) => (
            <li
              key={point}
              className={`text-stat rule-b py-4 lg:text-[length:var(--fs-h3)] ${topRule[i] ?? ''}`}
              style={{ '--r': Math.floor(i / 2) + 1 } as CSSProperties}
            >
              <span className="follow block">{point}</span>
            </li>
          ))}
        </ul>
      </Reveal>
      <Reveal className="mt-8">
        <Button href={BOOKING_PATH} variant="quiet">
          {cta}
        </Button>
      </Reveal>
    </section>
  )
}
