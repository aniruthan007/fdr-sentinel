import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: LucideIcon;
  href?: string;
  tone?: "default" | "warning" | "danger" | "success";
}

const TONE: Record<Exclude<NonNullable<StatCardProps["tone"]>, "default">, string> = {
  warning: "text-status-warning",
  danger: "text-status-danger",
  success: "text-status-success",
};

/** One cell of a ruled strip of figures (see StatGrid). The icon appears only when the figure needs attention. */
export function StatCard({ label, value, hint, icon: Icon, href, tone = "default" }: StatCardProps) {
  const cell = "-mr-px -mb-px block h-full border bg-card px-4 py-3.5";
  const body = (
    <>
      <span className="flex items-center justify-between gap-2 text-sm font-semibold">
        {label}
        {Icon && tone !== "default" && <Icon className={cn("size-4 shrink-0", TONE[tone])} aria-hidden />}
      </span>
      <span className="font-display mt-1 block text-[1.75rem] leading-tight font-bold tabular">{value}</span>
      {hint && <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span>}
    </>
  );
  return href ? (
    <Link href={href} className={cn(cell, "relative transition-colors outline-none hover:bg-accent focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring")}>
      {body}
    </Link>
  ) : (
    <div className={cell}>{body}</div>
  );
}

/** Figures sit in one ruled strip, like totals at the head of a register, rather than as separate cards. */
export function StatGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 pr-px pb-px lg:grid-cols-4">{children}</div>;
}
