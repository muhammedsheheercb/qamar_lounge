import type { Metadata } from "next";
import { Link } from "next-view-transitions";
import { BurgerAnatomy } from "@/components/home/burger-anatomy";
import { Celebrations } from "@/components/home/celebrations";
import { CoffeeCircle } from "@/components/home/coffee-circle";
import { FindUs } from "@/components/home/find-us";
import { GreatestHits } from "@/components/home/greatest-hits";
import { LoungeBand } from "@/components/home/lounge-band";
import { MadeForFriendsScene } from "@/components/home/made-for-friends-scene";
import { MenuGroups } from "@/components/home/menu-groups";
import { type Plate, PlatesEffects } from "@/components/home/plates-effects";
import { RedRecord } from "@/components/home/red-record";
import { ShishaLounge } from "@/components/home/shisha-lounge";
import { SiteShell } from "@/components/layout/site-shell";
import { TextClipReveal } from "@/components/motion/text-clip-reveal";
import { Hero, HeroLoader } from "@/components/shared/hero";
import { PHOTOS } from "@/lib/brand";
import { dishImage } from "@/lib/dish-image";
import { findItem, formatPrice } from "@/lib/menu-data";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: {
    absolute: "Qamar Lounge — Lebanese Food, Drinks & Shisha, Colindale",
  },
};

const PLATE_DEFS: Omit<Plate, "name" | "image">[] = [
  { text: "Mixed\nmezze", pattern: "outline_fill", slug: "mixed-mezze" },
  {
    text: "Lamb\nshawarma",
    pattern: "outline_fill",
    slug: "lamb-shawarma-platter",
  },
  { text: "Hummus", pattern: "fill_outline", slug: "hummus" },
  { text: "Falafel", pattern: "fill_outline", slug: "falafel" },
  { text: "Lamb\nkibbeh", pattern: "outline_fill", slug: "lamb-kibbeh" },
  { text: "Kunafa", pattern: "fill_outline", slug: "kunafa" },
];

const PLATES: Plate[] = PLATE_DEFS.map((p) => ({
  ...p,
  name: findItem(p.slug)?.name ?? p.slug,
  image: dishImage(p.slug),
}));

export default function HomePage() {
  return (
    <SiteShell variant="home">
      <HeroLoader />
      <Hero
        primary="Qamar"
        secondary="Lounge"
        title="Qamar Lounge — Lebanese food, drinks and shisha in Colindale, London"
        image={PHOTOS.heroPlatter}
        imageClassName="object-[52%_50%]"
      />
      <section className="overflow-hidden">
        <div className="container grid text-center">
          <div className="col-span-10 col-start-2 md:col-span-6 md:col-start-4 xl:col-span-6 xl:col-start-4">
            <MadeForFriendsScene />
          </div>
          <TextClipReveal
            className="display-3 col-span-12 mt-12 text-olive lg:col-span-10 lg:col-start-2 xl:col-span-8 xl:col-start-3"
            text="Where flavours meet relaxation."
          />
          <div className="h5 col-span-12 mt-6 text-ink-soft md:col-span-10 md:col-start-2 lg:col-span-8 lg:col-start-3 xl:col-span-6 xl:col-start-4 xl:mt-12">
            <p>
              Lebanese mezze and grills, fresh drinks, coffee &amp; tea,
              desserts and shisha — all under one roof on Charcot Road. Pull up
              a chair, share a plate and stay a while.
            </p>
          </div>
        </div>
      </section>
      <div id="plates-scene-section" className="overflow-y-visible">
        <section className="apply-pb block-plates relative overflow-x-clip pt-20 lg:pt-8 xl:pt-0">
          <h2 className="sr-only">Signature plates</h2>
          <PlatesEffects plates={PLATES} />
          <div className="mt-8 text-center md:mt-0">
            <Link
              href={ROUTES.menu}
              className="btn btn-primary btn-icon md:mt-0"
            >
              See our full menu
            </Link>
          </div>
        </section>
      </div>
      <BurgerAnatomy
        price={formatPrice(findItem("beef-burger")?.prices[0].pence ?? 999)}
      />
      <GreatestHits />
      <LoungeBand />
      <RedRecord />
      <CoffeeCircle />
      <ShishaLounge />
      <MenuGroups />
      <Celebrations className="mt-2" />
      <FindUs />
    </SiteShell>
  );
}
