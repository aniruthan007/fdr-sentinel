"use client";

import { DemoGuide } from "@/components/demo/demo-guide";
import { SiteFooter } from "@/components/landing/closing";
import { Container } from "@/components/landing/primitives";
import { PublicPage } from "@/components/public-page";
import { RoleEntry } from "@/components/role-entry";
import { Brand } from "@/components/shell/brand";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { useT } from "@/lib/display-prefs";

export default function EnterPage() {
  const t = useT();
  return (
    <PublicPage>
      <header className="border-b">
        <Container className="flex h-16 items-center justify-between">
          <Brand />
          <ThemeToggle />
        </Container>
      </header>
      <main id="main" tabIndex={-1} className="outline-none">
        <Container className="py-10 sm:py-14">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="display text-4xl sm:text-5xl">{t("Choose a role", "भूमिका चुनें")}</h1>
              <p className="mt-3 text-pretty text-muted-foreground sm:text-lg">
                {t(
                  "No sign-up and no password. The roles are in the order a file moves. Switch at any time from the top bar.",
                  "न पंजीकरण, न पासवर्ड। भूमिकाएँ उसी क्रम में हैं जिसमें फ़ाइल चलती है। ऊपर की पट्टी से कभी भी बदलें।",
                )}
              </p>
            </div>
            <a href="#demo-guide-section" className="shrink-0 font-semibold text-primary underline underline-offset-4 hover:no-underline">
              {t("Judges: follow the 4-minute walkthrough", "निर्णायक: 4 मिनट की मार्गदर्शिका देखें")}
            </a>
          </div>
          <RoleEntry />
          <DemoGuide />
        </Container>
      </main>
      <SiteFooter />
    </PublicPage>
  );
}
