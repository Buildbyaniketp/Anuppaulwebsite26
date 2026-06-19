import { notFound } from 'next/navigation'
import { categories } from '@/lib/gallery-data'
import { WorkView } from '@/components/WorkView'

type Props = {
  params: { slug: string }
}

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }))
}

export function generateMetadata({ params }: Props) {
  const category = categories.find((c) => c.slug === params.slug)
  if (!category) return {}
  return {
    title: `${category.title} — Anup Paul`,
    description: `${category.title} photography by Anup Paul, MFIAP.`,
  }
}

export default function WorkPage({ params }: Props) {
  const idx = categories.findIndex((c) => c.slug === params.slug)
  if (idx === -1) notFound()

  const category = categories[idx]
  const prev = categories[(idx - 1 + categories.length) % categories.length]
  const next = categories[(idx + 1) % categories.length]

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
