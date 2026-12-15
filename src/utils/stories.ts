export interface StoryTurn {
  role: 'parent' | 'child';
  text: string;
}

export interface ComprehensionQuestion {
  prompt: string;
  options: [string, string, string];
  answerIndex: number;
  celebration: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  topic: string;
  patternTag: string;
  focusWords: string[];
  turns: StoryTurn[];
  comprehension: ComprehensionQuestion;
}

export interface SavedWritingPiece {
  id: string;
  title: string;
  prompt: string;
  text: string;
  createdAt: string;
}

export const WRITING_PROMPTS: string[] = [
  'A Secret Treehouse in the Woods',
  'My Favourite Day Out with Daddy',
  'The Friendly Hedgehog in Our Garden',
  'A Rainy-Day Science Invention',
  'Finding a Fossil at the Seaside',
  'The Clever Dog Who Found a Map',
];

export const DECODABLE_PASSAGES: ReadingPassage[] = [
  {
    id: 'garden-stargazing',
    title: 'Stargazing in the Back Garden',
    topic: 'Nature & Space',
    patternTag: '-ight',
    focusWords: ['bright', 'night', 'light', 'sight', 'fright'],
    turns: [
      {
        role: 'parent',
        text: 'On a clear Friday night, Maya and her dad spread two thick wool blankets across the back lawn. Above the apple trees, the silver moon and constellations looked extraordinarily bright against the dark sky.',
      },
      {
        role: 'child',
        text: 'The starry sky was a wonderful sight!',
      },
      {
        role: 'parent',
        text: 'Suddenly, a tiny rustle near the flowerpots gave Maya a funny little fright until she shone her pocket torch. A round brown hedgehog blinked gently in the warm light and waddled slowly past their picnic flasks.',
      },
      {
        role: 'child',
        text: 'They watched quietly under the bright moonlight.',
      },
    ],
    comprehension: {
      prompt: 'What made the little rustle near the flowerpots?',
      options: ['A round brown hedgehog', 'A runaway football', 'A sleepy squirrel'],
      answerIndex: 0,
      celebration: 'Spot on! A gentle brown hedgehog waddled right past their picnic flasks.',
    },
  },
  {
    id: 'seaside-picnic',
    title: 'The Seaside Peach Picnic',
    topic: 'Outdoors',
    patternTag: 'ea',
    focusWords: ['dream', 'peach', 'steam', 'clean', 'leaf'],
    turns: [
      {
        role: 'parent',
        text: 'After a windy walk along the pebble beach, Dad poured hot chocolate while warm steam curled out of the flask. They sat on a smooth bench swept clean by the sea breeze and unpacked a tub of juicy fruit.',
      },
      {
        role: 'child',
        text: 'Maya picked a sweet, ripe peach first.',
      },
      {
        role: 'parent',
        text: 'A bright green leaf drifted down from the cliff path and landed right on top of Dad’s woollen hat without him noticing. Maya giggled and imagined sailing to a quiet island in a cosy wooden boat.',
      },
      {
        role: 'child',
        text: 'The sunny afternoon felt like a happy dream.',
      },
    ],
    comprehension: {
      prompt: 'What landed right on top of Dad’s woollen hat?',
      options: ['A bright green leaf', 'A small seashell', 'A feathery seagull'],
      answerIndex: 0,
      celebration: 'Great reading! A bright green leaf drifted straight onto Dad’s hat.',
    },
  },
  {
    id: 'kitchen-science',
    title: 'The Fizzy Kitchen Potion',
    topic: 'Science Fun',
    patternTag: '-tion',
    focusWords: ['station', 'action', 'potion', 'lotion', 'motion'],
    turns: [
      {
        role: 'parent',
        text: 'On a rainy Saturday morning, Maya turned the kitchen table into a proper science station with measuring jugs and food colouring. Her mission was to mix a safe, bubbly volcano potion using warm water and bicarbonate of soda.',
      },
      {
        role: 'child',
        text: 'Dad poured the vinegar and jumped into action!',
      },
      {
        role: 'parent',
        text: 'Instantly, pink foam rose in slow, swirling motion and spilled gently across the baking tray. Afterwards, they washed their sticky fingers and rubbed soft hand lotion on before writing down their experiment notes.',
      },
      {
        role: 'child',
        text: 'The fizzy potion worked on the first try!',
      },
    ],
    comprehension: {
      prompt: 'Where did Maya set up her science station?',
      options: ['On the kitchen table', 'Inside the garden shed', 'In the living room'],
      answerIndex: 0,
      celebration: 'Well spotted! Maya turned the kitchen table into her science station.',
    },
  },
  {
    id: 'castle-explorer',
    title: 'The Cardboard Castle Knight',
    topic: 'Craft & Imagination',
    patternTag: 'kn-',
    focusWords: ['knight', 'knife', 'knock', 'knee', 'knot'],
    turns: [
      {
        role: 'parent',
        text: 'Using two huge delivery boxes, Maya built a sturdy castle tower in the lounge and crafted a shiny foil shield for a brave knight. She tied a neat knot with blue string so the drawbridge could pull up and down smoothly.',
      },
      {
        role: 'child',
        text: 'Tap, tap! Dad gave a polite knock.',
      },
      {
        role: 'parent',
        text: 'Maya lowered the drawbridge and invited Dad inside for buttered scones spread carefully with a round butter knife. Dad had to fold each knee up tight just to squeeze under the cardboard doorway.',
      },
      {
        role: 'child',
        text: 'The clever knight shared every warm scone!',
      },
    ],
    comprehension: {
      prompt: 'Why did Maya tie a neat knot with blue string?',
      options: ['So the drawbridge could pull up and down', 'To hang up a flag', 'To tie her shoelace'],
      answerIndex: 0,
      celebration: 'Brilliant detail! The knot let the cardboard drawbridge pull up and down.',
    },
  },
  {
    id: 'woodland-camera',
    title: 'The Woodland Nature Walk',
    topic: 'Wildlife',
    patternTag: '-ture',
    focusWords: ['picture', 'nature', 'future', 'mixture', 'capture'],
    turns: [
      {
        role: 'parent',
        text: 'Maya borrowed a lightweight camera for a Sunday morning nature walk along the woodland trail. The forest floor was a crunchy mixture of golden oak leaves, mossy stones, and tiny pine cones.',
      },
      {
        role: 'child',
        text: 'Click! She took a clear squirrel picture.',
      },
      {
        role: 'parent',
        text: 'She waited patiently beside a wooden bridge to capture a robin perched on the handrail. Maya smiled and decided that in the future she would make her own illustrated wildlife book.',
      },
      {
        role: 'child',
        text: 'Nature is full of quiet surprises!',
      },
    ],
    comprehension: {
      prompt: 'Which bird did Maya wait patiently to photograph on the wooden bridge?',
      options: ['A robin', 'A barn owl', 'A wood pigeon'],
      answerIndex: 0,
      celebration: 'Spot on! She waited quietly to capture a robin on the handrail.',
    },
  },
  {
    id: 'coast-fossils',
    title: 'Fossil Hunting on the Coast',
    topic: 'History & Outdoors',
    patternTag: 'oa',
    focusWords: ['float', 'toast', 'coach', 'cloak', 'coast'],
    turns: [
      {
        role: 'parent',
        text: 'After a warm breakfast of crunchy honey toast, Maya’s class travelled by blue coach down to the rocky Dorset coast. She zipped up her waterproof coat like an explorer’s cloak and scanned the wet shingle carefully.',
      },
      {
        role: 'child',
        text: 'She watched tiny wooden boats float offshore.',
      },
      {
        role: 'parent',
        text: 'Beside a chalky rock pool, Maya spotted a spiral ammonite fossil tucked neatly inside a smooth grey pebble. Her teacher beamed and showed the whole group how creatures lived in those seas millions of years ago.',
      },
      {
        role: 'child',
        text: 'Finding a real fossil on the coast was amazing!',
      },
    ],
    comprehension: {
      prompt: 'What fossil did Maya spot beside the chalky rock pool?',
      options: ['A spiral ammonite fossil', 'A shark tooth', 'A giant leaf print'],
      answerIndex: 0,
      celebration: 'Awesome reading! Maya found a spiral ammonite fossil inside a pebble.',
    },
  },
];

export const SAMPLE_SAVED_WRITINGS: SavedWritingPiece[] = [
  {
    id: 'sample-writing-1',
    title: 'The Friendly Garden Hedgehog',
    prompt: 'The Friendly Hedgehog in Our Garden',
    text: 'Last evening we spotted a tiny brown hedgehog sniffing quietly near the wooden fence. We left out a shallow dish of fresh water and watched from the window until it waddled safely back into the hedge.',
    createdAt: 'Sample Entry',
  },
];

export function splitStoryTextIntoSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function getFullStoryText(story: ReadingPassage): string {
  return story.turns.map((t) => t.text).join(' ');
}
