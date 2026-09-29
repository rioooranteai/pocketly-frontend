import { cn } from "@/lib/utils";

/**
 * Flat geometric panel for the spending-pattern card: six rounded tiles
 * of everyday small spends — a coffee seen from above, a split circle, a
 * receipt, a cup with rising steam, bars going up, a stack of coins.
 *
 * Colour comes only from black/white at low opacity over the card's own
 * fill, so every shape is a shade of that card; the one dark accent (the
 * cup) sits in the right column, away from the text. Only the steam moves.
 */
export function PatternIllustration({ className }: { className?: string }) {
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
        <rect width="64" height="64" rx="12" className="fill-white/25" />
        <rect
          x="64"
          width="64"
          height="64"
          rx="12"
          className="fill-black/[0.06]"
        />
        <rect
          y="64"
          width="64"
          height="64"
          rx="12"
          className="fill-black/[0.06]"
        />
        <rect
          x="64"
          y="64"
          width="64"
          height="64"
          rx="12"
          className="fill-white/30"
        />
        <rect
          y="128"
          width="64"
          height="64"
          rx="12"
          className="fill-white/20"
        />
        <rect
          x="64"
          y="128"
          width="64"
          height="64"
          rx="12"
          className="fill-black/[0.08]"
        />

        {/* Coffee from above */}
        <circle cx="32" cy="32" r="20" className="fill-white/60" />
        <circle cx="32" cy="32" r="13" className="fill-black/25" />
        <circle cx="28" cy="28" r="4" className="fill-white/50" />

        {/* Split circle */}
        <path d="M78 31a18 18 0 0 1 36 0Z" className="fill-black/15" />
        <path d="M78 33a18 18 0 0 0 36 0Z" className="fill-white/45" />

        {/* Receipt */}
        <rect
          x="16"
          y="76"
          width="32"
          height="40"
          rx="4"
          className="fill-white/60"
        />
        <rect
          x="22"
          y="85"
          width="20"
          height="3"
          rx="1.5"
          className="fill-black/20"
        />
        <rect
          x="22"
          y="93"
          width="14"
          height="3"
          rx="1.5"
          className="fill-black/20"
        />
        <rect
          x="22"
          y="101"
          width="18"
          height="3"
          rx="1.5"
          className="fill-black/20"
        />

        {/* Cup with steam — the dark accent */}
        <g
          className="fill-none stroke-white/70 animate-drift motion-reduce:animate-none"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <path d="M86 86q3-4 0-8t0-8" />
          <path d="M95 86q3-4 0-8t0-8" />
        </g>
        <rect
          x="78"
          y="90"
          width="28"
          height="24"
          rx="6"
          className="fill-black/80"
        />
        <circle
          cx="108"
          cy="101"
          r="6"
          strokeWidth="4"
          className="fill-none stroke-black/80"
        />
        <rect
          x="73"
          y="115"
          width="40"
          height="5"
          rx="2.5"
          className="fill-black/80"
        />

        {/* Bars going up */}
        <rect
          x="14"
          y="164"
          width="8"
          height="14"
          rx="2"
          className="fill-black/20"
        />
        <rect
          x="28"
          y="156"
          width="8"
          height="22"
          rx="2"
          className="fill-black/20"
        />
        <rect
          x="42"
          y="146"
          width="8"
          height="32"
          rx="2"
          className="fill-black/30"
        />

        {/* Coins */}
        <g className="fill-white/55 stroke-black/15" strokeWidth="1.5">
          <rect x="80" y="166" width="32" height="9" rx="4.5" />
          <rect x="80" y="157" width="32" height="9" rx="4.5" />
          <rect x="80" y="148" width="32" height="9" rx="4.5" />
        </g>
      </svg>
    </div>
  );
}
