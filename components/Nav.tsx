'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { LocalTime } from './LocalTime'

type WorkLink = { href: string; label: string }

// Fallback used only if the layout doesn't pass CMS-driven categories.
const DEFAULT_WORK_LINKS: WorkLink[] = [
  { href: '/work/the-figure', label: 'THE FIGURE' },
  { href: '/work/figure-in-colour', label: 'FIGURE IN COLOUR' },
  { href: '/work/dust-and-glacier', label: 'DUST & GLACIER' },
  { href: '/work/caravan-and-river', label: 'CARAVAN & RIVER' },
  { href: '/work/veil-and-shadow', label: 'VEIL & SHADOW' },
  { href: '/work/adorned', label: 'ADORNED' },
]

interface NavProps {
  /** Brand wordmark + contact email, from the CMS (Site Content → Footer & nav). */
  wordmark?: string
  email?: string
  /** WORK sub-menu links, from the CMS categories (title + slug). */
  workLinks?: WorkLink[]
}

export function Nav({
  wordmark = 'ANUP PAUL',
  email = 'anuppaulmfiap@gmail.com',
  workLinks = DEFAULT_WORK_LINKS,
}: NavProps = {}) {
  const [open, setOpen] = useState(false)
  const [workOpen, setWorkOpen] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const closeRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLButtonElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const workSubRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stored = localStorage.getItem('theme') as 'light' | 'dark' | null
    const initial = stored ?? 'light'
    setTheme(initial)
    document.documentElement.dataset.theme = initial
  }, [])

  const applyTheme = (t: 'light' | 'dark') => {
    setTheme(t)
    document.documentElement.dataset.theme = t
    localStorage.setItem('theme', t)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuRef.current?.focus()
        return
      }
      if (e.key !== 'Tab') return
      const root = overlayRef.current
      if (!root) return
      // Trap Tab within the overlay; skip inert (collapsed sub-menu) and
      // off-screen (mobile-hidden) controls.
      const focusables = Array.from(
        root.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      ).filter((el) => !el.closest('[inert]') && el.offsetParent !== null)
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  // Keep closed overlay (and collapsed WORK sub-menu) out of the tab order.
  useEffect(() => {
    if (overlayRef.current) overlayRef.current.inert = !open
  }, [open])
  useEffect(() => {
    if (workSubRef.current) workSubRef.current.inert = !workOpen
  }, [workOpen, open])

  const close = () => {
    setOpen(false)
    setWorkOpen(false)
    menuRef.current?.focus()
  }

  return (
    <>
      {/* ── Top bar (closed state) — items spread edge-to-edge ── */}
      <header className="fixed top-0 inset-x-0 z-50 h-16 flex items-center justify-between px-6 md:px-8 bg-bg">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="font-ui font-black text-[19px] tracking-[0.02em] text-fg shrink-0"
        >
          {wordmark}
        </Link>

        <span className="hidden md:block">
          <LocalTime />
        </span>

        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => applyTheme('light')}
            className={`font-ui font-normal text-[12px] tracking-widest transition-colors ${
              theme === 'light' ? 'text-fg' : 'text-fg/35 hover:text-fg'
            }`}
          >
            LIGHT
          </button>
          <span className="font-ui text-[12px] text-fg/25">|</span>
          <button
            onClick={() => applyTheme('dark')}
            className={`font-ui font-normal text-[12px] tracking-widest transition-colors ${
              theme === 'dark' ? 'text-fg' : 'text-fg/35 hover:text-fg'
            }`}
          >
            DARK
          </button>
        </div>

        <a
          href={`mailto:${email}`}
          className="hidden md:block font-ui font-normal text-[12px] tracking-widest text-fg/50 hover:text-fg transition-colors"
        >
          {email}
        </a>

        <button
          ref={menuRef}
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
          aria-expanded={open}
          className="flex items-center gap-2.5 font-ui font-normal text-[14px] tracking-widest text-fg shrink-0"
        >
          MENU{' '}
          <span
            className="inline-block w-3 h-3 rounded-full border border-fg"
            aria-hidden="true"
          />
        </button>
      </header>

      {/* ── Full-screen menu overlay — blurred carousel behind ── */}
      <div
        ref={overlayRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className={`fixed inset-0 z-[100] flex flex-col px-6 md:px-8 transition-opacity duration-200 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{
          backgroundColor: 'rgba(8, 8, 8, 0.66)',
          backdropFilter: 'blur(34px)',
          WebkitBackdropFilter: 'blur(34px)',
        }}
      >
        {/* Top bar mirrors the header exactly, so MENU → CLOSE is seamless */}
        <div className="h-16 flex items-center justify-between shrink-0">
          <Link
            href="/"
            onClick={close}
            className="font-ui font-black text-[19px] tracking-[0.02em] text-white shrink-0"
          >
            {wordmark}
          </Link>

          <span className="hidden md:block">
            <LocalTime className="text-white/70" />
          </span>

          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => applyTheme('light')}
              className={`font-ui font-normal text-[12px] tracking-widest transition-colors ${
                theme === 'light' ? 'text-white' : 'text-white/40 hover:text-white'
              }`}
            >
              LIGHT
            </button>
            <span className="font-ui text-[12px] text-white/30">|</span>
            <button
              onClick={() => applyTheme('dark')}
              className={`font-ui font-normal text-[12px] tracking-widest transition-colors ${
                theme === 'dark' ? 'text-white' : 'text-white/40 hover:text-white'
              }`}
            >
              DARK
            </button>
          </div>

          <a
            href={`mailto:${email}`}
            className="hidden md:block font-ui font-normal text-[12px] tracking-widest text-white/60 hover:text-white transition-colors"
          >
            {email}
          </a>

          <button
            ref={closeRef}
            onClick={close}
            aria-label="Close navigation"
            className="flex items-center gap-2.5 font-ui font-normal text-[14px] tracking-widest text-white shrink-0"
          >
            CLOSE{' '}
            <span
              className="inline-block w-3 h-3 rounded-full bg-white"
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Center — horizontal menu row */}
        <nav className="flex-1 flex flex-col items-center justify-center">
          <div className="flex flex-wrap items-center justify-center gap-x-10 md:gap-x-16 gap-y-4">
            <button
              onClick={() => setWorkOpen((v) => !v)}
              aria-expanded={workOpen}
              className="font-ui font-normal uppercase tracking-wide text-3xl md:text-4xl text-white hover:text-white/60 transition-colors"
            >
              WORK <span className="text-white/50">{workOpen ? '−' : '+'}</span>
            </button>

            <Link
              href="/tearsheets"
              onClick={close}
              className="font-ui font-normal uppercase tracking-wide text-3xl md:text-4xl text-white hover:text-white/60 transition-colors"
            >
              TEARSHEETS
            </Link>

            <Link
              href="/about"
              onClick={close}
              className="font-ui font-normal uppercase tracking-wide text-3xl md:text-4xl text-white hover:text-white/60 transition-colors"
            >
              ABOUT
            </Link>
          </div>

          {/* WORK sub-categories — expand inline */}
          <div
            ref={workSubRef}
            className={`overflow-hidden transition-all duration-300 ease-out ${
              workOpen ? 'max-h-40 opacity-100 mt-8' : 'max-h-0 opacity-0 mt-0'
            }`}
          >
            <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2">
              {workLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={close}
                    className="font-ui uppercase tracking-widest text-sm md:text-[15px] text-white/55 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Footer — divider + three zones */}
        <div className="shrink-0">
          <div className="border-t border-white/15" />
          <div className="py-6 flex items-center justify-between">
            <p className="font-ui font-normal text-[11px] tracking-widest text-white/40">
              KOLKATA, INDIA
            </p>
            <p className="hidden md:block font-ui font-normal text-[11px] tracking-widest text-white/40">
              MFIAP · EFIAP · ARPS · AFIAP
            </p>
            <p className="font-ui font-normal text-[11px] tracking-widest text-white/40">
              &copy; 2026 ANUP PAUL
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
