import { diagnosticOpen } from "@/config/ielts";

import { text } from "./locale-copy";
import type { FutureItem, TrackContent } from "./types";

/*
 * English copy for the IELTS programme page, written around one student on one
 * journey instead of the old three-track framing. It uses the words the home
 * page, the programmes page and the marking page already use.
 *
 * English only. The seven other locales keep the page they serve today, so
 * nothing here is read unless the locale is en and the track is ielts.
 */

type EnglishIeltsJourney = Pick<
  TrackContent,
  | "eyebrow"
  | "description"
  | "primaryCta"
  | "secondaryCta"
  | "tertiaryCta"
  | "audience"
  | "painPoints"
  | "whyItMatters"
  | "howIHelp"
  | "curriculum"
  | "notFor"
  | "faq"
>;

export const englishIeltsJourney: EnglishIeltsJourney = {
  eyebrow: text("IELTS preparation, start to test day"),
  description: text(
    "One journey, Academic or General Training: find where you are, set your band and your date, practise what costs you marks, and get your writing marked on the four criteria.",
  ),
  primaryCta: text("Book a trial lesson on Preply"),
  secondaryCta: text("See how writing is marked"),
  tertiaryCta: text("Take the tense test"),
  audience: [
    "You are taking IELTS for university, work or migration.",
    "You have a target band and a test date, or you are close to setting one.",
    "You are ready to write and speak regularly, and to have both marked.",
  ],
  painPoints: [
    "Speaking that stalls once the two minutes start",
    "Writing with no clear position and no job for each paragraph",
    "Grammar that holds in practice and breaks under the clock",
    "Vocabulary that repeats itself",
    "Nerves that eat the reading and listening time",
    "Practice with no feedback, so the same mistakes stay",
  ],
  whyItMatters:
    "IELTS rewards clarity, control and timing. Practice questions alone rarely change a band; feedback on your own answers does. Every answer you send comes back with a reason and one next step.",
  howIHelp: [
    "Find where you are: one writing answer and a two-minute speaking sample show what is costing you marks.",
    "Practise the right things: exercises chosen from the question types and the grammar your own answers got wrong.",
    "Get your writing marked on the four criteria, with a reason for each band and the next thing to fix.",
  ],
  curriculum: [
    "Speaking Part 1, 2 and 3: what each part is actually asking",
    "Writing Task 1 and Task 2: position, paragraph jobs, and the clock",
    "Vocabulary and grammar corrected against the criteria",
    "Speaking marked live in the lesson, because fluency has to be heard",
    "Reading and listening: the question types that decide your band",
  ],
  notFor: [
    "Anyone looking for shortcuts instead of practice",
    "Anyone who would rather not have their mistakes named",
    "Anyone looking for a promised band without doing the work",
  ],
  faq: [
    {
      question: "Can we focus mainly on speaking?",
      answer:
        "Yes. If speaking is what is costing you marks, it can be the centre of the lessons: answer structure, fluency, and a marked run at Part 2 and Part 3 each time.",
    },
    {
      question: "Do you help with writing?",
      answer:
        "Yes. You write Task 1 or Task 2, and it comes back banded on the four criteria with a reason for each band and the next thing to fix.",
    },
    {
      question: "Is this suitable for serious teen candidates?",
      answer:
        "Yes, if the learner is ready for consistent practice and clear feedback.",
    },
  ],
};

/*
 * Section headings that live in the shared component rather than in the track
 * data. Keyed by the English string the component already passes, so the same
 * component keeps its wording on every other page and in every other locale.
 */
const englishIeltsSectionCopyBase: Record<string, string> = {
  "Structured feedback": "Marked by me",
  "Clear correction, goals, and practice loops.":
    "Four criteria, a reason for each band, and the next thing to fix.",
  "The problems this track is designed to fix": "What usually costs you marks",
  "Mini curriculum": "What we work on",
  "A focused menu of areas we can train depending on your level, deadline, and goal.":
    "Chosen by what your own answers show, not by a fixed syllabus.",
  "A quick fit check": "It is not for everyone",
  "Track FAQ": "Questions about IELTS preparation",
  "Start with the right track, then build momentum.":
    "Start where you are, then build momentum.",
};

