import type { Metadata } from "next";

import { PlacementQuiz } from "@/features/ielts/components/placement-quiz";
import { PageTitle, Panel } from "@/features/ielts/components/ui";

export const metadata: Metadata = { title: "Placement quiz" };

export default function PublicPlacementPage() {
  return (
    <>
      <PageTitle eyebrow="Free" title="Placement quiz" />
      <Panel>
        <PlacementQuiz />
      </Panel>
    </>
  );
}
