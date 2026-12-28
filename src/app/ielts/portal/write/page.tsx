import { randomUUID } from "node:crypto";
import Link from "next/link";
import { PageTitle } from "@/features/ielts/components/ui";
import { WritingBox } from "@/features/ielts/components/writing-box";
import { portalStudent } from "@/features/ielts/supabase";
import { promptsFor, TASK_LIMITS } from "@/features/ielts/writing/prompts";

export default async function Write({ searchParams }: { searchParams: Promise<{ task?: string }> }) {
  const access = await portalStudent();
  if (access.state !== "ready") return <PageTitle eyebrow="Student area" title="You cannot open this page now">Ask Faris if you need help.</PageTitle>;
  const task = (await searchParams).task === "task1" ? "task1" : "task2";
  return <><Link className="button-tertiary mb-3" href="/ielts/portal">My student page</Link>
    <PageTitle eyebrow="Writing practice" title={TASK_LIMITS[task].label}>The clock starts when you type.</PageTitle>
    <WritingBox prompts={promptsFor(task, access.student.track)} task={task} requestId={randomUUID()} /></>;
}
