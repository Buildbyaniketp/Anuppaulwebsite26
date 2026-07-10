'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'

// ─────────────────────────────────────────────────────────────────────────────
// Reusable siemprericc-style slide carousel.
//   - All items share one stacked position; CSS transforms place them.
//   - translateX(relIdx · STEP_VW) scale(center ? SCALE_C : SCALE_S)
//   - transition: transform DUR ms power3.out
//   - Wheel / keyboard / touch driven, with a cooldown lock.
// Parameterised so both the homepage (center → Link) and the work pages
// (center → lightbox) can share the exact same motion.
// ─────────────────────────────────────────────────────────────────────────────
const DUR = 1750
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)' // power3.out
const STEP_VW = 40
const SCALE_C = 1.45
const SCALE_S = 0.87
const WHEEL_LOCK = 650
const SWIPE_MIN = 50

export interface CarouselItem {
  src: string
  alt: string
  width?: number
  height?: number
}

interface Slot {
  key: string
  relIdx: number
  dataIdx: number
}

let uid = 0
const newKey = () => String(++uid)

function wrap(i: number, n: number) {
  return ((i % n) + n) % n
}

function initSlots(center: number, total: number, range: number): Slot[] {
  return Array.from({ length: range * 2 + 1 }, (_, i) => ({
    key: newKey(),
    relIdx: i - range,
    dataIdx: wrap(center + i - range, total),
  }))
}

interface CarouselProps {
  images: CarouselItem[]
  /** Bottom caption; receives the current centre index. */
  caption?: (centerIdx: number) => React.ReactNode
  /** If set, the centre image becomes a link to this href. */
  centerHref?: (centerIdx: number) => string
  /** If set (and no centerHref), clicking the centre image fires this. */
  onCenterClick?: (centerIdx: number) => void
  /** px subtracted from 100svh to size the stage. Default 90. */
  heightOffset?: number
  /** Mark the centre image as priority (above-the-fold). Default true. */
  priority?: boolean
}

export function Carousel({
  images,
  caption,
  centerHref,
  onCenterClick,
  heightOffset = 90,
  priority = true,
}: CarouselProps) {
  const total = images.length
  // Keep RANGE small enough that no image is shown twice on tight sets.
  const RANGE = Math.min(3, Math.max(1, Math.floor((total - 1) / 2)))

  const centerRef = useRef(0)
  const locked = useRef(false)
  const touchX = useRef<number | null>(null)
  const goRef = useRef<(dir: 1 | -1) => void>(() => {})

  const [slots, setSlots] = useState<Slot[]>(() => initSlots(0, total, RANGE))
  const [centerIdx, setCenterIdx] = useState(0)

  const go = useCallback(
    (dir: 1 | -1) => {
      if (locked.current) return
      locked.current = true

      const cur = centerRef.current
      const next = wrap(cur + dir, total)
      centerRef.current = next

      setSlots((prev) => {
        const kept = prev.filter((s) => s.relIdx !== -dir * RANGE)
        const shifted = kept.map((s) => ({ ...s, relIdx: s.relIdx - dir }))
        const added: Slot = {
          key: newKey(),
          relIdx: dir * RANGE,
          dataIdx: wrap(next + dir * RANGE, total),
        }
        return [...shifted, added]
      })

      setCenterIdx(next)
      setTimeout(() => {
        locked.current = false
      }, WHEEL_LOCK)
    },
    [total, RANGE]
  )

  useEffect(() => {
    goRef.current = go
  }, [go])

  // Single-screen stage → lock page scroll while mounted.
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goRef.current(-1)
      if (e.key === 'ArrowRight') goRef.current(1)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  useEffect(() => {
    const h = (e: WheelEvent) => {
      e.preventDefault()
      if (locked.current) return
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (Math.abs(d) < 10) return
      goRef.current(d > 0 ? 1 : -1)
    }
    window.addEventListener('wheel', h, { passive: false })
    return () => window.removeEventListener('wheel', h)
  }, [])

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return
    const d = touchX.current - e.changedTouches[0].clientX
    if (Math.abs(d) >= SWIPE_MIN) goRef.current(d > 0 ? 1 : -1)
    touchX.current = null
  }

  function slotStyle(relIdx: number): React.CSSProperties {
    const isCenter = relIdx === 0
    return {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      transform: `translateX(${relIdx * STEP_VW}vw) scale(${isCenter ? SCALE_C : SCALE_S})`,
      transition: `transform ${DUR}ms ${EASE}`,
      zIndex: isCenter ? 100 : Math.max(1, RANGE - Math.abs(relIdx)),
      willChange: 'transform',
      cursor: 'pointer',
    }
  }

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height: `calc(100svh - ${heightOffset}px)` }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <ul
        style={{
          position: 'absolute',
          // svh (not vh) so the box scales with the same viewport as the stage
          // (100svh). On mobile vh > svh, which oversized the image and pushed it
          // into the caption; svh keeps mobile proportions identical to desktop.
          width: 'clamp(240px, 34svh, 440px)',
          aspectRatio: '800 / 1067',
          top: '46%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          listStyle: 'none',
          padding: 0,
          margin: 0,
          overflow: 'visible',
        }}
      >
        {slots.map((slot) => {
          const isCenter = slot.relIdx === 0
          const img = images[slot.dataIdx]
          const inner = (
            <Image
              src={img.src}
              alt={isCenter ? img.alt : ''}
              fill
              priority={isCenter && priority}
              style={{ objectFit: 'cover', objectPosition: 'center top' }}
              sizes="(max-width: 768px) 86vw, 44vw"
            />
          )

          let content: React.ReactNode
          if (isCenter && centerHref) {
            content = (
              <Link
                href={centerHref(slot.dataIdx)}
                style={{ display: 'block', width: '100%', height: '100%', position: 'relative' }}
                aria-label={img.alt}
              >
                {inner}
              </Link>
            )
          } else if (isCenter && onCenterClick) {
            content = (
              <button
                onClick={() => onCenterClick(slot.dataIdx)}
                style={{ display: 'block', width: '100%', height: '100%', position: 'relative', cursor: 'pointer' }}
                aria-label={`View ${img.alt}`}
              >
                {inner}
              </button>
            )
          } else {
            content = (
              <div
                onClick={() => goRef.current(slot.relIdx > 0 ? 1 : -1)}
                style={{ width: '100%', height: '100%', position: 'relative' }}
                aria-hidden="true"
              >
                {inner}
              </div>
            )
          }

          return (
            <li key={slot.key} style={slotStyle(slot.relIdx)}>
              {content}
            </li>
          )
        })}
      </ul>

      {caption && (
        <p
          key={centerIdx}
          className="absolute left-1/2 font-ui text-[11px] md:text-[12px] tracking-widest text-fg text-center"
          style={{
            bottom: 'clamp(36px, 7svh, 72px)',
            transform: 'translateX(-50%)',
            whiteSpace: 'nowrap',
            animation: 'caption-fade-in 0.6s ease-in-out',
          }}
        >
          {caption(centerIdx)}
        </p>
      )}
    </div>
  )
}
