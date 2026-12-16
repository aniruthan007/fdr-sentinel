"use client";

import { usePathname } from "next/navigation";
import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";
import { TEXT_SIZES, useDisplayPrefs } from "@/lib/display-prefs";

const SIZE_LABELS = ["Smaller text", "Normal text", "Larger text"];

/**
 * Required on every page and not dismissible (CLAUDE.md §3.8). Shares its strip with the reader controls
 * Indian government sites carry: text size and, on the public pages, Hindi.
 */
export function PrototypeBanner() {
  const pathname = usePathname();
  const { lang, setLang, textSize, setTextSize } = useDisplayPrefs();
  const bilingual = pathname === "/" || pathname === "/enter";

  return (
    <div className="flex min-h-8 items-center justify-between gap-3 bg-band px-4 text-band-foreground sm:px-6">
      <p role="note" className="flex items-center gap-2 py-1.5 text-[0.6875rem] leading-tight font-semibold">
        <FlaskConical className="size-3.5 shrink-0 text-saffron" aria-hidden />
        PROTOTYPE · SYNTHETIC DATA · NOT CONNECTED TO AICTE OR ANY BANK
      </p>
      <div className="flex shrink-0 items-center gap-3 text-xs">
        <div className="hidden items-center sm:flex" role="group" aria-label="Text size">
          {TEXT_SIZES.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => setTextSize(s)}
              aria-label={SIZE_LABELS[i]}
              aria-pressed={textSize === s}
              className={cn(
                "flex h-7 min-w-7 items-center justify-center rounded-sm px-1 font-semibold outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-saffron",
                textSize === s ? "text-saffron" : "text-band-muted",
              )}
            >
              {["A−", "A", "A+"][i]}
            </button>
          ))}
        </div>
        {bilingual && (
          <button
            type="button"
            lang={lang === "hi" ? "en" : "hi"}
            onClick={() => setLang(lang === "hi" ? "en" : "hi")}
            className="h-7 rounded-sm bg-white/10 px-2.5 font-semibold outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-saffron"
          >
            {lang === "hi" ? "English" : "हिन्दी"}
          </button>
        )}
      </div>
    </div>
  );
}
