import type { Metadata } from "next";
import Image from "next/image";
import { SiteShell } from "@/components/layout/site-shell";
import { PHOTO_CREDITS } from "@/lib/photo-credits";

export const metadata: Metadata = {
  title: "Photo credits",
  description:
    "Credits and licences for the openly licensed photography used on the Qamar Lounge website.",
};

export default function CreditsPage() {
  return (
    <SiteShell variant="plain">
      <section className="apply-pb pt-12">
        <div className="container grid">
          <div className="col-span-12 lg:col-span-10 lg:col-start-2">
            <h1 className="display-3 text-olive">Photo credits</h1>
            <p className="mt-6 max-w-3xl text-ink-soft">
              Food and lounge photography on this site is openly licensed work
              from Wikimedia Commons, used to illustrate the kind of dishes we
              serve; it was not taken at Qamar Lounge. Each photo has been
              cropped, resized and colour-graded. Adaptations of CC BY-SA works
              are shared under the same licence. The crest and coffee artwork
              are Qamar Lounge&apos;s own.
            </p>
            <ul className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-2">
              {PHOTO_CREDITS.map((c) => (
                <li
                  key={c.file}
                  className="hairline flex gap-4 rounded-xl bg-card p-3"
                >
                  <span className="relative block h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-sand">
                    <Image
                      src={c.file}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0 text-sm">
                    <a
                      href={c.source}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-ink underline decoration-gold/50 underline-offset-4 hover:text-olive"
                    >
                      {c.title}
                    </a>
                    <span className="mt-1 block text-ink-soft">
                      by {c.author}
                    </span>
                    <a
                      href={c.licenseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-olive underline underline-offset-4"
                    >
                      {c.license}
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
