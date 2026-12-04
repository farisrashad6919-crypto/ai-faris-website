"use client";

import { useState, useTransition } from "react";

import { toggleLinkAction } from "../student-actions";

type Item = { id: string; url: string; title: string; note: string; dueDate: string | null; due: string; overdue: boolean };

export function LinkChecklist({ token, links, done }: { token: string; links: Item[]; done: string[] }) {
  const [checked, setChecked] = useState(new Set(done));
  const [, startTransition] = useTransition();

  function toggle(id: string, value: boolean) {
    const next = new Set(checked);
    if (value) next.add(id);
    else next.delete(id);
    setChecked(next);
    startTransition(async () => {
      const res = await toggleLinkAction(token, id, value);
      if (!res.ok) setChecked(checked);
    });
  }

  if (links.length === 0) return <p className="muted-copy text-base">Nothing assigned yet. Your teacher will add links here.</p>;

  return (
    <ul className="flex flex-col gap-3">
      {links.map((link) => {
        const isDone = checked.has(link.id);
        return (
          <li className="flex items-start gap-3 rounded-md border border-outline-variant/50 bg-surface-container-lowest/70 p-3" key={link.id}>
            <input
              aria-label={`Mark "${link.title}" as done`}
              checked={isDone}
              className="mt-1 size-6 shrink-0 accent-[#2d65de]"
              onChange={(e) => toggle(link.id, e.target.checked)}
              type="checkbox"
            />
            <div className="min-w-0">
              <a
                className={`break-words text-base font-semibold text-primary underline decoration-accent-blue/40 underline-offset-4 ${isDone ? "opacity-60 line-through" : ""}`}
                href={link.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                {link.title}
              </a>
              {link.note ? <p className="muted-copy mt-1 text-sm leading-6">{link.note}</p> : null}
              {link.dueDate ? (
                <p className={`mt-1 text-xs font-semibold ${link.overdue && !isDone ? "text-error" : "text-secondary"}`}>
                  Due {link.due}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
