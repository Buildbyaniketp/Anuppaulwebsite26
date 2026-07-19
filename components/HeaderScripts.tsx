'use client'

import { useEffect, useRef } from 'react'

// Injects the CMS "Header scripts" field (Site Content → Scripts & SEO) into
// <head> at runtime, re-creating any <script> nodes so they actually execute
// (browsers don't run scripts set via innerHTML). Owner-controlled and empty by
// default — the site ships no analytics unless the admin pastes a snippet.
//
// NOTE: rule 08-security.md forbids bundling analytics/third-party scripts by
// default. This component adds NOTHING on its own; it only runs what the site
// owner deliberately enters in WordPress. Keep it that way.
export function HeaderScripts({ html }: { html?: string }): null {
  const injected = useRef(false)

  useEffect(() => {
    if (injected.current || !html || !html.trim()) return
    injected.current = true

    const tpl = document.createElement('template')
    tpl.innerHTML = html
    // Replace inert innerHTML <script>s with real, executable ones.
    tpl.content.querySelectorAll('script').forEach((old) => {
      const script = document.createElement('script')
      for (const attr of Array.from(old.attributes)) {
        script.setAttribute(attr.name, attr.value)
      }
      script.text = old.textContent ?? ''
      old.replaceWith(script)
    })
    document.head.appendChild(tpl.content)
  }, [html])

  return null
}
