'use client'

import { useEffect } from 'react'
import type Lenis from 'lenis'

/**
 * Lenis, for the glide a mouse wheel gets on KEY Libraries' site: loaded
 * once the page is idle (the garden engine's pattern), never under reduced
 * motion, touch left native, anchors left native so the skip link still
 * moves focus. It only runs frames while it glides, so the page goes quiet
 * when nothing moves.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches) return

    let lenis: Lenis | null = null
    let frame = 0
    let idle = 0
    let cancelled = false

    const loop = (time: number) => {
      if (!lenis) return
      lenis.raf(time)
      // only a glide needs frames; a touch drag leaves isScrolling 'native' until the page moves, which may be never
      frame = lenis.isSmooth ? requestAnimationFrame(loop) : 0
    }
    const wake = () => {
      if (!lenis || frame) return
      // Lenis times each step from its last frame, so after a pause the first step would be the whole glide
      lenis.time = performance.now()
      frame = requestAnimationFrame(loop)
    }
    // stop a glide where it is, so a jump the page asked for (a # link, back, focus) sticks.
    // Not scrollTo(immediate): that swallows the next scroll event, the jump's own, and the next wheel undoes it
    const settle = () => {
      lenis?.stop()
      lenis?.start()
    }
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a[href^="#"]')) settle()
    }

    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('focusin', settle)
      window.removeEventListener('popstate', settle)
      lenis?.destroy()
      lenis = null
    }
    const onMotionChange = () => {
      if (reduce.matches) stop()
    }

    const start = () =>
      import('lenis')
        .then(({ default: Smooth }) => {
          if (cancelled || reduce.matches) return
          lenis = new Smooth({ stopInertiaOnNavigate: true })
          lenis.on('virtual-scroll', wake)
          document.addEventListener('click', onClick, true)
          document.addEventListener('focusin', settle)
          window.addEventListener('popstate', settle)
        })
        .catch(() => {})

    idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 200)
    reduce.addEventListener('change', onMotionChange)

    return () => {
      cancelled = true
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle)
      else clearTimeout(idle)
      reduce.removeEventListener('change', onMotionChange)
      stop()
    }
  }, [])

  return null
}
