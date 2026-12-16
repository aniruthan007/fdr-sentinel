"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/display-prefs";
import { formatINR, formatINRCompact } from "@/lib/money";
import { REGISTER_META, REGISTER_STATES, registerCounts, type RegisterState } from "@/lib/register";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { FinancialInstrument, ISODate } from "@/types";

/**
 * The register at a glance: one bar split into the six states the problem statement names, then the count and
 * value of each. Labels, counts and 2px gaps carry the meaning as well as colour.
 */
export function RegisterBar({
  instruments,
  today,
  onSelect,
  selected,
  className,
  english,
}: {
  instruments: FinancialInstrument[] | null;
  today: ISODate;
  onSelect?: (s: RegisterState) => void;
  selected?: RegisterState | null;
  className?: string;
  /** The portals are English only, whatever the public pages are set to. */
  english?: boolean;
}) {
  const tr = useT();
  const t = (en: string, hi: string) => (english ? en : tr(en, hi));
  const reduce = useReducedMotion();
  const rows = useMemo(() => (instruments ? registerCounts(instruments, today) : null), [instruments, today]);
  const total = rows?.reduce((s, r) => s + r.count, 0) ?? 0;

  return (
    <div className={className}>
      {/* One wipe across the whole bar, so every segment is always in its final place. */}
      <motion.div
        key={rows ? "ready" : "loading"}
        className="flex h-5 w-full gap-0.5"
        initial={reduce || !rows ? false : { clipPath: "inset(0 100% 0 0)" }}
        animate={{ clipPath: "inset(0 0% 0 0)" }}
        transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}
        aria-hidden
      >
        {rows ? (
          rows
            .filter((r) => r.count > 0)
            .map((r) => (
              <Tooltip key={r.state}>
                <TooltipTrigger asChild>
                  <div style={{ flexGrow: r.count }} className={cn("h-full basis-0 transition-opacity", REGISTER_META[r.state].bar, selected && selected !== r.state && "opacity-30")} />
                </TooltipTrigger>
                <TooltipContent>
                  {t(REGISTER_META[r.state].label, REGISTER_META[r.state].hi)}: {r.count} / {total}, {formatINR(r.paise, { whole: true })}
                </TooltipContent>
              </Tooltip>
            ))
        ) : (
          <div className="size-full bg-muted" />
        )}
      </motion.div>
      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {REGISTER_STATES.map((state) => {
          const meta = REGISTER_META[state];
          const row = rows?.find((r) => r.state === state);
          const body = (
            <>
              <span className="flex items-center gap-2 text-sm font-semibold">
                <span className={cn("size-2.5 shrink-0", meta.bar)} aria-hidden />
                {t(meta.label, meta.hi)}
              </span>
              <span className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-3xl leading-tight font-bold tabular">{row ? row.count : "–"}</span>
                <span className="text-sm text-muted-foreground tabular">{row ? formatINRCompact(row.paise) : ""}</span>
              </span>
              <span className="mt-0.5 block text-xs text-pretty text-muted-foreground">{t(meta.meaning, meta.meaningHi)}</span>
            </>
          );
          const cell = "flex h-full w-full flex-col justify-start py-4 pr-4 text-left";
          return (
            <li key={state} className="border-b lg:border-b-0">
              {onSelect ? (
                <button
                  type="button"
                  onClick={() => onSelect(state)}
                  aria-pressed={selected === state}
                  className={cn(cell, "px-3 transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset", selected === state && "bg-accent")}
                >
                  {body}
                </button>
              ) : (
                <div className={cell}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
