import type { ResourceType, TrackId } from "./types";

export type ResourceEntry = {
  id: string;
  title: string;
  description: string;
  trackIds: TrackId[];
  type: ResourceType;
  status: "planned" | "available";
  href?: string;
};

export const resourceEntries: ResourceEntry[] = [
  {
    id: "american-english-phonetics-course",
    title: "American English Pronunciation Course",
    description:
      "A free self-study course for American English sounds, IPA support, word stress, connected speech, and pronunciation practice.",
    trackIds: ["general", "ielts", "business"],
    type: "course",
    status: "available",
    href: "/american-english-phonetics-course",
  },
  {
    id: "tense-mastery-test",
    title: "English Tense Mastery Test",
    description:
      "A focused grammar diagnostic that checks how accurately you use English tenses in real situations.",
    trackIds: ["ielts", "business", "general"],
    type: "placement-test",
    status: "available",
    href: "/placement-test",
  },
  {
    id: "ielts-readiness-test",
    title: "IELTS Readiness Test",
    description: "A diagnostic for IELTS speaking, writing, vocabulary, and study readiness.",
    trackIds: ["ielts"],
    type: "placement-test",
    status: "planned",
  },
  {
    id: "business-meeting-phrases",
    title: "Meetings and Presentation Tool",
    description: "A workplace English tool for meeting language, presentation structure, and follow-up phrases.",
    trackIds: ["business"],
    type: "tool",
    status: "planned",
  },
  {
    id: "general-grammar-quiz",
    title: "Grammar Confidence Quiz",
    description: "A quiz for learners who need clearer grammar while speaking.",
    trackIds: ["general"],
    type: "quiz",
    status: "planned",
  },
  {
    id: "speaking-confidence-video",
    title: "Speaking Confidence Video",
    description: "A video lesson on speaking with less hesitation and more control.",
    trackIds: ["general", "business"],
    type: "video",
    status: "planned",
  },
  {
    id: "ielts-speaking-article",
    title: "IELTS Speaking Answer Structure",
    description: "A practical article explaining how to organize answers without sounding memorized.",
    trackIds: ["ielts"],
    type: "article",
    status: "planned",
  },
  {
    id: "business-free-webinar",
    title: "Free Business English Webinar",
    description: "A webinar for professionals who want clearer meetings and interviews.",
    trackIds: ["business"],
    type: "webinar",
    status: "planned",
  },
];

export const contentTypes: ResourceType[] = [
  "article",
  "course",
  "video",
  "quiz",
  "placement-test",
  "tool",
  "webinar",
];
