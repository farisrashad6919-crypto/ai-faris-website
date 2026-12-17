import { mc, tf } from "./item-helpers";
import type { Section, Track } from "./types";

const letters = ["Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D"];

const academic: Section[] = [
  {
    id: "reading-a-trees", skill: "reading", title: "Measuring shade on city streets",
    paragraphs: [
      "A. When the town of Ravensford planted trees along two shopping streets, the team wanted to find out whether people felt cooler, not simply whether an air thermometer showed a lower number. A person in direct sunlight can feel much hotter than someone in shade at the same air temperature. The team therefore used an instrument that also responded to heat from sunlight and nearby surfaces.",
      "B. Two groups measured at the same time, one under a tree and one on a nearby open part of the same pavement. They kept their instruments at the same height above the ground and swapped positions halfway through the visit. This helped them compare conditions at the two spots without letting a small difference between the instruments drive the result. Measurements took place only in dry weather.",
      "C. The trees gave the largest midday benefit on broad streets. On narrow streets with tall buildings, parts of the pavement were already in shade at midday, so the trees added less at that hour. Late in the afternoon, the pattern changed on one narrow street: its buildings no longer shaded the side where most people walked, but the trees still did.",
      "D. The study does not show which kind of tree grows fastest, or how the results would look in winter. The researchers have advised the council to begin with routes where many people walk and little shade is available. Before planting on a new street, staff will draw a simple map of shade at several times of day. The team says this is more useful than buying the same number of trees for every street.",
    ],
    items: [
      mc("a01", "mainIdea", "What is the main purpose of the text?", ["To explain how a team measured the value of shade", "To show which tree grows fastest", "To compare summer weather in two towns", "To explain why shops moved to broad streets"], 0, "The researchers measured how shade changes the heat people experience, and used those results to guide planting."),
      mc("a02", "detail", "What did the instrument measure besides air temperature?", ["Rainfall", "Heat from sunlight and nearby surfaces", "How fast the trees grew", "The number of people on the street"], 1, "Paragraph A says the instrument also responded to heat from sunlight and nearby surfaces."),
      tf("a03", "Both groups took their measurements at the same time.", 0, "Paragraph B begins with the two groups measuring at the same time."),
      tf("a04", "The researchers measured on rainy days.", 1, "Paragraph B says they measured only in dry weather."),
      tf("a05", "Local shop owners paid for the two instruments.", 2, "The text does not say who paid for the instruments."),
      mc("a06", "match", "Which paragraph describes how the team made the comparison fair?", letters, 1, "Paragraph B describes using the same height and swapping positions."),
      mc("a07", "detail", "Where was the largest benefit from trees at midday?", ["In indoor shops", "On the tallest buildings", "On broad streets", "On a narrow street in the late afternoon"], 2, "The first sentence in paragraph C names broad streets."),
      mc("a08", "meaning", "What does ‘drive the result’ mean in paragraph B?", ["Move the equipment", "Record the result another day", "Explain the numbers to the public", "Have too much effect on the result"], 3, "Swapping positions made a small equipment difference less likely to affect the result."),
      mc("a09", "match", "Which paragraph explains what staff will do before the next planting?", letters, 3, "Paragraph D says staff will draw a shade map before planting on a new street."),
      mc("a10", "detail", "Which streets did the researchers recommend first?", ["Busy walking routes with little shade", "Streets that already had many trees", "Any street that was narrow", "Streets with no shops"], 0, "Paragraph D recommends routes with many walkers and little shade."),
    ],
  },
  {
    id: "reading-a-reuse", skill: "reading", title: "Why a repair table stayed busy",
    paragraphs: [
      "A. At a repair table in a city library, volunteers help visitors fix small objects instead of throwing them away. In the first month visitors often left an item at the table and went to browse the shelves. Later, the library asked each visitor to stay and try at least one step with a volunteer. The library wanted to find out whether teaching basic skills could lead to more repairs at home.",
      "B. The volunteers took notes on the type of repair, but they did not measure success by counting how many items left in working order. A visitor could fail to find a spare part and still learn how to check a loose connection. Instead, the team asked visitors six weeks later whether they had tried a repair without a volunteer. It did not ask whether the item fixed at home had been bought recently.",
      "C. Some patterns surprised the team. People who watched an entire repair but never touched the tools were less likely to try one at home than people who completed a small step themselves. The notes did not prove that the change at the library caused this result: visitors who wanted to learn more may have been more willing to use the tools in the first place.",
      "D. The team plans to offer two kinds of session next year, one that starts with a very simple task and one that allows learners to try a longer job. Both will keep the same safety rule: volunteers check each item before any work begins. The team will then compare how often learners in the two sessions try to repair something at home.",
    ],
    items: [
      mc("a11", "mainIdea", "What question is the library trying to answer?", ["Which spare parts cost the least?", "Does learning a repair step lead to more repairs at home?", "Do more people visit on rainy days?", "Which objects sell best after a repair?"], 1, "Paragraph A says the library wanted to see whether teaching basic skills led to repairs at home."),
      mc("a12", "detail", "What changed after the first month?", ["Visitors had to buy new tools", "Volunteers stopped taking notes", "Visitors had to stay and try a step", "The table moved out of the library"], 2, "Initially visitors could leave; later they were asked to stay and try a step."),
      tf("a13", "The team asked for a follow-up six weeks later.", 0, "Paragraph B gives the follow-up time as six weeks."),
      tf("a14", "The team asked if each item repaired at home had been bought recently.", 1, "Paragraph B explicitly says the team did not ask this."),
      tf("a15", "Volunteers had to attend a two-day training course.", 2, "The text does not mention training requirements for volunteers."),
      mc("a16", "match", "Which paragraph sets out the next study?", letters, 3, "Paragraph D sets out the two sessions and planned comparison."),
      mc("a17", "meaning", "What does ‘in the first place’ mean in paragraph C?", ["Before the session or from the start", "At the library's first location", "As the top performer", "At the end of the course"], 0, "The text suggests some people already wanted to learn more before taking part."),
      mc("a18", "detail", "What did the team NOT use to measure success?", ["Whether a person later tried a repair without help", "An answer after six weeks", "The count of things leaving the table in working order", "Whether a person tried a repair at home"], 2, "Paragraph B says they did not count how many items left in working order."),
      mc("a19", "match", "Which paragraph explains why the finding does not prove a cause?", letters, 2, "Paragraph C notes that interest in learning may explain who volunteered to use the tools."),
      mc("a20", "detail", "Which safety rule will both new sessions keep?", ["Repairs must take less than twenty minutes", "Everyone must bring their own spare parts", "Visitors must do all stages alone", "A volunteer checks the item before work starts"], 3, "Paragraph D states that volunteers check each item before work begins."),
    ],
  },
];

