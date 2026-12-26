/** Local routes: home, menu and contact, plus the photo credits page. */
export const ROUTES = {
  home: "/",
  menu: "/menu",
  contact: "/contact",
  credits: "/credits",
} as const;

export const SITE = {
  name: "Qamar Lounge",
  tagline: "Food • Drinks • Shisha",
  email: "info@qamarlounge.co.uk",
  address: {
    street: "2 Charcot Road",
    area: "Colindale",
    city: "London",
    postcode: "NW9 5WU",
  },
} as const;

export const ADDRESS_LINE = `${SITE.address.street}, ${SITE.address.area}, ${SITE.address.city}, ${SITE.address.postcode}`;

const mapsQuery = encodeURIComponent(`${SITE.name}, ${ADDRESS_LINE}`);

export const MAPS = {
  /** Opens Google Maps with directions to the lounge. */
  directions: `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`,
  /** Keyless Google Maps embed. */
  embed: `https://www.google.com/maps?q=${mapsQuery}&output=embed`,
} as const;

/** The two printable menus, served from /public/pdf. */
export const MENU_PDFS = [
  {
    label: "Food & Shisha",
    href: "/pdf/Qamar_Lounge_Food_And_Shisha_Menu_Final_A4-v9.pdf",
  },
  {
    label: "Drinks & Desserts",
    href: "/pdf/Qamar_Lounge_Drinks_And_Desserts_2Pages_A4-v3.pdf",
  },
] as const;
