import { gap, mc } from "./item-helpers";
import type { Section } from "./types";

export const listening: Section[] = [
  { id: "listening-bike", skill: "listening", title: "A cycle workshop", audio: "/audio/ielts-diagnostic/01-bike.mp3", items: [
    gap("l01", "Class start time: ____ (write a time)", ["10:30", "10.30", "10:30 am", "10.30 am", "ten thirty", "half past ten"], "The new start time is ten thirty; ten was the old time."),
    mc("l02", "detail", "Where does the class take place?", ["Inside the library", "In a hall behind the library", "At the repair shop"], 1, "The speaker says the hall is behind the library."),
    mc("l03", "detail", "What must you bring?", ["A tool kit", "New brakes", "Your own bicycle"], 2, "You bring your bicycle; the workshop provides a tool kit for each table."),
    mc("l04", "detail", "What will learners practise after checking the brakes?", ["Taking a wheel off", "Fixing a blue gate", "Putting the tool kits away"], 0, "After checking brakes, learners will practise taking a wheel off."),
    gap("l05", "Last day to book: ____ (write one day)", ["thursday", "thu", "thur", "thurs"], "They stop taking bookings on Thursday evening."),
  ] },
  { id: "listening-garden", skill: "listening", title: "The station garden", audio: "/audio/ielts-diagnostic/02-garden.mp3", items: [
    mc("l06", "mainIdea", "What is the main reason for the garden?", ["To grow food for the station cafe", "To give people a quiet place to wait", "To sell plants to local shops"], 1, "The main aim is a quiet place for people waiting for trains, not food."),
    gap("l07", "New place for the benches: by the ____ (write one word)", ["pond"], "The north wall was the first idea. The benches are now next to the pond."),
    mc("l08", "detail", "What should helpers take to the shed first?", ["The empty pots", "The bags of soil", "The covered plants"], 0, "Helpers should take the empty pots to the shed and leave the bags of soil where they are."),
    mc("l09", "meaning", "Why should the covered plants stay where they are?", ["There is no empty space near the road", "They belong to someone else", "It needs to get warmer before they are moved"], 2, "The team is waiting for the warmer weather next month."),
    mc("l10", "detail", "Where will helpers meet at the end?", ["At the railway platform", "By the main gate", "Next to the shed"], 1, "The speaker tells everyone to meet by the main gate."),
  ] },
  { id: "listening-water", skill: "listening", title: "A student project about water", audio: "/audio/ielts-diagnostic/03-water.mp3", items: [
    mc("l11", "mainIdea", "What did the group first want to measure?", ["Water used to clean cups", "The number of cups bought each week", "How many students drink water"], 0, "The group wanted to know how much water students use to clean their cups."),
    mc("l12", "detail", "How did they actually measure the water?", ["They asked people to count cups", "They asked people to time the tap", "They read a meter"], 2, "Timing the tap was the first plan; they read the water meter instead."),
    gap("l13", "Day left out of the comparison: ____ (write one day)", ["tuesday", "tue", "tues"], "They left Tuesday out because the cafe was closed and more people used the room."),
    mc("l14", "detail", "Which change helped more?", ["Putting up a sign", "Adding a basin with clean water", "Buying different cups"], 1, "The sign did very little; adding a basin with clean water helped more."),
    mc("l15", "meaning", "What do they still need to check?", ["Whether the change lasts", "Where the common room is", "Which cafe closes on Tuesday"], 0, "They will check next term if the change lasts."),
  ] },
  { id: "listening-birds", skill: "listening", title: "Birdsong in city streets", audio: "/audio/ielts-diagnostic/04-birds.mp3", items: [
    mc("l16", "mainIdea", "What is the main subject of the talk?", ["Why traffic is louder in winter", "How to identify every city bird", "How birds change their songs in cities"], 2, "The speaker opens with how city birds adjust their songs."),
    mc("l17", "detail", "What was the main difference in many city bird songs?", ["The birds used higher notes", "The birds took longer to start singing", "The birds were always louder"], 0, "Volume was not the main difference; the recordings often had higher notes."),
    gap("l18", "Recordings began just after ____ (write one word)", ["sunrise"], "Both places were recorded just after sunrise, when traffic was light and birds were active."),
    mc("l19", "meaning", "Why does the speaker mention quieter parks?", ["To say birds never sing there", "To show not every city bird changes its song in the same way", "To say they made no recordings there"], 1, "The quieter parks had songs much like ones outside the city, so the city pattern was not universal."),
    mc("l20", "detail", "What could a longer study help the team find out?", ["What roads are busiest", "Whether parks need new trees", "Whether young birds learn the songs from parents"], 2, "The speaker says the recordings cannot show whether songs pass from parent to young."),
  ] },
];
