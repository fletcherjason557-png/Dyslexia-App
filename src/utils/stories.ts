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
  'A Giant Jelly Castle',
  'The Moon Made of Marshmallows',
  'An Underwater Doughnut Shop',
  'A Treehouse Full of Disco Frogs',
  'A Secret Library of Glowing Clouds',
  'The Great Bouncy Pillow Train',
];

export const SAMPLE_LOUNGE_STORIES: LoungeStory[] = [
  {
    id: 'jelly-telescope-adventure',
    title: 'Nice Cube and the Moonbeam Picnic',
    starring: ['Nice Cube', 'Dream Drop'],
    patternTag: '-ight',
    focusWords: ['bright', 'night', 'light', 'sight'],
    turns: [
      {
        role: 'parent',
        text: 'One cosy Tuesday night, Nice Cube stacked three fluffy marshmallows into a tiny sofa on the windowsill. Dream Drop floated down beside him carrying a bright lantern and a basket of glow-in-the-dark blueberries.',
      },
      {
        role: 'child',
        text: 'The soft moonlight was a lovely sight!',
      },
      {
        role: 'parent',
        text: 'Suddenly, a sleepy garden hedgehog peeked over the flowerpots and sniffed the blueberry jam. Dream Drop giggled so hard that a tiny rainbow bubble popped right out of his nose and bounced across the grass like a bouncy ball.',
      },
      {
        role: 'child',
        text: 'They shared the snacks under the bright light.',
      },
    ],
    sparkQuestion: {
      prompt: 'Who peeked over the flowerpots to sniff the blueberry jam?',
      options: ['A sleepy garden hedgehog', 'A purple dinosaur', 'A disco frog'],
      answerIndex: 0,
      celebration: 'Spot on! The sleepy garden hedgehog loved the blueberry jam!',
    },
  },
  {
    id: 'peach-steam-express',
    title: 'Jelly Dohnut and the Peach Steam Train',
    starring: ['Jelly Dohnut', 'Nice Cream Cone'],
    patternTag: 'ea',
    focusWords: ['dream', 'peach', 'steam', 'clean', 'leaf'],
    turns: [
      {
        role: 'parent',
        text: 'Jelly Dohnut had always wanted to ride the Pastel Express, a tiny railway powered by sweet strawberry steam. At the platform, Nice Cream Cone waved a shiny green leaf as a ticket and hopped aboard without melting a single scoop.',
      },
      {
        role: 'child',
        text: 'Jelly Dohnut packed a sweet peach snack.',
      },
      {
        role: 'parent',
        text: 'With a cheerful toot, the train zoomed through clouds of vanilla mist, leaving every carriage sparkling clean. Even the conductor wore rainbow sprinkles on his cap and sang silly rhymes all the way to Cushion Valley.',
      },
      {
        role: 'child',
        text: 'It felt just like a happy dream!',
      },
    ],
    sparkQuestion: {
      prompt: 'What did Nice Cream Cone wave as a train ticket?',
      options: ['A golden spoon', 'A shiny green leaf', 'A cosy scarf'],
      answerIndex: 1,
      celebration: 'Brilliant listening! Nice Cream Cone waved a shiny green leaf!',
    },
  },
  {
    id: 'potion-station-mixup',
    title: 'Groovy Glob at Potion Station',
    starring: ['Groovy Glob', 'Sparkle Heart'],
    patternTag: '-tion',
    focusWords: ['station', 'action', 'potion', 'motion'],
    turns: [
      {
        role: 'parent',
        text: 'Deep inside Cloud Central station, Groovy Glob opened a tiny booth selling fizzing giggle potion in pastel teacups. One drop made your eyebrows wiggle, and two drops turned your trainers into jelly springs!',
      },
      {
        role: 'child',
        text: 'Sparkle Heart jumped straight into action!',
      },
      {
        role: 'parent',
        text: 'When a mischievous breeze tipped over a jar of glitter bubbles, the whole station began bouncing in slow motion. Groovy Glob laughed, shifted from strawberry pink to sunny gold, and caught every bubble in a soup ladle.',
      },
      {
        role: 'child',
        text: 'The bubbly potion made the whole crowd cheer!',
      },
    ],
    sparkQuestion: {
      prompt: 'What happened when two drops of giggle potion landed on your trainers?',
      options: ['They turned into jelly springs', 'They sang opera', 'They grew wings'],
      answerIndex: 0,
      celebration: 'You remembered! Two drops turned trainers into bouncy jelly springs!',
    },
  },
  {
    id: 'brave-pillow-knight',
    title: 'Cool Cat and the Pillow Fort Knight',
    starring: ['Cool Cat', 'Mello Mallo'],
    patternTag: 'kn-',
    focusWords: ['knight', 'knock', 'knee', 'knot'],
    turns: [
      {
        role: 'parent',
        text: 'On a rainy Saturday morning, Mello Mallo draped two lavender blankets over the armchairs and declared himself the bravest pillow knight in the lounge. He tied a neat knot at each corner so the cosy roof would never wobble.',
      },
      {
        role: 'child',
        text: 'Tap, tap! Cool Cat gave a gentle knock.',
      },
      {
        role: 'parent',
        text: 'Cool Cat crawled inside wearing tiny pastel sunglasses and balancing a plate of warm crumpets on one knee. Together they listened to the rain patter outside and invented three secret handshakes for their fort club.',
      },
      {
        role: 'child',
        text: 'The brave knight shared every warm snack!',
      },
    ],
    sparkQuestion: {
      prompt: 'Why did Mello Mallo tie a knot at each corner of the blankets?',
      options: ['To trap a dragon', 'So the cosy roof would never wobble', 'To make a hammock'],
      answerIndex: 1,
      celebration: 'Awesome detail spotting! The knots kept the pillow fort roof steady!',
    },
  },
  {
    id: 'nature-picture-quest',
    title: 'Groovy Shroom’s Woodland Picture Hunt',
    starring: ['Groovy Shroom', 'Rainbow Glob'],
    patternTag: '-ture',
    focusWords: ['picture', 'nature', 'future', 'capture'],
    turns: [
      {
        role: 'parent',
        text: 'Groovy Shroom loved exploring the mossy woodland behind the garden shed with a cardboard camera. Today, he and Rainbow Glob were on a grand nature hunt to capture the silliest woodland moments.',
      },
      {
        role: 'child',
        text: 'Click! They snapped a funny squirrel picture.',
      },
      {
        role: 'parent',
        text: 'First they spotted a beetle wearing a dewdrop hat, and then two hedgehogs playing hide-and-seek behind a flowerpot. Rainbow Glob promised that in the future they would open the world’s cosiest woodland photo gallery.',
      },
      {
        role: 'child',
        text: 'Nature is full of tiny magic surprises!',
      },
    ],
    sparkQuestion: {
      prompt: 'What tiny hat was the woodland beetle wearing?',
      options: ['A strawberry cap', 'A dewdrop hat', 'A tin crown'],
      answerIndex: 1,
      celebration: 'Great memory! The beetle was wearing a sparkly dewdrop hat!',
    },
  },
  {
    id: 'floating-toast-boat',
    title: 'Snowball Crunch and the Floating Toast Boat',
    starring: ['Snowball Crunch', 'Swirl Cube'],
    patternTag: 'oa',
    focusWords: ['float', 'toast', 'cloak', 'coast'],
    turns: [
      {
        role: 'parent',
        text: 'Down by the pastel blueberry coast, Snowball Crunch launched an unsinkable boat carved from a giant slice of crunchy toast. Swirl Cube climbed aboard wearing a glittery purple cloak that flapped proudly in the breeze.',
      },
      {
        role: 'child',
        text: 'Look how smoothly the toast boat can float!',
      },
      {
        role: 'parent',
        text: 'A friendly pod of dolphins popped up beside them and tossed marshmallow rings high into the salty air. Snowball Crunch crinkled with joy and steered carefully past Bubble Rock all the way to Waffle Cove.',
      },
      {
        role: 'child',
        text: 'They waved to the dolphins along the coast!',
      },
    ],
    sparkQuestion: {
      prompt: 'What was Snowball Crunch’s unsinkable boat made from?',
      options: ['A giant slice of toast', 'A marshmallow cloud', 'A cardboard box'],
      answerIndex: 0,
      celebration: 'Nailed it! They sailed in a giant crunchy toast boat!',
    },
  },
];

