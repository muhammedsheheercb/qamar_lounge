/**
 * Qamar Lounge menu, transcribed from the two printed menus in /public/pdf
 * ("Food & Shisha" v9 and "Drinks & Desserts" v3). Prices are in pence.
 *
 * Dietary tags are a guide only: they are inferred from the listed
 * ingredients, not from kitchen allergen records. The allergy notice on the
 * page asks guests to confirm with staff.
 */

export type Diet = "vegetarian" | "plant-based" | "spicy";

export interface Price {
  label?: string;
  pence: number;
}

export interface MenuItem {
  name: string;
  slug: string;
  prices: Price[];
  description?: string;
  /** Flavour / origin notes shown as tags. */
  tags?: string[];
  diet?: Diet[];
  /** Flavour options (shisha, mocktails, add-ons). */
  options?: string[];
  /** Re-head price for shisha, in pence. */
  reHeadPence?: number;
  note?: string;
}

export type MenuGroup = "food" | "shisha" | "drinks" | "desserts";

export interface MenuCategory {
  id: string;
  title: string;
  group: MenuGroup;
  note?: string;
  items: MenuItem[];
}

export const MENU_GROUPS: { id: MenuGroup; label: string }[] = [
  { id: "food", label: "Food" },
  { id: "shisha", label: "Shisha" },
  { id: "drinks", label: "Drinks" },
  { id: "desserts", label: "Desserts" },
];

const p = (pence: number, label?: string): Price[] => [{ pence, label }];

