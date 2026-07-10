'use client'

import { Carousel } from '@/components/Carousel'
import type { CarouselImage } from '@/lib/gallery-data'

// Client boundary for the homepage carousel. The page is a Server Component so
// it can read the carousel from the CMS (getCarousel), but Carousel's centerHref
// and caption props are functions, which can't cross the server→client boundary —
// so they're defined here, closing over the plain image array passed in.
export function HomeCarousel({ images }: { images: CarouselImage[] }) {
  return (
    <Carousel
      images={images}
      centerHref={(i) => `/work/${images[i].categorySlug}`}
      caption={(i) => images[i].caption}
      heightOffset={134}
    />
  )
}
