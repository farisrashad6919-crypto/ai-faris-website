import { notFound } from "next/navigation";

import { FeedbackView } from "@/features/ielts/components/feedback-view";
import { PageTitle } from "@/features/ielts/components/ui";
import { getStudentOr404 } from "@/features/ielts/student-session";
import { getStore } from "@/features/ielts/store";
import { TASK_LIMITS } from "@/features/ielts/writing/prompts";

export const metadata = { title: "Feedback" };

export default async function FeedbackDetail({ params }: { params: Promise<{ token: string; id: string }> }) {
  const { token, id } = await params;
  const student = await getStudentOr404(token);
  const store = getStore();
  const submission = await store.getSubmission(id);
  // A student only ever sees their own returned work.
  if (!submission || submission.studentId !== student.id || submission.status !== "returned") notFound();
  const feedback = await store.getFeedback(id);
  if (!feedback || !feedback.returnedAt) notFound();
  return (
    <>
      <PageTitle eyebrow={TASK_LIMITS[submission.task].label} title={submission.promptTitle || "Free writing"} />
      <FeedbackView feedback={feedback} submission={submission} />
    </>
  );
}
