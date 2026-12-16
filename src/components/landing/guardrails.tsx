"use client";

import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/display-prefs";
import { Container } from "./primitives";

const DOES: [string, string][] = [
  ["Reads fields from a receipt and gives each a confidence score", "रसीद से विवरण पढ़ता है और हर एक को विश्वास-स्तर देता है"],
  ["Points to the place on the page each value came from", "पृष्ठ पर वह स्थान दिखाता है जहाँ से मान आया"],
  ["Compares the declaration, the receipt and the register", "घोषणा, रसीद और रजिस्टर की तुलना करता है"],
  ["Flags differences, shortfalls and gaps for an officer", "अंतर, कमी और खाली दिन अधिकारी के लिए चिह्नित करता है"],
];
const NEVER: [string, string][] = [
  ["Approves, rejects or releases a deposit", "जमा को स्वीकृत, अस्वीकृत या वापस नहीं करता"],
  ["Certifies that a document is genuine", "दस्तावेज़ के असली होने का प्रमाण नहीं देता"],
  ["Calls anything fraud", "किसी को धोखाधड़ी नहीं कहता"],
  ["Records a clearance or moves money", "अनापत्ति दर्ज नहीं करता, धनराशि नहीं भेजता"],
];

export function Guardrails() {
  const t = useT();
  return (
    <section id="guardrails" className="scroll-mt-16 bg-band py-14 text-band-foreground sm:py-20">
      <Container className="grid gap-10 lg:grid-cols-3 lg:gap-12">
        <div>
          <h2 className="display text-[1.75rem] text-balance sm:text-4xl">{t("AI suggests. Officers decide.", "एआई सुझाता है। अधिकारी निर्णय लेते हैं।")}</h2>
          <p className="mt-3 text-pretty text-band-muted">
            {t(
              "Every decision names a person, a reason and a reference number. In this prototype the reading of receipts is precomputed or simulated; there is no live OCR.",
              "हर निर्णय में व्यक्ति, कारण और संदर्भ संख्या दर्ज होती है। इस प्रोटोटाइप में रसीद-पठन पूर्व-गणित या कृत्रिम है; लाइव ओसीआर नहीं है।",
            )}
          </p>
        </div>
        {[
          { title: t("What it does", "यह क्या करता है"), items: DOES, Icon: Check, tint: "text-[#86d6ac]" },
          { title: t("What it never does", "यह क्या कभी नहीं करता"), items: NEVER, Icon: X, tint: "text-saffron" },
        ].map(({ title, items, Icon, tint }) => (
          <div key={title}>
            <h3 className="border-b border-band-line pb-3 text-lg font-bold">{title}</h3>
            <ul>
              {items.map(([en, hi]) => (
                <li key={en} className="flex gap-3 border-b border-band-line py-3">
                  <Icon className={cn("mt-1 size-4 shrink-0", tint)} strokeWidth={2.5} aria-hidden />
                  <span className="text-pretty">{t(en, hi)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
    </section>
  );
}
