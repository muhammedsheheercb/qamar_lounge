import fs from "node:fs";
import path from "node:path";

const EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"] as const;
const PUBLIC_DIR = path.join(process.cwd(), "public");

/**
 * Optional photo slot for a dish: drop `/public/images/<slug>.jpg` (or
 * .jpeg/.png/.webp) in place and the presentation card shows it. Pages are
 * prerendered, so rebuild or restart the server after adding photos.
 */
export function dishImage(slug: string): string | undefined {
  for (const ext of EXTENSIONS) {
    const rel = `/images/${slug}${ext}`;
    if (fs.existsSync(path.join(PUBLIC_DIR, rel))) return rel;
  }
  return undefined;
}

/** Whether a file exists under /public (e.g. a menu PDF). */
export function publicFileExists(href: string): boolean {
  return fs.existsSync(path.join(PUBLIC_DIR, href));
}
