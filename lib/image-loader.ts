"use client";

import sizes from "./image-sizes.json";

const known = sizes as Record<string, { h: string; w: number[] }>;

/** Picks a pre-made smaller copy (scripts/make-image-sizes.mjs); photos without one are served as they are. */
export default function imageLoader({ src, width }: { src: string; width: number }): string {
  const entry = known[src];
  const fit = entry?.w.find((w) => w >= width);
  return fit ? `/img/${entry.h}-${fit}.webp` : src;
}
