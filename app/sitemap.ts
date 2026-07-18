import type { MetadataRoute } from 'next'
import { getCategories } from '@/lib/cms'

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://anuppaulmfiap.com').replace(/\/+$/, '')

// Lists every public page for search engines. Album routes come from the CMS
// categories, so new/renamed albums appear automatically.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const categories = await getCategories()
  const now = new Date()

  const staticPaths = ['/', '/about', '/tearsheets']
  const staticRoutes: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${SITE_URL}${path === '/' ? '' : path}`,
    lastModified: now,
  }))

  const workRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${SITE_URL}/work/${c.slug}`,
    lastModified: now,
  }))

  return [...staticRoutes, ...workRoutes]
}
