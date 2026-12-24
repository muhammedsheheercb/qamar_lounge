import type { ReactNode } from "react";
import { AppShell, type ShellVariant } from "./app-shell";
import { BottomMenu } from "./bottom-menu";
import { Footer } from "./footer";
import { Header } from "./header";

export function SiteShell({
  variant,
  children,
}: {
  variant: ShellVariant;
  children: ReactNode;
}) {
  return (
    <AppShell variant={variant}>
      <Header />
      <main id="main">{children}</main>
      <BottomMenu />
      <Footer />
    </AppShell>
  );
}
