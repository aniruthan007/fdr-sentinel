"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Rosette } from "@/components/instrument/guilloche";
import { useT } from "@/lib/display-prefs";
import { LifecycleHero } from "./lifecycle-hero";
import { Container } from "./primitives";

export function Hero() {
  const t = useT();
  const facts = [
    [t("Problem statement", "समस्या विवरण"), "SIH26265"],
    [t("Posed by", "प्रस्तुतकर्ता"), "AICTE"],
    [t("Team", "टीम"), "MAVERICKS"],
  ];
  return (
    <section className="relative overflow-hidden">
      {/* The navy field runs off the right edge of the window; below lg it becomes a full-width band. */}
      <div className="absolute inset-y-0 right-0 left-[calc(50%-1.5rem)] hidden bg-band lg:block" aria-hidden />
      <Container className="relative grid lg:grid-cols-2 lg:gap-24">
        {/* Plain server HTML: the headline is the LCP element and must not wait for JavaScript. */}
        <div className="flex flex-col justify-center py-10 sm:py-14 lg:min-h-[41rem] lg:py-12">
          <h1 className="display text-[2.5rem] text-balance sm:text-[3.5rem] xl:text-[4rem]">
            {t("Every security deposit, accounted for until it is released.", "हर सुरक्षा जमा का पूरा हिसाब, जमा से वापसी तक।")}
          </h1>
          <p className="mt-5 max-w-[34rem] text-[1.0625rem] leading-relaxed text-pretty text-muted-foreground">
            {t(
              "One portal where technical institutions submit their fixed deposit receipts and officials check them against the document, see which are about to mature, and process replacements and releases. Every action stays on record.",
              "एक ही पोर्टल, जहाँ तकनीकी संस्थान अपनी सावधि जमा रसीदें (एफडीआर) प्रस्तुत करते हैं और अधिकारी दस्तावेज़ से मिलान करते हैं, निकट परिपक्वता देखते हैं, तथा प्रतिस्थापन और वापसी की प्रक्रिया पूरी करते हैं। हर कार्रवाई दर्ज रहती है।",
            )}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button asChild className="h-12 px-6 text-base font-semibold">
              <Link href="/enter">{t("Open the portal", "पोर्टल खोलें")}</Link>
            </Button>
            <Button asChild variant="outline" className="h-12 px-6 text-base font-semibold">
              <Link href="/enter#demo-guide-section">{t("Judge walkthrough, 4 min", "निर्णायक मार्गदर्शिका, 4 मिनट")}</Link>
            </Button>
          </div>
          <dl className="mt-9 grid max-w-[34rem] grid-cols-3 border-t pt-4">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="mt-0.5 font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative -mx-4 flex flex-col justify-center bg-band px-4 py-10 sm:-mx-6 sm:px-6 lg:mx-0 lg:bg-transparent lg:px-0 lg:py-12">
          <div className="absolute top-1/2 left-1/2 hidden w-[62rem] -translate-x-[38%] -translate-y-1/2 lg:block" aria-hidden>
            <Rosette animate className="w-full text-white/[0.09]" strokeWidth={0.2} />
          </div>
          <div className="relative min-w-0">
            <LifecycleHero />
          </div>
        </div>
      </Container>
    </section>
  );
}
