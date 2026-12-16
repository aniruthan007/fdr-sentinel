"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Check, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { sealChain } from "@/lib/audit-chain";
import { useT } from "@/lib/display-prefs";
import type { AuditDraft, AuditEvent } from "@/types";
import { SecurityPaper, Stamp } from "@/components/instrument/security-paper";

interface Step {
  label: string;
  hi: string;
  actor: string;
  actorHi: string;
  action: string;
  summary: string;
  summaryHi: string;
}

/** CLAUDE.md §5.1 — the ten lifecycle moments, in order. */
const STEPS: Step[] = [
  { label: "Submitted", hi: "प्रस्तुत", actor: "Institution", actorHi: "संस्थान", action: "instrument.submitted", summary: "The institution uploads its FDR receipt and declares the details.", summaryHi: "संस्थान एफडीआर रसीद अपलोड करता है और विवरण घोषित करता है।" },
  { label: "Fields read", hi: "विवरण पढ़ा गया", actor: "System", actorHi: "प्रणाली", action: "extraction.completed", summary: "Fields are read from the receipt, each with a confidence score.", summaryHi: "रसीद से हर विवरण विश्वास-स्तर के साथ पढ़ा जाता है।" },
  { label: "Mismatch flagged", hi: "अंतर चिह्नित", actor: "Processing Officer", actorHi: "प्रसंस्करण अधिकारी", action: "finding.raised", summary: "₹50 lakh was declared; the receipt says ₹45 lakh. Flagged for review.", summaryHi: "घोषित राशि ₹50 लाख, रसीद पर ₹45 लाख। समीक्षा के लिए चिह्नित।" },
  { label: "Corrected", hi: "सुधारा गया", actor: "Institution", actorHi: "संस्थान", action: "correction.submitted", summary: "A corrected receipt is filed as version 2. Version 1 is kept.", summaryHi: "सुधारी गई रसीद संस्करण 2 के रूप में दर्ज; संस्करण 1 सुरक्षित रहता है।" },
  { label: "Verified", hi: "सत्यापित", actor: "Approver", actorHi: "अनुमोदक", action: "instrument.verified", summary: "An authorised officer records the decision with a reference number.", summaryHi: "अधिकृत अधिकारी संदर्भ संख्या सहित निर्णय दर्ज करता है।" },
  { label: "Near maturity", hi: "परिपक्वता निकट", actor: "System", actorHi: "प्रणाली", action: "maturity.reminder", summary: "18 days left. The institution and the officer are both reminded.", summaryHi: "18 दिन शेष। संस्थान और अधिकारी दोनों को सूचना।" },
  { label: "Replaced", hi: "प्रतिस्थापित", actor: "Approver", actorHi: "अनुमोदक", action: "instrument.renewed", summary: "The new FDR is checked against the old one, then linked to it.", summaryHi: "नई एफडीआर को पुरानी से मिलाकर उससे जोड़ा जाता है।" },
  { label: "Release requested", hi: "वापसी का अनुरोध", actor: "Institution", actorHi: "संस्थान", action: "release.submitted", summary: "The institution files the Clause 6.46 documents.", summaryHi: "संस्थान खंड 6.46 के दस्तावेज़ जमा करता है।" },
  { label: "Clearances", hi: "अनापत्तियाँ", actor: "Clearance Officer", actorHi: "अनापत्ति अधिकारी", action: "clearance.recorded", summary: "PGRC, Vigilance and other cells record outcomes (simulated here).", summaryHi: "पीजीआरसी, सतर्कता व अन्य प्रकोष्ठ परिणाम दर्ज करते हैं (यहाँ कृत्रिम)।" },
  { label: "Decision", hi: "निर्णय", actor: "Approver", actorHi: "अनुमोदक", action: "decision.recorded", summary: "The release decision is recorded. The portal itself moves no money.", summaryHi: "वापसी का निर्णय दर्ज। पोर्टल स्वयं कोई धनराशि नहीं भेजता।" },
];

const STEP_MS = 2600;
const FINAL_HOLD_MS = 4600;

/** Fixed, illustrative timestamps so the hashes are deterministic. */
const DRAFTS: AuditDraft[] = STEPS.map((s, i) => ({
  at: new Date(Date.UTC(2026, 0, 5 + i * 3, 5, 30)).toISOString(),
  actorId: s.actor,
  actorName: s.actor,
  actorRole: "system",
  action: s.action,
  entityType: "instrument",
  entityId: "DMB/FD/2025/341177",
  institutionId: "inst-kit",
  summary: s.summary,
  payload: {},
}));