export const SAMPLE_SAVED_STORIES: SavedUserStory[] = [
  {
    id: 'sample-scribe-1',
    title: 'The Marshmallow Rocket',
    squishies: ['Nice Cube', 'Dream Drop'],
    setting: 'The Moon Made of Marshmallows',
    text: 'Nice Cube and Dream Drop zoomed to the marshmallow moon in a sparkly laundry basket. When they landed, everything went boing under their feet like a giant mattress!',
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
 * Generates a cheerful 3-sentence British English story locally whenever the AI API
 * is unavailable or offline, guaranteeing every practised word appears naturally.
 */
export function buildOfflineFallbackStory(
  squishyName: string,
  squishyTrait: string,
  words: string[]
): string {
  const clean = Array.from(new Set(words.map((w) => w.trim()).filter(Boolean)));
  const w0 = clean[0] ?? 'bright';
  const w1 = clean[1] ?? 'dream';
  const w2 = clean[2] ?? 'magic';
  const extras = clean.slice(3);

  const sentence1 = `One cosy afternoon, ${squishyName}, ${squishyTrait}, discovered a sparkly secret note mentioning "${w0}" and "${w1}".`;
  const sentence2 =
    extras.length > 0
      ? `${squishyName} bounced happily past a pillow castle, giggling about ${w2} along with ${extras.join(' and ')}!`
      : `${squishyName} did three giant jelly somersaults and cheered all about ${w2}!`;
  const sentence3 = `By teatime, every squishy on the shelf clapped and celebrated how brilliantly you worked through your words!`;

  return `${sentence1} ${sentence2} ${sentence3}`;
}
