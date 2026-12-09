import type { MinimalPair, SoundLesson, SoundWord } from "@/content/phonetics-course";

export const extraPracticeWords: Record<string, string[]> = {
  p: ["park", "puppy", "pencil", "purple", "people", "open", "apple", "stop"],
  b: ["blue", "bring", "better", "busy", "about", "rubber", "job", "web"],
  t: ["tea", "table", "teacher", "today", "better", "little", "write", "meet"],
  d: ["do", "door", "deep", "dollar", "middle", "ready", "food", "made"],
  k: ["key", "class", "clean", "quick", "music", "market", "take", "speak"],
  g: ["green", "great", "again", "bigger", "garden", "goes", "dog", "flag"],
  f: ["family", "feel", "first", "four", "after", "office", "life", "roof"],
  v: ["visit", "very", "video", "voice", "every", "travel", "move", "love"],
  theta: ["thank", "third", "thick", "thin", "month", "north", "bath", "teeth"],
  eth: ["the", "they", "these", "those", "other", "father", "smooth", "bathe"],
  s: ["sun", "same", "school", "simple", "listen", "missing", "bus", "nice"],
  z: ["zero", "zebra", "busy", "easy", "reason", "present", "has", "goes"],
  sh: ["show", "short", "sure", "English", "action", "special", "finish", "cash"],
  zh: ["pleasure", "decision", "usually", "visual", "treasure", "occasion", "beige", "massage"],
  h: ["hello", "hand", "help", "history", "behind", "ahead", "perhaps", "rehearse"],
  ch: ["cheap", "child", "change", "chance", "kitchen", "future", "each", "much"],
  j: ["June", "jump", "giant", "general", "enjoy", "orange", "large", "page"],
  m: ["make", "more", "morning", "money", "summer", "woman", "home", "room"],
  n: ["new", "need", "number", "never", "dinner", "sunny", "phone", "green"],
  ng: ["song", "long", "thing", "morning", "English", "strong", "young", "bring"],
  l: ["learn", "language", "listen", "little", "yellow", "family", "school", "feel"],
  r: ["read", "really", "around", "correct", "sorry", "teacher", "hard", "clear"],
  y: ["year", "young", "yellow", "yesterday", "beyond", "yes", "you", "use"],
  w: ["we", "word", "window", "weather", "away", "always", "quick", "question"],
  i: ["sheep", "seat", "clean", "green", "speak", "keep", "team", "please"],
  ih: ["ship", "fish", "milk", "big", "minute", "women", "English", "listen"],
  "eɪ": ["say", "make", "take", "late", "table", "paper", "play", "today"],
  eh: ["ten", "best", "help", "message", "ready", "many", "head", "said"],
  ae: ["man", "bag", "black", "apple", "family", "answer", "practice", "happen"],
  ah: ["father", "job", "stop", "doctor", "problem", "watch", "possible", "honest"],
  aw: ["call", "small", "talk", "always", "because", "thought", "bought", "law"],
  "oʊ": ["no", "show", "slow", "phone", "open", "only", "road", "home"],
  uh: ["look", "cook", "should", "woman", "push", "sugar", "would", "foot"],
  u: ["two", "school", "student", "room", "music", "move", "true", "soon"],
  cup: ["sun", "fun", "money", "brother", "enough", "other", "come", "does"],
  schwa: ["again", "sofa", "lesson", "problem", "support", "today", "around", "banana"],
  "er-stressed": ["girl", "word", "work", "world", "turn", "learn", "heard", "early"],
  "er-unstressed": ["mother", "father", "summer", "doctor", "color", "dollar", "answer", "better"],
  ai: ["I", "bike", "white", "bright", "high", "write", "night", "smile"],
  au: ["out", "down", "town", "sound", "mouth", "around", "flower", "hour"],
  oi: ["toy", "coin", "join", "point", "noise", "choice", "voice", "enjoy"],
};

export function getWordSpeechText(word: SoundWord) {
  return `Listen and repeat. ${word.text}. ${word.text}.`;
}

export function getPairSpeechText(pair: MinimalPair) {
  return `Listen and compare. First: ${pair.left}. Now: ${pair.right}. Repeat: ${pair.left}. ${pair.right}.`;
}

