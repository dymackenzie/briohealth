import type { Icon } from '@phosphor-icons/react'

const move = 'absolute inset-0 transition-transform duration-[450ms] motion-reduce:transition-none'

/**
 * An arrow that answers hover and keyboard focus: it slides out as a copy
 * slides in behind it (KEY's arrow links). `back` mirrors it for arrows that
 * point left. The caller passes the arrow from its own import (the ssr build
 * in server components) and puts `group` on the link.
 */
export function ArrowSwap({ icon: Arrow, size, back = false, className = '' }: { icon: Icon; size: number; back?: boolean; className?: string }) {
  return (
    <span aria-hidden className={`relative inline-block shrink-0 overflow-hidden ${className}`} style={{ width: size, height: size }}>
      <Arrow
        size={size}
        className={`${move} ${back ? 'group-hover:-translate-x-[120%] group-focus-visible:-translate-x-[120%]' : 'group-hover:translate-x-[120%] group-focus-visible:translate-x-[120%]'}`}
      />
      <Arrow
        size={size}
        className={`${move} ${back ? 'translate-x-[120%]' : '-translate-x-[120%]'} group-hover:translate-x-0 group-focus-visible:translate-x-0`}
      />
    </span>
  )
}
