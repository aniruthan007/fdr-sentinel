import { cn } from "@/lib/utils";
import { Rosette, WaveField } from "./guilloche";

/**
 * The stock every synthetic bank instrument is printed on: pale green paper, interlaced waves, a rosette and
 * an engraved frame. Sized with container-query units, so it scales as one sheet. Stays light in dark mode, as paper does.
 */
export function SecurityPaper({ children, className, plain }: { children: React.ReactNode; className?: string; plain?: boolean }) {
  return (
    <div className={cn("@container relative aspect-[1.55/1] w-full overflow-hidden bg-paper text-paper-ink select-none", className)}>
      {!plain && (
        <>
          <WaveField className="text-paper-line/20" />
          <Rosette className="absolute top-1/2 left-[62%] w-[52%] -translate-x-1/2 -translate-y-1/2 text-paper-line/35" strokeWidth={0.4} />
          <div className="pointer-events-none absolute inset-[1.4cqw] border border-paper-line/60" aria-hidden />
          <div className="pointer-events-none absolute inset-[2cqw] border border-paper-line/30" aria-hidden />
        </>
      )}
      {children}
    </div>
  );
}

/** A rubber-stamp impression. Always paired with the recorded reference, because the stamp is not the decision. */
export function Stamp({ label, reference, className, tone = "stamp" }: { label: string; reference: string; className?: string; tone?: "stamp" | "success" }) {
  return (
    <div
      className={cn(
        "rounded-[0.6cqw] border-[0.45cqw] px-[1.8cqw] py-[0.8cqw] text-center leading-tight mix-blend-multiply",
        tone === "success" ? "border-[#17633f] text-[#17633f]" : "border-stamp text-stamp",
        className,
      )}
    >
      <p className="font-display text-[3.4cqw] font-extrabold tracking-[0.04em] uppercase">{label}</p>
      <p className="font-mono text-[1.7cqw] font-semibold">{reference}</p>
    </div>
  );
}
