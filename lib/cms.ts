// Server-only data layer. Reads content from the headless WordPress REST API
// (the `anup-portfolio-cms` plugin, namespace /wp-json/anup/v1). If
// WORDPRESS_API_URL is unset or a request fails, it falls back to the bundled
// static data so the site always renders — this lets us cut over to the CMS
// progressively without ever breaking the live site.
//
// Do NOT import this from a Client Component.

import type {
  WorkCategory,
  AboutContent,
  SiteSettings,
} from './types'
import {
  categories as staticCategories,
  carouselImages as staticCarousel,
  type CarouselImage,
} from './gallery-data'
import { awards as staticAwards, credentials as staticCredentials } from './awards-data'

const API = (process.env.WORDPRESS_API_URL ?? '').replace(/\/+$/, '')

async function api<T>(path: string): Promise<T | null> {
  if (!API) return null
  try {
    // SSG + on-demand ISR: cached at build, refreshed by /api/revalidate on save;
    // the hourly revalidate is a safety net.
    const res = await fetch(`${API}${path}`, { next: { revalidate: 3600 } })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

export type CategorySummary = {
  slug: string
  title: string
  description?: string
  order: number
}

export async function getCategories(): Promise<CategorySummary[]> {
  const data = await api<CategorySummary[]>('/categories')
  if (data && data.length) return data
  return staticCategories.map((c, i) => ({
    slug: c.slug,
    title: c.title,
    description: c.description,
    order: i,
  }))
}

export async function getCategory(slug: string): Promise<WorkCategory | null> {
  const data = await api<WorkCategory>(`/category/${slug}`)
  if (data) return data
  return staticCategories.find((c) => c.slug === slug) ?? null
}

export async function getCarousel(): Promise<CarouselImage[]> {
  const data = await api<{ carousel: CarouselImage[] }>('/home')
  if (data && data.carousel?.length) return data.carousel
  return staticCarousel
}

export async function getAbout(): Promise<AboutContent> {
  const data = await api<AboutContent>('/about')
  if (data && data.bio?.length) return data
  return FALLBACK_ABOUT
}

export async function getSettings(): Promise<SiteSettings> {
  const data = await api<SiteSettings>('/settings')
  if (data && data.footer) return data
  return FALLBACK_SETTINGS
}

// ── Static fallbacks (mirror the current hard-coded content) ──────────────────

const FALLBACK_ABOUT: AboutContent = {
  name: 'Anup Paul',
  credentialLine: 'MFIAP · EFIAP · ARPS · AFIAP',
  bio: [
    'Born in 1954, Anup Paul began his photographic journey in the early 1980s. An instinctive observer of the human condition, he brings to each image a sensitivity to nuance that transforms ordinary moments into enduring works of art.',
    'Over four decades, his work has earned recognition at the highest levels of international photography — from FIAP and PSA Gold Medals to the distinguished title of Master of the Fédération Internationale de l’Art Photographique (MFIAP), conferred by UNESCO in 2009 in recognition of his portrait series.',
    'His photographs have been exhibited across Ukraine, Romania, Macau, Spain, Hong Kong, Portugal, Austria, Pakistan, China, Denmark, Italy, Argentina, Scotland, and Poland. He works and lives in Kolkata, India.',
  ],
  portrait: {
    src: 'https://anuppaulmfiap.com/images/anup_paul.JPG',
    alt: 'Anup Paul, photographer, Kolkata',
    width: 276,
    height: 355,
  },
  email: 'anuppaulmfiap@gmail.com',
  phone: '+91 98311 19919',
  location: 'KOLKATA, INDIA',
  awards: staticAwards,
  credentials: staticCredentials,
}

const FALLBACK_SETTINGS: SiteSettings = {
  footer: {
    copyright: '© 2026 ANUP PAUL MFIAP',
    instagram: 'https://instagram.com',
    linkedin: 'https://linkedin.com',
    email: 'anuppaulmfiap@gmail.com',
  },
  nav: { wordmark: 'ANUP PAUL', email: 'anuppaulmfiap@gmail.com' },
  headerScripts: '',
  seo: {
    title: 'Anup Paul — MFIAP, EFIAP, ARPS',
    description:
      'Portfolio of Anup Paul, MFIAP — award-winning artistic photographer based in Kolkata, India.',
  },
}
