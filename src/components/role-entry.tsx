"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { portalFor, ROLE_LABELS } from "@/lib/authz";
import { useT } from "@/lib/display-prefs";
import { flaggedInstrumentIds } from "@/lib/selectors";
import { instrumentDisplayStatus } from "@/lib/status";
import { DEMO_USERS, ENTRY_ROLES } from "@/data/people";
import type { DemoData } from "@/data/seed";
import { useDemoStore } from "@/store/demo-store";
import { useToday } from "@/store/hooks";
import type { Role } from "@/types";

const COPY: Partial<Record<Role, { hi: string; verb: string; verbHi: string; blurb: string; blurbHi: string }>> = {
  institution_owner: { hi: "संस्थान प्रमुख", verb: "Submits", verbHi: "प्रस्तुति", blurb: "Files FDRs, replacements and release requests for one institution.", blurbHi: "एक संस्थान की एफडीआर, प्रतिस्थापन व वापसी अनुरोध दर्ज करना।" },
  processing_officer: { hi: "प्रसंस्करण अधिकारी", verb: "Checks", verbHi: "जाँच", blurb: "Compares the evidence, asks for corrections and prepares the case.", blurbHi: "साक्ष्य का मिलान, सुधार का अनुरोध और प्रकरण की तैयारी।" },
  clearance_officer: { hi: "अनापत्ति अधिकारी", verb: "Clears", verbHi: "अनापत्ति", blurb: "Records PGRC, Vigilance and other clearances (simulated sources).", blurbHi: "पीजीआरसी, सतर्कता व अन्य अनापत्तियाँ दर्ज करना (कृत्रिम स्रोत)।" },
  approver: { hi: "अनुमोदक", verb: "Decides", verbHi: "निर्णय", blurb: "Records the decision, with a reason and a reference number.", blurbHi: "कारण व संदर्भ संख्या सहित निर्णय दर्ज करना।" },
  auditor: { hi: "लेखा परीक्षक", verb: "Examines", verbHi: "परीक्षण", blurb: "Reads every record and tests the audit chain. Changes nothing.", blurbHi: "हर अभिलेख देखना और ऑडिट शृंखला जाँचना। कोई बदलाव नहीं।" },
};

/** What is waiting for each role right now, from the live demo records. */
function waitingFor(role: Role, d: DemoData, today: string): [string, string] {
  const s = (n: number) => (n === 1 ? "" : "s");
  switch (role) {
    case "institution_owner": {
      const mine = d.instruments.filter((i) => i.institutionId === "inst-kit");
      const flagged = flaggedInstrumentIds(d);
      const issues = mine.filter((i) => flagged.has(i.id)).length;
      const maturing = mine.filter((i) => instrumentDisplayStatus(i, today) === "near_maturity").length;
      return [`${issues} flagged, ${maturing} near maturity`, `${issues} चिह्नित, ${maturing} परिपक्वता निकट`];
    }
    case "processing_officer": {
      const n = d.cases.filter((c) => ["open", "in_review", "awaiting_institution"].includes(c.status)).length;
      return [`${n} case${s(n)} to verify`, `${n} प्रकरण सत्यापन हेतु`];
    }
    case "clearance_officer": {
      const n = d.clearances.filter((c) => c.assignedTo === "u-co" && ["pending", "further_info_required"].includes(c.status)).length;
      return [`${n} clearance${s(n)} outstanding`, `${n} अनापत्तियाँ लंबित`];
    }
    case "approver": {
      const n = d.cases.filter((c) => c.status === "ready_for_decision").length;
      return [`${n} case${s(n)} ready for decision`, `${n} प्रकरण निर्णय हेतु तैयार`];
    }
    case "auditor":
      return [`${d.audit.length} audit entries`, `${d.audit.length} ऑडिट प्रविष्टियाँ`];
    default:
      return ["", ""];
  }
}

/** The five roles in the order a file moves through them. One click opens that role's portal; no login. */
export function RoleEntry() {
  const t = useT();
  const router = useRouter();
  const enterAs = useDemoStore((s) => s.enterAs);
  const data = useDemoStore((s) => (s.status === "ready" ? s.data : null));
  const today = useToday();

  function enter(userId: string) {
    const session = enterAs(userId);
    if (session) router.push(`/${portalFor(session.role)}`);
  }

  return (
    <div>
      <div className="hidden grid-cols-5 text-sm font-semibold lg:grid">
        <p className="pb-2">{t("Institution Portal", "संस्थान पोर्टल")}</p>
        <p className="col-span-4 border-l pb-2 pl-5">{t("Official Operations Portal", "आधिकारिक संचालन पोर्टल")}</p>
      </div>
      <ol className="grid border-t-2 border-band bg-card lg:grid-cols-5 dark:border-border">
        {ENTRY_ROLES.map(({ userId }) => {
          const user = DEMO_USERS.find((u) => u.id === userId)!;
          const c = COPY[user.role]!;
          const waiting = data && waitingFor(user.role, data, today);
          return (
            <li key={userId} className="border-x border-b lg:border-l-0 lg:first:border-l">
              <button
                type="button"
                onClick={() => enter(userId)}
                disabled={!data}
                className="group flex h-full w-full flex-col px-5 py-5 text-left transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-wait"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="display text-2xl text-primary">{t(c.verb, c.verbHi)}</span>
                  <ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" aria-hidden />
                </span>
                <span className="mt-2 font-semibold">{t(ROLE_LABELS[user.role], c.hi)}</span>
                <span className="text-sm text-muted-foreground">{user.name}</span>
                <span className="mt-3 mb-4 flex-1 text-sm text-pretty">{t(c.blurb, c.blurbHi)}</span>
                {waiting ? <span className="border-t pt-3 text-sm font-semibold tabular">{t(waiting[0], waiting[1])}</span> : <Skeleton className="h-5 w-32" />}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