export const MENU: MenuCategory[] = [
  {
    id: "cold-starters",
    title: "Cold Starters",
    group: "food",
    items: [
      {
        name: "Hummus",
        slug: "hummus",
        prices: p(599),
        description:
          "Pureed chickpeas, tahini, lemon juice, olive oil & garlic",
        tags: ["Levantine classic", "Creamy"],
        diet: ["vegetarian"],
      },
      {
        name: "Moutabal",
        slug: "moutabal",
        prices: p(599),
        description: "Smoked eggplant puree, tahini, garlic, lemon & olive oil",
        tags: ["Smoky", "Tahini"],
        diet: ["vegetarian"],
      },
      {
        name: "Stuffed Vine Leaves",
        slug: "stuffed-vine-leaves",
        prices: p(499),
        description: "Rice-stuffed grape leaves with herbs, lemon & olive oil",
        tags: ["Zesty", "Herbs"],
        diet: ["vegetarian"],
      },
      {
        name: "Fattoush Salad",
        slug: "fattoush-salad",
        prices: p(599),
        description:
          "Mixed greens, tomatoes, cucumbers, radish, sumac & toasted bread",
        tags: ["Sumac", "Fresh"],
        diet: ["vegetarian"],
      },
    ],
  },
  {
    id: "hot-starters",
    title: "Hot Starters",
    group: "food",
    items: [
      {
        name: "Lamb Kibbeh",
        slug: "lamb-kibbeh",
        prices: p(599),
        description:
          "Crispy cracked wheat shells filled with minced lamb, onions & pine nuts",
        tags: ["Levantine classic", "Crispy"],
      },
      {
        name: "Falafel",
        slug: "falafel",
        prices: p(599),
        description:
          "Deep-fried chickpea & herb patties, served with tahini sauce",
        tags: ["Herbs", "Tahini"],
        diet: ["vegetarian"],
      },
      {
        name: "Grilled Halloumi",
        slug: "grilled-halloumi",
        prices: p(599),
        description:
          "Grilled halloumi cheese slices served with fresh tomato & cucumber",
        tags: ["Chargrilled"],
        diet: ["vegetarian"],
      },
      {
        name: "Batata Harra",
        slug: "batata-harra",
        prices: p(599),
        description:
          "Spicy roasted cubed potatoes with garlic, coriander, chilli & lemon",
        tags: ["Garlic", "Coriander"],
        diet: ["vegetarian", "spicy"],
      },
      {
        name: "Cheese Rolls",
        slug: "cheese-rolls",
        prices: p(399),
        description:
          "Crispy pastry rolls filled with mixed melted cheese & herbs",
        tags: ["Crispy"],
        diet: ["vegetarian"],
      },
      {
        name: "Calamari",
        slug: "calamari",
        prices: p(699),
        description: "Lightly fried calamari rings, served with garlic mayo",
        tags: ["Seafood", "Garlic"],
      },
      {
        name: "Hummus Shawarma",
        slug: "hummus-shawarma",
        prices: p(750),
        description:
          "Creamy hummus topped with marinated chicken or spiced lamb shawarma",
        tags: ["Lamb or chicken"],
      },
      {
        name: "Mixed Mezze",
        slug: "mixed-mezze",
        prices: p(1199),
        description:
          "A selection of 5 of the starters of your choice from our menu",
        tags: ["Choose any 5", "To share"],
      },
    ],
  },
  {
    id: "qamar-crepes",
    title: "Qamar Crepes",
    group: "food",
    items: [
      {
        name: "Golden Crepe – Beef",
        slug: "golden-crepe-beef",
        prices: p(949),
        tags: ["House signature"],
      },
      {
        name: "Moonlight Crepe – Chicken",
        slug: "moonlight-crepe-chicken",
        prices: p(749),
        tags: ["House signature"],
      },
    ],
  },
  {
    id: "burgers",
    title: "Burgers",
    group: "food",
    note: "All burgers served with chips",
    items: [
      {
        name: "Beef Burger",
        slug: "beef-burger",
        prices: [
          { label: "Single", pence: 999 },
          { label: "Double", pence: 1199 },
        ],
        description:
          "100% beef patty, cheese, lettuce, tomato & house sauce, served with chips",
        tags: ["House sauce"],
      },
      {
        name: "Chicken Burger",
        slug: "chicken-burger",
        prices: [
          { label: "Single", pence: 899 },
          { label: "Double", pence: 1099 },
        ],
        description:
          "Crispy chicken breast, lettuce, tomato, mayo & pickles, served with chips",
        tags: ["Crispy"],
      },
    ],
  },
  {
    id: "main-courses",
    title: "Main Courses",
    group: "food",
    items: [
      {
        name: "Chicken Shawarma Platter",
        slug: "chicken-shawarma-platter",
        prices: p(1250),
        description:
          "Marinated chicken shawarma, served with rice or fries, salad & garlic sauce",
        tags: ["Levantine classic", "Garlic sauce"],
      },
      {
        name: "Lamb Shawarma Platter",
        slug: "lamb-shawarma-platter",
        prices: p(1399),
        description:
          "Tender spiced lamb slices, served with rice or fries, salad & garlic sauce",
        tags: ["Spiced", "Garlic sauce"],
      },
      {
        name: "Grilled Chicken Breast",
        slug: "grilled-chicken-breast",
        prices: p(1350),
        description:
          "Chargrilled marinated chicken breast, served with rice or fries & salad",
        tags: ["Chargrilled"],
      },
    ],
  },
  {
    id: "wraps",
    title: "Wraps",
    group: "food",
    note: "All wraps served with chips",
    items: [
      {
        name: "Chicken Shawarma Wrap",
        slug: "chicken-shawarma-wrap",
        prices: p(895),
        description:
          "Marinated chicken shawarma, garlic sauce, pickles & lettuce in flatbread, served with chips",
        tags: ["Flatbread"],
      },
      {
        name: "Lamb Shawarma Wrap",
        slug: "lamb-shawarma-wrap",
        prices: p(995),
        description:
          "Spiced lamb, garlic sauce, pickles, tomatoes & onions in flatbread, served with chips",
        tags: ["Flatbread", "Spiced"],
      },
      {
        name: "Chicken Taouk Wrap",
        slug: "chicken-taouk-wrap",
        prices: p(995),
        description:
          "Chargrilled marinated chicken, vegetables, coleslaw & pickles in flatbread, served with chips",
        tags: ["Chargrilled", "Flatbread"],
      },
      {
        name: "Falafel Wrap",
        slug: "falafel-wrap",
        prices: p(600),
        description:
          "Crispy falafel, garlic sauce, hummus, salad & pickles in flatbread, served with chips",
        tags: ["Flatbread"],
        diet: ["vegetarian"],
      },
      {
        name: "Falafel & Halloumi Wrap",
        slug: "falafel-halloumi-wrap",
        prices: p(650),
        description:
          "Crispy falafel, grilled halloumi, tahini sauce, salad & pickles, served with chips",
        tags: ["Tahini"],
        diet: ["vegetarian"],
      },
      {
        name: "Halloumi Wrap",
        slug: "halloumi-wrap",
        prices: p(700),
        description:
          "Grilled halloumi, hummus, tomatoes, cucumber, mint & olive oil, served with chips",
        tags: ["Mint"],
        diet: ["vegetarian"],
      },
    ],
  },
  {
    id: "sides",
    title: "Sides",
    group: "food",
    items: [
      {
        name: "French Fries",
        slug: "french-fries",
        prices: p(300),
        diet: ["vegetarian"],
      },
      {
        name: "Cheese Fries",
        slug: "cheese-fries",
        prices: p(349),
        diet: ["vegetarian"],
      },
      {
        name: "Piri Piri Fries",
        slug: "piri-piri-fries",
        prices: p(395),
        diet: ["vegetarian", "spicy"],
      },
      { name: "Vermicelli Rice", slug: "vermicelli-rice", prices: p(300) },
      {
        name: "Spicy Rice",
        slug: "spicy-rice",
        prices: p(399),
        diet: ["spicy"],
      },
    ],
  },
  {
    id: "shisha-lounge",
    title: "Shisha Lounge",
    group: "shisha",
    note: "A discretionary 10% service charge will be added to your bill.",
    items: [
      {
        name: "Al Fakher",
        slug: "al-fakher",
        prices: p(1900),
        reHeadPence: 1000,
        options: [
          "Mint",
          "Grape",
          "Apple",
          "Nakhla",
          "Kiwi",
          "Orange",
          "Peach",
          "Sweet Melon",
          "Raspberry",
          "Lemon",
          "Gum",
        ],
      },
      {
        name: "Premier Frozen",
        slug: "premier-frozen",
        prices: p(2500),
        reHeadPence: 1300,
        options: [
          "Blueberry",
          "Raspberry",
          "Lychee",
          "Apple",
          "Irn-Bru",
          "Skittles",
          "Love66",
          "Lady Killer",
          "Passion Fruit",
        ],
      },
      {
        name: "Savacco",
        slug: "savacco",
        prices: p(2700),
        reHeadPence: 1400,
        options: ["Black Mamba", "Magna Quar", "Bubble Rain"],
      },
    ],
  },
  {
    id: "ice-drinks",
    title: "Ice Drinks",
    group: "drinks",
    items: [
      { name: "Ice Latte", slug: "ice-latte", prices: p(450) },
      {
        name: "Ice Strawberry Matcha",
        slug: "ice-strawberry-matcha",
        prices: p(500),
      },
      { name: "Ice Matcha", slug: "ice-matcha", prices: p(450) },
      { name: "Ice Americano", slug: "ice-americano", prices: p(400) },
    ],
  },
  {
    id: "fresh-juices",
    title: "Fresh Juices",
    group: "drinks",
    items: [
      {
        name: "Fresh Orange Juice",
        slug: "fresh-orange-juice",
        prices: p(600),
      },
      {
        name: "Fresh Lemon & Mint",
        slug: "fresh-lemon-mint",
        prices: p(600),
      },
    ],
  },
  {
    id: "milk-shakes",
    title: "Milk Shakes",
    group: "drinks",
    items: [
      { name: "Vanilla Milkshake", slug: "vanilla-milkshake", prices: p(600) },
      {
        name: "Strawberry Milkshake",
        slug: "strawberry-milkshake",
        prices: p(600),
      },
      { name: "Dubai Milkshake", slug: "dubai-milkshake", prices: p(700) },
      { name: "Biscoff Milkshake", slug: "biscoff-milkshake", prices: p(600) },
    ],
  },
  {
    id: "smoothies",
    title: "Smoothies",
    group: "drinks",
    items: [
      {
        name: "Tropical Paradise",
        slug: "tropical-paradise",
        prices: p(700),
        description: "Mango, pineapple, banana",
      },
      {
        name: "Berry Bliss",
        slug: "berry-bliss",
        prices: p(700),
        description: "Strawberry, blueberry, raspberry",
      },
    ],
  },
  {
    id: "protein-shakes",
    title: "Protein Shakes",
    group: "drinks",
    note: "All protein powder is plant based",
    items: [
      {
        name: "Chocolate Power Shake",
        slug: "chocolate-power-shake",
        prices: p(800),
        description: "Cocoa, banana, milk, protein powder, peanut butter",
        diet: ["plant-based"],
        note: "Plant-based protein powder",
      },
    ],
  },
  {
    id: "mocktails",
    title: "Mocktails",
    group: "drinks",
    items: [
      {
        name: "The Colada",
        slug: "the-colada",
        prices: p(800),
        description: "Coconut syrup, cream & pineapple juice",
      },
      {
        name: "Mojito",
        slug: "mojito",
        prices: p(800),
        description: "Lime, sugar syrup, mint leaves & lemonade",
        options: [
          "Cassis",
          "Passion fruit",
          "Ginseng",
          "Strawberry",
          "Raspberry",
        ],
      },
      {
        name: "Frozen Daiquiri",
        slug: "frozen-daiquiri",
        prices: p(800),
        description: "Fruit, lime & fruit puree",
        options: ["Strawberry", "Raspberry", "Passion fruit"],
      },
    ],
  },
  {
    id: "soft-drinks",
    title: "Soft Drinks",
    group: "drinks",
    items: [
      { name: "Coke", slug: "coke", prices: p(300) },
      { name: "Sprite", slug: "sprite", prices: p(300) },
      { name: "Coke Zero", slug: "coke-zero", prices: p(300) },
      { name: "Red Bull", slug: "red-bull", prices: p(400) },
      { name: "Diet Coke", slug: "diet-coke", prices: p(300) },
      { name: "Still Water", slug: "still-water", prices: p(250) },
      { name: "Fanta", slug: "fanta", prices: p(300) },
      { name: "Sparkling Water", slug: "sparkling-water", prices: p(250) },
    ],
  },
  {
    id: "coffees",
    title: "Coffees",
    group: "drinks",
    items: [
      { name: "Americano", slug: "americano", prices: p(350) },
      { name: "Espresso", slug: "espresso", prices: p(300) },
      { name: "Latte", slug: "latte", prices: p(370) },
      { name: "Cappuccino", slug: "cappuccino", prices: p(370) },
      { name: "Hot Chocolate", slug: "hot-chocolate", prices: p(400) },
      { name: "Matcha Latte", slug: "matcha-latte", prices: p(400) },
    ],
  },
  {
    id: "teas",
    title: "Teas",
    group: "drinks",
    items: [
      { name: "English Breakfast", slug: "english-breakfast", prices: p(300) },
      { name: "Camomile", slug: "camomile", prices: p(300) },
      { name: "Green Tea", slug: "green-tea", prices: p(300) },
      { name: "Peppermint Tea", slug: "peppermint-tea", prices: p(300) },
      { name: "Turkish Tea", slug: "turkish-tea", prices: p(300) },
      { name: "Karak Tea", slug: "karak-tea", prices: p(300) },
      { name: "Moroccan Tea", slug: "moroccan-tea", prices: p(300) },
      {
        name: "Ginger and Lemon Tea",
        slug: "ginger-and-lemon-tea",
        prices: p(300),
      },
      {
        name: "Pot of Tea",
        slug: "pot-of-tea",
        prices: p(750),
        description: "Any flavour",
        tags: ["Serves 5"],
      },
    ],
  },
  {
    id: "add-ons",
    title: "Add-Ons",
    group: "drinks",
    items: [
      {
        name: "Syrups",
        slug: "syrups",
        prices: p(60),
        options: ["Vanilla", "Caramel", "Hazelnut"],
      },
      {
        name: "Alternative Milk",
        slug: "alternative-milk",
        prices: p(50),
        options: ["Oat", "Soya", "Coconut", "Almond"],
      },
    ],
  },
  {
    id: "desserts",
    title: "Desserts",
    group: "desserts",
    items: [
      {
        name: "Baklava",
        slug: "baklava",
        prices: p(800),
        tags: ["Levantine classic"],
      },
      { name: "Tiramisu", slug: "tiramisu", prices: p(700) },
      {
        name: "Kunafa",
        slug: "kunafa",
        prices: p(500),
        tags: ["Levantine classic"],
      },
      {
        name: "Dubai Chocolate Cake",
        slug: "dubai-chocolate-cake",
        prices: p(700),
      },
      {
        name: "Milk Cake",
        slug: "milk-cake",
        prices: p(600),
        options: ["Pistachio", "Caramel"],
      },
    ],
  },
  {
    id: "waffles-crepes",
    title: "Waffles & Crepes",
    group: "desserts",
    items: [
      { name: "Chocomania", slug: "chocomania", prices: p(800) },
      { name: "Oreo Heaven", slug: "oreo-heaven", prices: p(800) },
      { name: "Biscoff Paradise", slug: "biscoff-paradise", prices: p(800) },
      {
        name: "Banana Strawberry Forest",
        slug: "banana-strawberry-forest",
        prices: p(800),
      },
      {
        name: "Taste Of Dubai Special",
        slug: "taste-of-dubai-special",
        prices: p(800),
      },
    ],
  },
];

export const ALLERGY_NOTICE =
  "If you or a member of your party suffer from any allergens, please inform a member of staff before placing your order.";

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

export const formatPrice = (pence: number) => gbp.format(pence / 100);

export const findItem = (slug: string) =>
  MENU.flatMap((c) => c.items).find((i) => i.slug === slug);
