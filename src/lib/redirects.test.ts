import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { getRedirectUrl, unstable_getResponseFromNextConfig } from 'next/experimental/testing/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import nextConfig from '../../next.config'
import { blogRedirectFor, TOP_LEVEL_ROUTES } from './redirects'

describe('blogRedirectFor', () => {
  it('sends an unknown root slug to the blog', () => {
    expect(blogRedirectFor('/liver-detox-program')).toBe('/blog/liver-detox-program')
  })

  it('leaves real top-level routes alone', () => {
    for (const route of TOP_LEVEL_ROUTES) {
      expect(blogRedirectFor(`/${route}`)).toBeNull()
    }
  })

  it('leaves files alone: anything with a dot', () => {
    expect(blogRedirectFor('/robots.txt')).toBeNull()
    expect(blogRedirectFor('/brio-logo.svg')).toBeNull()
    expect(blogRedirectFor('/icon.png')).toBeNull()
  })

  it('leaves Next internals alone', () => {
    expect(blogRedirectFor('/_next')).toBeNull()
  })

  it('ignores the root and nested paths', () => {
    expect(blogRedirectFor('/')).toBeNull()
    expect(blogRedirectFor('/blog/some-post')).toBeNull()
  })

  it('tolerates a trailing slash', () => {
    expect(blogRedirectFor('/some-post/')).toBe('/blog/some-post')
  })

  it('keeps encoded characters as they are', () => {
    expect(blogRedirectFor('/caf%C3%A9-recipes')).toBe('/blog/caf%C3%A9-recipes')
  })
})

describe('TOP_LEVEL_ROUTES', () => {
  it('names every static top-level route folder in src/app', () => {
    const appDir = fileURLToPath(new URL('../app', import.meta.url))
    const folders = readdirSync(appDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !/^[[(_@]/.test(entry.name))
      .map((entry) => entry.name)

    expect(folders.length).toBeGreaterThan(0)
    for (const folder of folders) expect(TOP_LEVEL_ROUTES).toContain(folder)
  })

  it('names the CMS pages that src/app/[slug] serves', () => {
    expect(TOP_LEVEL_ROUTES).toContain('privacy-policy')
    expect(TOP_LEVEL_ROUTES).toContain('terms-of-use')
  })
})

describe('booking redirects', () => {
  it('lists new-patient as a route and keeps book only as a redirect source', () => {
    expect(TOP_LEVEL_ROUTES).toContain('new-patient')
    expect(blogRedirectFor('/new-patient')).toBeNull()
    expect(blogRedirectFor('/book')).toBeNull()
  })

  it('301s /book and /book-now to /new-patient in next.config', async () => {
    const redirects = await nextConfig.redirects!()
    expect(redirects).toContainEqual({ source: '/book', destination: '/new-patient', permanent: true })
    expect(redirects).toContainEqual({ source: '/book-now', destination: '/new-patient', permanent: true })
    expect(redirects.find((r) => r.destination === '/book')).toBeUndefined()
  })
})

/** What next.config answers for a path, through Next's own matcher. */
function answer(path: string, config = nextConfig) {
  return unstable_getResponseFromNextConfig({ url: `https://yourbriohealth.com${path}`, nextConfig: config })
}

describe('the old blog archives', () => {
  it.each([
    ['/category/recipes', '/blog/category/recipes'],
    ['/category/recipes/page/2', '/blog/category/recipes'],
    // The two categories that have no page here.
    ['/category/brio-health-clinic', '/blog'],
    ['/category/brio-health-clinic/page/2', '/blog'],
    ['/category/uncategorized', '/blog'],
    ['/tag/dr-jeffrey-lee', '/blog'],
    ['/author/drjeff/page/2', '/blog'],
    ['/blog/page/2', '/blog'],
    ['/feed', '/blog/rss.xml'],
    ['/comments/feed', '/blog/rss.xml'],
  ])('sends %s to %s', async (from, to) => {
    expect(getRedirectUrl(await answer(from))).toBe(`https://yourbriohealth.com${to}`)
  })

  it('leaves the new blog alone', async () => {
    for (const path of ['/blog', '/blog/some-post', '/blog/category/recipes', '/blog/rss.xml']) {
      expect(getRedirectUrl(await answer(path))).toBeNull()
    }
  })
})

describe('what stays on WordPress', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  async function configWith(api: string) {
    vi.stubEnv('WP_API_URL', api)
    vi.resetModules()
    return (await import('../../next.config')).default
  }

  it('sends the login and old file links to the CMS, with a temporary redirect', async () => {
    const config = await configWith('https://cms.yourbriohealth.com/wp-json')
    const login = await answer('/wp-admin', config)
    expect(getRedirectUrl(login)).toBe('https://cms.yourbriohealth.com/wp-admin')
    expect(login.status).toBe(307)

    const file = await answer('/wp-content/uploads/2016/03/poster.pdf', config)
    expect(getRedirectUrl(file)).toBe('https://cms.yourbriohealth.com/wp-content/uploads/2016/03/poster.pdf')
    expect(file.status).toBe(307)
  })

  it('never redirects to itself while the CMS is still on the main domain', async () => {
    const config = await configWith('https://yourbriohealth.com/wp-json')
    for (const path of ['/wp-admin', '/wp-content/uploads/2016/03/poster.pdf']) {
      expect(getRedirectUrl(await answer(path, config))).toBeNull()
    }
  })

  it('lets next/image load from wherever the CMS is', async () => {
    const config = await configWith('https://staging.yourbriohealth.com/wp-json')
    expect(config.images?.remotePatterns).toContainEqual({ protocol: 'https', hostname: 'staging.yourbriohealth.com' })
  })
})
