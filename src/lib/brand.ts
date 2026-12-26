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
    src: "/images/qamar-shoot/DSC3424114.jpg",
    width: 1600,
    height: 2400,
    alt: "A Qamar Lounge table set for sharing with mezze, falafel, shawarma, burgers, fattoush and mocktails",
  },
  loungeInterior: {
    src: "/images/qamar-shoot/DSC3424113.jpg",
    width: 1600,
    height: 2400,
    alt: "A golden Qamar Lounge shisha with curling smoke beside hummus, falafel, burger and mocktails",
  },
  coffeeSet: {
    src: "/images/qamar-shoot/DSC3424105.jpg",
    width: 1600,
    height: 2400,
    alt: "Freshly fried crispy falafel served with tahini dip and sliced tomato",
  },
  arabicCoffee: {
    src: "/images/photos/arabic-coffee.jpg",
    width: 1600,
    height: 1600,
    alt: "A golden dallah coffee pot pouring beside a cup of Arabic coffee and dates",
  },
  shawarmaCarving: {
    src: "/images/qamar-shoot/DSC3424103.jpg",
    width: 1600,
    height: 2400,
    alt: "A server presenting a brioche chicken burger with golden fries and dips at Qamar Lounge",
  },
  taoukGrill: {
    src: "/images/qamar-shoot/DSC3424104.jpg",
    width: 1600,
    height: 2400,
    alt: "Chargrilled burger with golden fries and house sauces on a warm timber table",
  },
  adanaKebab: {
    src: "/images/qamar-shoot/DSC3424108.jpg",
    width: 1600,
    height: 2400,
    alt: "Spiced lamb shawarma platter served with vermicelli rice, fresh salad and lemon",
  },
  shishaBowl: {
    src: "/images/qamar-shoot/DSC3424112.jpg",
    width: 1600,
    height: 2400,
    alt: "Golden Qamar Lounge shisha with rising smoke alongside mezze and signature mocktails",
  },
} as const;
