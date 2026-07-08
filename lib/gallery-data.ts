import type { GalleryImage, WorkCategory } from './types'

// Curated portfolio — 80 fine-art frames across six mono-tonal albums
// (see .claude/skills/curator/output/curation-plan.md). Images are local
// placeholders in /public/images; hi-res is served from WordPress in production.

const theFigure: GalleryImage[] = [
  { src: '/images/the-figure/01.jpg', alt: 'Reclining nude on a dune', width: 720, height: 494 },
  { src: '/images/the-figure/02.jpg', alt: 'Reclining figure beneath misty forest', width: 480, height: 720 },
  { src: '/images/the-figure/03.jpg', alt: 'Five blurred silhouettes leaping', width: 494, height: 720 },
  { src: '/images/the-figure/04.jpg', alt: 'Conceptual figure study', width: 480, height: 720 },
  { src: '/images/the-figure/05.jpg', alt: 'Dune recline', width: 720, height: 432 },
  { src: '/images/the-figure/06.jpg', alt: 'Seated nude folded inward', width: 576, height: 720 },
  { src: '/images/the-figure/07.jpg', alt: 'Nude behind barbed wire against storm sky', width: 600, height: 720 },
  { src: '/images/the-figure/08.jpg', alt: 'Soft silhouette with bird in flight', width: 480, height: 720 },
  { src: '/images/the-figure/09.jpg', alt: 'Figure twisted in white fabric', width: 480, height: 720 },
  { src: '/images/the-figure/10.jpg', alt: 'Dune bodyscape', width: 720, height: 480 },
  { src: '/images/the-figure/11.jpg', alt: 'Nude violinist in smoke', width: 480, height: 720 },
  { src: '/images/the-figure/12.jpg', alt: 'Figure curled in black box on tidal flats', width: 720, height: 480 },
  { src: '/images/the-figure/13.jpg', alt: 'Spectral silhouette behind frosted scrim', width: 480, height: 720 },
  { src: '/images/the-figure/14.jpg', alt: 'High-key figure lifting fabric as birds scatter', width: 480, height: 720 },
]

const figureInColour: GalleryImage[] = [
  { src: '/images/figure-in-colour/01.jpg', alt: 'Nude in black body paint with one red rose', width: 564, height: 720 },
  { src: '/images/figure-in-colour/02.jpg', alt: 'Back study with terracotta pots', width: 600, height: 720 },
  { src: '/images/figure-in-colour/03.jpg', alt: 'Nude dissolving into a daisy field', width: 494, height: 720 },
  { src: '/images/figure-in-colour/04.jpg', alt: 'Low-key study with gerbera', width: 600, height: 720 },
  { src: '/images/figure-in-colour/05.jpg', alt: 'Figure pouring grain from a clay pot', width: 432, height: 720 },
  { src: '/images/figure-in-colour/06.jpg', alt: 'Seated with crossed arms', width: 600, height: 720 },
  { src: '/images/figure-in-colour/07.jpg', alt: 'Body fragmented through five stacked panes', width: 600, height: 720 },
  { src: '/images/figure-in-colour/08.jpg', alt: 'Hands pressing through translucent fabric', width: 720, height: 480 },
  { src: '/images/figure-in-colour/09.jpg', alt: 'Seated figure study', width: 600, height: 720 },
  { src: '/images/figure-in-colour/10.jpg', alt: 'Reclining bodyscape', width: 864, height: 720 },
  { src: '/images/figure-in-colour/11.jpg', alt: 'Body paint, eyes closed, red lips in darkness', width: 569, height: 720 },
]

const dustAndGlacier: GalleryImage[] = [
  { src: '/images/dust-and-glacier/01.jpg', alt: 'Shepherd and flock crossing a glacier', width: 720, height: 600 },
  { src: '/images/dust-and-glacier/02.jpg', alt: 'Camel silhouettes on a hazy ridge', width: 720, height: 480 },
  { src: '/images/dust-and-glacier/03.jpg', alt: 'Camp in backlit dust at the Pushkar fair', width: 720, height: 480 },
  { src: '/images/dust-and-glacier/04.jpg', alt: 'Camel legs with nursing calf', width: 720, height: 480 },
  { src: '/images/dust-and-glacier/05.jpg', alt: 'Herder driving camels through backlit dust', width: 720, height: 480 },
  { src: '/images/dust-and-glacier/06.jpg', alt: 'Resting herd beneath a conical hill', width: 720, height: 480 },
  { src: '/images/dust-and-glacier/07.jpg', alt: 'Herders walking through the herd', width: 720, height: 480 },
  { src: '/images/dust-and-glacier/08.jpg', alt: 'Two young monks in a wooden window frame', width: 720, height: 480 },
  { src: '/images/dust-and-glacier/09.jpg', alt: 'Pilgrims laughing at the bathing enclosure', width: 610, height: 720 },
  { src: '/images/dust-and-glacier/10.jpg', alt: 'Elderly woman in sari at her doorway', width: 720, height: 600 },
  { src: '/images/dust-and-glacier/11.jpg', alt: 'Snow village with lone dark horse', width: 720, height: 480 },
  { src: '/images/dust-and-glacier/12.jpg', alt: 'Layered Himalayan ridges with river valley', width: 720, height: 480 },
  { src: '/images/dust-and-glacier/13.jpg', alt: 'Sculpted river boulder at dusk', width: 720, height: 480 },
  { src: '/images/dust-and-glacier/14.jpg', alt: 'Sailboat and crew under a full moon', width: 521, height: 720 },
]

