/**
 * Parts that are built but switched off. The components, pages and API
 * routes stay as they are, so turning one back on is this flag and nothing
 * else.
 */
export const features = {
  /**
   * The Contact page form and the Pickleball lesson enquiry (2026-10-06).
   * Before turning it on, set CONTACT_FROM to an address on a domain
   * verified in Resend, or every enquiry is lost.
   */
  contactForm: false,
  /**
   * The footer signup (off 2026-10-06, back on with Cyberimpact 2026-12-12).
   * It sends Cyberimpact's opt-in email and needs CYBERIMPACT_API_TOKEN and
   * CYBERIMPACT_GROUP_ID, or every signup answers "Sign-up is not set up yet."
   */
  newsletter: true,
  /** The Pickleball page; off, it's a 404 and out of the footer and the sitemap (off 2026-10-07, back on at Dr. Jeff's ask 2026-12-03). */
  pickleball: true,
  /** The homepage hero: the wireframe's full-width photo, or false for the herb garden (2026-11-07). */
  heroPhoto: true,
  /**
   * The Site settings page in WordPress (2026-12-28). Off until the Brio
   * Headless theme is on the CMS: without it the endpoint is a 404, which
   * Next doesn't cache, so every blog visit waited two seconds for one.
   */
  siteSettings: false,
  /** Flowers on selected text: on under `yarn dev`, off in production builds until it's signed off (2026-11-07). */
  selectionFlowers: process.env.NODE_ENV === 'development',
}
