'use client'

import { Carousel } from '@/components/Carousel'
import { carouselImages } from '@/lib/gallery-data'

export default function HomePage() {
  return (
    <Carousel
      images={carouselImages}
      centerHref={(i) => `/work/${carouselImages[i].categorySlug}`}
      caption={(i) => carouselImages[i].caption}
      heightOffset={134}
    />
  )
}
