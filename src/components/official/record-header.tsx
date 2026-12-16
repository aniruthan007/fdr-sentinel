"use client";

import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_META } from "@/lib/status";
import type { ReleaseStatus } from "@/types";

export function RecordHeader({
  backHref,
  backLabel,
  eyebrow,
  title,
  badges,
  meta,
  actions,
}: {
  backHref: string;
  backLabel: string;
  eyebrow: React.ReactNode;
  title: string;
  badges?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="space-y-4">
      <Link href={backHref} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" aria-hidden />
        {backLabel}
      </Link>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 space-y-1.5">
          <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">{eyebrow}</p>
          <h1 className="display text-2xl text-balance sm:text-[1.75rem]">{title}</h1>
          {badges && <div className="flex flex-wrap items-center gap-2 pt-1">{badges}</div>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
      {meta && <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-y py-3 text-sm sm:grid-cols-4">{meta}</dl>}
    </header>
  );
}

export function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 truncate">{children}</dd>
    </div>
  );
}

/** The happy path of brief §7.3. Side states (returned, on hold, awaiting response) are shown as a note. */
const PATH: ReleaseStatus[] = [
  "submitted",
  "completeness_review",
  "in_verification",
  "awaiting_clearances",
  "ready_for_decision",
  "approved",
  "closed",
];

export function ReleaseStepper({ status }: { status: ReleaseStatus }) {
  const idx = status === "rejected" ? PATH.indexOf("approved") : PATH.indexOf(status);
  const off = idx === -1;
  return (
    <div>
      <div className="overflow-x-auto">
        <ol className="flex min-w-[44rem] gap-1" aria-label="Release request progress (brief §7.3)">
          {PATH.map((s, i) => {
            const label = s === "approved" && status === "rejected" ? "Rejected" : s === "approved" ? "Decision" : s === "ready_for_decision" ? "Ready for decision" : STATUS_META[s].label;
            const done = !off && i < idx;
            const current = !off && i === idx;
            const rejected = current && status === "rejected";
            return (
              <li key={s} aria-current={current ? "step" : undefined} className="min-w-0 flex-1">
                <span className={cn("block h-1.5", done ? "bg-primary" : rejected ? "bg-status-danger" : current ? "bg-saffron" : "bg-border")} aria-hidden />
                <span className={cn("mt-2 flex items-start gap-1 text-xs leading-snug", current ? "font-bold" : done ? "" : "text-muted-foreground", rejected && "text-status-danger")}>
                  {done && <Check className="mt-0.5 size-3 shrink-0 text-primary" strokeWidth={3} aria-label="Done" />}
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      {off && <p className="mt-2 text-sm text-status-warning">Currently: {STATUS_META[status].label}</p>}
    </div>
  );
}

export function suggestedDecisionRef(kind: "VER" | "REN" | "REL", ref: string): string {
  const [, year, n] = ref.split("-");
  return `DC/${kind}/${year}/${n}`;
}
