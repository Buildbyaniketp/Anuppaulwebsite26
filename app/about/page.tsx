import Image from 'next/image'
import { awards, credentials } from '@/lib/awards-data'
import { AwardMark } from '@/components/AwardMark'

export const metadata = {
  title: 'About — Anup Paul',
  description:
    'Biography and awards of Anup Paul, MFIAP — award-winning artistic photographer based in Kolkata, India.',
}

// Newest first — reads as an intentional, modern chronology.
const sortedAwards = [...awards].sort((a, b) => Number(b.year) - Number(a.year))

export default function AboutPage() {
  return (
    <div className="reveal mx-auto max-w-5xl px-6 pt-10 pb-24 md:pt-14 md:pb-32 text-center">
      <p className="font-ui text-[10px] tracking-widest text-fg/40 mb-16">ABOUT</p>

      {/* Portrait of the artist */}
      <div className="flex justify-center">
        <Image
          src="/images/anup-paul.jpg"
          alt="Anup Paul, photographer, Kolkata"
          width={276}
          height={355}
          priority
          className="w-[210px] md:w-[250px] h-auto grayscale"
          sizes="250px"
        />
      </div>

      {/* Name + credentials */}
      <h1 className="font-display text-5xl md:text-7xl font-light text-fg leading-none mt-12">
        Anup Paul
      </h1>
      <p className="font-ui text-[10px] md:text-[11px] tracking-[0.32em] text-fg/50 mt-6">
        MFIAP · EFIAP · ARPS · AFIAP
      </p>

      {/* Biography */}
      <div className="font-display text-lg md:text-xl font-light text-fg/80 leading-relaxed space-y-6 max-w-2xl mx-auto mt-16">
        <p>
          Born in 1954, Anup Paul began his photographic journey in the early 1980s. An
          instinctive observer of the human condition, he brings to each image a sensitivity
          to nuance that transforms ordinary moments into enduring works of art.
        </p>
        <p>
          Over four decades, his work has earned recognition at the highest levels of
          international photography — from FIAP and PSA Gold Medals to the distinguished title
          of Master of the Fédération Internationale de l&apos;Art Photographique (MFIAP),
          conferred by UNESCO in 2009 in recognition of his portrait series.
        </p>
        <p>
          His photographs have been exhibited across Ukraine, Romania, Macau, Spain, Hong Kong,
          Portugal, Austria, Pakistan, China, Denmark, Italy, Argentina, Scotland, and Poland.
          He works and lives in Kolkata, India.
        </p>
      </div>

      {/* Selected awards — modern, borderless grid */}
      <div className="mt-28 md:mt-36">
        <p className="font-ui text-[10px] tracking-widest text-fg/40 mb-14">SELECTED AWARDS</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-12 max-w-4xl mx-auto">
          {sortedAwards.map((award, i) => (
            <div key={i} className="flex flex-col items-center">
              <AwardMark title={award.title} />
              <p className="font-display text-2xl md:text-3xl font-light text-fg/40 leading-none tabular-nums mt-3">
                {award.year}
              </p>
              <p className="font-display text-base md:text-lg font-light text-fg leading-snug mt-3">
                {award.title}
              </p>
              <p className="font-ui text-[9px] tracking-widest text-fg/40 mt-2">
                {award.location.toUpperCase()}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Credentials */}
      <div className="mt-28 md:mt-36">
        <p className="font-ui text-[10px] tracking-widest text-fg/40 mb-14">CREDENTIALS</p>
        <div className="max-w-2xl mx-auto space-y-8">
          {credentials.map((c) => (
            <div key={c.abbr}>
              <p className="font-ui text-[11px] tracking-[0.25em] text-fg">
                {c.abbr}
                <span className="text-fg/35"> — {c.year}</span>
              </p>
              <p className="font-display text-sm md:text-base font-light text-fg/65 mt-1.5">
                {c.full}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Contact */}
      <div className="mt-28 md:mt-36">
        <p className="font-ui text-[10px] tracking-widest text-fg/40 mb-7">CONTACT</p>
        <a
          href="mailto:anuppaulmfiap@gmail.com"
          className="font-display text-2xl md:text-4xl font-light text-fg hover:text-fg/60 transition-colors"
        >
          anuppaulmfiap@gmail.com
        </a>
        <p className="font-ui text-[10px] tracking-widest text-fg/40 mt-5">
          KOLKATA, INDIA — +91 98311 19919
        </p>
      </div>
    </div>
  )
}