const caravanAndRiver: GalleryImage[] = [
  { src: '/images/caravan-and-river/01.jpg', alt: 'Sunset over the camel herd in a dusty valley', width: 720, height: 480 },
  { src: '/images/caravan-and-river/02.jpg', alt: 'Myna birds perched on resting camels', width: 720, height: 600 },
  { src: '/images/caravan-and-river/03.jpg', alt: 'Backlit camels on the dune ridge with herder', width: 720, height: 480 },
  { src: '/images/caravan-and-river/04.jpg', alt: 'Red-turbaned herder amid a sea of camels', width: 720, height: 480 },
  { src: '/images/caravan-and-river/05.jpg', alt: 'Herders around a smoking campfire at dawn', width: 720, height: 480 },
  { src: '/images/caravan-and-river/06.jpg', alt: 'Bonda tribal mother with sleeping child', width: 600, height: 720 },
  { src: '/images/caravan-and-river/07.jpg', alt: 'Elderly villager at his doorway', width: 720, height: 516 },
  { src: '/images/caravan-and-river/08.jpg', alt: 'Odissi dancer at the carved temple', width: 480, height: 720 },
  { src: '/images/caravan-and-river/09.jpg', alt: 'Cultural procession in motion', width: 720, height: 480 },
  { src: '/images/caravan-and-river/10.jpg', alt: 'Ritual river exercise at a Kolkata ghat', width: 600, height: 720 },
  { src: '/images/caravan-and-river/11.jpg', alt: 'Fishermen casting a net', width: 479, height: 720 },
  { src: '/images/caravan-and-river/12.jpg', alt: 'Lone figure praying at storm surf', width: 720, height: 479 },
  { src: '/images/caravan-and-river/13.jpg', alt: 'Alpenglow on snow peaks', width: 720, height: 480 },
  { src: '/images/caravan-and-river/14.jpg', alt: 'Dusk river with a single boat', width: 720, height: 600 },
]

const veilAndShadow: GalleryImage[] = [
  { src: '/images/veil-and-shadow/01.jpg', alt: 'Woman crowned in radiating palm fronds', width: 523, height: 720 },
  { src: '/images/veil-and-shadow/02.jpg', alt: 'Eyes over a dark chiffon veil drawn up by an unseen hand', width: 539, height: 720 },
  { src: '/images/veil-and-shadow/03.jpg', alt: 'Figure dressed in tangled roots', width: 702, height: 720 },
  { src: '/images/veil-and-shadow/04.jpg', alt: 'Sheer black veil with raised hand', width: 480, height: 720 },
  { src: '/images/veil-and-shadow/05.jpg', alt: 'Face half-hidden by a white veil', width: 600, height: 720 },
  { src: '/images/veil-and-shadow/06.jpg', alt: 'Hooded woman in black shawl', width: 539, height: 720 },
  { src: '/images/veil-and-shadow/07.jpg', alt: 'Low-key portrait', width: 503, height: 720 },
  { src: '/images/veil-and-shadow/08.jpg', alt: 'Black lace veil', width: 530, height: 720 },
  { src: '/images/veil-and-shadow/09.jpg', alt: 'Wild-haired figure rising out of fog among hanging roots', width: 540, height: 720 },
  { src: '/images/veil-and-shadow/10.jpg', alt: 'Hooded shawl with upward gaze', width: 600, height: 720 },
  { src: '/images/veil-and-shadow/11.jpg', alt: 'Translucent veil bisecting a chiaroscuro face', width: 541, height: 720 },
  { src: '/images/veil-and-shadow/12.jpg', alt: 'Corkscrew curls and pleated high-neck gown', width: 518, height: 720 },
  { src: '/images/veil-and-shadow/13.jpg', alt: 'Woman with lotus in prayer', width: 480, height: 720 },
  { src: '/images/veil-and-shadow/14.jpg', alt: 'White headscarf against black', width: 555, height: 720 },
]

