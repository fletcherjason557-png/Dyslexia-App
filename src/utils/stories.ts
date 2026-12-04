export interface StoryTurn {
  role: 'parent' | 'child';
  text: string;
}

export interface StorySparkQuestion {
  prompt: string;
  options: [string, string, string];
  answerIndex: number;
  celebration: string;
}

export interface LoungeStory {
  id: string;
  title: string;
  starring: string[];
  patternTag?: string;
  focusWords?: string[];
  turns: StoryTurn[];
  sparkQuestion?: StorySparkQuestion;
}

export interface SavedUserStory {
  id: string;
  title: string;
  squishies: string[];
  setting: string;
  text: string;
  createdAt: string;
}

export const SILLY_SETTINGS: string[] = [
  'The Golden Honmoon Concert Stage',
  'A Neon Rooftop Above Seoul',
  'The Backstage Ramyeon Noodle Bar',
  'Derpy Tiger’s Secret Pillow Fort',
  'HUNTR/X’s Sparkly Tour Bus',
  'The Starlight Practice Studio',
];

export const SAMPLE_LOUNGE_STORIES: LoungeStory[] = [
  {
    id: 'zoey-bright-rooftop',
    title: 'Zoey and the Bright Rooftop Concert',
    starring: ['Zoey', 'Derpy Tiger'],
    patternTag: '-ight',
    focusWords: ['bright', 'night', 'light', 'sight'],
    turns: [
      {
        role: 'parent',
        text: 'One sparkly Saturday night above Seoul, Zoey flipped open her favourite sticker-covered lyric notebook on the rooftop. Thousands of pastel concert lightsticks began to glow across the city, making the Golden Honmoon shine so bright.',
      },
      {
        role: 'child',
        text: 'The starry rooftop was a magical sight!',
      },
      {
        role: 'parent',
        text: 'Suddenly, Derpy Tiger bounded out of a cardboard box wearing Zoey’s oversized sunglasses and accidentally bumped a flowerpot onto the sofa. Zoey laughed so hard she wrote a brand-new rap verse about fluffy blue tigers right on the spot.',
      },
      {
        role: 'child',
        text: 'Zoey sang under the warm stage light!',
      },
    ],
    sparkQuestion: {
      prompt: 'What was Derpy Tiger wearing when he bounded out of the cardboard box?',
      options: ['Zoey’s oversized sunglasses', 'A sparkly cape', 'Roller skates'],
      answerIndex: 0,
      celebration: 'Spot on! Derpy Tiger looked hilarious in Zoey’s oversized sunglasses!',
    },
  },
  {
    id: 'derpy-peach-ramyeon',
    title: 'Derpy Tiger and the Peach Steam Feast',
    starring: ['Derpy Tiger', 'Zoey'],
    patternTag: 'ea',
    focusWords: ['dream', 'peach', 'steam', 'clean', 'leaf'],
    turns: [
      {
        role: 'parent',
        text: 'After vocal rehearsal, Zoey and Mira boiled a giant kettle backstage until clouds of cosy steam floated across the dressing room. Bobby set out crispy snacks, chilled peach tea, and bowls of warm ramyeon on the sparkling clean table.',
      },
      {
        role: 'child',
        text: 'Zoey sipped her sweet peach drink.',
      },
      {
        role: 'parent',
        text: 'Derpy Tiger sniffed a tiny green mint leaf that drifted off the teacup and sneezed out a shimmering blue bubble. Sussie Magpie swooped down, popped the bubble with his beak, and bowed like a tiny pop star.',
      },
      {
        role: 'child',
        text: 'It felt just like a funny dream!',
      },
    ],
    sparkQuestion: {
      prompt: 'What drifted off the teacup and made Derpy Tiger sneeze a blue bubble?',
      options: ['A golden feather', 'A tiny green mint leaf', 'A glitter sticker'],
      answerIndex: 1,
      celebration: 'Brilliant listening! The tiny green mint leaf tickled Derpy Tiger’s nose!',
    },
  },
  {
    id: 'mira-potion-station',
    title: 'Mira’s Sparkle Potion at Seoul Station',
    starring: ['Mira', 'Rumi'],
    patternTag: '-tion',
    focusWords: ['station', 'action', 'potion', 'motion'],
    turns: [
      {
        role: 'parent',
        text: 'Before boarding the tour express at Seoul station, Mira shook up her famous strawberry-ginger sparkle potion to keep HUNTR/X energised. One sip made Zoey’s pen scribble rhymes twice as fast, and two sips made Mira spin like a tornado!',
      },
      {
        role: 'child',
        text: 'Rumi and Mira jumped into action!',
      },
      {
        role: 'parent',
        text: 'When a mischievous little shadow gremlin tried to tangle the microphone cables, HUNTR/X harmonised together in smooth motion. A golden shimmer swept across the platform and sent the grumpy shadow tumbling back into a puff of glitter.',
      },
      {
        role: 'child',
        text: 'The crowd cheered for their golden potion!',
      },
    ],
    sparkQuestion: {
      prompt: 'What did the sneaky little shadow gremlin try to tangle at the station?',
      options: ['The microphone cables', 'Bobby’s shoelaces', 'The train curtains'],
      answerIndex: 0,
      celebration: 'You remembered! HUNTR/X saved the microphone cables with their harmony!',
    },
  },
  {
    id: 'rumi-backstage-knight',
    title: 'Rumi and the Backstage Pillow Knight',
    starring: ['Rumi', 'Zoey'],
    patternTag: 'kn-',
    focusWords: ['knight', 'knock', 'knee', 'knot'],
    turns: [
      {
        role: 'parent',
        text: 'On a rainy afternoon inside the tour bus, Zoey draped glittery blankets over the bunk beds and crowned Derpy Tiger the bravest pillow knight in Korea. Rumi carefully tied a neat knot at each corner so their cosy fort roof stayed sturdy.',
      },
      {
        role: 'child',
        text: 'Tap, tap! Bobby gave a gentle knock.',
      },
      {
        role: 'parent',
        text: 'Bobby ducked inside carrying warm honey biscuits balanced on one knee and handed out pastel notebooks for lyric brainstorming. Together they laughed, listened to the rain outside, and invented a brand-new encore chorus.',
      },
      {
        role: 'child',
        text: 'The brave knight shared every warm snack!',
      },
    ],
    sparkQuestion: {
      prompt: 'Why did Rumi tie a neat knot at each corner of the blankets?',
      options: ['To trap a shadow', 'So the cosy fort roof stayed sturdy', 'To make a hammock'],
      answerIndex: 1,
      celebration: 'Awesome detail spotting! The knots kept their tour-bus fort roof sturdy!',
    },
  },
  {
    id: 'sussie-picture-quest',
    title: 'Sussie Magpie’s Rooftop Picture Hunt',
    starring: ['Sussie Magpie', 'Zoey'],
    patternTag: '-ture',
    focusWords: ['picture', 'nature', 'future', 'capture'],
    turns: [
      {
        role: 'parent',
        text: 'Sussie Magpie loved fluttering above Namsan Park with a tiny toy camera strapped gently beside his wing. Today, he and Zoey were on a grand nature walk to capture the funniest behind-the-scenes snapshots for the HUNTR/X fanbook.',
      },
      {
        role: 'child',
        text: 'Click! They snapped a funny tiger picture.',
      },
      {
        role: 'parent',
        text: 'First they photographed Derpy Tiger balancing a tangerine on his nose, and then Mira practising a moonwalk beside a cherry blossom tree. Zoey grinned and promised that in the future their scrapbook would be the happiest book in the studio.',
      },
      {
        role: 'child',
        text: 'Nature is full of sparkly song ideas!',
      },
    ],
    sparkQuestion: {
      prompt: 'What was Derpy Tiger balancing on his nose in the funny snapshot?',
      options: ['A golden microphone', 'A tangerine', 'A tiny drumstick'],
      answerIndex: 1,
      celebration: 'Great memory! Derpy Tiger was balancing a bright tangerine on his nose!',
    },
  },
  {
    id: 'bobby-floating-toast',
    title: 'Bobby and the Floating Toast Boat',
    starring: ['Bobby', 'Derpy Tiger'],
    patternTag: 'oa',
    focusWords: ['float', 'toast', 'cloak', 'coast'],
    turns: [
      {
        role: 'parent',
        text: 'During a sunny beach holiday along the Busan coast, Bobby imagined launching an unsinkable picnic boat carved from a giant slice of crunchy honey toast. Zoey climbed aboard wearing a glittery lilac cloak that flapped proudly in the sea breeze.',
      },
      {
        role: 'child',
        text: 'Look how smoothly the toast boat can float!',
      },
      {
        role: 'parent',
        text: 'A playful pod of dolphins leaped beside the waves and splashed sparkling droplets right onto Derpy Tiger’s whiskers. Everyone cheered, waved their glowing lightsticks, and sang their summer beach song all the way to the pier.',
      },
      {
        role: 'child',
        text: 'They waved to the dolphins along the coast!',
      },
    ],
    sparkQuestion: {
      prompt: 'What was Bobby’s imaginary unsinkable picnic boat made from?',
      options: ['A giant slice of honey toast', 'A tour bus roof', 'A neon lightstick'],
      answerIndex: 0,
      celebration: 'Nailed it! They sailed in a giant crunchy slice of honey toast!',
    },
  },
];

