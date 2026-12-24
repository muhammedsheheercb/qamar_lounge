import type { Metadata } from "next";
import { Link } from "next-view-transitions";
import { SiteShell } from "@/components/layout/site-shell";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <SiteShell variant="plain">
      <section className="apply-py">
        <div className="container grid text-center">
          <div className="col-span-12 lg:col-span-8 lg:col-start-3">
            <p className="h5 text-ink-soft">404</p>
            <h1 className="display-3 mt-6 text-olive">Page not found</h1>
            <p className="mt-6 text-ink-soft md:mt-8">
              This page has drifted off like shisha smoke. Let us take you back
              to the lounge.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              <Link href={ROUTES.home} className="btn btn-primary btn-icon">
                Back to home
              </Link>
              <Link href={ROUTES.menu} className="btn btn-outline-light">
                View the menu
              </Link>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
