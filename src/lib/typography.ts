/**
 * Over this many characters the h1 drops a size (`text-display-long`).
 * Today that's only the homepage's two-sentence tagline (2026-12-03), which
 * at full size ran to four lines over the hero photo.
 */
export const LONG_HEADING = 28

export function displayClass(heading: string): 'text-display' | 'text-display-long' {
  return heading.trim().length > LONG_HEADING ? 'text-display-long' : 'text-display'
}