const adorned: GalleryImage[] = [
  { src: '/images/adorned/01.jpg', alt: 'Face framed inside curling banana leaves', width: 561, height: 720 },
  { src: '/images/adorned/02.jpg', alt: 'Profile in embroidered kantha shawl', width: 535, height: 720 },
  { src: '/images/adorned/03.jpg', alt: 'Saffron block-printed devotional shawl', width: 540, height: 720 },
  { src: '/images/adorned/04.jpg', alt: 'Red bindi and braided hair in smoke', width: 652, height: 720 },
  { src: '/images/adorned/05.jpg', alt: 'Portrait crowned in fanned peacock feathers', width: 709, height: 720 },
  { src: '/images/adorned/06.jpg', alt: 'Veiled colour study', width: 544, height: 720 },
  { src: '/images/adorned/07.jpg', alt: 'Woven-root costume', width: 641, height: 720 },
  { src: '/images/adorned/08.jpg', alt: 'Young woman in powder-blue scarf', width: 480, height: 720 },
  { src: '/images/adorned/09.jpg', alt: 'Goddess-styled portrait with bindi and sindoor', width: 480, height: 720 },
  { src: '/images/adorned/10.jpg', alt: 'Sculptural cobalt hood', width: 580, height: 720 },
  { src: '/images/adorned/11.jpg', alt: 'Goddess-styled close portrait with sindoor', width: 652, height: 720 },
  { src: '/images/adorned/12.jpg', alt: 'Cobalt pillbox hat and birdcage veil', width: 1080, height: 720 },
  { src: '/images/adorned/13.jpg', alt: 'Amber-shrouded figure in a decayed Kolkata doorway', width: 480, height: 720 },
]

export const categories: WorkCategory[] = [
  {
    slug: 'the-figure',
    title: 'THE FIGURE',
    description: 'Fine-art nude and figure studies in black and white — dunes, tidal flats, fog, and fabric.',
    images: theFigure,
  },
  {
    slug: 'figure-in-colour',
    title: 'FIGURE IN COLOUR',
    description: 'The figure work that needs its colour — body paint, daisy fields, terracotta, and grain.',
    images: figureInColour,
  },
  {
    slug: 'dust-and-glacier',
    title: 'DUST & GLACIER',
    description: 'The travel epic in monochrome — Himalayan shepherds, the Pushkar camel fair, monks, and pilgrims.',
    images: dustAndGlacier,
  },
  {
    slug: 'caravan-and-river',
    title: 'CARAVAN & RIVER',
    description: 'The wandering eye in colour — camel caravans, rivers and ghats, dancers, and elders.',
    images: caravanAndRiver,
  },
  {
    slug: 'veil-and-shadow',
    title: 'VEIL & SHADOW',
    description: 'Portraits in monochrome — veils, hoods, roots, and fog; faces half-given and half-withheld.',
    images: veilAndShadow,
  },
  {
    slug: 'adorned',
    title: 'ADORNED',
    description: 'Colour portraiture built on adornment — banana leaves, saffron, peacock feathers, sindoor, and cobalt.',
    images: adorned,
  },
]

export type CarouselImage = GalleryImage & {
  categorySlug: string
  caption: string
}

// Homepage carousel — the 12 featured frames, hand-sequenced across all albums
// (10 B&W + 2 colour exceptions). Each center image links into its album.
export const carouselImages: CarouselImage[] = [
  { src: '/images/the-figure/01.jpg', alt: 'Reclining nude on a dune', width: 720, height: 494, categorySlug: 'the-figure', caption: 'THE FIGURE' },
  { src: '/images/dust-and-glacier/12.jpg', alt: 'Layered Himalayan ridges with river valley', width: 720, height: 480, categorySlug: 'dust-and-glacier', caption: 'DUST & GLACIER' },
  { src: '/images/dust-and-glacier/01.jpg', alt: 'Shepherd and flock crossing a glacier', width: 720, height: 600, categorySlug: 'dust-and-glacier', caption: 'DUST & GLACIER' },
  { src: '/images/veil-and-shadow/05.jpg', alt: 'Face half-hidden by a white veil', width: 600, height: 720, categorySlug: 'veil-and-shadow', caption: 'VEIL & SHADOW' },
  { src: '/images/adorned/01.jpg', alt: 'Face framed inside curling banana leaves', width: 561, height: 720, categorySlug: 'adorned', caption: 'ADORNED' },
  { src: '/images/dust-and-glacier/08.jpg', alt: 'Two young monks in a wooden window frame', width: 720, height: 480, categorySlug: 'dust-and-glacier', caption: 'DUST & GLACIER' },
  { src: '/images/the-figure/03.jpg', alt: 'Five blurred silhouettes leaping', width: 494, height: 720, categorySlug: 'the-figure', caption: 'THE FIGURE' },
  { src: '/images/veil-and-shadow/13.jpg', alt: 'Woman with lotus in prayer', width: 480, height: 720, categorySlug: 'veil-and-shadow', caption: 'VEIL & SHADOW' },
  { src: '/images/dust-and-glacier/03.jpg', alt: 'Camp in backlit dust at the Pushkar fair', width: 720, height: 480, categorySlug: 'dust-and-glacier', caption: 'DUST & GLACIER' },
  { src: '/images/figure-in-colour/11.jpg', alt: 'Body paint, eyes closed, red lips in darkness', width: 569, height: 720, categorySlug: 'figure-in-colour', caption: 'FIGURE IN COLOUR' },
  { src: '/images/veil-and-shadow/01.jpg', alt: 'Woman crowned in radiating palm fronds', width: 523, height: 720, categorySlug: 'veil-and-shadow', caption: 'VEIL & SHADOW' },
  { src: '/images/dust-and-glacier/14.jpg', alt: 'Sailboat and crew under a full moon', width: 521, height: 720, categorySlug: 'dust-and-glacier', caption: 'DUST & GLACIER' },
]
