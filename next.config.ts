import type { NextConfig } from 'next'

import { WP_HOST } from './src/lib/wp/client'

/**
 * Pages that moved. Blog posts are not here: there are 418 of them and
 * src/proxy.ts handles those.
 */
const legacyRedirects = [
  ['/about-2', '/about'],
  ['/naturopathic', '/services/naturopathic'],
  ['/acupuncture-3', '/services/acupuncture'],
  ['/i-v-therapy', '/services/iv-therapy'],
  ['/book-now', '/new-patient'],
  // Signal's /book became /new-patient in revision 1.
  ['/book', '/new-patient'],
  ['/contact-us', '/contact'],
  ['/contact-us-2', '/contact'],
  // Both still published on the live install: brio-home is the front page
  // under its own slug; the store page has been empty for years.
  ['/brio-home', '/'],
  ['/brio-health-store', '/'],
  // She has left and the page already 404s, so send it to About.
  ['/about-brio-integrative-health-centre/about-dr-neetu-dhiman', '/about'],
  // The old blog's archives. The two named categories are the ones the new
  // blog hides (HIDDEN_CATEGORIES); tags and authors have no page here.
  ['/category/:slug(brio-health-clinic|uncategorized)/:rest*', '/blog'],
  ['/category/:slug/:rest*', '/blog/category/:slug'],
  ['/tag/:rest*', '/blog'],
  ['/author/:rest*', '/blog'],
  ['/blog/page/:n', '/blog'],
  ['/feed', '/blog/rss.xml'],
  ['/comments/feed', '/blog/rss.xml'],
] as const

/**
 * Deliberately not redirected, because they are blog posts, not pages, and
 * the proxy sends them to /blog/<slug> where the content is:
 * /low-level-laser-therapy, /registered-massage-therapy,
 * /weight-loss-in-richmond-bc, /liver-detox-program, /healthy-living-101-event,
 * /workshop, /about-kyra-sturrock, /learn-more-about-linda.
 */

/**
 * What stays on WordPress, for old bookmarks and links from other sites.
 * None while WordPress is still on the main domain: once the domain moves
 * that address is this site, and they would loop.
 */
const cmsPaths = WP_HOST === 'yourbriohealth.com' ? [] : ['/wp-admin/:path*', '/wp-content/uploads/:path*']

const nextConfig: NextConfig = {
  // The sitemap walks every post, 25 at a time, and that takes the clinic's host about a minute.
  staticPageGenerationTimeout: 300,

  images: {
    remotePatterns: [
      // Media stays on the WordPress host, wherever WP_API_URL says that is.
      { protocol: 'https', hostname: WP_HOST },
      { protocol: 'https', hostname: 'img.youtube.com' },
    ],
  },

  // Next normalises /foo/ to /foo with its own 308 before these are consulted.
  async redirects() {
    return [
      ...legacyRedirects.map(([source, destination]) => ({ source, destination, permanent: true })),
      // Temporary, so a browser asks again if the CMS ever moves.
      ...cmsPaths.map((path) => ({ source: path, destination: `https://${WP_HOST}${path}`, permanent: false })),
    ]
  },
}

export default nextConfig
