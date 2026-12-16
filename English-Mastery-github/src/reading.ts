export const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
export type Story = {
  id: string
  title: string
  level: string
  category: string
  img: number
  body: string
  summary: string
  ru: string
  keys: string[]
  quiz: string[][]
  discuss: string
}
export const stories: Story[] = [
  {
    id: 'lake',
    title: 'The Quiet Side of the Alps',
    level: 'A2',
    category: 'Путешествия',
    img: 2,
    body: `At five in the morning, the lake has two skies. One is above the mountains. The other is in the water. I sit on the wooden steps of a small house and wait for the first boat of the day.

Yesterday, I came here with a list. I wanted to take a photo of the lake, walk to a waterfall and catch the last bus to the next village. Then a wheel on my suitcase broke. I missed the bus and had to stay for the night.

The owner of the house is called Lea. She brings me a cup of tea. “Do you want to see the lake?” she asks. I look at the water in front of us. Is this a joke?

We walk down to a little blue boat. Lea gives me a seat at the back. She works on the other side of the lake, in a small hotel. Every morning, she takes this boat to work. A trip around the lake by road takes an hour. By boat, it takes just fifteen minutes.

In the middle of the lake, Lea stops. We listen. First I hear a bell, then a second one. High on the mountain, a group of cows is moving slowly through the trees. I cannot see them, but I can hear every step.

At the hotel, I help Lea carry two bags of bread into the kitchen. The cook gives me a warm roll. I put my phone in my bag and start the long walk back along the lake. For once, I have no plans.

My list is still in my pocket when I get home. I never saw the waterfall. But when friends ask about my trip, I tell them about the sound of bells, the smell of warm bread and a blue boat on a lake with two skies.`,
    summary:
      'A broken wheel changes a traveller’s plans. A short boat ride becomes the best part of the trip.',
    ru: 'Из-за сломанного колеса путешественнику приходится изменить планы. Короткая поездка на лодке оказывается лучшей частью путешествия.',
    keys: ['lake', 'wooden', 'waterfall', 'wheel', 'village', 'bell', 'pocket'],
    quiz: [
      ['Why did the traveller stay overnight?', 'A wheel broke', 'The road was closed', 'It snowed'],
      ['What does Lea bring first?', 'Tea', 'Coffee', 'Bread'],
      ['Where does Lea work?', 'At a hotel', 'At a school', 'On a farm'],
      ['How long is the boat trip?', 'Fifteen minutes', 'An hour', 'Five minutes'],
      ['What makes the sound on the mountain?', 'Cows with bells', 'A clock', 'A train'],
    ],
    discuss: 'Would you change your plans for a stranger’s suggestion? What do the two skies mean?',
  },
  {
    id: 'forest',
    title: 'A Map of Sounds',
    level: 'A1',
    category: 'Природа',
    img: 7,
    body: `There is a small park near my home. I know every tree in it. Or so I think. One Sunday, my sister gives me a piece of paper and a red pen. “Make a map of the park,” she says. “But close your eyes first.”

We sit on a bench. I close my eyes. I hear a dog on my left. I open my eyes and draw a dog on the paper. My sister draws a big circle. It is the sun. “Can you hear the sun?” I ask. She laughs.

I close my eyes again. There is water near my feet. I can hear it, but I cannot see a river. We look under the bench. There is a little black pipe. Water comes out of it and goes into the grass.

A man walks past us. He has a big bag. We hear a soft sound in the bag. Is it a phone? Is it a toy? The man stops. A small brown head comes out of the bag. It is a puppy. Its name is Max.

Now it is twelve. We eat our lunch on the bench. I have an apple and a cheese sandwich. My sister has some soup in a cup. A bird wants my lunch too. It sits next to my hand. I put my sandwich back in my bag.

On the way home we look at our maps. They are very different. My map has two dogs, a pipe and a bird. My sister has a sun, a bus and three children. We sit in the same park, on the same bench. We hear two different places.

The next Sunday it rains. We take our pens and paper to the window. What can we hear today? This time I use a blue pen. The first sound is on the glass.`,
    summary: 'Two sisters draw what they hear in the park. Their maps are different.',
    ru: 'Две сестры рисуют звуки парка. У каждой получается своя карта.',
    keys: ['park', 'paper', 'bench', 'grass', 'puppy', 'sound', 'glass'],
    quiz: [
      ['Who gives the narrator a pen?', 'Her sister', 'A man', 'A child'],
      ['Where do they sit?', 'On a bench', 'On a bus', 'In a car'],
      ['Where is the water coming from?', 'A pipe', 'A river', 'A cup'],
      ['Who is Max?', 'A puppy', 'A bird', 'A boy'],
      ['What colour is the second pen?', 'Blue', 'Black', 'Red'],
    ],
    discuss: 'What can you hear now? What is your favourite sound?',
  },
  {
    id: 'city',
    title: 'The City That Walks at Night',
    level: 'B1',
    category: 'Городская жизнь',
    img: 8,
    body: `The first rule of our walking club is simple. You cannot bring a map. The second rule is a little harder. Each week, a different person chooses where to turn, but nobody chooses the destination.

It began last November, when four of us realised that we always took the same route home from the office. We knew the station, the supermarket and the coffee shop on the corner. We knew almost nothing about the streets between them. So one Thursday we decided to leave work an hour early and get lost.

On our first walk, Ben led us down a narrow street behind a cinema. At the end was a shop full of old radios. The owner was about to close, but he invited us inside. He turned a small silver button and suddenly we could hear a football match from another country.

After that, we made Thursday walks a habit. A few new people joined us. One was a nurse who worked at night. Another was a student who had just moved to the city. Everyone noticed different things. The nurse always found a quiet place to sit. The student could spot a cheap dinner from half a street away.

Not every evening was a success. Once we spent forty minutes walking around a large car park in the rain. We still talk about it. That was the night that Ben told us he wanted to open a bakery. A year later, he did.

We now meet outside his shop at six. He brings a paper bag of whatever is left from the day, and someone points in a direction. The city has not grown any bigger in the last year. Yet somehow, the journey home feels much longer, in the best possible way. Last week we finally found a short way back to that radio shop. This Thursday we plan to take the long way round.`,
    summary: 'A group of colleagues discover their city and each other by walking home without a map.',
    ru: 'Коллеги идут домой без карты и постепенно узнают свой город и друг друга.',
    keys: ['destination', 'route', 'narrow', 'owner', 'habit', 'bakery', 'journey'],
    quiz: [
      ['What is forbidden on a walk?', 'A map', 'A watch', 'A camera'],
      ['How often do they walk?', 'Weekly', 'Daily', 'Monthly'],
      ['What did they hear in the shop?', 'A football match', 'Music', 'The weather forecast'],
      ['Where did Ben share his plan?', 'In a car park', 'At the office', 'In a cinema'],
      ['What did Ben open?', 'A bakery', 'A radio shop', 'A coffee shop'],
    ],
    discuss: 'How much of your neighbourhood do you know? Who would you take on a walk like this?',
  },
  {
    id: 'office',
    title: 'The Cost of a Free Chair',
    level: 'B2',
    category: 'Бизнес',
    img: 6,
    body: `For three years, the most expensive object in our design studio was a chair that nobody had paid for. A former tenant had left it behind, along with a cracked mirror and a set of keys that fitted none of the doors.

The chair stood at the end of our meeting table. Whenever a discussion got difficult, someone would point to it and ask who else ought to be in the room. It seemed thoughtful. After all, why approve a change to the website without hearing from the people who answered customer emails?

The trouble was that the empty chair always seemed to belong to someone who was unavailable. A decision about delivery times waited until the warehouse manager returned from holiday. A new price list spent a month in a drawer while we tried to find a date that suited everyone. Meanwhile, customers kept receiving the old one.

Our accountant finally put a number on the problem. For one month, she asked us to record the time between making a proposal and either accepting or rejecting it. When we compared the results, the smallest decisions had taken the longest. Nobody wanted to take responsibility for something that seemed too small to argue about.

We tried an experiment. Before calling a meeting, the organiser had to write down the decision, name the person responsible and explain how easily it could be reversed. If a change could be undone in an afternoon, that person was free to try it for a week. Anyone affected could comment in writing.

The first trial was a shorter order form. We put two questions back after the warehouse team complained. The rest of the form stayed short. More importantly, we had learnt something in five days that a month of discussion had failed to tell us.

We kept the chair. These days, it stands by the window, where visitors can sit while we make coffee.`,
    summary:
      'A studio distinguishes reversible choices from major commitments and tests small changes sooner.',
    ru: 'Студия разделяет обратимые решения и серьёзные обязательства, чтобы быстрее проверять небольшие изменения.',
    keys: ['tenant', 'approve', 'warehouse', 'proposal', 'responsibility', 'reverse', 'trial'],
    quiz: [
      ['Who left the chair?', 'A former tenant', 'A customer', 'The accountant'],
      [
        'Why did the price list stay in a drawer?',
        'Scheduling conflicts',
        'A printing error',
        'A legal dispute',
      ],
      ['What did the accountant measure?', 'Decision time', 'Customer numbers', 'Rent'],
      ['Which changes could be tested quickly?', 'Easily reversible ones', 'Expensive ones', 'All changes'],
      ['What was the first trial?', 'A shorter form', 'New chairs', 'Longer meetings'],
    ],
    discuss:
      'How would you decide who should attend a meeting? Which decision would you be happy to reverse?',
  },
  {
    id: 'sky',
    title: 'In Defence of the Dark',
    level: 'C1',
    category: 'Наука',
    img: 3,
    body: `On the night the lights went out, the residents of our valley did something quite unexpected. Instead of retreating indoors to hunt for candles, they gathered in the road, still clutching their phones, and looked up.

I had spent the previous six months trying to persuade the council to reconsider its plans for a floodlit riverside path. My objection was partly selfish. From the attic of my house, I could still make out a faint band of stars above the ridge, a sight I was reluctant to surrender. But whenever I described it at public meetings, I could practically hear my neighbours weighing the pleasures of amateur astronomy against the prospect of a safer walk home.

The power cut made the argument tangible. A teenager pointed out that, from where we stood, the gaps between the stars looked less like empty space than a fabric of increasingly delicate lights. Someone fetched a pair of binoculars. By the time the street lamps flickered back on, a small queue had formed.

What changed in the weeks that followed was the question we were asking. Rather than debating whether the path deserved lighting, we began to examine what, precisely, needed to be lit. The sharp bend by the bridge was an obvious candidate. The stretch running parallel to a row of illuminated shop windows was less clear.

A local electrician offered to arrange a demonstration. With a temporary shield fitted to a single lamp, we could see the uneven paving beneath it without staring directly into the bulb. From the opposite bank, the difference was striking. For the first time in years, I could distinguish the reflection of the moon from that of the light above my head.

Our eventual compromise satisfied nobody entirely. The astronomers wanted an earlier curfew, the runners a later one. Yet the path is open, the bend is visible and, on clear evenings, the queue outside my attic occasionally extends down the stairs.`,
    summary: 'A power cut changes a debate about street lighting by making the value of darkness visible.',
    ru: 'Отключение электричества помогает жителям увидеть ценность темноты и пересмотреть проект освещения.',
    keys: ['retreat', 'council', 'faint', 'ridge', 'tangible', 'shield', 'curfew'],
    quiz: [
      ['Where does the narrator watch the stars?', 'In the attic', 'On the bridge', 'In the road only'],
      ['What had the council proposed?', 'A floodlit path', 'A telescope', 'A new bridge'],
      ['What made the argument tangible?', 'A power cut', 'A petition', 'An election'],
      ['What did the electrician fit?', 'A shield', 'A meter', 'A mirror'],
      ['Who wanted the lights on later?', 'Runners', 'Astronomers', 'Shopkeepers'],
    ],
    discuss: 'Whose priorities would you put first? How does the final image echo the earlier scene?',
  },
  {
    id: 'archive',
    title: 'What the Archive Leaves Out',
    level: 'C2',
    category: 'Культура',
    img: 11,
    body: `Of the several thousand photographs entrusted to me when my aunt died, the one I have spent longest looking at is, by any reasonable curatorial standard, a failure. The horizon lists alarmingly, the foreground is an expanse of gravel and the ostensible subject, a departing ferry, has all but slipped out of the frame.

On the reverse, in the meticulous hand she reserved for occasions of administrative consequence, my aunt had written a single word, “Eventually”. There was no date. For a woman who habitually labelled even her jars of buttons by decade, this was an omission bordering on the theatrical.

I was then engaged in cataloguing the collection for a small maritime museum. Its director, understandably preoccupied with the provenance of vessels, had devised a spreadsheet of formidable precision. There was a column for the circumstances under which a ship had been decommissioned, but nowhere to record the peculiar satisfaction of having at last seen it leave.

It would be tempting to construe the photograph as evidence of some long suppressed family drama. My inquiries yielded a more prosaic, if ultimately more revealing, explanation. The ferry had spent the better part of a summer undergoing repairs opposite my aunt’s kitchen, depriving her of a view of the harbour entrance. Its departure restored to her the small daily pleasure of watching the fishing boats come in.

The director agreed to retain the print, though we differed as to how it should be indexed. In the end, we filed it under the name of the ferry and attached a brief account of the view it had obscured.

I have since wondered how often the objects we take such pains to identify are precisely what the photographer would have preferred us to disregard. In my aunt’s case, the subject of the picture was about to become visible. Had she waited another minute, I doubt I should ever have understood why she took it.`,
    summary:
      'An archivist reconstructs the significance of an apparently unsuccessful photograph from a missing view.',
    ru: 'Архивист выясняет, что смысл неудачного снимка кроется в пейзаже, который вот-вот откроется.',
    keys: ['gravel', 'ostensible', 'meticulous', 'provenance', 'construe', 'prosaic', 'obscure'],
    quiz: [
      [
        'What makes the picture seem unsuccessful?',
        'The ferry is barely visible',
        'It is a duplicate',
        'The film is blank',
      ],
      [
        'Which detail was unexpectedly missing?',
        'The date',
        'A signature from the director',
        'The harbour itself in every picture',
      ],
      [
        'What did the spreadsheet prioritise?',
        'Vessel history',
        'Emotional reactions',
        'Family connections',
      ],
      [
        'Why was the aunt relieved?',
        'Her view was restored',
        'She could travel again',
        'She sold her house',
      ],
      ['How was the print catalogued?', 'By ferry name with a note', 'By year only', 'It was discarded'],
    ],
    discuss: 'How does the final sentence reframe the photograph? What might a catalogue fail to capture?',
  },
]
