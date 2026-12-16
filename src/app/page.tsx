import { Architecture } from "@/components/landing/architecture";
import { FinalCta, SiteFooter } from "@/components/landing/closing";
import { Evidence } from "@/components/landing/evidence";
import { Guardrails } from "@/components/landing/guardrails";
import { Hero } from "@/components/landing/hero";
import { Measures } from "@/components/landing/measures";
import { Problem } from "@/components/landing/problem";
import { RegisterStrip } from "@/components/landing/register-strip";
import { Requirements } from "@/components/landing/requirements";
import { SiteNav } from "@/components/landing/site-nav";
import { PublicPage } from "@/components/public-page";

/** Showcase landing page: the judge's first ten seconds (CLAUDE.md §1, §5). */
export default function Home() {
  return (
    <PublicPage>
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <RegisterStrip />
        <Problem />
        <Requirements />
        <Evidence />
        <Guardrails />
        <Measures />
        <Architecture />
        <FinalCta />
      </main>
      <SiteFooter />
    </PublicPage>
  );
}
