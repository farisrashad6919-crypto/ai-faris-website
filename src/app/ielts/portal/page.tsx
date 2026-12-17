import Link from "next/link";
import { Panel, PageTitle, SectionTitle } from "@/features/ielts/components/ui";
import { signOut } from "@/features/ielts/student-actions";
import { portalStudent } from "@/features/ielts/supabase";

export default async function Portal() {
  const access = await portalStudent();
  if (access.state !== "ready") return <PageTitle eyebrow="Student area" title={access.state === "offline" ? "Try again later" : "Your account is not ready"}>
    {access.state === "offline" ? "The student area is not open right now." : "Ask Faris to add you to the student area."}
  </PageTitle>;
  const { data, error } = await access.client.from("ielts_writing").select("id,task,word_count,submitted_at")
    .eq("student_id", access.accountId).order("submitted_at", { ascending: false }).limit(10);
  return <><PageTitle eyebrow="Student area" title={`Hi, ${access.student.display_name}`}>
    {access.student.track === "academic" ? "Academic" : "General Training"} IELTS
    {access.student.target_half_steps ? ` · Target ${access.student.target_half_steps / 2}` : ""}
    {access.student.exam_date ? ` · Exam: ${access.student.exam_date}` : ""}
  </PageTitle><div className="grid gap-4">
    <Panel><SectionTitle>Write an answer</SectionTitle><div className="flex flex-wrap gap-3">
      <Link className="button-primary" href="/ielts/portal/write?task=task1">Task 1</Link><Link className="button-secondary" href="/ielts/portal/write?task=task2">Task 2</Link>
    </div></Panel><Panel><SectionTitle>Recent answers</SectionTitle>
      {error ? <p>We could not load your answers. Try again later.</p> : data.length ? <ul className="list-inside list-disc">
        {data.map((row) => <li key={row.id}>{row.task === "task1" ? "Task 1" : "Task 2"} · {row.word_count} words · {new Date(row.submitted_at).toISOString().slice(0, 10)}</li>)}
      </ul> : <p>No answers yet.</p>}
    </Panel><form action={signOut}><button className="button-secondary">Sign out</button></form>
  </div></>;
}
