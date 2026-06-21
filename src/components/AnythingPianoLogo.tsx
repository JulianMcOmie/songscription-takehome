/**
 * The "anything piano" wordmark, reproduced from playanything.com.
 *
 * It's the site's own technique: a horizontal brand gradient painted behind the
 * logo and clipped to its shape with a CSS mask (the SVG lives at
 * /public/anythingpianotext.svg). The gradient tiles seamlessly and its
 * position is animated by one full tile, which produces a continuous shimmer.
 *
 * For a plain, non-animated, self-contained version use /anythingpiano-logo.svg
 * (gradient baked into the SVG) — e.g. <img src="/anythingpiano-logo.svg" />.
 */
export default function AnythingPianoLogo({
  className,
  animate = true,
  style,
}: {
  className?: string;
  animate?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div
      aria-label="anything piano"
      role="img"
      className={className}
      style={{
        // size via className (e.g. `h-8 w-auto` for a header, `w-full
        // max-w-[620px]` for a hero); aspect-ratio derives the other dimension
        aspectRatio: "1151 / 200",
        display: "block",
        // gradient ends on the same colour it starts on, so tiling it is
        // seamless; the keyframes pan it by exactly one full tile (200%) which
        // makes the loop continuous with no snap
        backgroundImage:
          "linear-gradient(to right, #14e6be, #079ffc, #e632ff, #079ffc, #14e6be)",
        backgroundSize: "200% 100%",
        backgroundRepeat: "repeat",
        backgroundPosition: animate ? undefined : "50% 50%",
        WebkitMaskImage: "url('/anythingpianotext.svg')",
        maskImage: "url('/anythingpianotext.svg')",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "left center",
        maskPosition: "left center",
        animation: animate ? "anythingpiano-shimmer 8s linear infinite" : undefined,
        ...style,
      }}
    >
      <style>{
        "@keyframes anythingpiano-shimmer {" +
        "0% { background-position: 0% 50%; }" +
        "100% { background-position: 200% 50%; }" +
        "}"
      }</style>
    </div>
  );
}
