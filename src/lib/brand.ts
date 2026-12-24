/** Brand assets, derived from the official crest files in /public/images. */
export const BRAND = {
  /** Transparent crest, no wordmark (640×641). */
  crest: { src: "/images/qamar/crest-mark.png", width: 640, height: 641 },
  /** Crest + QAMAR / LOUNGE wordmark (640×846). */
  lockup: { src: "/images/qamar/logo-lockup.png", width: 640, height: 846 },
  /** Full lockup incl. "Food • Drinks • Shisha" (720×1025). */
  full: { src: "/images/qamar/logo-full.png", width: 720, height: 1025 },
} as const;

/** The client's own photography (crops of /public/images originals, no flyer text). */
export const OWN_PHOTOS = {
  slateCrest: {
    src: "/images/qamar/slate-crest.jpg",
    width: 1024,
    height: 1024,
    alt: "The Qamar Lounge crest embossed in gold on dark slate",
  },
  coffeePour: {
    src: "/images/qamar/coffee-pour.jpg",
    width: 820,
    height: 1000,
    alt: "Spiced coffee pouring from a black cup into a golden swirl",
  },
} as const;

/**
 * Openly licensed photography from Wikimedia Commons, cropped and given one
 * shared warm grade. Authors and licences are listed in `photo-credits.ts`
 * and shown on /credits. These are illustrative, not photos taken at Qamar.
 */
export const PHOTOS = {
  heroLoungeBackdrop: {
    src: "/images/photos/hero-lounge-backdrop.jpg",
    width: 1344,
    height: 756,
    alt: "Moody candlelit Qamar Lounge arches with warm golden lanterns and dark marble stage",
  },
  heroPlatter: {
    src: "/images/photos/hero-platter.jpg",
    width: 1344,
    height: 756,
    alt: "A guest in a gold armchair tucking into a platter of grilled meats, falafel, hummus and flatbread",
  },
  mezzeSpread: {
    src: "/images/photos/mezze-spread.jpg",
    width: 2400,
    height: 1788,
    alt: "A table set for sharing with hummus, falafel, flatbread, olives, salads and olive oil",
  },
  loungeInterior: {
    src: "/images/photos/lounge-interior.jpg",
    width: 2400,
    height: 1602,
    alt: "A warm, lantern-lit lounge with cushioned banquettes and a low table of dishes",
  },
  coffeeSet: {
    src: "/images/photos/coffee-set.jpg",
    width: 2400,
    height: 1594,
    alt: "A brass coffee pot and small cups on a tray against a terracotta backdrop",
  },
  arabicCoffee: {
    src: "/images/photos/arabic-coffee.jpg",
    width: 1600,
    height: 1600,
    alt: "A golden dallah coffee pot pouring beside a cup of Arabic coffee and dates",
  },
  shawarmaCarving: {
    src: "/images/photos/shawarma-carving.jpg",
    width: 1920,
    height: 1214,
    alt: "A chef carving shawarma from the spit",
  },
  taoukGrill: {
    src: "/images/photos/taouk-grill.jpg",
    width: 1600,
    height: 2000,
    alt: "Skewers of marinated chicken taouk over glowing charcoal",
  },
  adanaKebab: {
    src: "/images/photos/adana-kebab.jpg",
    width: 1920,
    height: 1280,
    alt: "Grilled minced-meat kebabs on flatbread with tomato, onion and chilli",
  },
  shishaBowl: {
    src: "/images/photos/shisha-bowl.jpg",
    width: 1600,
    height: 2000,
    alt: "Close-up of a polished shisha bowl and heat-management cap",
  },
} as const;
