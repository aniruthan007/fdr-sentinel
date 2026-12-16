"use client";

import { useMemo, useState } from "react";
import { CircleCheck, OctagonAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DocumentReplica } from "@/components/official/document-replica";
import { verifyChain, type ChainVerdict } from "@/lib/audit-chain";
import { useT } from "@/lib/display-prefs";
import { evidenceRows, formatFieldValue } from "@/lib/evidence";
import { currentDocument } from "@/lib/reviews";
import { useDemoStore } from "@/store/demo-store";
import type { DemoData } from "@/data/seed";
import type { AuditEvent, ExtractionField } from "@/types";
import { LandingSection, Reveal } from "./primitives";

const SHOWN: ExtractionField[] = ["instrument_no", "amount", "issue_date", "maturity_date", "beneficiary"];
const FIELD_HI: Partial<Record<ExtractionField, string>> = {
  instrument_no: "रसीद संख्या",
  amount: "राशि",
  issue_date: "जमा तिथि",
  maturity_date: "परिपक्वता तिथि",
  beneficiary: "जमाकर्ता",
};

export function Evidence() {
  const t = useT();
  const data = useDemoStore((s) => (s.status === "ready" ? s.data : null));
  return (
    <LandingSection
      id="evidence"
      title={t("Check the proof yourself.", "प्रमाण स्वयं जाँचें।")}
      lede={t(
        "These are working parts of the portal, running on the demo records in your browser.",
        "ये पोर्टल के चालू हिस्से हैं, जो आपके ब्राउज़र में डेमो अभिलेखों पर चल रहे हैं।",
      )}
    >
      <Reveal>{data ? <ReceiptCheck data={data} /> : <Skeleton className="h-96 w-full" />}</Reveal>
      <div className="mt-14 border-t pt-12 sm:mt-16">{data ? <ChainCheck events={data.audit} /> : <Skeleton className="h-64 w-full" />}</div>
    </LandingSection>
  );
}

