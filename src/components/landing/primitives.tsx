"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/** Fades content in once as it scrolls into view. */
export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-48px" }}
      transition={{ duration: 0.3, ease: "easeOut", delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[76rem] px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function LandingSection({
  id,
  title,
  lede,
  children,
  className,
}: {
  id?: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-16 border-t py-14 sm:py-20", className)}>
      <Container>
        <div className="mb-8 max-w-3xl sm:mb-10">
          <h2 className="display text-[1.75rem] text-balance sm:text-4xl">{title}</h2>
          {lede && <p className="mt-3 text-pretty text-muted-foreground sm:text-lg">{lede}</p>}
        </div>
        {children}
      </Container>
    </section>
  );
}
