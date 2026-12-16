"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { navFor } from "@/lib/nav";
import { ROLE_LABELS } from "@/lib/authz";
import { useDemoData, useSession } from "@/store/hooks";
import type { Portal } from "@/types";
import { Brand } from "./brand";

export function AppSidebar({ portal, onNavigate }: { portal: Portal; onNavigate?: () => void }) {
  const pathname = usePathname();
  const session = useSession();
  const data = useDemoData();
  if (!session) return null;

  const items = navFor(portal, session.role);
  const groups = [...new Set(items.map((i) => i.group))];
  const institution = session.institutionId ? data.institutions.find((i) => i.id === session.institutionId) : undefined;
  const root = portal === "institution" ? "/institution" : "/official";
  // Same audience rules as the notifications pages.
  const unread = data.notifications.filter(
    (n) =>
      !n.readAt &&
      (portal === "institution"
        ? n.institutionId === session.institutionId
        : n.recipientRole !== null && (n.recipientRole === session.role || session.role === "auditor" || session.role === "supervisor")),
  ).length;

  return (
    <div className="flex h-full flex-col text-sidebar-foreground">
      <div className="flex h-14 items-center border-b border-sidebar-border px-4">
        <Brand href={root} onBand />
      </div>

      <div className="border-b border-sidebar-border px-4 py-3">
        <p className="text-xs font-medium text-sidebar-foreground/75">
          {portal === "institution" ? "Institution Portal" : "Official Operations"}
        </p>
        <p className="mt-0.5 truncate text-sm font-semibold text-white" title={institution?.name}>
          {institution ? institution.name : ROLE_LABELS[session.role]}
        </p>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-2 py-4" aria-label="Primary">
        {groups.map((group) => (
          <div key={group}>
            <p className="px-2 pb-1.5 text-xs font-medium text-sidebar-foreground/75">{group}</p>
            <ul className="space-y-0.5">
              {items
                .filter((i) => i.group === group)
                .map((item) => {
                  const active = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex items-center gap-2.5 rounded-sm px-2 py-2 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                          active
                            ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground before:absolute before:inset-y-1.5 before:-left-2 before:w-1 before:bg-saffron"
                            : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                        )}
                      >
                        <item.icon className={cn("size-4 shrink-0", active ? "text-saffron" : "text-sidebar-foreground/70")} aria-hidden />
                        {item.label}
                        {item.href.endsWith("/notifications") && unread > 0 && (
                          <span className="ml-auto rounded-sm bg-saffron px-1.5 text-xs font-bold text-band tabular" aria-label={`${unread} unread`}>
                            {unread}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-2.5 rounded-md px-1 py-1">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-white/15 text-xs font-semibold text-white">
            {session.name
              .replace(/^Dr\.\s*/, "")
              .split(" ")
              .map((p) => p[0])
              .slice(0, 2)
              .join("")}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{session.name}</p>
            <p className="truncate text-xs text-sidebar-foreground/75">{ROLE_LABELS[session.role]}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
