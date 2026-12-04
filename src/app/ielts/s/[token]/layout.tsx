import type { ReactNode } from "react";

import Link from "next/link";

import { getStudentOr404 } from "@/features/ielts/student-session";
import { getStore } from "@/features/ielts/store";
import { trackLabel } from "@/features/ielts/components/ui";

export default async function StudentLayout({ children, params }: { children: ReactNode; params: Promise<{ token: string }> }) {
  const { token } = await params;
  const student = await getStudentOr404(token);
  void getStore().touchStudent(student.id).catch(() => undefined);
  const base = `/ielts/s/${token}`;
  const items = [
    { href: base, label: "Home" },
    { href: `${base}/write`, label: "Write" },
    { href: `${base}/feedback`, label: "Feedback" },
    { href: `${base}/practice`, label: "Practice" },
    { href: `${base}/placement`, label: "Level quiz" },
  ];
  return (
    <>
      <p className="muted-copy mb-3 text-sm">
        {student.name} · {trackLabel(student.track)}
      </p>
      <nav aria-label="Your pages" className="-mx-1 mb-6 flex gap-1 overflow-x-auto pb-1">
        {items.map((item) => (
          <Link className="button-secondary shrink-0 !px-4 !py-2" href={item.href} key={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
      {children}
    </>
  );
}
