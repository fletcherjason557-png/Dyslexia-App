export interface StoryTurn {
  role: 'parent' | 'child';
  text: string;
}

export interface LoungeStory {
  id: string;
  title: string;
  starring: string[];
  turns: StoryTurn[];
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
];

export const SAMPLE_LOUNGE_STORIES: LoungeStory[] = [
  {
    id: 'jelly-telescope-adventure',
    title: 'Nice Cube and the Moonbeam Picnic',
    starring: ['Nice Cube', 'Dream Drop'],
    turns: [
      {
        role: 'parent',
        text: 'One cosy Tuesday evening, Nice Cube stacked three fluffy marshmallows into a tiny sofa on the windowsill. Dream Drop floated down beside him wearing bright star-shaped pyjamas and carrying a picnic basket full of glow-in-the-dark blueberries.',
      },
      {
        role: 'child',
        text: 'Nice Cube gave a happy squish!',
      },
      {
        role: 'parent',
        text: 'Suddenly, a sleepy garden hedgehog peeked over the flowerpots and sniffed the blueberry jam. Dream Drop giggled so hard that a tiny rainbow bubble popped right out of his nose and bounced across the grass like a bouncy ball.',
      },
      {
        role: 'child',
        text: 'They shared the snacks under the bright moonlight.',
      },
    ],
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
