import { NextResponse } from 'next/server'

import { validateNewsletter } from '@/lib/forms'

export async function POST(request: Request) {
  const token = process.env.CYBERIMPACT_API_TOKEN
  const group = process.env.CYBERIMPACT_GROUP_ID

  // Not configured is a known state, not a crash: 503 with a sentence the
  // form can show.
  if (!token || !group) {
    console.error('[newsletter] Cyberimpact env vars are not set')
    return NextResponse.json({ error: 'Sign-up is not set up yet.' }, { status: 503 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const result = validateNewsletter(body)
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 })

  // Opt-in rather than a plain add: Cyberimpact emails a confirmation link and
  // keeps the click as the CASL proof of consent. It's also their call for a
  // custom form, and it works for someone who is already a contact.
  try {
    const response = await fetch('https://api.cyberimpact.com/members/optins', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: result.email, groups: group, language: 'en_ca' }),
    })

    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      console.error('[newsletter] cyberimpact rejected', response.status, detail.slice(0, 300))
      return NextResponse.json({ error: 'Could not subscribe right now.' }, { status: 502 })
    }
  } catch (error) {
    console.error('[newsletter] request failed', error)
    return NextResponse.json({ error: 'Could not subscribe right now.' }, { status: 502 })
  }

  return NextResponse.json({ ok: true, message: 'Almost done. Check your email to confirm.' })
}
