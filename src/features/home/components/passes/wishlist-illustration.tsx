import { cn } from "@/lib/utils";

/**
 * Flat geometric panel for the wishlist card: six rounded tiles of things
 * wanted and waiting — a gift, a price tag, a heart, a shopping bag, a
 * sparkle, a grid of dots.
 *
 * Same tile grid and colour method as PatternIllustration (black/white
 * over the card's fill), so the two cards read as a set. The bag is the
 * dark accent; only the sparkle moves.
 */
export function WishlistIllustration({ className }: { className?: string }) {
  return (
    // The wrapper takes its height from top/bottom insets (set by the
    // card); the SVG fills that height and gets its width from the
    // viewBox ratio, so the panel grows with the card.
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute", className)}
    >
      <svg viewBox="0 0 128 192" className="h-full w-auto">
        {/* Tiles */}
        <rect width="64" height="64" rx="12" className="fill-black/[0.06]" />
        <rect x="64" width="64" height="64" rx="12" className="fill-white/30" />
        <rect y="64" width="64" height="64" rx="12" className="fill-white/25" />
        <rect
          x="64"
          y="64"
          width="64"
          height="64"
          rx="12"
          className="fill-black/[0.06]"
        />
        <rect
          y="128"
          width="64"
          height="64"
          rx="12"
          className="fill-black/[0.08]"
        />
        <rect
          x="64"
          y="128"
          width="64"
          height="64"
          rx="12"
          className="fill-white/20"
        />

        {/* Gift */}
        <circle cx="27" cy="16" r="5" className="fill-black/25" />
        <circle cx="37" cy="16" r="5" className="fill-black/25" />
        <rect
          x="16"
          y="20"
          width="32"
          height="30"
          rx="4"
          className="fill-white/60"
        />
        <rect x="29" y="20" width="6" height="30" className="fill-black/20" />
        <rect x="16" y="30" width="32" height="5" className="fill-black/20" />

        {/* Price tag */}
        <path
          d="M76 20h26l12 12-12 12H76a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4Z"
          className="fill-black/15"
        />
        <circle cx="102" cy="32" r="3" className="fill-white/70" />

        {/* Heart */}
        <path
          d="M32 112C14 100 16 82 26 82c4 0 6 4 6 4s2-4 6-4c10 0 12 18-6 30Z"
          className="fill-white/60"
        />

        {/* Shopping bag — the dark accent */}
        <path
          d="M86 90v-4a8 8 0 0 1 16 0v4"
          strokeWidth="3"
          className="fill-none stroke-black/80"
        />
        <path
          d="M78 90h32l3 26a4 4 0 0 1-4 4H79a4 4 0 0 1-4-4Z"
          className="fill-black/80"
        />
        <circle cx="88" cy="99" r="2" className="fill-white/60" />
        <circle cx="100" cy="99" r="2" className="fill-white/60" />

        {/* Sparkle */}
        <path
          d="M32 142q2 16 18 18-16 2-18 18-2-16-18-18 16-2 18-18Z"
          className="fill-white/60 animate-drift motion-reduce:animate-none"
        />

        {/* Dots */}
        <g className="fill-black/20">
          <circle cx="82" cy="146" r="3" />
          <circle cx="96" cy="146" r="3" />
          <circle cx="110" cy="146" r="3" />
          <circle cx="82" cy="160" r="3" />
          <circle cx="96" cy="160" r="3" />
          <circle cx="110" cy="160" r="3" />
          <circle cx="82" cy="174" r="3" />
          <circle cx="96" cy="174" r="3" />
          <circle cx="110" cy="174" r="3" />
        </g>
      </svg>
    </div>
  );
}