const general: Section[] = [
  {
    id: "reading-g-centre", skill: "reading", title: "A guide to the Brook Lane Centre",
    paragraphs: [
      "A. Room hire. You can book the meeting room for the morning or afternoon. On weekdays it opens at 9:00. On Saturdays it opens at 10:00. The room holds up to 18 people. If you need the projector, tell us when you book. There is no extra charge, but only one projector is available.",
      "B. Getting here. Bus 22 stops just outside the centre. If you're coming by car, use the public car park behind the town hall. The two marked spaces beside our entrance are only for visitors with a parking permit for disabled people. If you bring a bicycle, please lock it at the rack by the side door.",
      "C. Food and drink. You may bring a packed lunch. Keep hot drinks in the kitchen and do not take them into the meeting room. The small shop opposite the bus stop sells snacks but closes at 1:00 on Saturdays. There is a cold-water tap in the hall you can use to fill a bottle.",
      "D. Changes. You can change the date free of charge if you tell us by noon two working days before your booking. For changes after that, you'll need to make a new booking and the original fee won't be returned. Call for a change. Messages sent by email may not be read in time.",
    ],
    items: [
      mc("g01", "mainIdea", "Who is this guide mainly for?", ["People who want to visit or book the centre", "Drivers applying for a bus licence", "Staff planning a town hall meeting", "Shops buying a projector"], 0, "The guide tells visitors how to book a room, get there, take food, and change a date."),
      mc("g02", "detail", "When does the meeting room open on Saturdays?", ["8:00", "9:00", "10:00", "1:00"], 2, "Paragraph A gives a 10:00 Saturday opening."),
      tf("g03", "All visitors can use the two parking spaces by the entrance.", 1, "Paragraph B says those spaces are only for visitors with a parking permit for disabled people."),
      tf("g04", "You can fill a bottle with cold water in the hall.", 0, "Paragraph C identifies a cold-water tap in the hall."),
      tf("g05", "The centre offers free Wi-Fi.", 2, "The guide does not mention Wi-Fi."),
      mc("g06", "match", "Where can you find out where to leave a bike?", letters, 1, "Paragraph B has the bicycle rack instructions."),
      mc("g07", "detail", "What should you do to change a booking date?", ["Send a letter", "Call the centre", "Go to the town hall", "Ask the shop"], 1, "Paragraph D asks you to call, since email may not be read in time."),
      mc("g08", "meaning", "What is a ‘packed lunch’ here?", ["A hot meal you order when you arrive", "The lunch break on a timetable", "Food you bring with you to eat later", "Snacks sold only on Saturdays"], 2, "Paragraph C says you can bring one; a packed lunch is food you bring to eat later."),
      mc("g09", "match", "Where can you find the rule for taking hot drinks into the meeting room?", letters, 2, "Paragraph C says hot drinks stay in the kitchen."),
      mc("g10", "detail", "How many people can the room hold?", ["12", "15", "16", "18"], 3, "Paragraph A says the room holds up to 18 people."),
    ],
  },
  {
    id: "reading-g-delivery", skill: "reading", title: "Staff note: working at the collection desk",
    paragraphs: [
      "A. Before your shift, count the parcels on the shelf and compare the total with the desk list. If the numbers don't match, tell the duty manager before opening. There's no need to check every parcel label at this point. You will check each label when somebody comes to collect a parcel.",
      "B. Ask the customer for their collection code. If the code matches the desk list, ask for the customer's surname and check it on the parcel. If someone else is collecting it for them, you still need the order's code and the surname on the order. If a customer has lost the code, they should contact the shop that sent the parcel.",
      "C. Some parcels are marked ‘keep cool’. Do not move these to the open shelf, even if a customer says they will arrive soon. Leave them in the cold cabinet until they are collected. If the cabinet displays a warning light, move the cold parcels into the spare cabinet in the store room and tell the duty manager straight away.",
      "D. When you close, update the notes with any problems from the shift. Leave the notes on the duty manager's desk; do not add customers' phone numbers or addresses. Any parcel still waiting stays at the centre overnight except those marked for return. Put those in the red return box, where the driver can pick them up in the morning.",
    ],
    items: [
      mc("g11", "mainIdea", "What is the whole note about?", ["How to drive a delivery van", "How to send a parcel abroad", "Steps staff follow to handle parcel collections", "How customers should pack a parcel"], 2, "The note covers what the worker does at the start, during and at the end of a shift."),
      mc("g12", "detail", "What do you do first if the count does not match the list?", ["Open the desk anyway", "Call the shop that sent the parcels", "Send all parcels back", "Tell the duty manager before opening"], 3, "Paragraph A says to tell the duty manager before opening."),
      tf("g13", "If someone collects for another person, you can hand over the parcel without its code.", 1, "Paragraph B says the code and surname on the order are still needed."),
      tf("g14", "The driver collects items marked for return in the morning.", 0, "Paragraph D says the driver can pick them up in the morning."),
      tf("g15", "The spare cabinet is larger than the main cabinet.", 2, "The note gives the spare cabinet's location but says nothing about size."),
      mc("g16", "match", "Where can you find out what to do if the cold cabinet shows a fault?", letters, 2, "Paragraph C gives the steps for a warning light on the cabinet."),
      mc("g17", "meaning", "What does ‘straight away’ tell you to do?", ["Wait until the end of your shift", "Do it immediately", "Go straight down the hall", "Write instead of speaking"], 1, "The light is a warning; the instruction is to tell the manager immediately."),
      mc("g18", "detail", "Where should you leave the shift notes?", ["On the duty manager's desk", "In the red return box", "In the cold cabinet", "Outside the customer door"], 0, "Paragraph D places the notes on the duty manager's desk."),
      mc("g19", "match", "Where can you find the advice for a customer who cannot find the code?", letters, 1, "Paragraph B says they should contact the shop that sent the parcel."),
      mc("g20", "detail", "What information should you leave out of the notes?", ["Every problem from the shift", "The time you closed", "Customers' phone numbers and addresses", "Whether the cabinet showed a warning"], 2, "Paragraph D says not to enter customers' phone numbers or addresses."),
    ],
  },
];

export const readingByTrack: Record<Track, Section[]> = { academic, general };