const EASE = [0.2, 0.7, 0.2, 1] as const;

export function LifecycleHero() {
  const t = useT();
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.3 });
  const [step, setStep] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [manualPause, setManualPause] = useState(false);
  const [chain, setChain] = useState<AuditEvent[]>([]);

  // Real SHA-256 chain via Web Crypto — the same code the demo store uses.
  useEffect(() => {
    let alive = true;
    void sealChain(DRAFTS).then((c) => alive && setChain(c));
    return () => {
      alive = false;
    };
  }, []);

  const paused = hovered || focused || manualPause || !inView || !!reduce;

  useEffect(() => {
    if (paused) return;
    const last = step === STEPS.length - 1;
    const timer = setTimeout(() => setStep(last ? 0 : step + 1), last ? FINAL_HOLD_MS : STEP_MS);
    return () => clearTimeout(timer);
  }, [step, paused]);

  const go = useCallback((i: number) => {
    setStep(i);
    setManualPause(true);
  }, []);

  const current = STEPS[step];
  const event = chain[step];

  return (
    <div
      ref={rootRef}
      id="lifecycle"
      // Pause for a real mouse hover or keyboard focus only. Touch emits sticky mouse events, and a tapped
      // button keeps focus, so either would freeze the loop on phones.
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onFocusCapture={(e) => (e.target as HTMLElement).matches?.(":focus-visible") && setFocused(true)}
      onBlurCapture={() => setFocused(false)}
      role="group"
      aria-label={t("The life of one FDR, in ten steps", "एक एफडीआर का जीवन-चक्र, दस चरणों में")}
      className="text-band-foreground"
    >
      <Instrument step={step} reduce={!!reduce} />

      {/* What just happened, and the ledger entry it left behind */}
      <div className="mt-6 min-h-[6.5rem] sm:mt-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: "easeOut" }}>
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-xl font-bold">{t(current.label, current.hi)}</span>
              <span className="text-sm text-saffron">{t(current.actor, current.actorHi)}</span>
            </p>
            <p className="mt-1 text-[0.9375rem] text-pretty text-band-foreground/90">{t(current.summary, current.summaryHi)}</p>
            <p className="mt-2 truncate font-mono text-xs text-band-muted" title={event?.hash}>
              #{String(step + 1).padStart(2, "0")} {current.action} {event ? `${event.prevHash.slice(0, 8)} → ${event.hash.slice(0, 8)}` : ""}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setManualPause((p) => !p)}
          className="-ml-1.5 flex size-8 shrink-0 items-center justify-center rounded-sm text-band-muted outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-saffron"
          aria-label={manualPause ? t("Play", "चलाएँ") : t("Pause", "रोकें")}
        >
          {manualPause ? <Play className="size-4" /> : <Pause className="size-4" />}
        </button>
        <ol className="flex flex-1 gap-1">
          {STEPS.map((s, i) => (
            <li key={s.label} className="flex-1">
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`${i + 1}. ${t(s.label, s.hi)}`}
                aria-current={i === step ? "step" : undefined}
                title={t(s.label, s.hi)}
                className="group block h-8 w-full rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-saffron"
              >
                <span className={cn("block h-1 transition-colors duration-200", i === step ? "bg-saffron" : i < step ? "bg-white/60" : "bg-white/20 group-hover:bg-white/40")} />
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// The sheet -----------------------------------------------------------------------------------

function Instrument({ step, reduce }: { step: number; reduce: boolean }) {
  const replaced = step >= 6;
  const move = { duration: reduce ? 0 : 0.55, ease: EASE };
  return (
    <div className="relative pt-[5%] pr-[4%]">
      {/* The predecessor stays on file behind its successor. */}
      <motion.div
        className="absolute inset-x-0 top-0 right-0 left-[4%] shadow-paper"
        initial={false}
        animate={replaced ? { opacity: 1, rotate: 1.6, x: "0%", y: "0%" } : { opacity: 0, rotate: 0, x: "-3%", y: "4%" }}
        transition={move}
        aria-hidden
      >
        <SecurityPaper className="brightness-[0.82]">
          <p className="absolute top-[4.6%] left-[5%] font-mono text-[1.9cqw]">DMB/FD/2025/341177</p>
          <p className="absolute top-[4.4%] right-[5%] text-[1.9cqw] font-bold">REPLACED</p>
        </SecurityPaper>
      </motion.div>

      <motion.div
        key={replaced ? "successor" : "original"}
        className="relative shadow-paper"
        initial={reduce ? false : replaced ? { opacity: 0, y: "10%", x: "-4%" } : { opacity: 0, y: "5%" }}
        animate={{ opacity: 1, y: 0, x: 0 }}
        transition={move}
      >
        <SecurityPaper>
          <Sheet step={step} reduce={reduce} replaced={replaced} />
        </SecurityPaper>
      </motion.div>
    </div>
  );
}

const CONF = { no: 98, amount: 94, issue: 97, maturity: 96, lien: 93 };

function Sheet({ step, reduce, replaced }: { step: number; reduce: boolean; replaced: boolean }) {
  const read = step === 1;
  const amount = step < 3 ? "45,00,000.00" : "50,00,000.00";
  return (
    <>
      <div className="absolute top-[8%] left-[7%]">
        <p className="font-display text-[3.6cqw] leading-none font-extrabold">Deccan Mercantile Bank</p>
        <p className="mt-[0.8cqw] text-[1.55cqw] opacity-75">Main Branch, Tiruchirappalli</p>
      </div>
      <p className="absolute top-[9%] right-[7%] text-right text-[1.9cqw] leading-tight font-bold">
        FIXED DEPOSIT RECEIPT
        <span className="block text-[1.55cqw] font-normal opacity-75">Specimen. Not a valid instrument.</span>
      </p>

      <PaperField className="top-[28%] left-[7%] w-[40%]" label="Receipt no." value={replaced ? "DMB/FD/2026/400001" : "DMB/FD/2025/341177"} conf={read ? CONF.no : undefined} i={0} mono />
      <PaperField className="top-[28%] left-[52%] w-[41%]" label="Depositor" value="Kaveri Institute of Technology" />
      <PaperField
        className="top-[45%] left-[7%] w-[40%]"
        label="Amount (₹)"
        value={amount}
        conf={read ? CONF.amount : undefined}
        i={1}
        big
        mark={step === 2 ? "bad" : step === 3 ? "good" : undefined}
      />
      <PaperField className="top-[45%] left-[52%] w-[19%]" label="Deposited" value={replaced ? "04-01-2027" : "16-12-2025"} conf={read ? CONF.issue : undefined} i={2} />
      <PaperField className="top-[45%] left-[74%] w-[19%]" label="Matures" value={replaced ? "04-01-2028" : "03-01-2027"} conf={read ? CONF.maturity : undefined} i={3} mark={step === 5 ? "warn" : undefined} />
      <PaperField className="top-[64%] left-[7%] w-[40%]" label="Lien marked in favour of" value="Member Secretary, AICTE" conf={read ? CONF.lien : undefined} i={4} />
      <div className="absolute right-[7%] bottom-[9%] w-[22%] border-t border-paper-ink/50 pt-[0.6cqw] text-center text-[1.5cqw] opacity-75">Authorised signatory</div>

      {/* Reading sweep */}
      {read && !reduce && (
        <motion.div
          className="absolute inset-y-0 w-[14%] border-r-2 border-[#134a94] bg-[#134a94]/10"
          initial={{ left: "-14%" }}
          animate={{ left: "100%" }}
          transition={{ duration: 1.3, ease: "easeInOut" }}
          aria-hidden
        />
      )}

      <AnimatePresence>
        {step === 2 && (
          <Slip key="mismatch" className="bottom-[8%] left-[7%] w-[52%] border-[#b3261e]" reduce={reduce}>
            <b>Flagged for review</b>
            <span className="flex justify-between gap-2 tabular">
              <span>Declared ₹50,00,000</span>
              <span className="font-semibold text-[#a3211a]">Receipt ₹45,00,000</span>
            </span>
          </Slip>
        )}
        {step === 3 && (
          <Slip key="corrected" className="bottom-[8%] left-[7%] w-[52%] border-[#17633f]" reduce={reduce}>
            <b>Receipt, version 2</b>
            <span>Declared and receipt amounts now agree.</span>
          </Slip>
        )}
        {step === 5 && (
          <Slip key="maturity" className="bottom-[8%] left-[7%] w-[52%] border-[#d08000]" reduce={reduce}>
            <b>Matures in 18 days</b>
            <span>No replacement is on file yet.</span>
          </Slip>
        )}
        {step === 6 && (
          <Slip key="linked" className="bottom-[8%] left-[7%] w-[52%] border-[#17633f]" reduce={reduce}>
            <b>Checked against …/341177</b>
            <span>Same amount. No gap in cover. Linked.</span>
          </Slip>
        )}
        {step === 7 && (
          <Slip key="release" className="right-[5%] bottom-[8%] w-[46%] border-[#134a94]" reduce={reduce}>
            <b>RR-2026-0027, Clause 6.46</b>
            {["Request letter", "Affidavit 6", "FDR copy", "Latest LoA / EoA"].map((x) => (
              <Tick key={x}>{x}</Tick>
            ))}
          </Slip>
        )}
        {step === 8 && (
          <Slip key="clearances" className="right-[5%] bottom-[8%] w-[46%] border-[#134a94]" reduce={reduce}>
            <b>Clearances, then NOC</b>
            {["PGRC", "Vigilance Cell", "Other applicable cells", "Approval Bureau NOC"].map((x, i) => (
              <motion.span key={x} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.3, duration: 0.2 }}>
                <Tick>{x}</Tick>
              </motion.span>
            ))}
          </Slip>
        )}
        {step === 4 && <Impression key="verified" label="Verified" reference="DC/VER/2026/0141" reduce={reduce} />}
        {step === 9 && <Impression key="decision" label="Release approved" reference="DC/REL/2026/0027" reduce={reduce} />}
      </AnimatePresence>
    </>
  );
}

function PaperField({ label, value, className, conf, i = 0, big, mono, mark }: { label: string; value: string; className: string; conf?: number; i?: number; big?: boolean; mono?: boolean; mark?: "bad" | "good" | "warn" }) {
  return (
    <div className={cn("absolute", className)}>
      <p className="text-[1.5cqw] opacity-75">{label}</p>
      <p
        className={cn(
          "relative mt-[0.3cqw] -ml-[0.8cqw] border-[0.3cqw] border-transparent px-[0.8cqw] py-[0.3cqw] font-semibold whitespace-nowrap tabular transition-colors duration-300",
          big ? "text-[3.4cqw]" : "text-[2.05cqw]",
          mono && "font-mono font-medium",
          mark === "bad" && "border-[#b3261e] bg-[#b3261e]/10",
          mark === "good" && "border-[#17633f] bg-[#17633f]/10",
          mark === "warn" && "border-[#d08000] bg-[#d08000]/15",
        )}
      >
        {value}
        {conf && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 + i * 0.18, duration: 0.15 }}
            className="absolute -inset-[0.3cqw] border-[0.3cqw] border-[#134a94] bg-[#134a94]/5"
          >
            <span className="absolute -top-[2.6cqw] -right-[0.3cqw] bg-[#134a94] px-[0.7cqw] text-[1.5cqw] leading-[2.3cqw] font-semibold text-white">{conf}%</span>
          </motion.span>
        )}
      </p>
    </div>
  );
}

/** A paper slip attached to the sheet, like a note on a file. */
function Slip({ children, className, reduce }: { children: React.ReactNode; className: string; reduce: boolean }) {
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: "18%" }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: EASE }}
      className={cn("absolute flex flex-col gap-[0.5cqw] border-[0.35cqw] bg-white px-[1.8cqw] py-[1.3cqw] text-[1.85cqw] leading-snug shadow-paper", className)}
    >
      {children}
    </motion.div>
  );
}

function Tick({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-[0.8cqw]">
      <Check className="size-[2cqw] shrink-0 text-[#17633f]" strokeWidth={3} aria-hidden />
      {children}
    </span>
  );
}

function Impression({ label, reference, reduce }: { label: string; reference: string; reduce: boolean }) {
  return (
    <motion.div
      className="absolute right-[9%] bottom-[16%]"
      initial={reduce ? { rotate: -7 } : { opacity: 0, scale: 1.7, rotate: -13 }}
      animate={{ opacity: 0.92, scale: 1, rotate: -7 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: [0.5, 0, 0.9, 0.5] }}
    >
      <Stamp label={label} reference={reference} />
    </motion.div>
  );
}
