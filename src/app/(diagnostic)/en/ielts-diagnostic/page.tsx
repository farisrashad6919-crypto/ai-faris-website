import type { Metadata } from "next";
import { Diagnostic } from "@/features/ielts-diagnostic/diagnostic";
import { hasListeningAudio } from "@/features/ielts-diagnostic/availability";
import { listening } from "@/features/ielts-diagnostic/listening";
import { readingByTrack } from "@/features/ielts-diagnostic/reading";
import { publicSections } from "@/features/ielts-diagnostic/scoring";

export const metadata: Metadata = {
  title: "Free IELTS practice check",
  description: "Try short IELTS-style practice, check your answers, and see what to work on next.",
  robots: { index: false, follow: false },
};

export default function DiagnosticPage() {
  const audioReady = hasListeningAudio();
  return <div className="mx-auto grid max-w-6xl gap-5 px-4 pb-24 pt-8 sm:px-6 md:pt-12">
    <header className="grid max-w-xl gap-2">
      <p className="eyebrow">Free IELTS practice</p>
      <h1 className="text-4xl font-semibold">What should I practise next?</h1>
      <p className="leading-7">Try a short {audioReady ? "Reading or Listening" : "Reading"} check. See what you got right and what to work on next. It does not predict an IELTS band.</p>
    </header>
    <Diagnostic academic={publicSections(readingByTrack.academic)} general={publicSections(readingByTrack.general)} listening={audioReady ? publicSections(listening) : []} />
  </div>;
}
