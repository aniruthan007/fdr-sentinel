"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarX2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { addDays, daysBetween, formatDate } from "@/lib/dates";
import { formatINRCompact } from "@/lib/money";
import { StatCard, StatGrid } from "@/components/stat-card";
import { DataTable } from "@/components/data-table";
import { instrumentColumns } from "@/components/tables/columns";
import type { DemoData } from "@/data/seed";
import type { FinancialInstrument, ISODate } from "@/types";

const WINDOW = 90;
const WEEKDAYS = ["Mon", "", "Wed", "", "Fri", "", ""];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function weekdayMon0(date: ISODate): number {
  const [y, m, d] = date.split("-").map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

/** Signature moment 6: 90 days of Active maturities as a calendar heatmap; click a day to drill in. */
export function MaturityRadar({ data, today }: { data: DemoData; today: ISODate }) {
  const router = useRouter();
  const byDate = useMemo(() => {
    const m = new Map<ISODate, FinancialInstrument[]>();
    for (const i of data.instruments) {
      if (i.status !== "active" || !i.maturityDate) continue;
      m.set(i.maturityDate, [...(m.get(i.maturityDate) ?? []), i]);
    }
    return m;
  }, [data]);

  const firstWithMaturity = useMemo(() => {
    for (let n = 0; n <= WINDOW; n++) {
      const day = addDays(today, n);
      if (byDate.has(day)) return day;
    }
    return today;
  }, [byDate, today]);
  const [selected, setSelected] = useState<ISODate | null>(null);
  const active = selected ?? firstWithMaturity;

  // Columns are weeks starting Monday; the grid covers today … today + 90.
  const start = addDays(today, -weekdayMon0(today));
  const weeks = Math.ceil((daysBetween(start, addDays(today, WINDOW)) + 1) / 7);
  const overdue = data.instruments.filter((i) => i.status === "active" && i.maturityDate && i.maturityDate < today);
  const columns = useMemo(() => instrumentColumns(data, today, { institution: true }), [data, today]);
  const dayList = byDate.get(active) ?? [];

  const bands = [
    { label: "0–30 days", lo: 0, hi: 30 },
    { label: "31–60 days", lo: 31, hi: 60 },
    { label: "61–90 days", lo: 61, hi: 90 },
  ].map((b) => {
    const list = data.instruments.filter((i) => {
      if (i.status !== "active" || !i.maturityDate) return false;
      const n = daysBetween(today, i.maturityDate);
      return n >= b.lo && n <= b.hi;
    });
    return { ...b, count: list.length, paise: list.reduce((s, i) => s + i.amountPaise, 0) };
  });

  return (
    <div className="space-y-6">
      <StatGrid>
        <StatCard
          label="Matured, no successor"
          value={overdue.length}
          hint={overdue.length ? `${formatINRCompact(overdue.reduce((s, i) => s + i.amountPaise, 0))}, review required` : "None"}
          icon={CalendarX2}
          tone={overdue.length ? "danger" : "default"}
        />
        {bands.map((b) => (
          <StatCard key={b.label} label={b.label} value={b.count} hint={formatINRCompact(b.paise)} />
        ))}
      </StatGrid>

      <section aria-label="Maturity calendar">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">Next 90 days</h2>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><span className="size-2.5 bg-reg-expiring" /> ≤ 30 days</span>
            <span className="flex items-center gap-1"><span className="size-2.5 bg-reg-active" /> 31–90 days</span>
            <span className="flex items-center gap-1"><span className="size-2.5 border-2 border-foreground/70" /> Today</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="grid min-w-[32rem] gap-1" style={{ gridTemplateColumns: `2.25rem repeat(${weeks}, minmax(1.75rem, 1fr))` }}>
            {/* Month labels */}
            <span />
            {Array.from({ length: weeks }, (_, w) => {
              const day = addDays(start, w * 7);
              const prev = w === 0 ? null : addDays(start, (w - 1) * 7);
              const label = !prev || prev.slice(5, 7) !== day.slice(5, 7) ? MONTHS[Number(day.slice(5, 7)) - 1] : "";
              return (
                <span key={w} className="text-xs text-muted-foreground">
                  {label}
                </span>
              );
            })}
            {WEEKDAYS.map((wd, row) => (
              <div key={row} className="contents">
                <span className="flex items-center text-xs text-muted-foreground">{wd}</span>
                {Array.from({ length: weeks }, (_, w) => {
                  const day = addDays(start, w * 7 + row);
                  const n = daysBetween(today, day);
                  const inWindow = n >= 0 && n <= WINDOW;
                  const list = byDate.get(day) ?? [];
                  const count = inWindow ? list.length : 0;
                  const isToday = n === 0;
                  const isSel = day === active;
                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={!inWindow}
                      onClick={() => setSelected(day)}
                      aria-pressed={isSel}
                      aria-label={`${formatDate(day)}: ${count} maturing`}
                      title={inWindow ? `${formatDate(day)} · ${count} maturing` : undefined}
                      className={cn(
                        "relative h-9 rounded-sm text-sm font-bold tabular outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        !inWindow && "invisible",
                        count === 0 && "bg-muted text-transparent hover:bg-muted-foreground/20",
                        count > 0 && n <= 30 && "bg-reg-expiring text-[#12233a]",
                        count > 0 && n > 30 && "bg-reg-active text-white dark:text-[#08172e]",
                        isToday && "ring-2 ring-foreground/70 ring-offset-1 ring-offset-card",
                        isSel && "ring-2 ring-primary ring-offset-1 ring-offset-card",
                      )}
                    >
                      {count > 0 ? count : ""}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold">
          Maturing on {formatDate(active)}
          <span className="ml-2 font-normal text-muted-foreground">
            {daysBetween(today, active) === 0 ? "today" : `in ${daysBetween(today, active)} days`} · {dayList.length} instrument{dayList.length === 1 ? "" : "s"}
          </span>
        </h2>
        <DataTable
          columns={columns}
          data={dayList}
          emptyTitle="Nothing matures on this day"
          emptyDescription="Pick a coloured day on the calendar."
          onRowClick={(i) => {
            const c = data.cases.find((x) => x.instrumentIds.includes(i.id));
            if (c) router.push(c.type === "release" && c.releaseRequestId ? `/official/releases/${c.releaseRequestId}` : `/official/cases/${c.id}`);
          }}
        />
      </section>

      {overdue.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-status-danger">Matured without a recorded renewal</h2>
          <DataTable columns={columns} data={overdue} />
        </section>
      )}
    </div>
  );
}
