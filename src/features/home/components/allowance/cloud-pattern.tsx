/**
 * Clouds behind the allowance banner, echoing the sign-in artwork.
 * Decoration only: every shape is white at low opacity, so the text keeps
 * its contrast on all three status fills.
 */
export function CloudPattern() {
  return (
    <svg
      aria-hidden="true"
      width="100%"
      height="100%"
      viewBox="0 0 736 320"
      preserveAspectRatio="xMaxYMax slice"
      className="pointer-events-none absolute inset-0 fill-white"
    >
      <g opacity="0.07">
        <circle cx="610" cy="200" r="70" />
        <circle cx="690" cy="170" r="62" />
        <circle cx="540" cy="230" r="48" />
        <circle cx="740" cy="215" r="52" />
      </g>
      <g opacity="0.14">
        <circle cx="500" cy="330" r="62" />
        <circle cx="580" cy="285" r="78" />
        <circle cx="675" cy="265" r="88" />
        <circle cx="760" cy="300" r="70" />
        <circle cx="430" cy="352" r="48" />
      </g>
      <g opacity="0.2">
        <circle cx="330" cy="56" r="14" />
        <circle cx="352" cy="44" r="21" />
        <circle cx="376" cy="54" r="15" />
        <rect x="330" y="54" width="46" height="16" rx="8" />
      </g>
      <g opacity="0.12">
        <circle cx="470" cy="50" r="9" />
        <circle cx="484" cy="43" r="12" />
        <circle cx="498" cy="50" r="9" />
        <rect x="470" y="50" width="28" height="9" rx="4.5" />
      </g>
      <g opacity="0.06">
        <circle cx="60" cy="340" r="56" />
        <circle cx="140" cy="330" r="44" />
      </g>
    </svg>
  );
}
