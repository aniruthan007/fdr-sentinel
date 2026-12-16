"use client";

import { useMemo } from "react";
import { useT } from "@/lib/display-prefs";
import { portalMeasures } from "@/lib/register";
import type { DemoData } from "@/data/seed";
import type { ISODate } from "@/types";

/**
 * The five improvements SIH26265 names, as readings on the synthetic records. Never presented as results achieved.
 * `english` keeps the portals, which are English only, independent of the public pages' language switch.
 */
export function MeasuresTable({ data, today, english }: { data: DemoData; today: ISODate; english?: boolean }) {
  const tr = useT();
  const t = (en: string, hi: string) => (english ? en : tr(en, hi));
  const rows = useMemo(() => portalMeasures(data, today), [data, today]);
  return (
    <dl className="border-t-2 border-band dark:border-border">
      {rows.map((m) => (
        <div key={m.key} className="grid gap-x-8 gap-y-1 border-b py-4 sm:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] sm:items-baseline">
          <dt>
            <span className="font-semibold">{t(m.name, m.hi)}</span>
            <span className="block text-sm text-pretty text-muted-foreground">{t(m.how, m.howHi)}</span>
          </dt>
          <dd className="flex items-baseline gap-3">
            <span className="font-display text-2xl font-bold whitespace-nowrap tabular">{m.value}</span>
            <span className="text-sm text-pretty text-muted-foreground">{t(m.detail, m.detailHi)}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
