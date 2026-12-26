# Qamar Lounge

Website for Qamar Lounge — Food • Drinks • Shisha — 2 Charcot Road, Colindale, London NW9 5WU.

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Biome · Lenis · Framer Motion · AutoAnimate · React Hook Form + Zod · three.js.

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build && pnpm start
pnpm lint         # biome check
```

## Pages

- `/` — home
- `/menu` — full menu from `src/lib/menu-data.ts`, plus the printable PDFs in `public/pdf/`
- `/contact` — email, address and map, and the lounge & dining inquiry form
- `/credits` — authors and licences for the openly licensed photography

## Inquiry delivery

The inquiry form posts to a Server Action (`src/app/contact/actions.ts`), which validates the input again on the server.
Set `INQUIRY_WEBHOOK_URL` to an endpoint that forwards inquiries to the lounge inbox (for example a Zapier, Make or Formspree webhook), and each inquiry is POSTed there as JSON.
Without it, the form offers guests a pre-filled email to `info@qamarlounge.co.uk` instead.

## Theme

Colour tokens live in `src/app/globals.css` (`@theme`): ivory/cream surfaces, charcoal text, olive actions, terracotta highlights and muted-gold detail.
Add the `scheme-olive` class to a section to flip the same tokens to the deep-olive variant (used by the shisha section and the footer).

## Dish photos

Every dish, drink, dessert and shisha card has a photo slot. Add `public/images/<slug>.jpg` (`.jpeg`, `.png` and `.webp` also work), then rebuild or restart.
The slugs are in `src/lib/menu-data.ts`, for example `public/images/mixed-mezze.jpg`.

The home page plates and dish list use these photos; the menu page is text only.
Thirteen dishes currently use openly licensed Wikimedia Commons photos (as do the section photos in `public/images/photos/`).
They are illustrative, not photos of Qamar's own food: replace them with your own photography when you have it, and remove the matching entry from `src/lib/photo-credits.ts`.

## Videos

The two cards in the "No alcohol. All flavour." section play `public/videos/shisha-smoke` and `public/videos/shisha-citrus`.
Each clip has a VP9 `.webm`, an H.264 `.mp4` fallback and a `-poster.jpg` still: 576×1024, 25 fps, no sound, under 1.2 MB each.
They play only while on screen and stay on the poster for visitors who prefer reduced motion.
The original 4K files in `public/videos/` are not used by the site; delete them before deploying to keep the build small.

## Baklava anatomy (3D)

"Built layer by layer" (`src/components/home/baklava-anatomy.tsx` and `src/lib/webgl/baklava-scene.ts`) is a pinned, scroll-driven section.
As visitors scroll, a piece of baklava, built procedurally in three.js, comes apart layer by layer: filo, nut filling, more filo, syrup and pistachio. It then goes back together.
The step texts live in `STEPS` in the component.
`public/images/photos/baklava-render.png` is a still render of the model. It shows while the scene loads and stays visible if WebGL is unavailable.

The numbered dish list after it ("Shared. Properly shared.") is set in `HITS` in `src/components/home/greatest-hits.tsx`.

## 3D shisha

`src/lib/webgl/shisha-scene.ts` builds the model procedurally with three.js (no model file to download), and `src/components/shisha/shisha-3d.tsx` loads it only when the section nears the viewport.
`public/images/photos/shisha-render.png` is a still render of the same model. It shows while the scene loads and stays visible if WebGL is unavailable.

## Brand assets

`public/images/qamar/` holds the crest cut-outs and photo crops made from the originals in `public/images/`.
