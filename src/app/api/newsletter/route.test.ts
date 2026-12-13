import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { POST } from './route'

const ENV = { CYBERIMPACT_API_TOKEN: 'jwt-token', CYBERIMPACT_GROUP_ID: '4321' }

function post(body: unknown) {
  return new Request('https://yourbriohealth.com/api/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

describe('POST /api/newsletter', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    Object.assign(process.env, ENV)
    fetchMock.mockReset().mockResolvedValue(new Response('{"555":"created"}', { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    for (const key of Object.keys(ENV)) delete process.env[key]
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('asks Cyberimpact to send the opt-in email, for the one group, with the token as a bearer', async () => {
    const res = await POST(post({ email: 'Ada@Example.com' }))
    expect(res.status).toBe(200)

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://api.cyberimpact.com/members/optins')
    expect(init.headers.Authorization).toBe('Bearer jwt-token')
    expect(JSON.parse(init.body)).toEqual({ email: 'ada@example.com', groups: '4321', language: 'en_ca' })
  })

  it('answers with the fixed sentence when Cyberimpact refuses', async () => {
    fetchMock.mockResolvedValue(new Response('{"error":"Invalid group"}', { status: 400 }))
    const res = await POST(post({ email: 'ada@example.com' }))
    expect(res.status).toBe(502)
    expect(await res.json()).toEqual({ error: 'Could not subscribe right now.' })
  })

  it.each(Object.keys(ENV))('answers with the fixed sentence, not a 500, when %s is missing', async (name) => {
    delete process.env[name]
    const res = await POST(post({ email: 'ada@example.com' }))
    expect(res.status).toBe(503)
    expect(await res.json()).toEqual({ error: 'Sign-up is not set up yet.' })
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
