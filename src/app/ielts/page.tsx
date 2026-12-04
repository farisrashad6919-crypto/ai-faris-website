import Link from "next/link";

import { PageTitle, Panel, SectionTitle } from "@/features/ielts/components/ui";

export default function IeltsHome() {
  return (
    <>
      <PageTitle eyebrow="IELTS practice" title="Write. Get marked. Improve.">
        A private practice space for Faris Rashad&apos;s IELTS students. Your writing is marked by a real teacher who keeps your history.
      </PageTitle>
      <div className="grid gap-5 md:grid-cols-2">
        <Panel>
          <SectionTitle>Already a student?</SectionTitle>
          <p className="muted-copy text-base leading-7">
            Use the private link Faris sent you. It opens your own page with your writing, feedback and practice.
            Keep the link to yourself.
          </p>
        </Panel>
        <Panel>
          <SectionTitle>Check your level</SectionTitle>
          <p className="muted-copy mb-4 text-base leading-7">
            Take the free adaptive grammar quiz. It gives you an estimated level in about ten minutes.
          </p>
          <Link className="button-primary" href="/ielts/placement">Take the placement quiz</Link>
        </Panel>
      </div>
    </>
  );
}
