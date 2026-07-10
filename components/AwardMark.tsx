// Small honour mark shown above each award on the About page.
// Medal-tier awards (Gold/Silver/Bronze) get a ribboned medal; other honours
// (MFIAP, ARPS, 1st Prize, National Award…) get a star. Tier is conveyed ONLY
// through --fg opacity — never a new colour — to keep the two-token palette.
// Follows the existing inline-SVG conventions (viewBox 0 0 24 24, currentColor,
// aria-hidden) used by Footer.tsx and WorkView.tsx.

type Tier = 'gold' | 'silver' | 'bronze' | 'honour'

function tierOf(title: string): Tier {
  if (/gold/i.test(title)) return 'gold'
  if (/silver/i.test(title)) return 'silver'
  if (/bronze/i.test(title)) return 'bronze'
  return 'honour'
}

// Opacity steps from the fg scale already used across the site.
const TIER_OPACITY: Record<Tier, string> = {
  gold: 'text-fg/55',
  silver: 'text-fg/40',
  bronze: 'text-fg/25',
  honour: 'text-fg/45',
}

export function AwardMark({ title }: { title: string }) {
  const tier = tierOf(title)
  const isMedal = tier !== 'honour'
  return (
    <span className={`inline-flex ${TIER_OPACITY[tier]}`} aria-hidden="true">
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {isMedal ? (
          <>
            <circle cx="12" cy="9" r="6" />
            <path d="M15.477 13.89 17 22l-5-3-5 3 1.523-8.11" />
          </>
        ) : (
          <path d="M12 2.5l2.7 5.47 6.05.88-4.38 4.27 1.03 6.03L12 16.9l-5.42 2.85 1.03-6.03L3.25 9.35l6.05-.88z" />
        )}
      </svg>
    </span>
  )
}
