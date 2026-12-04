import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Panel({ children, className, as: Tag = "section" }: { children: ReactNode; className?: string; as?: "section" | "div" | "article" }) {
  return <Tag className={cn("paper-panel rounded-lg p-5 md:p-7", className)}>{children}</Tag>;
}

export function PageTitle({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-2">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h1 className="text-3xl font-semibold leading-tight md:text-5xl">{title}</h1>
      {children ? <div className="muted-copy max-w-2xl text-base leading-7">{children}</div> : null}
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 text-xl font-semibold md:text-2xl">{children}</h2>;
}

export function Flash({ ok, error }: { ok?: string; error?: string }) {
  if (!ok && !error) return null;
  return (
    <p
      className={cn(
        "mb-5 rounded-md border px-4 py-3 text-sm font-medium",
        error ? "border-error/40 bg-accent-pale-red text-error" : "border-accent-blue/30 bg-accent-pale-blue text-primary",
      )}
      role={error ? "alert" : "status"}
    >
      {error ?? ok}
    </p>
  );
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label className="mb-1.5 block text-sm font-semibold text-primary" htmlFor={htmlFor}>
      {children}
    </label>
  );
}

export function Badge({ children, tone = "blue" }: { children: ReactNode; tone?: "blue" | "red" | "grey" }) {
  const tones = {
    blue: "bg-accent-pale-blue text-primary",
    red: "bg-accent-pale-red text-tertiary",
    grey: "bg-accent-mist text-secondary",
  } as const;
  return <span className={cn("inline-flex rounded-sm px-2 py-0.5 text-xs font-bold uppercase tracking-wide", tones[tone])}>{children}</span>;
}

export const trackLabel = (track: string) => (track === "academic" ? "Academic" : "General Training");

export function formatDate(value: string | null) {
  if (!value) return "";
  const d = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function daysUntil(date: string | null) {
  if (!date) return null;
  const target = new Date(`${date}T00:00:00Z`).getTime();
  const today = new Date();
  const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((target - start) / 86_400_000);
}

export function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
