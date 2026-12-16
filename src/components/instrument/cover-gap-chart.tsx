"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/display-prefs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const DAYS_BEFORE = 40;
const DAYS_AFTER = 60;
const SPAN = DAYS_BEFORE + DAYS_AFTER;
const TOP = 30; // ₹ lakh at the top of the plot
const REQUIRED = 25;

const x = (day: number) => ((day + DAYS_BEFORE) / SPAN) * 100;
const y = (lakh: number) => (lakh / TOP) * 100;

/** Day 0 is the original's last day. Figures are the judge scenario in src/data/scenario.ts. */
const VIEWS = {
  submitted: { amount: 20, starts: 15, gap: 14 },
  corrected: { amount: 25, starts: 1, gap: 0 },
} as const;

/**
 * What replacing one FDR does to the cover on a ₹25 lakh requirement. Plotted from the demo scenario: a ₹20 lakh
 * replacement that starts 15 days after the original matures, then the corrected version.
 */
export function CoverGapChart() {
  const t = useT();
  const reduce = useReducedMotion();
  const [view, setView] = useState<keyof typeof VIEWS>("submitted");
  const v = VIEWS[view];
  const move = { duration: reduce ? 0 : 0.6, ease: [0.2, 0.7, 0.2, 1] as const };
  const short = REQUIRED - v.amount;

  return (
    <figure>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <figcaption className="font-semibold">{t("Cover held against a ₹25 lakh requirement", "₹25 लाख की आवश्यकता के विरुद्ध उपलब्ध प्रतिभूति")}</figcaption>
        <div className="flex border" role="group" aria-label={t("Version of the replacement", "प्रतिस्थापन का संस्करण")}>
          {(["submitted", "corrected"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setView(k)}
              aria-pressed={view === k}
              className={cn(
                "h-9 px-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                view === k ? "bg-primary text-primary-foreground" : "bg-card hover:bg-accent",
              )}
            >
              {k === "submitted" ? t("As submitted", "जैसा प्रस्तुत") : t("After correction", "सुधार के बाद")}
            </button>
          ))}
        </div>
      </div>

      <div
        className="relative mt-8 mb-9 ml-9 h-60 border-b border-l border-foreground/40 sm:h-72"
        role="img"
        aria-label={
          view === "submitted"
            ? t("The original covers ₹25 lakh until it matures. Then 14 days with no cover. Then a ₹20 lakh replacement, ₹5 lakh short.", "मूल एफडीआर परिपक्वता तक ₹25 लाख देती है। फिर 14 दिन कोई प्रतिभूति नहीं। फिर ₹20 लाख का प्रतिस्थापन, ₹5 लाख कम।")
            : t("The original covers ₹25 lakh until it matures. A ₹25 lakh replacement starts the next day.", "मूल एफडीआर परिपक्वता तक ₹25 लाख देती है। अगले दिन से ₹25 लाख का प्रतिस्थापन।")
        }
      >
        {[0, 10, 20].map((n) => (
          <span key={n} className="absolute -left-9 w-7 translate-y-1/2 text-right text-xs text-muted-foreground tabular" style={{ bottom: `${y(n)}%` }}>
            {n ? `${n}L` : "₹0"}
          </span>
        ))}

        {/* Original */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="absolute bottom-0 left-0 bg-reg-renewed" style={{ width: `calc(${x(1)}% - 1px)`, height: `${y(25)}%` }}>
              <span className="absolute inset-x-2 bottom-2 text-xs leading-snug font-semibold text-white dark:text-[#08172e] sm:inset-x-3 sm:bottom-3 sm:text-sm">
                {t("Original FDR", "मूल एफडीआर")}
                <span className="block tabular">₹25 {t("lakh", "लाख")}</span>
              </span>
            </div>
          </TooltipTrigger>
          <TooltipContent>{t("Original: ₹25,00,000, in force through its maturity date", "मूल: ₹25,00,000, परिपक्वता तिथि तक प्रभावी")}</TooltipContent>
        </Tooltip>

        {/* Gap */}
        <motion.div
          className="absolute bottom-0 overflow-hidden border-x border-reg-matured text-reg-matured"
          style={{ left: `${x(1)}%`, height: `${y(25)}%`, backgroundImage: "repeating-linear-gradient(135deg, color-mix(in srgb, var(--reg-matured) 38%, transparent) 0 1.5px, transparent 1.5px 8px)" }}
          initial={false}
          animate={{ width: `${(v.gap / SPAN) * 100}%`, opacity: v.gap ? 1 : 0 }}
          transition={move}
          aria-hidden
        />

        {/* Replacement */}
        <Tooltip>
          <TooltipTrigger asChild>
            <motion.div
              className="absolute right-0 bottom-0 bg-reg-active"
              initial={false}
              animate={{ left: `calc(${x(v.starts)}% + 1px)`, height: `${y(v.amount)}%` }}
              transition={move}
            >
              <span className="absolute inset-x-2 bottom-2 text-xs leading-snug font-semibold text-white dark:text-[#08172e] sm:inset-x-3 sm:bottom-3 sm:text-sm">
                {t("Replacement FDR", "प्रतिस्थापन एफडीआर")}
                <span className="block tabular">₹{v.amount} {t("lakh", "लाख")}</span>
              </span>
            </motion.div>
          </TooltipTrigger>
          <TooltipContent>
            {t(`Replacement: ₹${v.amount},00,000, starts ${v.starts} day${v.starts === 1 ? "" : "s"} after maturity`, `प्रतिस्थापन: ₹${v.amount},00,000, परिपक्वता के ${v.starts} दिन बाद प्रारंभ`)}
          </TooltipContent>
        </Tooltip>

        {/* Shortfall */}
        <motion.div
          className="absolute right-0 border border-dashed border-reg-matured bg-card"
          style={{ bottom: `${y(20)}%` }}
          initial={false}
          animate={{ left: `calc(${x(v.starts)}% + 1px)`, height: `${y(short)}%`, opacity: short ? 1 : 0 }}
          transition={move}
          aria-hidden
        >
          <span className="absolute inset-0 flex items-center justify-center px-1 text-xs font-bold whitespace-nowrap text-status-danger sm:text-sm">
            ₹5 {t("lakh short", "लाख कम")}
          </span>
        </motion.div>

        {/* Requirement */}
        <div className="absolute inset-x-0 border-t-[1.5px] border-dashed border-foreground" style={{ bottom: `${y(REQUIRED)}%` }}>
          <span className="absolute -top-6 left-2 text-xs font-semibold sm:text-sm">{t("Required: ₹25 lakh", "आवश्यक: ₹25 लाख")}</span>
        </div>

        <span className={cn("absolute -bottom-7 translate-x-[-50%] text-xs font-semibold whitespace-nowrap transition-opacity", v.gap ? "text-status-danger" : "opacity-0")} style={{ left: `${x(8)}%` }}>
          {t("14 days uncovered", "14 दिन बिना प्रतिभूति")}
        </span>
        <span className={cn("absolute -bottom-7 text-xs font-semibold whitespace-nowrap transition-opacity", v.gap && "opacity-0")} style={{ left: `${x(1)}%`, transform: "translateX(-50%)" }}>
          {t("Continuous cover", "निरंतर प्रतिभूति")}
        </span>
      </div>

      <div className="min-h-16 text-[0.9375rem]" aria-live="polite">
        <p className="text-pretty">
          {view === "submitted" ? (
            t(
              <><b>What the portal does:</b> it reports the ₹5,00,000 shortfall and the 14-day gap before the officer opens the case, and refuses to mark the case ready for decision.</>,
              <><b>पोर्टल क्या करता है:</b> अधिकारी के प्रकरण खोलने से पहले ₹5,00,000 की कमी और 14 दिन का अंतराल बताता है, और प्रकरण को निर्णय हेतु तैयार चिह्नित नहीं होने देता।</>,
            )
          ) : (
            t(
              <><b>After the institution amends it:</b> no shortfall, no gap. The new FDR still needs its own bank confirmation. The old one does not carry over.</>,
              <><b>संस्थान के सुधार के बाद:</b> न कमी, न अंतराल। नई एफडीआर को अपनी बैंक पुष्टि फिर भी चाहिए; पुरानी पुष्टि मान्य नहीं होती।</>,
            )
          )}
        </p>
      </div>
    </figure>
  );
}