export function getSentenceSpeechText(sentence: string) {
  return `Listen and repeat the sentence. ${sentence}`;
}

export function getSoundSpeechText(sound: SoundLesson) {
  const words = getExpandedWords(sound)
    .slice(0, 4)
    .map((word) => word.text)
    .join(". ");

  return `Listen and repeat. ${sound.example.text}. ${sound.example.text}. Now practice: ${words}. Sentence: ${sound.sentences[0]}`;
}

export function getModuleExampleSpeechText(text: string) {
  return `Listen and repeat. ${text}`;
}

export function uniqueByText(words: SoundWord[]) {
  const seen = new Set<string>();

  return words.filter((word) => {
    const key = word.text.toLowerCase();
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

export function getExpandedWords(sound: SoundLesson) {
  const extraWords = extraPracticeWords[sound.id] ?? [];
  const words = uniqueByText([
    ...sound.words,
    ...extraWords.map((word) => ({ text: word, ipa: "" })),
  ]);

  return words.slice(0, 10);
}

export function getExpandedMinimalPairs(sound: SoundLesson) {
  const reversedPairs = sound.minimalPairs.map((pair) => ({
    left: pair.right,
    leftIpa: pair.rightIpa,
    right: pair.left,
    rightIpa: pair.leftIpa,
  }));

  return [...sound.minimalPairs, ...reversedPairs].slice(0, 6);
}

export function getPracticeSentences(sound: SoundLesson) {
  const words = getExpandedWords(sound).map((word) => word.text);
  const generated = [
    `Say ${words[0]}, ${words[1]}, and ${words[2]} slowly.`,
    `I can pronounce ${words[3]} and ${words[4]} clearly.`,
    `Listen to ${words[5]}, then repeat ${words[6]}.`,
    `Record ${words[7]} and ${words[8]} one more time.`,
  ].filter((sentence) => !sentence.includes("undefined"));

  return [...sound.sentences, ...generated].slice(0, 5);
}

export function getRepeatDrill(sound: SoundLesson) {
  const words = getExpandedWords(sound).slice(0, 5).map((word) => word.text);

  return [
    `${words[0]} - ${words[0]} - ${words[0]}`,
    `${words[1]} - ${words[1]} - ${words[1]}`,
    `${words[2]} - ${words[2]} - ${words[2]}`,
    `${words[3]} - ${words[3]} - ${words[3]}`,
    `${words[4]} - ${words[4]} - ${words[4]}`,
  ].filter((line) => !line.includes("undefined"));
}

export function getPracticeParagraph(sound: SoundLesson) {
  const words = getExpandedWords(sound).map((word) => word.text);

  return `Today I practice ${words[0]}, ${words[1]}, and ${words[2]}. I say ${words[3]} and ${words[4]} slowly. Then I read ${words[5]}, ${words[6]}, and ${words[7]} clearly. I record my voice and check the target sound.`;
}

export function getSelfCheck(sound: SoundLesson) {
  return [
    `Can I say ${sound.example.text} clearly?`,
    "Did I use the mouth position from the Learn section?",
    "Did I compare the minimal pairs slowly?",
    "Did I record the paragraph and listen again?",
    "What is one mistake I can fix next?",
  ];
}

export function getSoundQuiz(sound: SoundLesson) {
  const pair = sound.minimalPairs[0];
  const options = [sound.example.text, pair?.right, "not sure"].filter(Boolean) as string[];

  return [
    {
      question: `Which word practices the target sound in ${sound.title}?`,
      options,
      answer: sound.example.text,
      explanation: `${sound.example.text} is the main example word for this lesson.`,
    },
    {
      question: "What should you do after listening?",
      options: ["Repeat slowly", "Skip the sound", "Read silently only"],
      answer: "Repeat slowly",
      explanation: "Pronunciation improves when you listen first, then repeat with focus.",
    },
    {
      question: "What is the best final step?",
      options: ["Record yourself", "Close the lesson", "Ignore mistakes"],
      answer: "Record yourself",
      explanation: "Recording helps you notice the difference between your sound and the model.",
    },
  ];
}
