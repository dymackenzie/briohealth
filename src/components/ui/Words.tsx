import { Fragment, type CSSProperties } from 'react'

/** The words of a heading or a statement, in order; punctuation stays on its word. */
export function splitWords(text: string): string[] {
  return text.trim().split(/\s+/)
}

/**
 * Where word `i` of `total` lights inside the reading window, as fractions
 * of it, with a soft edge `soft` words wide. The last word finishes right at
 * the window's end.
 */
export function litRange(i: number, total: number, soft = 3): [number, number] {
  const span = total - 1 + soft
  return [i / span, (i + soft) / span]
}

/**
 * A heading whose words each rise out of their own line (motion.css). The
 * heading is named by `aria-label` and the word spans are hidden, so screen
 * readers get one phrase while copy, find-in-page and crawlers see the words
 * once. `now` starts the rise on first paint rather than on reveal.
 */
export function RiseWords({
  as: Heading,
  id,
  className,
  text,
  now = false,
  start,
}: {
  as: 'h1' | 'h2'
  id?: string
  className?: string
  text: string
  now?: boolean
  start?: number
}) {
  return (
    <Heading id={id} className={className} aria-label={text}>
      <span
        aria-hidden
        className={now ? 'rise arrive-now' : 'rise'}
        style={start === undefined ? undefined : ({ '--rise-start': `${start}ms` } as CSSProperties)}
      >
        {splitWords(text).map((word, i) => (
          <Fragment key={i}>
            {i > 0 && ' '}
            <span className="rise-w">
              <span style={{ '--i': i } as CSSProperties}>{word}</span>
            </span>
          </Fragment>
        ))}
      </span>
    </Heading>
  )
}

/** A statement's words for the Stakes list, lit by scroll in reading order across the whole list. */
export function LitWords({ text, from, total }: { text: string; from: number; total: number }) {
  return (
    <>
      {splitWords(text).map((word, k) => {
        const [a, b] = litRange(from + k, total)
        return (
          <Fragment key={k}>
            {k > 0 && ' '}
            <span className="lit" style={{ '--a': a.toFixed(4), '--b': b.toFixed(4) } as CSSProperties}>
              {word}
            </span>
          </Fragment>
        )
      })}
    </>
  )
}
