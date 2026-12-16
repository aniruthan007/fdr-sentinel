import type { DemoData } from "@/data/seed";
import type { FinancialInstrument, ISODate } from "@/types";
import { daysBetween } from "./dates";
import { instrumentDisplayStatus } from "./status";

/** The six deposit states SIH26265 asks a dashboard to show. Each instrument on the register counts once. */
export const REGISTER_STATES = ["active", "expiring", "matured", "pending", "renewed", "released"] as const;
export type RegisterState = (typeof REGISTER_STATES)[number];

export const REGISTER_META: Record<RegisterState, { label: string; hi: string; meaning: string; meaningHi: string; bar: string }> = {
  active: { label: "Active", hi: "सक्रिय", meaning: "Held as security, more than 30 days left", meaningHi: "प्रतिभूति के रूप में धारित, 30 दिन से अधिक शेष", bar: "bg-reg-active" },
  expiring: { label: "Expiring", hi: "समाप्ति निकट", meaning: "Matures within 30 days", meaningHi: "30 दिनों के भीतर परिपक्व", bar: "bg-reg-expiring" },
  matured: { label: "Matured", hi: "परिपक्व", meaning: "Past maturity, no replacement on record", meaningHi: "परिपक्वता बीत चुकी, प्रतिस्थापन दर्ज नहीं", bar: "bg-reg-matured" },
  pending: { label: "Pending", hi: "लंबित", meaning: "In verification, correction or release", meaningHi: "सत्यापन, सुधार या वापसी प्रक्रिया में", bar: "bg-reg-pending" },
  renewed: { label: "Renewed", hi: "नवीनीकृत", meaning: "Replaced by a later FDR, kept as history", meaningHi: "नई एफडीआर से प्रतिस्थापित, इतिहास सुरक्षित", bar: "bg-reg-renewed" },
  released: { label: "Released", hi: "वापस", meaning: "Release decision on record", meaningHi: "वापसी का निर्णय दर्ज", bar: "bg-reg-released" },
};

/** `null` for rejected and archived instruments, which are outside the six states. */
export function registerStateOf(inst: Pick<FinancialInstrument, "status" | "maturityDate">, today: ISODate): RegisterState | null {
  const s = instrumentDisplayStatus(inst, today);
  if (s === "active") return "active";
  if (s === "near_maturity") return "expiring";
  if (s === "matured") return "matured";
  if (s === "replaced") return "renewed";
  if (s === "released") return "released";
  if (s === "rejected" || s === "archived") return null;
  return "pending";
}

export interface RegisterCount {
  state: RegisterState;
  count: number;
  paise: number;
}

export function registerCounts(instruments: FinancialInstrument[], today: ISODate): RegisterCount[] {
  const by = new Map<RegisterState, RegisterCount>(REGISTER_STATES.map((state) => [state, { state, count: 0, paise: 0 }]));
  for (const i of instruments) {
    const state = registerStateOf(i, today);
    if (!state) continue;
    const row = by.get(state)!;
    row.count += 1;
    row.paise += i.amountPaise;
  }
  return [...by.values()];
}

export interface Measure {
  key: string;
  name: string;
  hi: string;
  how: string;
  howHi: string;
  value: string;
  detail: string;
  detailHi: string;
}

/**
 * The five improvements SIH26265 asks a prototype to demonstrate, as this portal measures them on the synthetic
 * records. They are readings, not achieved results: a before/after claim needs AICTE's own baseline.
 */
export function portalMeasures(d: DemoData, today: ISODate): Measure[] {
  const receipts = new Set(d.documents.filter((x) => x.kind === "fdr_receipt").map((x) => x.id));
  const fields = d.extractions.filter((e) => receipts.has(e.documentId));
  const differences = d.findings.filter((f) => f.declaredValue !== null && f.extractedValue !== null);
  const decided = d.cases.filter((c) => c.decision && c.type !== "release");
  const days = decided.map((c) => (Date.parse(c.decision!.decidedAt) - Date.parse(c.openedAt)) / 86_400_000);
  const avg = days.length ? days.reduce((a, b) => a + b, 0) / days.length : null;

  const due = d.instruments.filter((i) => i.status === "active" && i.maturityDate && daysBetween(today, i.maturityDate) <= 30);
  const proposed = due.filter((i) => d.instruments.some((s) => s.predecessorInstrumentId === i.id));

  const openReleases = d.releaseRequests.filter((r) => !["approved", "rejected", "returned", "closed", "draft"].includes(r.status));
  const outstanding = d.clearances.filter((c) => openReleases.some((r) => r.id === c.releaseRequestId) && ["pending", "further_info_required"].includes(c.status));

  return [
    {
      key: "accuracy", name: "Record accuracy", hi: "अभिलेख की शुद्धता",
      how: "Differences between declaration and receipt, found before a decision", howHi: "निर्णय से पहले मिले घोषणा और रसीद के अंतर",
      value: String(differences.length), detail: `differences flagged, from ${fields.length} receipt fields read`, detailHi: `अंतर चिह्नित, ${fields.length} रसीद-विवरणों में से`,
    },
    {
      key: "turnaround", name: "Verification turnaround", hi: "सत्यापन में लगा समय",
      how: "Time from case opened to recorded decision", howHi: "प्रकरण खुलने से निर्णय दर्ज होने तक का समय",
      value: avg === null ? "None yet" : `${avg.toFixed(1)} days`, detail: `average of ${decided.length} decided case${decided.length === 1 ? "" : "s"}`, detailHi: `${decided.length} निर्णीत प्रकरण का औसत`,
    },
    {
      key: "renewal", name: "Timely renewal", hi: "समय पर नवीनीकरण",
      how: "FDRs due within 30 days or overdue, with a replacement filed", howHi: "30 दिनों में देय या अतिदेय एफडीआर जिनका प्रतिस्थापन दर्ज है",
      value: `${proposed.length} of ${due.length}`, detail: `${due.length - proposed.length} still need a replacement or a release request`, detailHi: `${due.length - proposed.length} को अभी प्रतिस्थापन या वापसी अनुरोध चाहिए`,
    },
    {
      key: "effort", name: "Manual tracking effort", hi: "मैनुअल ट्रैकिंग का श्रम",
      how: "Maturity dates checked by the daily scan instead of by hand", howHi: "हाथ के बजाय दैनिक जाँच से देखी गई परिपक्वता तिथियाँ",
      value: String(d.instruments.filter((i) => i.status === "active" && i.maturityDate).length), detail: "active FDRs and guarantees watched without a spreadsheet", detailHi: "सक्रिय एफडीआर व गारंटी बिना स्प्रेडशीट के निगरानी में",
    },
    {
      key: "visibility", name: "Visibility of pending cases", hi: "लंबित प्रकरणों की दृश्यता",
      how: "Open releases where the holding cell is named", howHi: "खुले वापसी प्रकरण जिनमें रुकने का प्रकोष्ठ दर्ज है",
      value: `${openReleases.filter((r) => d.clearances.some((c) => c.releaseRequestId === r.id)).length} of ${openReleases.length}`, detail: `${outstanding.length} clearances outstanding, each with an assigned officer`, detailHi: `${outstanding.length} अनापत्तियाँ लंबित, प्रत्येक का अधिकारी निर्धारित`,
    },
  ];
}
