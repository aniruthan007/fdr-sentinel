"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, CircleCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { caseHref } from "@/components/tables/columns";
import { coverInForce } from "@/lib/coverage";
import { daysBetween, formatRelativeDays } from "@/lib/dates";
import { formatINR, formatINRCompact } from "@/lib/money";
import type { DemoData } from "@/data/seed";
import type { ISODate } from "@/types";

/** Policy rule ESCALATION_WINDOW_DAYS (demo configuration). */
const ESCALATE_DAYS = 7;

interface Item {
  key: string;
  urgent: boolean;
  title: string;
  detail: string;
  href: string;
}

/** What will go wrong if nobody acts, most urgent first. Links only to pages every reviewing role can open. */
export function NeedsIntervention({ data, today }: { data: DemoData; today: ISODate }) {
  const items = useMemo(() => {
    const out: (Item & { rank: number })[] = [];
    const inst = (id: string) => data.institutions.find((i) => i.id === id)?.name ?? "";
    for (const i of data.instruments) {
      if (i.status !== "active" || !i.maturityDate) continue;
      if (data.instruments.some((s) => s.predecessorInstrumentId === i.id)) continue;
      const days = daysBetween(today, i.maturityDate);
      if (days > ESCALATE_DAYS) continue;
      out.push({
        key: i.id,
        rank: days,
        urgent: days < 0,
        title: days < 0 ? `Matured ${formatRelativeDays(days)}, no replacement` : `Matures ${formatRelativeDays(days)}, no replacement`,
        detail: `${inst(i.institutionId)}, ${formatINRCompact(i.amountPaise)}`,
        href: "/official/maturity",
      });
    }
    for (const c of data.cases) {
      if (["approved", "rejected", "closed"].includes(c.status)) continue;
      const critical = data.findings.filter((f) => f.caseId === c.id && f.status !== "resolved" && f.severity === "critical").length;
      if (critical) out.push({ key: c.id, rank: 20, urgent: false, title: `${critical} critical difference${critical > 1 ? "s" : ""} on ${c.ref}`, detail: inst(c.institutionId), href: caseHref(c) });
      else if (c.status === "awaiting_institution") out.push({ key: c.id, rank: 30, urgent: false, title: `${c.ref} is waiting for the institution`, detail: inst(c.institutionId), href: caseHref(c) });
      else if (!c.assigneeId) out.push({ key: c.id, rank: 40, urgent: false, title: `${c.ref} has no officer assigned`, detail: inst(c.institutionId), href: caseHref(c) });
    }
    return out.sort((a, b) => a.rank - b.rank);
  }, [data, today]);

  if (items.length === 0) {
    return (
      <p className="flex items-center gap-2 border-y py-4 text-sm">
        <CircleCheck className="size-4 text-status-success" aria-hidden /> Nothing needs intervention.
      </p>
    );
  }
  return (
    <ul className="divide-y border border-t-2 border-t-band bg-card dark:border-t-border">
      {items.slice(0, 6).map((i) => (
        <li key={i.key}>
          <Link href={i.href} className="group flex items-center gap-3 px-4 py-3 transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
            <span className="min-w-0 flex-1">
              <span className={cn("block text-sm font-semibold", i.urgent && "text-status-danger")}>{i.title}</span>
              <span className="block truncate text-xs text-muted-foreground">{i.detail}</span>
            </span>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

const BUCKETS = Array.from({ length: 9 }, (_, i) => ({ lo: i === 0 ? 0 : i * 10 + 1, hi: (i + 1) * 10 }));

/** Value maturing in each ten-day span of the next 90 days. Amber is the 30-day reminder window, as on the register. */
export function MaturityOutlook({ data, today }: { data: DemoData; today: ISODate }) {
  const bars = useMemo(
    () =>
      BUCKETS.map((b) => {
        const list = data.instruments.filter((i) => {
          if (i.status !== "active" || !i.maturityDate) return false;
          const n = daysBetween(today, i.maturityDate);
          return n >= b.lo && n <= b.hi;
        });
        return { ...b, count: list.length, paise: list.reduce((s, i) => s + i.amountPaise, 0) };
      }),
    [data, today],
  );
  const max = Math.max(1, ...bars.map((b) => b.paise));
  return (
    <figure>
      <div className="flex h-64 items-end border-b border-foreground/40">
        {bars.map((b) => (
          <Tooltip key={b.lo}>
            <TooltipTrigger asChild>
              <div tabIndex={0} aria-label={`Days ${b.lo} to ${b.hi}: ${b.count} maturing, ${formatINR(b.paise, { whole: true })}`} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
                {b.count > 0 && <span className="mb-1 text-[0.6875rem] font-semibold whitespace-nowrap tabular">{formatINRCompact(b.paise).replace("₹", "")}</span>}
                <span className={cn("block w-6 max-w-[70%] rounded-t-[4px]", b.hi <= 30 ? "bg-reg-expiring" : "bg-reg-active")} style={{ height: `${(b.paise / max) * 78}%` }} />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              Days {b.lo} to {b.hi}: {b.count} maturing, {formatINR(b.paise, { whole: true })}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
      <div className="flex text-xs text-muted-foreground tabular" aria-hidden>
        {bars.map((b) => (
          <span key={b.lo} className="flex-1 pt-1.5 text-center">
            {b.hi}
          </span>
        ))}
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
        <span>Days from today; value in ₹</span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 bg-reg-expiring" aria-hidden /> Within 30 days
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 bg-reg-active" aria-hidden /> Later
        </span>
      </figcaption>
    </figure>
  );
}

/** All 36 states and union territories as equal tiles in rough position. A schematic, deliberately without boundaries. */
const TILES: [row: number, code: string, col: number, name: string][] = [
  [1, "JK", 2, "Jammu and Kashmir"], [1, "LA", 3, "Ladakh"],
  [2, "PB", 1, "Punjab"], [2, "CH", 2, "Chandigarh"], [2, "HP", 3, "Himachal Pradesh"],
  [3, "HR", 2, "Haryana"], [3, "DL", 3, "Delhi"], [3, "UK", 4, "Uttarakhand"], [3, "SK", 6, "Sikkim"], [3, "AR", 8, "Arunachal Pradesh"],
  [4, "RJ", 2, "Rajasthan"], [4, "UP", 3, "Uttar Pradesh"], [4, "BR", 4, "Bihar"], [4, "AS", 7, "Assam"], [4, "NL", 8, "Nagaland"],
  [5, "GJ", 1, "Gujarat"], [5, "MP", 2, "Madhya Pradesh"], [5, "CG", 3, "Chhattisgarh"], [5, "JH", 4, "Jharkhand"], [5, "WB", 5, "West Bengal"], [5, "ML", 7, "Meghalaya"], [5, "MN", 8, "Manipur"],
  [6, "DN", 1, "Dadra and Nagar Haveli and Daman and Diu"], [6, "MH", 2, "Maharashtra"], [6, "TG", 3, "Telangana"], [6, "OD", 4, "Odisha"], [6, "TR", 7, "Tripura"], [6, "MZ", 8, "Mizoram"],
  [7, "GA", 1, "Goa"], [7, "KA", 2, "Karnataka"], [7, "AP", 3, "Andhra Pradesh"],
  [8, "KL", 2, "Kerala"], [8, "TN", 3, "Tamil Nadu"], [8, "PY", 4, "Puducherry"],
  [9, "LD", 1, "Lakshadweep"], [9, "AN", 6, "Andaman and Nicobar Islands"],
];

export function StateCover({ data, today }: { data: DemoData; today: ISODate }) {
  const byState = useMemo(() => {
    const m = new Map<string, { required: number; cover: number; institutions: string[] }>();
    for (const i of data.institutions) {
      const row = m.get(i.state) ?? { required: 0, cover: 0, institutions: [] };
      row.required += data.obligations.filter((o) => o.institutionId === i.id && o.status !== "discharged").reduce((s, o) => s + o.requiredPaise, 0);
      row.cover += coverInForce(data, today, i.id);
      row.institutions.push(i.name);
      m.set(i.state, row);
    }
    return m;
  }, [data, today]);

  return (
    <figure>
      <div className="grid max-w-[26rem] grid-cols-8 gap-1">
        {TILES.map(([row, code, col, name]) => {
          const s = byState.get(name);
          const pct = s && s.required ? Math.round((s.cover / s.required) * 100) : null;
          const tile = "flex aspect-square flex-col items-center justify-center text-xs leading-tight";
          if (!s || pct === null) {
            return (
              <span key={code} title={name} style={{ gridRow: row, gridColumn: col }} className={cn(tile, "bg-muted text-muted-foreground")}>
                {code}
              </span>
            );
          }
          const full = pct >= 100;
          return (
            <Tooltip key={code}>
              <TooltipTrigger asChild>
                <Link
                  href={`/official/institutions?q=${encodeURIComponent(name)}`}
                  style={{ gridRow: row, gridColumn: col }}
                  aria-label={`${name}: ${pct}% of required cover in force`}
                  className={cn(
                    tile,
                    "font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    full ? "bg-reg-active text-white dark:text-[#08172e]" : "border-2 border-reg-matured bg-card text-foreground",
                  )}
                >
                  {code}
                  <span className="font-semibold tabular">{pct}%</span>
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                {name}: {formatINRCompact(s.cover)} in force of {formatINRCompact(s.required)} required. {s.institutions.join(", ")}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 bg-reg-active" aria-hidden /> Fully covered
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 border-2 border-reg-matured" aria-hidden /> Below requirement
        </span>
        <span>Schematic tiles, not a map. Grey: no demo institution.</span>
      </figcaption>
    </figure>
  );
}
