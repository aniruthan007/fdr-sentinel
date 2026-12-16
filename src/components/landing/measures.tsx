"use client";

import { MeasuresTable } from "@/components/measures-table";
import { Skeleton } from "@/components/ui/skeleton";
import { useT } from "@/lib/display-prefs";
import { useDemoStore } from "@/store/demo-store";
import { useToday } from "@/store/hooks";
import { Container } from "./primitives";

export function Measures() {
  const t = useT();
  const data = useDemoStore((s) => (s.status === "ready" ? s.data : null));
  const today = useToday();
  return (
    <section id="measures" className="scroll-mt-16 bg-canvas py-14 sm:py-20">
      <Container className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <div>
          <h2 className="display text-[1.75rem] text-balance sm:text-4xl">{t("Five things to measure.", "मापने योग्य पाँच बातें।")}</h2>
          <p className="mt-3 text-pretty text-muted-foreground">
            {t(
              "SIH26265 asks for measurable improvement, and the portal takes these readings from its own records. The figures here come from synthetic data: they show what is measured, not a result achieved. A before-and-after comparison needs a baseline from a pilot.",
              "SIH26265 मापनीय सुधार माँगता है, और पोर्टल ये आँकड़े अपने अभिलेखों से लेता है। यहाँ के आँकड़े कृत्रिम डेटा से हैं; ये बताते हैं कि क्या मापा जाता है, न कि कोई प्राप्त परिणाम। पहले और बाद की तुलना के लिए पायलट से आधार-रेखा चाहिए।",
            )}
          </p>
        </div>
        {data ? <MeasuresTable data={data} today={today} /> : <Skeleton className="h-96 w-full" />}
      </Container>
    </section>
  );
}
