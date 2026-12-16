"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ROLE_LABELS } from "@/lib/authz";
import { useT } from "@/lib/display-prefs";
import { demoUser } from "@/data/people";
import { useDemoStore } from "@/store/demo-store";
import { LandingSection } from "./primitives";

interface Row {
  ask: string;
  askHi: string;
  built: string;
  builtHi: string;
  open: string;
  openHi: string;
  user: string;
  href: string;
}

/** The ten capabilities listed in SIH26265, in its order. Each `href` is a page that role may open. */
const ROWS: Row[] = [
  { ask: "Centralized repository", askHi: "केंद्रीकृत भंडार", built: "One register of every obligation and the FDRs, bank guarantees and transfers that secure it.", builtHi: "हर दायित्व और उसकी एफडीआर, बैंक गारंटी व अंतरण का एक रजिस्टर।", open: "Instruments", openHi: "जमा साधन", user: "u-po", href: "/official/instruments" },
  { ask: "Digital document management", askHi: "डिजिटल दस्तावेज़ प्रबंधन", built: "Receipts, affidavits and approval letters by version. A new upload never removes the old one.", builtHi: "रसीद, शपथपत्र व अनुमोदन पत्र संस्करण सहित। नया अपलोड पुराने को नहीं हटाता।", open: "Documents", openHi: "दस्तावेज़", user: "u-owner", href: "/institution/documents" },
  { ask: "Verification and discrepancy detection", askHi: "सत्यापन व विसंगति पहचान", built: "Declared, receipt and register values side by side, with the source marked on the page.", builtHi: "घोषित, रसीद व रजिस्टर के मान साथ-साथ, पृष्ठ पर स्रोत चिह्नित।", open: "A case with a mismatch", openHi: "अंतर वाला प्रकरण", user: "u-po", href: "/official/cases/vc-01" },
  { ask: "Validity and maturity tracking", askHi: "वैधता व परिपक्वता निगरानी", built: "The next 90 days of maturities on a calendar, and everything already overdue.", builtHi: "अगले 90 दिनों की परिपक्वताएँ कैलेंडर पर, और जो अतिदेय हैं।", open: "Maturity radar", openHi: "परिपक्वता रडार", user: "u-po", href: "/official/maturity" },
  { ask: "Renewal and replacement monitoring", askHi: "नवीनीकरण व प्रतिस्थापन निगरानी", built: "Shortfall, uncovered days and missing evidence worked out before a replacement is filed.", builtHi: "प्रतिस्थापन दर्ज होने से पहले कमी, खाली दिन व अनुपलब्ध साक्ष्य की गणना।", open: "Renewals", openHi: "नवीनीकरण", user: "u-owner", href: "/institution/renewals" },
  { ask: "Release and refund workflow", askHi: "वापसी कार्यप्रवाह", built: "Clause 6.46 documents, then each clearance, then the NOC, then one authorised decision.", builtHi: "खंड 6.46 के दस्तावेज़, फिर हर अनापत्ति, फिर एनओसी, फिर एक अधिकृत निर्णय।", open: "A release in progress", openHi: "जारी वापसी प्रकरण", user: "u-po", href: "/official/releases/rr-01" },
  { ask: "Alerts and escalation", askHi: "सूचना व एस्केलेशन", built: "Maturity reminders, correction requests and overdue deposits sent to the role that must act.", builtHi: "परिपक्वता स्मरण, सुधार अनुरोध व अतिदेय जमा की सूचना संबंधित भूमिका को।", open: "Officer notifications", openHi: "अधिकारी सूचनाएँ", user: "u-po", href: "/official/notifications" },
  { ask: "Dashboards and reports", askHi: "डैशबोर्ड व रिपोर्ट", built: "Active, expiring, matured, renewed, released and pending, with CSV export.", builtHi: "सक्रिय, समाप्ति निकट, परिपक्व, नवीनीकृत, वापस व लंबित; CSV निर्यात सहित।", open: "Reports", openHi: "रिपोर्ट", user: "u-aud", href: "/official/reports" },
  { ask: "Audit trail and access control", askHi: "ऑडिट ट्रेल व अभिगम नियंत्रण", built: "Each role can do only its own actions, and every action is sealed into a hash chain.", builtHi: "हर भूमिका केवल अपने कार्य कर सकती है, और हर कार्य हैश-शृंखला में दर्ज होता है।", open: "Audit log", openHi: "ऑडिट लॉग", user: "u-aud", href: "/official/audit" },
  { ask: "Integration and data security", askHi: "एकीकरण व डेटा सुरक्षा", built: "Designed, not connected. Bank, PGRC and Vigilance replies are simulated and labelled so.", builtHi: "रूपरेखा तैयार, जुड़ा नहीं। बैंक, पीजीआरसी व सतर्कता के उत्तर कृत्रिम हैं और वैसे ही चिह्नित हैं।", open: "Architecture", openHi: "संरचना", user: "", href: "#architecture" },
];

export function Requirements() {
  const t = useT();
  const router = useRouter();
  const enterAs = useDemoStore((s) => s.enterAs);
  const ready = useDemoStore((s) => s.status === "ready");

  function open(r: Row) {
    if (r.href.startsWith("#")) {
      document.querySelector(r.href)?.scrollIntoView();
      return;
    }
    if (enterAs(r.user)) router.push(r.href);
  }

  return (
    <LandingSection
      id="requirements"
      className="bg-canvas"
      title={t("What SIH26265 asks for, and where to see it.", "SIH26265 क्या माँगता है, और यहाँ कहाँ देखें।")}
      lede={t(
        "Ten capabilities, in the order the problem statement lists them. Each link opens the working screen in the right role.",
        "दस क्षमताएँ, समस्या विवरण के क्रम में। हर लिंक सही भूमिका में चालू स्क्रीन खोलता है।",
      )}
    >
      <ol className="border-t-2 border-band bg-card dark:border-border">
        {ROWS.map((r, i) => {
          const user = demoUser(r.user);
          return (
            <li key={r.ask} className="border-x border-b">
              <button
                type="button"
                disabled={!ready}
                onClick={() => open(r)}
                className="group grid w-full grid-cols-[2rem_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1 px-4 py-4 text-left transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-wait lg:grid-cols-[2rem_17rem_minmax(0,1fr)_15rem] lg:gap-x-6"
              >
                <span className="font-display text-lg font-bold text-muted-foreground tabular">{i + 1}</span>
                <span className="font-semibold">{t(r.ask, r.askHi)}</span>
                <span className="col-start-2 text-pretty text-muted-foreground lg:col-start-auto">{t(r.built, r.builtHi)}</span>
                <span className="col-start-2 lg:col-start-auto">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-primary group-hover:underline group-hover:underline-offset-4">
                    {t(r.open, r.openHi)}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {user ? t(`Opens as ${ROLE_LABELS[user.role]}`, `${ROLE_LABELS[user.role]} के रूप में`) : t("On this page", "इसी पृष्ठ पर")}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </LandingSection>
  );
}
