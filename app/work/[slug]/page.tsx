import { notFound } from 'next/navigation'
import { getCategories, getCategory } from '@/lib/cms'
import { WorkView } from '@/components/WorkView'

type Props = {
  params: { slug: string }
}

export async function generateStaticParams() {
  const cats = await getCategories()
  return cats.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: Props) {
  const category = await getCategory(params.slug)
  if (!category) return {}
  return {
    title: `${category.title} — Anup Paul`,
    description: `${category.title} photography by Anup Paul, MFIAP.`,
  }
}

export default async function WorkPage({ params }: Props) {
  const cats = await getCategories()
  const idx = cats.findIndex((c) => c.slug === params.slug)
  if (idx === -1) notFound()

  const category = await getCategory(params.slug)
  if (!category) notFound()

  const prev = cats[(idx - 1 + cats.length) % cats.length]
  const next = cats[(idx + 1) % cats.length]

  return (
    <WorkView
      title={category.title}
      description={category.description}
      images={category.images}
      prev={{ slug: prev.slug, title: prev.title }}
      next={{ slug: next.slug, title: next.title }}
    />
  )
}
