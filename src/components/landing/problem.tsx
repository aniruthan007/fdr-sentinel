"use client";

import { CoverGapChart } from "@/components/instrument/cover-gap-chart";
import { useT } from "@/lib/display-prefs";
import { LandingSection, Reveal } from "./primitives";

export function Problem() {
  const t = useT();
  return (
    <LandingSection
      id="problem"
      title={t("The risk is in the replacement.", "जोखिम प्रतिस्थापन में है।")}
      lede={t(
        "An FDR matures, but the obligation it secures continues. Each time a new FDR takes its place, the amount can drop and days can go uncovered.",
        "एफडीआर परिपक्व हो जाती है, पर जिस दायित्व की वह प्रतिभूति है वह जारी रहता है। हर बार नई एफडीआर आने पर राशि घट सकती है और कुछ दिन बिना प्रतिभूति के रह सकते हैं।",
      )}
    >
      <div className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-16">
        <Reveal>
          <CoverGapChart />
        </Reveal>
        <div className="lg:border-l lg:pl-10">
          <h3 className="text-lg font-bold">{t("Why it goes unnoticed", "यह नज़र से क्यों छूटता है")}</h3>
          <p className="mt-2 text-muted-foreground">
            {t(
              "When deposit records are handled apart from the process that depends on them:",
              "जब जमा के अभिलेख उस प्रक्रिया से अलग रखे जाते हैं जो उन पर निर्भर है:",
            )}
          </p>
          <ul className="mt-5 divide-y border-y">
            {[
              t("An officer has to find and open each receipt to check an amount.", "राशि जाँचने के लिए अधिकारी को हर रसीद खोजकर खोलनी पड़ती है।"),
              t("A maturity date can pass before anyone acts on it.", "कार्रवाई से पहले ही परिपक्वता तिथि निकल सकती है।"),
              t("A new FDR can overwrite the old one, and the history is lost.", "नई एफडीआर पुरानी को मिटा सकती है और इतिहास खो जाता है।"),
              t("It is hard to say which cell a release is waiting for.", "यह बताना कठिन है कि वापसी किस प्रकोष्ठ पर रुकी है।"),
            ].map((x) => (
              <li key={x} className="py-3 text-pretty">
                {x}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </LandingSection>
  );
}