/*
 * The free check is the public diagnostic, which is built but not open until
 * Faris has heard the four recordings. With the flag off, nothing on this page
 * offers it, exactly as the placement page does not.
 */
const englishIeltsSectionCopyOpen: Record<string, string> = {
  "Explore tools, quizzes, tests, videos, and webinars connected to this program.":
    "Free practice, the free check, and the webinar list: what keeps the week moving between lessons.",
  "Book on Preply for the fastest first step, or use the form if you want a course, webinar, training, or placement-test path.":
    "Book a trial lesson on Preply for the fastest first step, or use the form if you want the free check or a marked answer first.",
};

const englishIeltsSectionCopyClosed: Record<string, string> = {
  "Explore tools, quizzes, tests, videos, and webinars connected to this program.":
    "Free practice, the marking page, and the webinar list: what keeps the week moving between lessons.",
  "Book on Preply for the fastest first step, or use the form if you want a course, webinar, training, or placement-test path.":
    "Book a trial lesson on Preply for the fastest first step, or use the form if you want a marked answer or the free practice first.",
};

export const englishIeltsSectionCopy: Record<string, string> = {
  ...englishIeltsSectionCopyBase,
  ...(diagnosticOpen ? englishIeltsSectionCopyOpen : englishIeltsSectionCopyClosed),
};

export const englishIeltsSectionLabels = {
  audience: "Where you are now",
  audienceDescription:
    "Where you are decides what comes first: a plan for your date, a marked answer, or a speaking sample.",
  why: "Why this matters",
  nextEyebrow: "Next step",
  nextTitle: "What happens next",
  finalEyebrow: "Start here",
};

const englishIeltsWhatNextClosed = [
  "I read your inquiry with the goal and the date you gave.",
  "You get the most useful next step: a trial lesson on Preply, a marked writing answer, or the free practice on the site.",
  "If you are ready now, Preply is the fastest way to book a first lesson.",
];

const englishIeltsWhatNextOpen = [
  "I read your inquiry with the goal and the date you gave.",
  "You get the most useful next step: a trial lesson on Preply, the free check, a marked writing answer, or the free practice on the site.",
  "If you are ready now, Preply is the fastest way to book a first lesson.",
];

export const englishIeltsWhatNext = diagnosticOpen
  ? englishIeltsWhatNextOpen
  : englishIeltsWhatNextClosed;

export const englishIeltsSeoDescription =
  "IELTS preparation, Academic and General Training: find where you are, set your band and your date, practise what costs you marks, and get your writing marked on the four criteria.";

/*
 * Four of the six resource cards on the page have nothing behind them: no page,
 * no date, no file. They are marked as in preparation, the way the resources
 * page already treats what is not written yet. The tense test links to a live
 * page and the writing feedback card describes the marking page, so both are
 * left alone.
 */
const englishIeltsInPreparation: Record<string, string> = {
  "IELTS Mini Quizzes":
    "In preparation, not live yet. Fast practice for grammar, vocabulary and strategy.",
  "IELTS Videos":
    "In preparation, not live yet. Speaking and writing breakdowns.",
  "IELTS Articles":
    "In preparation, not live yet. Practical study guidance and band strategy.",
  "IELTS Speaking Intensive":
    "In preparation, not live yet. A focused speaking session, marked live, once there is a date for it.",
};

/*
 * The writing feedback card describes the marking page, which exists, so it
 * gets the same "Open resource" link the tense test has.
 */
const englishIeltsDestination: Record<string, string> = {
  "IELTS Writing Feedback": "/ielts-marking",
};

export function withEnglishIeltsPreparation(items: FutureItem[]): FutureItem[] {
  return items.map((item) => {
    const description = englishIeltsInPreparation[item.title];
    const href = englishIeltsDestination[item.title];

    if (description) {
      return { ...item, description };
    }

    return href ? { ...item, href } : item;
  });
}
