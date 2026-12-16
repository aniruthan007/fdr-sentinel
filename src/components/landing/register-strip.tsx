"use client";

import { RegisterBar } from "@/components/instrument/register-bar";
import { useT } from "@/lib/display-prefs";
import { useDemoStore } from "@/store/demo-store";
import { useToday } from "@/store/hooks";
import { Container } from "./primitives";

/** The same register the portals use, so anything done in the demo changes these counts. */
export function RegisterStrip() {
  const t = useT();
  const data = useDemoStore((s) => (s.status === "ready" ? s.data : null));
  const today = useToday();
  return (
    <section className="border-t py-10" aria-labelledby="register-now">
      <Container>
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 id="register-now" className="text-lg font-bold">
            {t("The demo register right now", "डेमो रजिस्टर की वर्तमान स्थिति")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {data
              ? t(
                  `${data.instruments.length} deposits from ${data.institutions.length} fictional institutions`,
                  `${data.institutions.length} काल्पनिक संस्थानों की ${data.instruments.length} जमाएँ`,
                )
              : t("Loading the synthetic records", "कृत्रिम अभिलेख लोड हो रहे हैं")}
          </p>
        </div>
        <RegisterBar instruments={data?.instruments ?? null} today={today} />
      </Container>
    </section>
  );
}
