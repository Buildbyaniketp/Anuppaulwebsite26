import Image from 'next/image'
import { getAbout } from '@/lib/cms'
import { AwardMark } from '@/components/AwardMark'

export const metadata = {
  title: 'About — Anup Paul',
  description:
    'Biography and awards of Anup Paul, MFIAP — award-winning artistic photographer based in Kolkata, India.',
}

export default async function AboutPage() {
  const about = await getAbout()

  // Newest first — reads as an intentional, modern chronology.
  const sortedAwards = [...about.awards].sort((a, b) => Number(b.year) - Number(a.year))
  const contactLine = [about.location, about.phone].filter(Boolean).join(' — ')

  return (
    <div className="reveal mx-auto max-w-5xl px-6 pt-10 pb-24 md:pt-14 md:pb-32 text-center">
      <p className="font-ui text-[10px] tracking-widest text-fg/40 mb-16">ABOUT</p>

      {/* Portrait of the artist */}
      {about.portrait && (
        <div className="flex justify-center">
          <Image
            src={about.portrait.src}
            alt={about.portrait.alt}
            width={about.portrait.width}
            height={about.portrait.height}
            priority
            className="w-[210px] md:w-[250px] h-auto grayscale"
            sizes="250px"
          />
        </div>
      )}

      {/* Name + credentials */}
      <h1 className="font-display text-5xl md:text-7xl font-light text-fg leading-none mt-12">
        {about.name}
      </h1>
      <p className="font-ui text-[10px] md:text-[11px] tracking-[0.32em] text-fg/50 mt-6">
        {about.credentialLine}
      </p>

      {/* Biography */}
      <div className="font-display text-lg md:text-xl font-light text-fg/80 leading-relaxed space-y-6 max-w-2xl mx-auto mt-16">
        {about.bio.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>

      {/* Selected awards — modern, borderless grid */}
      {sortedAwards.length > 0 && (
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
      )}

      {/* Credentials */}
      {about.credentials.length > 0 && (
        <div className="mt-28 md:mt-36">
          <p className="font-ui text-[10px] tracking-widest text-fg/40 mb-14">CREDENTIALS</p>
          <div className="max-w-2xl mx-auto space-y-8">
            {about.credentials.map((c) => (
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
      )}

      {/* Contact */}
      <div className="mt-28 md:mt-36">
        <p className="font-ui text-[10px] tracking-widest text-fg/40 mb-7">CONTACT</p>
        <a
          href={`mailto:${about.email}`}
          className="font-display text-2xl md:text-4xl font-light text-fg hover:text-fg/60 transition-colors"
        >
          {about.email}
        </a>
        {contactLine && (
          <p className="font-ui text-[10px] tracking-widest text-fg/40 mt-5">
            {contactLine}
          </p>
        )}
      </div>
    </div>
  )
}
