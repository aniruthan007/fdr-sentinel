"use client";

import { RoleEntry } from "@/components/role-entry";
import { Brand } from "@/components/shell/brand";
import { useT } from "@/lib/display-prefs";
import { Container, LandingSection } from "./primitives";

export function FinalCta() {
  const t = useT();
  return (
    <LandingSection
      id="roles"
      title={t("Follow one file through five roles.", "एक फ़ाइल, पाँच भूमिकाएँ।")}
      lede={t(
        "Choose a role to open its portal. No sign-up. What you do as one role is waiting when you switch to the next.",
        "पोर्टल खोलने के लिए भूमिका चुनें। पंजीकरण नहीं। एक भूमिका में किया गया कार्य अगली भूमिका में दिखता है।",
      )}
    >
      <RoleEntry />
    </LandingSection>
  );
}

export function SiteFooter() {
  const t = useT();
  return (
    <footer className="bg-band text-band-foreground">
      <Container className="grid gap-8 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="space-y-3">
          <Brand href="/" onBand />
          <p className="text-sm text-band-muted">
            Smart India Hackathon 2026, SIH26265
            <br />
            Team MAVERICKS, Team ID SIH1277
          </p>
        </div>
        <p className="max-w-prose text-sm text-pretty text-band-muted md:justify-self-end">
          {t(
            "This is a student prototype, not an official website. It is not endorsed by or connected to AICTE, any bank or any government system. Every institution, bank, person and FDR number is fictional, and everything you do stays in this browser.",
            "यह विद्यार्थियों का प्रोटोटाइप है, आधिकारिक वेबसाइट नहीं। यह एआईसीटीई, किसी बैंक या किसी सरकारी प्रणाली से संबद्ध या समर्थित नहीं है। सभी संस्थान, बैंक, व्यक्ति और एफडीआर संख्याएँ काल्पनिक हैं, और आपका हर कार्य इसी ब्राउज़र में रहता है।",
          )}
        </p>
      </Container>
    </footer>
  );
}
