import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight } from '@phosphor-icons/react/dist/ssr'

import { ArrowSwap } from './ArrowSwap'

/**
 * The primary action is clay with an ink label (about 5.7:1) on every
 * surface, and only "Book Appointment" and "Get Started" are primary;
 * nothing else on the site is clay except the nav underline and the trust
 * marks. The outline button is the secondary (form submits included): a 2px
 * border in the surface's text colour. On light it hovers with an ink tint,
 * which shows on paper and on grey alike. The quiet link is teal-deep on light, paper on a
 * dark ground. Pressing moves the button 1px. Hover sweeps the tint in
 * from the left and back out to the right, on transform only, and the
 * quiet link's arrow swaps (`ArrowSwap`). Labels are three
 * words at most so none wraps at desktop. Buttons stay Funnel Sans.
 */

type Surface = 'light' | 'dark'
type Variant = 'primary' | 'quiet' | 'outline'
type Size = 'md' | 'lg'

const solidBase =
  'inline-flex items-center justify-center gap-2 rounded-brand font-medium leading-none whitespace-nowrap ' +
  'transition-transform duration-200 active:translate-y-px disabled:opacity-60 disabled:active:translate-y-0 ' +
  'relative isolate overflow-hidden before:absolute before:inset-0 before:-z-10 before:origin-right before:scale-x-0 ' +
  'before:transition-transform before:duration-500 hover:before:origin-left hover:before:scale-x-100 motion-reduce:before:transition-none disabled:before:hidden'

/** `lg` is the homepage hero's, one step above the header's button in the same view. */
const solidSize: Record<Size, string> = {
  md: 'px-6 py-3.5',
  lg: 'px-7 py-[1.125rem] text-xl',
}

const primaryFill = 'bg-clay text-ink before:bg-ink/12'

const outlineColour: Record<Surface, string> = {
  light: 'border-2 border-ink text-ink before:bg-ink/5',
  dark: 'border-2 border-paper text-paper before:bg-paper/15',
}

const quietBase =
  'group inline-flex items-center gap-1.5 font-medium underline underline-offset-4 decoration-1 hover:decoration-2'

const quietColour: Record<Surface, string> = {
  light: 'text-teal-deep',
  dark: 'text-paper',
}

export function Button({
  href,
  on = 'light',
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  onClick,
  className = '',
  children,
}: {
  href?: string
  on?: Surface
  variant?: Variant
  /** Solid buttons only; the quiet link takes the text size around it. */
  size?: Size
  type?: 'button' | 'submit'
  disabled?: boolean
  onClick?: () => void
  className?: string
  children: ReactNode
}) {
  const classes =
    variant === 'primary'
      ? `${solidBase} ${solidSize[size]} ${primaryFill} ${className}`
      : variant === 'outline'
        ? `${solidBase} ${solidSize[size]} ${outlineColour[on]} ${className}`
        : `${quietBase} ${quietColour[on]} ${className}`

  const content =
    variant === 'quiet' ? (
      <>
        {children}
        <ArrowSwap icon={ArrowRight} size={18} />
      </>
    ) : (
      children
    )

  if (!href) {
    return (
      <button type={type} disabled={disabled} onClick={onClick} className={classes}>
        {content}
      </button>
    )
  }

  // Booking lives on Jane, so plenty of CTAs leave the site.
  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {content}
      </a>
    )
  }

  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  )
}