/** Demo case vc-01: the institution declared one amount, the receipt shows another. */
function ReceiptCheck({ data }: { data: DemoData }) {
  const t = useT();
  const [active, setActive] = useState<ExtractionField | null>("amount");
  const instrument = data.instruments.find((i) => i.id === "fdr-kit-05");
  const doc = instrument && currentDocument(data, instrument.id);
  const rows = useMemo(() => (instrument ? evidenceRows(data, instrument).filter((r) => SHOWN.includes(r.field)) : []), [data, instrument]);
  if (!instrument || !doc) return null;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
      <DocumentReplica
        document={doc}
        extractions={data.extractions.filter((e) => e.documentId === doc.id)}
        instrument={instrument}
        institutionName={data.institutions.find((i) => i.id === instrument.institutionId)?.name ?? ""}
        activeField={active}
        onSelectField={setActive}
      />
      <div>
        <h3 className="text-xl font-bold">{t("Where did that number come from?", "यह संख्या कहाँ से आई?")}</h3>
        <p className="mt-1.5 text-muted-foreground">
          {t("Choose a row. The receipt shows the place it was read.", "कोई पंक्ति चुनें। रसीद पर वही स्थान दिखेगा जहाँ से मान पढ़ा गया।")}
        </p>
        <div className="mt-5 border-t-2 border-band dark:border-border">
          <div className="grid grid-cols-2 gap-x-3 border-b px-3 py-2 text-xs font-semibold text-muted-foreground">
            <span>{t("Declared by the institution", "संस्थान द्वारा घोषित")}</span>
            <span>{t("Read from the receipt", "रसीद से पढ़ा गया")}</span>
          </div>
          {rows.map((r) => {
            const on = active === r.field;
            return (
              <button
                key={r.field}
                type="button"
                onClick={() => setActive(r.field)}
                aria-pressed={on}
                className={cn(
                  "block w-full border-b px-3 py-2.5 text-left transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                  on && "bg-accent",
                )}
              >
                <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  {t(r.label, FIELD_HI[r.field] ?? r.label)}
                  {r.extraction && (
                    <span className="tabular">
                      {Math.round(r.extraction.confidence * 100)}% {t("confidence", "विश्वास-स्तर")}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 grid grid-cols-2 gap-x-3 text-sm font-semibold tabular sm:text-[0.9375rem]">
                  <span className="break-words">{formatFieldValue(r.field, r.declared)}</span>
                  <span className={cn("break-words", r.differs && "text-status-danger")}>
                    {formatFieldValue(r.field, r.extraction?.value)}
                    {r.differs && <span className="block text-xs">{t("Differs. Flagged for review.", "अंतर है। समीक्षा हेतु चिह्नित।")}</span>}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const EDIT = " (edited after the fact)";

/** The stored chain is never touched: the edit happens in a copy, which is then re-hashed with SHA-256. */
function ChainCheck({ events }: { events: AuditEvent[] }) {
  const t = useT();
  const last = events.slice(-6);
  const target = last[2]?.seq ?? events.at(-1)?.seq ?? 1;
  const [busy, setBusy] = useState(false);
  const [verdict, setVerdict] = useState<(ChainVerdict & { ms: number }) | null>(null);

  async function check(withEdit: boolean) {
    setBusy(true);
    const t0 = performance.now();
    const v = await verifyChain(withEdit ? events.map((e) => (e.seq === target ? { ...e, summary: e.summary + EDIT } : e)) : events);
    setVerdict({ ...v, ms: Math.max(1, Math.round(performance.now() - t0)) });
    setBusy(false);
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
      <div>
        <h3 className="text-xl font-bold">{t("Can anyone quietly change the record?", "क्या कोई चुपचाप अभिलेख बदल सकता है?")}</h3>
        <p className="mt-1.5 text-pretty text-muted-foreground">
          {t(
            "Each audit entry carries a fingerprint of the entry before it. Change one, and the check fails at that entry. Catching someone who rewrites every later entry needs an outside copy; this browser demo does not have one.",
            "हर ऑडिट प्रविष्टि में पिछली प्रविष्टि का फ़िंगरप्रिंट होता है। एक बदलें तो जाँच ठीक उसी पर विफल होती है। बाद की सभी प्रविष्टियाँ फिर से लिखने वाले को पकड़ने के लिए बाहरी प्रति चाहिए, जो इस ब्राउज़र डेमो में नहीं है।",
          )}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button onClick={() => check(false)} disabled={busy} className="h-11 px-5 font-semibold">
            {t("Check the record", "अभिलेख जाँचें")}
          </Button>
          <Button variant="outline" onClick={() => check(true)} disabled={busy} className="h-11 px-5 font-semibold">
            {t("Edit one entry, then check", "एक प्रविष्टि बदलें, फिर जाँचें")}
          </Button>
        </div>
        <div className="mt-4 min-h-12 text-sm font-semibold" aria-live="polite">
          {verdict &&
            (verdict.ok ? (
              <p className="flex items-start gap-2 text-status-success">
                <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
                {t(`All ${verdict.checked} entries match. Checked in ${verdict.ms} ms.`, `सभी ${verdict.checked} प्रविष्टियाँ सही हैं। ${verdict.ms} मि.से. में जाँच पूरी।`)}
              </p>
            ) : (
              <p className="flex items-start gap-2 text-status-danger">
                <OctagonAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                {t(`The chain breaks at entry ${verdict.brokenAtSeq}. Nothing after it can be trusted.`, `शृंखला प्रविष्टि ${verdict.brokenAtSeq} पर टूटती है। उसके बाद कुछ भी विश्वसनीय नहीं।`)}
              </p>
            ))}
        </div>
      </div>

      <ol className="border-t-2 border-band dark:border-border">
        {last.map((e) => {
          const broken = verdict && !verdict.ok && e.seq === verdict.brokenAtSeq;
          const after = verdict && !verdict.ok && e.seq > verdict.brokenAtSeq;
          return (
            <li
              key={e.seq}
              className={cn(
                "grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 border-b px-3 py-2.5 transition-colors sm:grid-cols-[2rem_minmax(0,1fr)_11rem]",
                broken && "bg-status-danger-bg",
              )}
            >
              <span className="text-sm font-semibold text-muted-foreground tabular">{e.seq}</span>
              <span className={cn("truncate text-sm", broken && "font-semibold text-status-danger", after && "text-muted-foreground line-through")} title={e.summary}>
                {broken && <span className="mr-1">[{t("edited", "बदला गया")}]</span>}
                {e.summary}
              </span>
              <span className="col-start-2 font-mono text-xs leading-5 whitespace-nowrap text-muted-foreground sm:col-start-auto sm:text-right">
                {e.prevHash.slice(0, 8)} → {broken ? <span className="font-semibold text-status-danger">{t("no match", "मेल नहीं")}</span> : e.hash.slice(0, 8)}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
