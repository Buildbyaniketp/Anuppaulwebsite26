export type GalleryImage = {
  src: string
  alt: string
  width: number
  height: number
}

export type WorkCategory = {
  slug: string
  title: string
  description?: string
  images: GalleryImage[]
}

export type Award = {
  year: string
  title: string
  location: string
}
