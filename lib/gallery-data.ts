import type { GalleryImage, WorkCategory } from './types'

const BASE = 'https://anuppaulmfiap.com'

const portraits: GalleryImage[] = [
  ...Array.from({ length: 35 }, (_, i) => ({
    src: `${BASE}/updated/por${i + 1}.jpg`,
    alt: `Portrait by Anup Paul, ${i + 1}`,
    width: 800,
    height: 1067,
  })),
  ...Array.from({ length: 14 }, (_, i) => ({
    src: `${BASE}/images/new_update/PORTRAIT_${i}.jpg`,
    alt: `Portrait session by Anup Paul`,
    width: 800,
    height: 1067,
  })),
]

const people: GalleryImage[] = [
  ...Array.from({ length: 26 }, (_, i) => ({
    src: `${BASE}/updated/pe${i + 1}_big.jpg`,
    alt: `People photography by Anup Paul`,
    width: 800,
    height: 1067,
  })),
  ...Array.from({ length: 6 }, (_, i) => ({
    src: `${BASE}/images/p${i + 1}_big.jpg`,
    alt: `People photography by Anup Paul`,
    width: 800,
    height: 1067,
  })),
]

const nature: GalleryImage[] = [
  ...Array.from({ length: 6 }, (_, i) => ({
    src: `${BASE}/images/n${i + 1}_big.jpg`,
    alt: `Nature photography by Anup Paul`,
    width: 1200,
    height: 800,
  })),
  ...Array.from({ length: 6 }, (_, i) => ({
    src: `${BASE}/updated/n${i + 1}_big.jpg`,
    alt: `Nature photography by Anup Paul`,
    width: 1200,
    height: 800,
  })),
]

const landscape: GalleryImage[] = [
  ...Array.from({ length: 6 }, (_, i) => ({
    src: `${BASE}/images/la${i + 1}_big.jpg`,
    alt: `Landscape photography by Anup Paul`,
    width: 1200,
    height: 800,
  })),
  ...Array.from({ length: 5 }, (_, i) => ({
    src: `${BASE}/images/new_update/LANDSCAPE_${i + 1}.jpg`,
    alt: `Landscape photography by Anup Paul`,
    width: 1200,
    height: 800,
  })),
  ...Array.from({ length: 23 }, (_, i) => ({
    src: `${BASE}/updated/la${i + 1}.jpg`,
    alt: `Landscape photography by Anup Paul`,
    width: 1200,
    height: 800,
  })),
]

const fashion: GalleryImage[] = [
  ...Array.from({ length: 5 }, (_, i) => ({
    src: `${BASE}/images/fa${i + 1}_big.jpg`,
    alt: `Fashion photography by Anup Paul`,
    width: 800,
    height: 1067,
  })),
  ...Array.from({ length: 10 }, (_, i) => ({
    src: `${BASE}/images/new_update/FASHION_${i}.jpg`,
    alt: `Fashion photography by Anup Paul`,
    width: 800,
    height: 1067,
  })),
  ...Array.from({ length: 35 }, (_, i) => ({
    src: `${BASE}/updated/fa${i + 1}.jpg`,
    alt: `Fashion photography by Anup Paul`,
    width: 800,
    height: 1067,
  })),
]

const nude: GalleryImage[] = [
  ...Array.from({ length: 5 }, (_, i) => ({
    src: `${BASE}/images/new_update/NUDE_${i + 1}.jpg`,
    alt: `Fine art nude by Anup Paul`,
    width: 800,
    height: 1067,
  })),
  {
    src: `${BASE}/images/new_update/creative_3.jpg`,
    alt: `Creative fine art by Anup Paul`,
    width: 800,
    height: 1067,
  },
  ...Array.from({ length: 20 }, (_, i) => ({
    src: `${BASE}/updated/nu${i + 1}_big.jpg`,
    alt: `Fine art nude by Anup Paul`,
    width: 800,
    height: 1067,
  })),
]

export const categories: WorkCategory[] = [
  {
    slug: 'portraits',
    title: 'PORTRAITS',
    description: 'Studied faces and quiet character — portraiture made across Kolkata and beyond.',
    images: portraits,
  },
  {
    slug: 'people',
    title: 'PEOPLE',
    description: 'Life observed in the open: the everyday dignity of people at work and rest.',
    images: people,
  },
  {
    slug: 'nature',
    title: 'NATURE',
    description: 'The natural world in close attention — texture, light, and fleeting moment.',
    images: nature,
  },
  {
    slug: 'landscape',
    title: 'LANDSCAPE',
    description: 'Wide country and changing weather, composed with a painter’s patience.',
    images: landscape,
  },
  {
    slug: 'fashion',
    title: 'FASHION',
    description: 'Form, fabric, and gesture — editorial and studio fashion work.',
    images: fashion,
  },
  {
    slug: 'nude',
    title: 'NUDE',
    description: 'The human form as fine art — studies in light, line, and shadow.',
    images: nude,
  },
]

export type CarouselImage = GalleryImage & {
  categorySlug: string
  caption: string
}

// All portrait orientation (800×1067) — 20 images cycling portraits / fashion / people
export const carouselImages: CarouselImage[] = [
  { ...portraits[0],  categorySlug: 'portraits', caption: 'Portraits, Kolkata' },
  { ...fashion[5],    categorySlug: 'fashion',   caption: 'Fashion, Kolkata' },
  { ...people[2],     categorySlug: 'people',    caption: 'People of Kolkata' },
  { ...portraits[4],  categorySlug: 'portraits', caption: 'Portraits, Kolkata' },
  { ...fashion[10],   categorySlug: 'fashion',   caption: 'Fashion, Kolkata' },
  { ...people[7],     categorySlug: 'people',    caption: 'People of Kolkata' },
  { ...portraits[9],  categorySlug: 'portraits', caption: 'Portraits, Kolkata' },
  { ...fashion[15],   categorySlug: 'fashion',   caption: 'Fashion, Kolkata' },
  { ...people[12],    categorySlug: 'people',    caption: 'People of Kolkata' },
  { ...portraits[14], categorySlug: 'portraits', caption: 'Portraits, Kolkata' },
  { ...fashion[20],   categorySlug: 'fashion',   caption: 'Fashion, Kolkata' },
  { ...people[17],    categorySlug: 'people',    caption: 'People of Kolkata' },
  { ...portraits[19], categorySlug: 'portraits', caption: 'Portraits, Kolkata' },
  { ...fashion[25],   categorySlug: 'fashion',   caption: 'Fashion, Kolkata' },
  { ...people[22],    categorySlug: 'people',    caption: 'People of Kolkata' },
  { ...portraits[24], categorySlug: 'portraits', caption: 'Portraits, Kolkata' },
  { ...fashion[30],   categorySlug: 'fashion',   caption: 'Fashion, Kolkata' },
  { ...people[26],    categorySlug: 'people',    caption: 'People of Kolkata' },
  { ...portraits[29], categorySlug: 'portraits', caption: 'Portraits, Kolkata' },
  { ...portraits[34], categorySlug: 'portraits', caption: 'Portraits, Kolkata' },
]
