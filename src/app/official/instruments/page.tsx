"use client";

import { Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DataTable } from "@/components/data-table";
import { RegisterBar } from "@/components/instrument/register-bar";
import { PortalPage, Section } from "@/components/portal-page";
import { Button } from "@/components/ui/button";
import { instrumentColumns } from "@/components/tables/columns";
import { REGISTER_META, REGISTER_STATES, registerStateOf, type RegisterState } from "@/lib/register";
import { useDemoData, useToday } from "@/store/hooks";

/** Supports ?q= deep links from the ⌘K palette and ?state= from the overview. */
export default function InstrumentsPage() {
  return (
    <Suspense>
      <InstrumentsPageInner />
    </Suspense>
  );
}

function InstrumentsPageInner() {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q") ?? "";
  const state = REGISTER_STATES.find((s) => s === params.get("state")) ?? null;
  const d = useDemoData();
  const today = useToday();
  const columns = useMemo(() => instrumentColumns(d, today, { institution: true }), [d, today]);
  const rows = useMemo(() => (state ? d.instruments.filter((i) => registerStateOf(i, today) === state) : d.instruments), [d, state, today]);

  function choose(s: RegisterState) {
    router.replace(s === state ? "/official/instruments" : `/official/instruments?state=${s}`, { scroll: false });
  }

  return (
    <PortalPage href="/official/instruments">
      <RegisterBar english instruments={d.instruments} today={today} selected={state} onSelect={choose} />
      <Section
        title={state ? `${REGISTER_META[state].label} instruments` : "All instruments, with history"}
        aside={
          state && (
            <Button variant="outline" size="sm" onClick={() => choose(state)}>
              Show all
            </Button>
          )
        }
      >
        <DataTable key={`${q}-${state}`} initialFilter={q} columns={columns} data={rows} searchPlaceholder="Search instrument, bank or institution" initialSorting={[{ id: "maturity", desc: false }]} />
      </Section>
    </PortalPage>
  );
}
