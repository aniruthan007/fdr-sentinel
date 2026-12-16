"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/shell/brand";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { useT } from "@/lib/display-prefs";
import { Container } from "./primitives";

export function SiteNav() {
  const t = useT();
  const links = [
    { href: "#problem", label: t("Problem", "समस्या") },
    { href: "#requirements", label: t("Requirements", "आवश्यकताएँ") },
    { href: "#evidence", label: t("Evidence", "साक्ष्य") },
    { href: "#measures", label: t("Measures", "मापदंड") },
    { href: "#architecture", label: t("Architecture", "संरचना") },
  ];
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <Container className="flex h-16 items-center gap-4">
        <Brand href="/" />
        <p className="hidden border-l pl-4 text-xs leading-snug text-muted-foreground xl:block">
          Smart India Hackathon 2026
          <br />
          SIH26265
        </p>
        <nav className="ml-auto hidden items-center lg:flex" aria-label={t("Sections", "अनुभाग")}>
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-sm px-3 py-2 text-sm font-medium outline-none hover:text-primary hover:underline hover:underline-offset-8 focus-visible:ring-2 focus-visible:ring-ring"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <ThemeToggle />
          <Button asChild className="h-10 px-4 font-semibold">
            <Link href="/enter" aria-label={t("Open the portal", "पोर्टल खोलें")}>
              <span className="sm:hidden">{t("Open", "खोलें")}</span>
              <span className="hidden sm:inline">{t("Open the portal", "पोर्टल खोलें")}</span>
            </Link>
          </Button>
        </div>
      </Container>
    </header>
  );
}
