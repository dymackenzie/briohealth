import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { authorName, getSiteSettings, mergeSettings, parsePage } from './queries'
import type { WPPost, WPSettings } from './types'
import { features } from '@/lib/features'
import { site } from '@/lib/site'

describe('parsePage', () => {
  it('defaults to page one', () => {
    expect(parsePage(undefined)).toBe(1)
    expect(parsePage('')).toBe(1)
  })

  it('parses a positive integer', () => {
    expect(parsePage('3')).toBe(3)
    expect(parsePage('12')).toBe(12)
  })

  it('clamps nonsense to page one', () => {
    expect(parsePage('abc')).toBe(1)
    expect(parsePage('0')).toBe(1)
    expect(parsePage('-3')).toBe(1)
    expect(parsePage('1.5')).toBe(1)
    expect(parsePage('1e3')).toBe(1)
  })

  it('takes the first value when the param repeats', () => {
    expect(parsePage(['4', '9'])).toBe(4)
  })
})

describe('mergeSettings', () => {
  it('returns the fallback when the endpoint is missing', () => {
    expect(mergeSettings(null, site)).toEqual(site)
  })

  it('takes strings from WordPress and keeps the fallback for blanks', () => {
    const merged = mergeSettings({ phone: '(604) 000-0000', email: '', ctaLabel: '  ' }, site)
    expect(merged.phone).toBe('(604) 000-0000')
    expect(merged.email).toBe(site.email)
    expect(merged.ctaLabel).toBe(site.ctaLabel)
  })

  it('derives phoneHref from a WordPress phone', () => {
    expect(mergeSettings({ phone: '(604) 555-1234' }, site).phoneHref).toBe('tel:+16045551234')
  })

  it('keeps only open rows with real days and both times', () => {
    const merged = mergeSettings(
      {
        hours: [
          { days: ['Monday', 'Wednesday'], opens: '09:00', closes: '17:00', closed: false },
          { days: ['Friday'], opens: null, closes: null, closed: true },
          { days: [], opens: '09:00', closes: '17:00', closed: false },
          { days: ['Saturday'], opens: '10:00', closes: null, closed: false },
        ],
      },
      site,
    )
    expect(merged.hours).toEqual([{ days: ['Monday', 'Wednesday'], opens: '09:00', closes: '17:00' }])
  })

  it('falls back to the code hours when WordPress has none', () => {
    expect(mergeSettings({ hours: [] }, site).hours).toEqual(site.hours)
  })

  it('passes the announcement through and clears it when null', () => {
    expect(mergeSettings({ announcement: { text: 'Closed Monday', href: null } }, site).announcement).toEqual({
      text: 'Closed Monday',
      href: null,
    })
    expect(mergeSettings({ announcement: null }, site).announcement).toBeNull()
  })

  it('merges the address one field at a time', () => {
    const merged = mergeSettings({ address: { postal: 'V6X 0A1', street: '' } }, site)
    expect(merged.address.postal).toBe('V6X 0A1')
    expect(merged.address.street).toBe(site.address.street)
  })

  it('treats the false SCF returns for an empty field as empty, never as a value', () => {
    const allFalse: WPSettings = {
      phone: false,
      email: false,
      address: false,
      bookingUrl: false,
      ctaLabel: false,
      hours: false,
      saturdayNote: false,
      social: false,
      announcement: false,
      ogImage: false,
    }
    expect(mergeSettings(allFalse, site)).toEqual(site)

    const partlyFalse = mergeSettings(
      {
        address: { street: false, postal: 'V6X 0A1' },
        hours: [{ days: false, opens: false, closes: false, closed: false }],
      },
      site,
    )
    expect(partlyFalse.address).toEqual({ ...site.address, postal: 'V6X 0A1' })
    expect(partlyFalse.hours).toEqual(site.hours)
  })
})

describe('authorName', () => {
  const by = (slug: string, name: string) => ({ _embedded: { author: [{ id: 1, slug, name }] } }) as unknown as WPPost

  it('credits the clinicians by name, without their letters', () => {
    expect(authorName(by('drjeff', 'Dr. Jeffrey Lee, BSc ND RAc'))).toBe('Dr. Jeffrey Lee')
    expect(authorName(by('dr-carin', 'Dr Carin Matsushita, BSc (Kin), ND, RAc'))).toBe('Dr. Carin Matsushita')
    expect(authorName(by('drneetu', 'Dr. Neetu Dhiman, BSc ND'))).toBe('Dr. Neetu Dhiman')
  })

  it('reads every house account, and a post with no author, as the clinic', () => {
    for (const [slug, name] of [['drjeff_u6rsc3fr', 'admin'], ['support', 'support'], ['brio-integrative', 'Brio Living'], ['brioblogging', 'Brio Integrative Health Centre']]) {
      expect(authorName(by(slug, name))).toBe('Brio Health')
    }
    expect(authorName({} as WPPost)).toBe('Brio Health')
  })
})

describe('getSiteSettings', () => {
  const fetchMock = vi.fn()
  const { siteSettings } = features

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    fetchMock.mockReset()
    features.siteSettings = siteSettings
  })

  it('answers from the code, without asking WordPress, while the settings page is off', async () => {
    features.siteSettings = false
    await expect(getSiteSettings()).resolves.toEqual(site)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('reads the settings page when it is on', async () => {
    features.siteSettings = true
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ phone: '(604) 000-0000' })))
    expect((await getSiteSettings()).phone).toBe('(604) 000-0000')
  })
})
