import type { Metadata } from "next";
import { CopyEmail } from "@/components/contact/copy-email";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { FindUs } from "@/components/home/find-us";
import { SiteShell } from "@/components/layout/site-shell";
import { MAPS, SITE } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Qamar Lounge, 2 Charcot Road, Colindale, London NW9 5WU — lounge and dining inquiries, directions and email.",
};

export default function ContactPage() {
  const { street, area, city, postcode } = SITE.address;
  return (
    <SiteShell variant="plain">
      <section className="mx-2 mb-2">
        <div className="relative">
          <div className="hairline absolute top-0 right-0 bottom-0 hidden h-full w-[calc(50%-.25rem)] rounded-2xl bg-cream pattern-star xl:block" />
          <div className="container grid pt-12 xl:pb-14">
            <div
              id="inquiry"
              className="col-span-12 mb-16 scroll-mt-28 xl:col-span-6 xl:mb-0"
            >
              <h1 className="display-3 mb-4 text-olive xl:mb-8">Say hello</h1>
              <p className="mb-8 max-w-xl text-ink-soft xl:mb-10">
                Planning dinner, a shisha evening or a celebration? Tell us when
                and how many, and we’ll take it from there.
              </p>
              <InquiryForm />
            </div>
            <div className="relative isolate col-span-12 py-12 md:py-16 xl:col-span-5 xl:col-start-8 xl:py-0">
              <div className="hairline absolute top-0 left-1/2 -z-10 h-full w-[calc(100vw-1rem)] -translate-x-1/2 rounded-xl bg-cream pattern-star xl:hidden" />
              <h2 className="display-3 text-olive-deep">Visit the lounge</h2>
              <div className="mt-2 grid">
                <div className="col-span-12 md:col-span-6 xl:col-span-12">
                  <p className="h5 mt-8 text-olive xl:mt-10">Email</p>
                  <a
                    className="mt-1 block break-all text-lg text-ink underline decoration-gold/40 underline-offset-4 transition-colors hover:text-olive xl:mt-2"
                    href={`mailto:${SITE.email}`}
                  >
                    {SITE.email}
                  </a>
                  <CopyEmail className="mt-4" />
                </div>
                <div className="col-span-12 md:col-span-6 xl:col-span-12">
                  <p className="h5 mt-8 text-olive xl:mt-10">Address</p>
                  <address className="mt-1 text-lg text-ink not-italic xl:mt-2">
                    <p>{SITE.name}</p>
                    <p>{street}</p>
                    <p>
                      {area}, {city}
                    </p>
                    <p>{postcode}</p>
                  </address>
                  <a
                    className="btn btn-light btn-icon mt-4"
                    href={MAPS.directions}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get directions
                  </a>
                </div>
                <div className="col-span-12">
                  <p className="h5 mt-10 text-olive">Good to know</p>
                  <ul className="mt-2 flex flex-col gap-2 text-ink-soft">
                    <li>✦ {SITE.tagline} — no alcohol is served.</li>
                    <li>
                      ✦ Please tell us about any allergies before ordering.
                    </li>
                    <li>
                      ✦ A discretionary 10% service charge will be added to your
                      bill.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <FindUs />
    </SiteShell>
  );
}
