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

export type Credential = {
  abbr: string
  full: string
  year: string
}

// ── Headless CMS payload shapes (returned by lib/cms.ts) ──
export type AboutContent = {
  name: string
  credentialLine: string
  bio: string[]
  portrait: GalleryImage | null
  email: string
  phone: string
  location: string
  awards: Award[]
  credentials: Credential[]
}

export type SiteSettings = {
  footer: { copyright: string; instagram: string; linkedin: string; email: string }
  nav: { wordmark: string; email: string }
  headerScripts: string
  seo: { title: string; description: string }
}
