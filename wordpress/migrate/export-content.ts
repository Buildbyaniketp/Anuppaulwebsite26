// One-time content snapshot: dumps the current static content to content.json
// for the WordPress importer (import-content.php). Run with:
//   npx tsx wordpress/migrate/export-content.ts
import { writeFileSync } from 'node:fs'
import { categories, carouselImages } from '../../lib/gallery-data'
import { awards, credentials } from '../../lib/awards-data'

const content = {
  categories: categories.map((c, i) => ({
    slug: c.slug,
    title: c.title,
    description: c.description ?? '',
    order: i,
    images: c.images.map((im) => ({
      src: im.src,
      alt: im.alt,
      width: im.width,
      height: im.height,
    })),
  })),
  carousel: carouselImages.map((c) => ({
    src: c.src,
    alt: c.alt,
    caption: c.caption,
    categorySlug: c.categorySlug,
  })),
  awards,
  credentials,
  about: {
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
    },
    email: 'anuppaulmfiap@gmail.com',
    phone: '+91 98311 19919',
    location: 'KOLKATA, INDIA',
  },
  settings: {
    footerCopyright: '© 2026 ANUP PAUL MFIAP',
    instagram: 'https://instagram.com',
    linkedin: 'https://linkedin.com',
    navWordmark: 'ANUP PAUL',
    headerScripts: '',
    seoTitle: 'Anup Paul — MFIAP, EFIAP, ARPS',
    seoDescription:
      'Portfolio of Anup Paul, MFIAP — award-winning artistic photographer based in Kolkata, India.',
  },
}

const out = new URL('./content.json', import.meta.url)
writeFileSync(out, JSON.stringify(content, null, 2))
const imgCount = content.categories.reduce((n, c) => n + c.images.length, 0)
console.log(
  `wrote content.json — ${content.categories.length} categories, ${imgCount} images, ` +
    `${content.carousel.length} slides, ${content.awards.length} awards, ${content.credentials.length} credentials`,
)
