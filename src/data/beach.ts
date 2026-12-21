// Keep the preload and the visible image on the exact same responsive candidate.
export const beachSizes = "(max-width: 760px) 148vw, 100vw";
export const beachSrcset = (kind: "pixel" | "real", format: "avif" | "webp") =>
  [768, 1088, 1440, 1672].map(width => {
    const path = width === 1672 && format === "webp"
      ? `/coast/${kind}-palm.webp`
      : `/responsive/${kind}-palm-${width}.${format}`;
    return `${path} ${width}w`;
  }).join(", ");
