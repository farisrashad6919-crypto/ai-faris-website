import type { ReactNode } from "react";

import Link from "next/link";

import { logoutAction } from "@/features/ielts/admin-actions";
import { requireAdmin } from "@/features/ielts/auth";

export default async function DeskLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const items = [
    { href: "/ielts/admin", label: "Students" },
    { href: "/ielts/admin/review", label: "Marking" },
    { href: "/ielts/admin/links", label: "Link hub" },
    { href: "/ielts/admin/prompts", label: "Prompts" },
    { href: "/ielts/admin/messages", label: "Messages" },
  ];
  return (
    <>
      <nav aria-label="Teacher desk" className="-mx-1 mb-6 flex items-center gap-1 overflow-x-auto pb-1">
        {items.map((item) => (
          <Link className="button-secondary shrink-0 !px-4 !py-2" href={item.href} key={item.href}>{item.label}</Link>
        ))}
        <form action={logoutAction} className="ms-auto shrink-0">
          <button className="button-tertiary px-3" type="submit">Sign out</button>
        </form>
      </nav>
      {children}
    </>
  );
}
