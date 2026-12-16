import Link from "next/link";
import { cn } from "@/lib/utils";

/** A sheet with its successor behind it: one deposit, every replacement linked. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={cn("size-7 shrink-0", className)} aria-hidden>
      <path d="M8.5 3.5h16v16.5h-4" fill="none" stroke="var(--saffron)" strokeWidth="2.5" />
      <path d="M3.5 8h16v16.5h-16z" fill="currentColor" />
      <path d="M7 13.2h9M7 16.8h9M7 20.4h5" stroke="var(--brand-cut, var(--background))" strokeWidth="1.8" />
    </svg>
  );
}

/** `onBand` for navy surfaces (sidebar, footer). */
export function Brand({ href = "/", className, onBand }: { href?: string; className?: string; onBand?: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
        onBand ? "text-white [--brand-cut:var(--band)]" : "text-band dark:text-foreground",
        className,
      )}
    >
      <BrandMark />
      <span className="font-display text-lg leading-none font-extrabold tracking-[-0.01em] whitespace-nowrap">Deposit Docket</span>
    </Link>
  );
}
