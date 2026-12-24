import { Link } from "next-view-transitions";
import { Logo } from "@/components/shared/logo";
import { MAPS, ROUTES, SITE } from "@/lib/routes";

const EXPLORE = [
  { label: "Home", href: ROUTES.home },
  { label: "Menu", href: ROUTES.menu },
  { label: "Contact", href: ROUTES.contact },
];

export function Footer() {
  const { street, area, city, postcode } = SITE.address;
  return (
    <footer className="scheme-olive border-t border-gold/30 bg-paper text-ink">
      <div className="container pt-16 md:pt-24 xl:pt-28">
        <div className="relative grid">
          <div className="col-span-12 h-auto justify-self-center md:justify-self-start xl:col-span-3 xl:col-start-1">
            <Link href={ROUTES.home} aria-label="Qamar Lounge home">
              <Logo variant="full" className="w-36 xl:w-44" sizes="176px" />
            </Link>
          </div>
          <div className="col-span-12 mt-20 grid md:col-span-12 md:mt-16 md:mb-0 md:items-start xl:col-span-8 xl:col-start-5 xl:row-start-1 xl:mt-0">
            <div className="col-span-6 md:col-span-4">
              <h3 className="h5 pb-2 text-olive md:pb-4">Visit</h3>
              <address className="flex flex-col gap-3 text-ink-soft not-italic md:gap-4 md:text-md">
                <span className="leading-none">{street}</span>
                <span className="leading-none">
                  {area}, {city}
                </span>
                <span className="leading-none">{postcode}</span>
              </address>
              <a
                href={MAPS.directions}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block leading-none text-ink underline decoration-gold/40 underline-offset-4 transition-colors hover:text-olive md:text-md"
              >
                Get directions
              </a>
            </div>
            <div className="col-span-6 md:col-span-4">
              <h3 className="h5 pb-2 text-olive md:pb-4">Explore</h3>
              <ul className="flex flex-col gap-3 md:gap-4">
                {EXPLORE.map((l) => (
                  <li key={l.href} className="leading-none md:text-md">
                    <Link
                      className="transition-colors duration-200 hover:text-olive"
                      href={l.href}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-12 mt-20 md:col-span-4 md:mt-0">
              <h3 className="h5 pb-2 text-olive md:pb-4">Say hello</h3>
              <a
                className="break-all leading-none transition-colors hover:text-olive md:text-md"
                href={`mailto:${SITE.email}`}
              >
                {SITE.email}
              </a>
              <p className="mt-4 text-ink-soft md:text-md">{SITE.tagline}</p>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-gold/20 pt-10 pb-28 md:mt-28 md:flex-row md:justify-between md:py-6 md:pb-6">
          <p className="text-base text-ink/70">
            © {SITE.name} · {street}, {area}, {city} {postcode}
          </p>
          <p className="text-base text-ink/70">
            Please tell us about any allergies before ordering. ·{" "}
            <Link
              href={ROUTES.credits}
              className="underline decoration-gold/50 underline-offset-4 hover:text-ink"
            >
              Photo credits
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
