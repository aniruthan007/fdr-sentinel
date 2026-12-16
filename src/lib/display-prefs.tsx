"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Lang = "en" | "hi";
/** Text-size steps, as a percentage of the browser's own default size. */
export const TEXT_SIZES = [93.75, 100, 112.5] as const;

interface DisplayPrefs {
  lang: Lang;
  setLang: (l: Lang) => void;
  textSize: number;
  setTextSize: (s: number) => void;
}

const KEY = "deposit-docket-display";
const Ctx = createContext<DisplayPrefs>({ lang: "en", setLang: () => {}, textSize: 100, setTextSize: () => {} });

/** Reader preferences kept apart from the demo records, so "Reset demo" does not change how the page reads. */
export function DisplayPrefsProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [textSize, setSizeState] = useState<number>(100);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as { lang?: Lang; textSize?: number };
      if (saved.lang === "hi") setLangState("hi");
      if (saved.textSize && (TEXT_SIZES as readonly number[]).includes(saved.textSize)) setSizeState(saved.textSize);
    } catch {
      // Storage can be blocked; defaults still work.
    }
  }, []);

  useEffect(() => {
    document.documentElement.style.fontSize = textSize === 100 ? "" : `${textSize}%`;
  }, [textSize]);

  const save = useCallback((next: { lang: Lang; textSize: number }) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Not persisted; the choice still applies to this visit.
    }
  }, []);

  const value = useMemo<DisplayPrefs>(
    () => ({
      lang,
      textSize,
      setLang: (l) => {
        setLangState(l);
        save({ lang: l, textSize });
      },
      setTextSize: (s) => {
        setSizeState(s);
        save({ lang, textSize: s });
      },
    }),
    [lang, textSize, save],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDisplayPrefs() {
  return useContext(Ctx);
}

/** `t(english, hindi)` — copy stays beside the element it labels. Public pages only; the portals are in English. */
export function useT() {
  const { lang } = useDisplayPrefs();
  return useCallback(<T,>(en: T, hi: T): T => (lang === "hi" ? hi : en), [lang]);
}
