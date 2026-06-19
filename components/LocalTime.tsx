'use client'

import { useEffect, useState } from 'react'

export function LocalTime({ className = 'text-fg/60' }: { className?: string }) {
  const [time, setTime] = useState('')

  useEffect(() => {
    const update = () => {
      setTime(
        new Date().toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      )
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [])

  if (!time) return null

  return (
    <span className={`font-ui font-normal text-[12px] tracking-widest ${className}`}>
      KOLKATA&nbsp;&nbsp;{time}
    </span>
  )
}