export const SAMPLE_SAVED_STORIES: SavedUserStory[] = [
  {
    id: 'sample-scribe-1',
    title: 'Zoey and the Marshmallow Encore',
    squishies: ['Zoey', 'Derpy Tiger'],
    setting: 'The Golden Honmoon Concert Stage',
    text: 'Zoey and Derpy Tiger zoomed onto the Golden Honmoon concert stage with sparkly microphones. When Derpy Tiger accidentally bounced on the drum pad, the whole crowd clapped along to the funniest K-pop beat ever!',
    createdAt: 'Sample Story',
  },
];

export function splitStoryTextIntoSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function getFullStoryText(story: LoungeStory): string {
  return story.turns.map((t) => t.text).join(' ');
}

/**
 * Generates a cheerful 3-sentence British English K-Pop Demon Hunters story locally
 * whenever the AI API is unavailable or offline, guaranteeing every practised word appears naturally.
 */
export function buildOfflineFallbackStory(
  heroName: string,
  heroTrait: string,
  words: string[]
): string {
  const clean = Array.from(new Set(words.map((w) => w.trim()).filter(Boolean)));
  const w0 = clean[0] ?? 'bright';
  const w1 = clean[1] ?? 'dream';
  const w2 = clean[2] ?? 'magic';
  const extras = clean.slice(3);

  const sentence1 = `Right before the big encore, ${heroName}, ${heroTrait}, spotted a glowing Honmoon clue with the words "${w0}" and "${w1}".`;
  const sentence2 =
    extras.length > 0
      ? `${heroName} dashed backstage past Zoey’s lyric board, singing a cheerful rhyme about ${w2} along with ${extras.join(' and ')}!`
      : `${heroName} spun a glowing starlight baton and sang a cheerful chorus all about ${w2}!`;
  const sentence3 = `The Golden Honmoon shimmered brightly above the arena as the whole HUNTR/X crew cheered for your brilliant word power!`;

  return `${sentence1} ${sentence2} ${sentence3}`;
}
