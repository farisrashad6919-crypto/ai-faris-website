import { PlacementQuiz } from "@/features/ielts/components/placement-quiz";
import { PageTitle, Panel } from "@/features/ielts/components/ui";
import { getStudentOr404 } from "@/features/ielts/student-session";

export const metadata = { title: "Level quiz" };

export default async function StudentPlacementPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await getStudentOr404(token);
  return (
    <>
      <PageTitle eyebrow="About 10 minutes" title="Level quiz" />
      <Panel>
        <PlacementQuiz backHref={`/ielts/s/${token}`} studentToken={token} />
      </Panel>
    </>
  );
}
