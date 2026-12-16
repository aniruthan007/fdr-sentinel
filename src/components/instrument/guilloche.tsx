"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/** One closed wave ring. `r` radius, `a` wave height, `n` waves. Rounded so server and client render the same markup. */
function ring(r: number, a: number, n: number, steps = 180): string {
  let d = "";
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const rad = r + a * Math.cos(n * t);
    d += `${i ? "L" : "M"}${(rad * Math.cos(t)).toFixed(1)} ${(rad * Math.sin(t)).toFixed(1)}`;
  }
  return `${d}Z`;
}

/** Each ring is the same curve repeated at small rotations, which is how engraved rosettes are built up. */
const RINGS = [
  { d: ring(88, 9, 24, 288), n: 24, copies: 5 },
  { d: ring(66, 13, 12), n: 12, copies: 7 },
  { d: ring(41, 13, 8), n: 8, copies: 7 },
  { d: ring(18, 9, 6), n: 6, copies: 5 },
];

/** Guilloche rosette, the engraved security pattern of bank instruments. Decorative: always hidden from assistive tech. */
export function Rosette({ className, animate, strokeWidth = 0.35 }: { className?: string; animate?: boolean; strokeWidth?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="-100 -100 200 200" className={cn("pointer-events-none", animate && "guilloche-turn", className)} fill="none" stroke="currentColor" strokeWidth={strokeWidth} aria-hidden>
      <defs className={animate ? "guilloche-draw" : undefined}>
        {RINGS.map((r, i) => (
          <path key={i} id={`${id}r${i}`} d={r.d} pathLength={animate ? 1 : undefined} vectorEffect="none" />
        ))}
      </defs>
      {RINGS.map((r, i) =>
        Array.from({ length: r.copies }, (_, k) => (
          <use key={`${i}-${k}`} href={`#${id}r${i}`} transform={`rotate(${((360 / r.n / r.copies) * k).toFixed(2)})`} />
        )),
      )}
    </svg>
  );
}

/** Fine interlaced waves that fill the background of security paper. */
export function WaveField({ className }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const wave = (y: number, a: number) => `M0 ${y}Q15 ${y - a} 30 ${y}T60 ${y}`;
  return (
    <svg className={cn("pointer-events-none absolute inset-0 size-full", className)} aria-hidden>
      <defs>
        <pattern id={id} width="60" height="10" patternUnits="userSpaceOnUse">
          <path d={`${wave(5, 8)}${wave(5, -8)}${wave(5, 3)}`} fill="none" stroke="currentColor" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
