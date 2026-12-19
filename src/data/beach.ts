// Keep the preload and the visible image on the exact same responsive candidate.
export const beachSizes = "(max-width: 760px) 148vw, 100vw";
export const beachSrcset = (kind: "pixel" | "real") =>
  `/responsive/${kind}-palm-768.webp 768w, /responsive/${kind}-palm-1088.webp 1088w, /responsive/${kind}-palm-1440.webp 1440w, /coast/${kind}-palm.webp 1672w`;
