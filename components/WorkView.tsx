'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import type { GalleryImage } from '@/lib/types'

const pad = (n: number) => String(n).padStart(2, '0')

// Bold left/right arrow used by the strip scrubber.
function ArrowIcon({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {dir === 'left' ? (
        <>
          <line x1="20" y1="12" x2="4" y2="12" />
          <polyline points="10.5 5.5 4 12 10.5 18.5" />
        </>
      ) : (
        <>
          <line x1="4" y1="12" x2="20" y2="12" />
          <polyline points="13.5 5.5 20 12 13.5 18.5" />
        </>
      )}
    </svg>
  )
}

type NavLink = { slug: string; title: string }

type Props = {
  title: string
  description?: string
  images: GalleryImage[]
  prev: NavLink
  next: NavLink
}

export function WorkView({ title, description, images, prev, next }: Props) {
  const trackRef = useRef<HTMLDivElement>(null)
  // Programmatic eased scroll, exposed by the rAF controller below.
  const scrollToRef = useRef<(x: number) => void>(() => {})

  const total = images.length

  // Buttery horizontal scroll — wheel input (and the arrow buttons) feed a
  // target position, and a rAF loop eases the real scrollLeft toward it
  // (exponential ease-out), mirroring the homepage carousel's power3.out glide.
  useEffect(() => {
    const el = trackRef.current
    if (!el) return

    const EASE = 0.055 // lower = longer, more luxurious glide
    let target = el.scrollLeft
    let current = el.scrollLeft
    let raf = 0
    let running = false

    const maxX = () => el.scrollWidth - el.clientWidth
    const clamp = (v: number) => Math.max(0, Math.min(v, maxX()))

    const tick = () => {
      current += (target - current) * EASE
      if (Math.abs(target - current) < 0.4) {
        current = target
        el.scrollLeft = current
        running = false
        return
      }
      el.scrollLeft = current
      raf = requestAnimationFrame(tick)
    }

    const start = () => {
      if (running) return
      running = true
      raf = requestAnimationFrame(tick)
    }

    // Absolute target (used by the arrow buttons).
    scrollToRef.current = (x: number) => {
      target = clamp(x)
      start()
    }

    const onWheel = (e: WheelEvent) => {
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (delta === 0) return
      e.preventDefault()
      target = clamp(target + delta)
      start()
    }

    // Keep target/current in sync when the strip is scrolled by other means
    // (trackpad horizontal swipe, scrollbar) so the next input doesn't snap back.
    const onScroll = () => {
      if (!running) {
        target = el.scrollLeft
        current = el.scrollLeft
      }
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('scroll', onScroll)
    }
  }, [images.length])

  // Step one image left/right. Uses live rects so it stays correct regardless of
  // each image's width, and snaps the target image's left edge to the strip edge.
  const step = (dir: 1 | -1) => {
    const el = trackRef.current
    const row = el?.firstElementChild as HTMLElement | null
    if (!el || !row) return
    const items = Array.from(row.children) as HTMLElement[]
    if (!items.length) return

    const trackLeft = el.getBoundingClientRect().left
    const cur = el.scrollLeft
    const scrollFor = (it: HTMLElement) =>
      cur + (it.getBoundingClientRect().left - trackLeft)

    if (dir === 1) {
      const target = items.find((it) => scrollFor(it) > cur + 2)
      if (target) scrollToRef.current(scrollFor(target))
    } else {
      const before = items.filter((it) => scrollFor(it) < cur - 2)
      const target = before[before.length - 1]
      if (target) scrollToRef.current(scrollFor(target))
    }
  }

  const subtitle = '[Anup Paul — Work]'

  return (
    <>
      {/* ───────── Desktop: fixed single screen, horizontal image strip ───────── */}
      <div className="hidden md:flex fixed left-0 right-0 top-16 bottom-0 z-30 flex-col bg-bg">
        <div className="flex flex-1 min-h-0 pt-12 pb-12 lg:pt-16 lg:pb-16">
          {/* Left info panel */}
          <aside className="w-[clamp(220px,22vw,300px)] shrink-0 flex flex-col px-6 lg:px-8">
            <div>
              <h1 className="font-ui uppercase text-2xl lg:text-3xl leading-[1.05] tracking-tight text-fg">
                {title}
              </h1>
              <p className="font-ui text-[11px] tracking-widest text-fg/40 mt-3">{subtitle}</p>
            </div>

            <div className="mt-auto space-y-7">
              <div>
                <p className="font-ui text-[10px] tracking-widest text-fg/40 mb-1.5">WORKS</p>
                <p className="font-ui text-sm text-fg tabular-nums">{pad(total)}</p>
              </div>
              {description && (
                <div className="max-w-[15rem]">
                  <p className="font-ui text-[10px] tracking-widest text-fg/40 mb-2">ABOUT</p>
                  <p className="font-display text-sm leading-relaxed text-fg/70">{description}</p>
                </div>
              )}
            </div>
          </aside>

          {/* Right column: top-right arrow scrubber + image strip */}
          <div className="flex-1 min-h-0 flex flex-col">
            {/* Bold arrow scrubber — top-right, aligned with the strip's right edge */}
            <div className="flex justify-end items-center gap-1.5 pr-6 lg:pr-8 mb-4">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous image"
                className="p-1 text-fg/70 hover:text-fg transition-colors"
              >
                <ArrowIcon dir="left" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next image"
                className="p-1 text-fg/70 hover:text-fg transition-colors"
              >
                <ArrowIcon dir="right" />
              </button>
            </div>

            {/* Horizontal full-height image strip (non-interactive) */}
            <div
              ref={trackRef}
              className="gallery-scroll flex-1 min-h-0 overflow-x-auto overflow-y-hidden"
            >
              <div className="flex h-full items-stretch gap-2 pr-6">
                {images.map((img, i) => (
                  <div
                    key={`${img.src}-${i}`}
                    className="reveal h-full shrink-0"
                    style={{ animationDelay: `${Math.min(i, 10) * 0.04}s` }}
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      width={img.width}
                      height={img.height}
                      priority={i < 3}
                      className="h-full w-auto block select-none pointer-events-none"
                      sizes="60vh"
                      draggable={false}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar — category prev · © · category next */}
        <div className="h-12 shrink-0 flex items-center justify-between px-6 lg:px-8">
          <Link
            href={`/work/${prev.slug}`}
            className="font-ui text-[10px] tracking-widest text-fg/55 hover:text-fg transition-colors"
          >
            ← {prev.title}
          </Link>
          <p className="font-ui text-[10px] tracking-widest text-fg/40">
            &copy; 2026 ANUP PAUL MFIAP
          </p>
          <Link
            href={`/work/${next.slug}`}
            className="font-ui text-[10px] tracking-widest text-fg/55 hover:text-fg transition-colors"
          >
            {next.title} →
          </Link>
        </div>
      </div>

      {/* ───────── Mobile: stacked, full-bleed images (non-interactive) ───────── */}
      <div className="md:hidden">
        <div className="px-6 pt-10 pb-10">
          <h1 className="font-ui uppercase text-3xl leading-none tracking-tight text-fg">
            {title}
          </h1>
          <p className="font-ui text-[11px] tracking-widest text-fg/40 mt-3">{subtitle}</p>
          {description && (
            <p className="font-display text-base leading-relaxed text-fg/70 mt-6 max-w-md">
              {description}
            </p>
          )}
          <p className="font-ui text-[10px] tracking-widest text-fg/40 mt-6">
            {pad(total)} WORKS
          </p>
        </div>

        <div className="flex flex-col gap-1">
          {images.map((img, i) => (
            <div
              key={`${img.src}-${i}`}
              className="reveal block w-full"
              style={{ animationDelay: `${Math.min(i, 10) * 0.04}s` }}
            >
              <Image
                src={img.src}
                alt={img.alt}
                width={img.width}
                height={img.height}
                className="w-full h-auto block select-none pointer-events-none"
                sizes="100vw"
                draggable={false}
              />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between px-6 py-8">
          <Link
            href={`/work/${prev.slug}`}
            className="font-ui text-[10px] tracking-widest text-fg/55 hover:text-fg transition-colors"
          >
            ← {prev.title}
          </Link>
          <Link
            href={`/work/${next.slug}`}
            className="font-ui text-[10px] tracking-widest text-fg/55 hover:text-fg transition-colors"
          >
            {next.title} →
          </Link>
        </div>
      </div>
    </>
  )
}
