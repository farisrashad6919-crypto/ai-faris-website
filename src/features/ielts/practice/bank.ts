import type { CefrLevel, IeltsTrack } from "../types";

export type PracticeSkill = "grammar" | "lexis" | "task1";

export type PracticeItem = {
  id: string;
  level: CefrLevel;
  skill: PracticeSkill;
  /** "both" items suit every student. Task 1 drills are specific to a track. */
  track: IeltsTrack | "both";
  stem: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};

type Row = [stem: string, options: string[], answerIndex: number, explanation: string];

function make(level: CefrLevel, skill: PracticeSkill, track: IeltsTrack | "both", prefix: string, rows: Row[]): PracticeItem[] {
  return rows.map(([stem, options, answerIndex, explanation], i) => ({
    id: `${prefix}-${String(i + 1).padStart(2, "0")}`,
    level,
    skill,
    track,
    stem,
    options,
    answerIndex,
    explanation,
  }));
}

/*
 * Starter bank. Every item is original wording written for this site. Nothing is copied from a published course
 * book, the English Grammar Profile or the English Vocabulary Profile. Faris reviews batches before they go live.
 */
export const practiceBank: PracticeItem[] = [
  ...make("A1", "grammar", "both", "g-a1", [
    ["My sister ___ a teacher.", ["am", "is", "are", "be"], 1, "Use is with he, she and it."],
    ["We ___ football on Fridays.", ["plays", "play", "playing", "is play"], 1, "With we, the present simple verb has no -s."],
    ["There ___ a park near my house.", ["is", "are", "have", "does"], 0, "A park is singular, so use there is."],
    ["___ you like tea?", ["Are", "Do", "Is", "Does"], 1, "Questions with like use do or does, not be."],
    ["I have ___ apple and a sandwich.", ["a", "an", "the", "some"], 1, "Apple starts with a vowel sound, so use an."],
  ]),
  ...make("A1", "lexis", "both", "l-a1", [
    ["I wake up at seven and have ___ at eight.", ["breakfast", "bedroom", "bicycle", "birthday"], 0, "Breakfast is the first meal of the day."],
    ["My mother's mother is my ___.", ["aunt", "grandmother", "cousin", "niece"], 1, "Your parent's mother is your grandmother."],
    ["It is very cold today. Wear a ___.", ["swimsuit", "sandal", "coat", "shorts"], 2, "A coat keeps you warm."],
    ["Please ___ the door. It is open.", ["close", "cook", "clean", "carry"], 0, "Close is the opposite of open."],
    ["A person who teaches students is a ___.", ["doctor", "driver", "teacher", "waiter"], 2, "A teacher teaches students."],
  ]),
  ...make("A2", "grammar", "both", "g-a2", [
    ["Yesterday we ___ to the market.", ["go", "goes", "went", "gone"], 2, "Go is irregular: the past simple is went."],
    ["She is ___ than her brother.", ["tall", "taller", "tallest", "more tall"], 1, "Add -er to short adjectives to compare two people."],
    ["I ___ my homework when you called.", ["was doing", "did", "do", "am doing"], 0, "Use the past continuous for an action in progress at a past moment."],
    ["There isn't ___ milk in the fridge.", ["many", "any", "a", "few"], 1, "Use any with uncountable nouns in negatives."],
    ["We ___ visit my uncle next weekend.", ["are going to", "went to", "have gone to", "were going"], 0, "Use going to for plans."],
  ]),
  ...make("A2", "lexis", "both", "l-a2", [
    ["The train was late, so I missed my ___.", ["connection", "invention", "direction", "education"], 0, "A connection is the next train or bus you need to catch."],
    ["Can you ___ me your pen? I forgot mine.", ["borrow", "lend", "rent", "owe"], 1, "You lend something to someone. You borrow it from someone."],
    ["The hotel room was small but ___.", ["comfortable", "comfortably", "comfort", "comforted"], 0, "After be, use an adjective."],
    ["I need to ___ an appointment with the dentist.", ["do", "make", "have to", "take away"], 1, "The collocation is make an appointment."],
    ["She spoke so ___ that I could not hear her.", ["quietly", "quickly", "slowly", "heavily"], 0, "Quietly explains why she could not be heard."],
  ]),
  ...make("B1", "grammar", "both", "g-b1", [
    ["I have lived here ___ 2019.", ["for", "since", "from", "during"], 1, "Use since with a starting point in time."],
    ["If it rains tomorrow, we ___ at home.", ["stay", "will stay", "would stay", "stayed"], 1, "First conditional: if + present, will + verb."],
    ["He said that he ___ tired.", ["is", "was", "will be", "has been"], 1, "In reported speech the verb usually moves back one tense."],
    ["The bridge ___ in 1998.", ["built", "was built", "is built", "has built"], 1, "Use the past passive for a finished action when the doer is unimportant."],
    ["When I was a child, I ___ play outside until dark.", ["use to", "used to", "am used to", "was used"], 1, "Used to describes past habits."],
  ]),
  ...make("B1", "lexis", "both", "l-b1", [
    ["The company wants to ___ new staff next month.", ["recruit", "rescue", "refuse", "reduce"], 0, "Recruit means to find and hire people."],
    ["Heavy traffic is a major ___ in big cities.", ["problem", "ability", "journey", "fashion"], 0, "Heavy traffic causes problems."],
    ["I am ___ in learning about other cultures.", ["interesting", "interested", "interest", "interestingly"], 1, "Use interested for how a person feels."],
    ["Exercise can ___ your risk of heart disease.", ["rise", "reduce", "refer", "reply"], 1, "Reduce means to make smaller."],
    ["She was ___ to hear about the accident.", ["shock", "shocked", "shocking", "shockingly"], 1, "Use the -ed adjective for feelings."],
  ]),
  ...make("B2", "grammar", "both", "g-b2", [
    ["If I ___ more time, I would study abroad.", ["have", "had", "will have", "would have"], 1, "Second conditional: if + past simple, would + verb."],
    ["By the time we arrived, the film ___.", ["already started", "had already started", "has already started", "was already starting"], 1, "Use the past perfect for an earlier past event."],
    ["She suggested ___ the meeting until Monday.", ["to postpone", "postponing", "postpone", "postponed"], 1, "Suggest is followed by the -ing form."],
    ["The report, ___ was published last week, has caused debate.", ["that", "which", "what", "who"], 1, "Use which in a non-defining relative clause."],
    ["Not only ___ late, but he also forgot the documents.", ["he was", "was he", "he is", "is he"], 1, "After Not only at the start, the subject and verb swap."],
  ]),
  ...make("B2", "lexis", "both", "l-b2", [
    ["The new policy had a ___ effect on small businesses.", ["detrimental", "detached", "decorative", "delicious"], 0, "Detrimental means harmful."],
    ["Many graduates struggle to ___ a job in this market.", ["secure", "assure", "ensure", "insure"], 0, "Secure a job means to get one successfully."],
    ["The two reports ___ on the main cause of the decline.", ["differ", "defer", "divide", "depart"], 0, "Differ on something means to disagree about it."],
    ["There has been a ___ increase in online shopping.", ["sharp", "sharply", "sharpen", "sharpness"], 0, "Use an adjective before a noun."],
    ["Governments should ___ more money in public transport.", ["invest", "spend off", "afford", "charge"], 0, "Invest in is the usual collocation."],
  ]),
  ...make("C1", "grammar", "both", "g-c1", [
    ["Had I known about the delay, I ___ earlier.", ["would leave", "would have left", "had left", "will have left"], 1, "Inverted third conditional: Had + subject + past participle, would have + past participle."],
    ["It is essential that every student ___ the form by Friday.", ["submits", "submit", "submitted", "will submit"], 1, "After essential that, use the base form (subjunctive)."],
    ["The results were ___ expected, so the team was surprised.", ["far better than", "much as", "as good as", "so better"], 0, "Far better than expected is a natural comparison."],
    ["Rarely ___ such a clear explanation.", ["I have heard", "have I heard", "I heard", "did I heard"], 1, "A negative adverb at the start triggers inversion."],
    ["She is said ___ the best candidate for the role.", ["being", "to be", "to being", "be"], 1, "Use the passive reporting pattern: is said to be."],
  ]),
  ...make("C1", "lexis", "both", "l-c1", [
    ["The study offers a ___ insight into consumer behaviour.", ["fleeting", "profound", "frequent", "fragile"], 1, "A profound insight is a deep one."],
    ["The two events are closely ___ , so we cannot treat them separately.", ["intertwined", "interrupted", "interviewed", "introduced"], 0, "Intertwined means closely linked."],
    ["Critics ___ that the plan ignores rural areas.", ["contend", "pretend", "attend", "extend"], 0, "Contend means to argue or claim."],
    ["The author's argument is ___ by a lack of evidence.", ["undermined", "underlined", "underrated", "understood"], 0, "Undermined means weakened."],
    ["Rising costs have ___ many families to cut back.", ["compelled", "compared", "compiled", "complied"], 0, "Compel someone to do something means to force them."],
  ]),
  ...make("C2", "grammar", "both", "g-c2", [
    ["Little ___ she realise how far the news would travel.", ["did", "does", "had", "was"], 0, "Little at the start of a clause takes inversion with did."],
    ["Were the proposal to fail, the board ___ a new plan.", ["would need", "needed", "has needed", "is needing"], 0, "Inverted second conditional: Were + subject + to, would + verb."],
    ["The decision, ___ taken in haste, proved wise.", ["although", "despite", "however", "whereas"], 0, "Although can introduce a reduced clause: although taken in haste."],
    ["So complex ___ the issue that no single solution exists.", ["is", "does", "has", "was being"], 0, "So + adjective at the start of a clause takes inversion: is the issue."],
    ["No sooner ___ the door than the phone rang.", ["I had opened", "had I opened", "I opened", "did I opened"], 1, "No sooner is followed by inversion with had."],
  ]),
  ...make("C2", "lexis", "both", "l-c2", [
    ["The minister gave a deliberately ___ answer and avoided the question.", ["evasive", "elusive", "exclusive", "extensive"], 0, "An evasive answer avoids giving a direct reply."],
    ["Her argument was ___ : it left no room for doubt.", ["watertight", "waterlogged", "waterproof", "wasteful"], 0, "A watertight argument has no weak points."],
    ["The reforms were met with ___ from the public.", ["scepticism", "scenery", "scarcity", "schedule"], 0, "Scepticism means doubt."],
    ["The two leaders reached a fragile ___.", ["truce", "trace", "track", "trend"], 0, "A truce is a temporary agreement to stop fighting."],
    ["His reputation was ___ by the scandal.", ["tarnished", "tailored", "tamed", "tackled"], 0, "Tarnished means damaged."],
  ]),
  // Task 1 micro-drills. Academic: describing data. General Training: letter writing.
  ...make("B1", "task1", "academic", "t1a-b1", [
    ["Sales ___ from 20 to 45 units between 2018 and 2022.", ["rose", "raised", "arose", "rised"], 0, "Rise is intransitive and has no object. Its past form is rose."],
    ["Which sentence is the best overview?", ["The chart shows numbers.", "Overall, online sales grew steadily while shop sales fell.", "In 2020 online sales were 30 and shop sales were 50.", "I think shops are better."], 1, "An overview states the main trends without listing figures."],
  ]),
  ...make("B2", "task1", "academic", "t1a-b2", [
    ["Choose the best phrase: Car use ___ in the final year, after a long period of decline.", ["levelled off", "levelled up", "levelled in", "levelled down"], 0, "Level off means stop changing and become stable."],
    ["Tea consumption was ___ twice as high as coffee consumption in 2010.", ["roughly", "luckily", "hardly", "mostly"], 0, "Roughly shows an approximate figure."],
    ["Which is the most accurate way to compare?", ["Women outnumbered men by 12 percentage points.", "Women are better than men.", "Men are sad and women are happy.", "There are lots of numbers for both."], 0, "Use precise comparison language with data."],
  ]),
  ...make("C1", "task1", "academic", "t1a-c1", [
    ["The figure fell ___ , from 60% to 22%, within five years.", ["dramatically", "dramatic", "dramatics", "dramaticalness"], 0, "Use an adverb to modify the verb fell."],
  ]),
  ...make("B1", "task1", "general", "t1g-b1", [
    ["You write to a friend. Which opening fits?", ["Dear Sir or Madam,", "Hi Sara, I hope you are well.", "To whom it may concern,", "Respected Madam,"], 1, "A friend letter is informal, so use a first name and a friendly line."],
    ["Which closing fits a letter to a manager you do not know?", ["Love, Sam", "See you!", "Yours faithfully, Sam Hart", "Bye bye, Sam"], 2, "Use Yours faithfully after Dear Sir or Madam."],
  ]),
  ...make("B2", "task1", "general", "t1g-b2", [
    ["I am writing ___ the problem with my recent order.", ["about", "on", "to", "for about"], 0, "I am writing about a problem is a standard opening."],
    ["Which sentence is polite and clear when asking for a refund?", ["Give me my money back now.", "I would be grateful if you could refund the full amount.", "You must refund me.", "Refund, please, quickly."], 1, "Formal requests use polite structures such as I would be grateful if."],
    ["You are late for a meeting with a friend. Which line is best?", ["I regret to inform you of a delay.", "Sorry, I'm running late. I'll be there in 20 minutes.", "It is with deep regret that I am delayed.", "Delay is my fault, I apologise formally."], 1, "Keep the tone informal and the message short for a friend."],
  ]),
  ...make("C1", "task1", "general", "t1g-c1", [
    ["Which sentence has the right register for a complaint to a company?", ["Your service is rubbish and I'm furious.", "I was disappointed by the quality of service I received.", "Whatever, but you should fix it.", "OMG, so bad!"], 1, "A complaint stays calm and formal."],
  ]),
];

export function getPracticeItem(id: string): PracticeItem | undefined {
  return practiceBank.find((item) => item.id === id);
}
