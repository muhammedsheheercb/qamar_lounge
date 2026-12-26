import fs from "node:fs";
import path from "node:path";

const EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"] as const;
const PUBLIC_DIR = path.join(process.cwd(), "public");

/** Direct mapping to Qamar Lounge's own shoot photos (unique URLs bypass stale cache). */
const SHOOT_PHOTOS: Record<string, string> = {
  "chicken-burger": "/images/qamar-shoot/DSC3424100.jpg",
  "beef-burger": "/images/qamar-shoot/DSC3424104.jpg",
  "mixed-mezze": "/images/qamar-shoot/DSC3424107.jpg",
  "chicken-shawarma-platter": "/images/qamar-shoot/DSC3424107.jpg",
  "lamb-shawarma-platter": "/images/qamar-shoot/DSC3424108.jpg",
  falafel: "/images/qamar-shoot/DSC3424111.jpg",
  "the-colada": "/images/qamar-shoot/DSC3424112.jpg",
  "al-fakher": "/images/qamar-shoot/DSC3424112.jpg",
  savacco: "/images/qamar-shoot/DSC3424112.jpg",
  "premier-frozen": "/images/qamar-shoot/DSC3424113.jpg",
  "hummus-shawarma": "/images/qamar-shoot/DSC3424114.jpg",
  mojito: "/images/qamar-shoot/DSC3424115.jpg",
  "fattoush-salad": "/images/qamar-shoot/DSC3424116.jpg",
  moutabal: "/images/qamar-shoot/DSC3424118.jpg",
};

/**
 * Optional photo slot for a dish: prefers Qamar's own shoot photos, otherwise
 * falls back to `/public/images/<slug>.(jpg|jpeg|png|webp)`.
 */
export function dishImage(slug: string): string | undefined {
  const shoot = SHOOT_PHOTOS[slug];
  if (shoot && fs.existsSync(path.join(PUBLIC_DIR, shoot))) return shoot;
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
