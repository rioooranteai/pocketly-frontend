import { cn } from "@/lib/utils";

/**
 * Pocketly's mark: a pocket whose mouth dips like a smile, its inside
 * showing above the front in the same colour at lower strength, a thin
 * gap between them. Drawn on
 * a 48 grid in `currentColor`, so it takes the colour of where it sits:
 * coral on light surfaces, white on a coral tile. Pair it with the
 * wordmark (APP_NAME in bold), never with a second icon.
 *
 * Decorative by default; pass `title` where the mark stands alone and
 * has to name the app.
 */
export function PocketlyMark({
  size,
  title,
  className,
}: {
  /** Pixel size; leave it out to size the mark with `className`. */
  size?: number;
  title?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      className={cn("shrink-0", className)}
    >
      {/* The inside of the pocket. Its lower edge follows the mouth's
          curve 3 units higher, leaving a gap that keeps the two parts
          apart at any size, even as a 16px favicon. */}
      <path
        opacity={0.45}
        d="M12 11a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v5.3Q24 20.7 12 16.3Z"
      />
      {/* The front, its mouth curving down to the middle. */}
      <path d="M9 18Q24 25 39 18v15c0 4.4-3.6 8-8 8H17c-4.4 0-8-3.6-8-8Z" />
    </svg>
  );
}
