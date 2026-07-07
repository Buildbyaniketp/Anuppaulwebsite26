import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'

// On-demand ISR endpoint. The WordPress plugin (anup-portfolio-cms) POSTs here
// on every content save: { secret, paths: ['/', '/work/the-figure', ...] }.
// We re-render only the affected pages, so edits appear within seconds.
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET

  let body: { secret?: string; paths?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid json' }, { status: 400 })
  }

  if (!secret || body.secret !== secret) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 })
  }

  const paths = Array.isArray(body.paths) ? body.paths : []
  const revalidated: string[] = []
  for (const p of paths) {
    if (typeof p === 'string' && p.startsWith('/')) {
      revalidatePath(p)
      revalidated.push(p)
    }
  }

  return NextResponse.json({ ok: true, revalidated })
}
