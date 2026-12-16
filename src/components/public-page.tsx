"use client";

import { useDisplayPrefs } from "@/lib/display-prefs";

/** Scroll frame for the bilingual pages. `lang` switches type settings and screen-reader voice with the copy. */
export function PublicPage({ children }: { children: React.ReactNode }) {
  const { lang } = useDisplayPrefs();
  return (
    <div lang={lang} className="h-full overflow-y-auto bg-background motion-safe:scroll-smooth">
      {children}
    </div>
  );
}
