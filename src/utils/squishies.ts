export interface SquishyPalette {
  body: string;
  shade: string;
  highlight: string;
  accent: string;
}

export interface SquishyToy {
  id: string;
  name: string;
  tagline: string;
  storyTrait: string;
  palettes: [SquishyPalette, SquishyPalette, SquishyPalette];
}

export interface BrainSuperpowerCard {
  id: string;
  unlockAtSquishies: number;
  title: string;
  badgeColor: string;
  description: string;
  realStrengthNote: string;
}

export type SquishyFinish = 'classic' | 'shimmer' | 'galaxy';

export interface SquishyAccessory {
  id: string;
  name: string;
  cost: number;
  emoji: string;
  description: string;
}

export interface ShelfTheme {
  id: string;
  name: string;
  cost: number;
  emoji: string;
  description: string;
  bgClass: string;
  borderClass: string;
  badgeText: string;
}

export interface DailyQuestTemplate {
  id: string;
  title: string;
  emoji: string;
  target: number;
  rewardStars: number;
  metric: 'wordsBuilt' | 'arcadeDone' | 'storiesDone';
}

export interface FriendshipStage {
  label: string;
  hearts: number;
  nextAt: number | null;
}

export const SQUISHY_COLLECTION: SquishyToy[] = [
  {
    id: 'nice-cube',
    name: 'Nice Cube',
    tagline: 'Cool, bouncy translucent jelly block',
    storyTrait: 'a chilled-out translucent jelly cube who loves bouncing off soft pillows',
    palettes: [
      { body: '#A5E3FF', shade: '#6BC6F5', highlight: '#E5F7FF', accent: '#246A9E' },
      { body: '#B8F0D8', shade: '#74D6AD', highlight: '#E9FFF5', accent: '#207251' },
      { body: '#DFD3FA', shade: '#B69DF2', highlight: '#F4F0FF', accent: '#5F489E' },
    ],
  },
  {
    id: 'dream-drop',
    name: 'Dream Drop',
    tagline: 'Starry pear-shaped cloud squish',
    storyTrait: 'a sleepy starry teardrop squishy who floats around daydreaming',
    palettes: [
      { body: '#DFD3FA', shade: '#B89FF2', highlight: '#F6F2FF', accent: '#5F489E' },
      { body: '#C7E8FF', shade: '#89CCF7', highlight: '#EFF9FF', accent: '#246A9E' },
      { body: '#FFD8E6', shade: '#F7A6C4', highlight: '#FFF2F7', accent: '#9E3861' },
    ],
  },
  {
    id: 'jelly-dohnut',
    name: 'Jelly Dohnut',
    tagline: 'Frosted sprinkle ring fidget',
    storyTrait: 'a cheerful glazed doughnut squishy covered in pastel sprinkles',
    palettes: [
      { body: '#FFD8C4', shade: '#F7B08D', highlight: '#FFF3EC', accent: '#A64D2E' },
      { body: '#FFD8E6', shade: '#F59FBF', highlight: '#FFF0F5', accent: '#9E3861' },
      { body: '#B8F0D8', shade: '#7BD8B1', highlight: '#E8FFF5', accent: '#207251' },
    ],
  },
  {
    id: 'nice-cream-cone',
    name: 'Nice Cream Cone',
    tagline: 'Swirly double-scoop sensory treat',
    storyTrait: 'a giggly pastel ice-cream cone squishy that never melts',
    palettes: [
      { body: '#FFE2D1', shade: '#F5B58E', highlight: '#FFF6F0', accent: '#9C4B28' },
      { body: '#C8F5E3', shade: '#81DBB8', highlight: '#EEFFF8', accent: '#1F7050' },
      { body: '#E5DAFC', shade: '#BEA8F5', highlight: '#F7F3FF', accent: '#5F489E' },
    ],
  },
  {
    id: 'groovy-glob',
    name: 'Groovy Glob',
    tagline: 'Warm-hand magic colour shifter',
    storyTrait: 'a magical mood-shifting glob who changes colours whenever someone giggles',
    palettes: [
      { body: '#FFC9DE', shade: '#F593BA', highlight: '#FFEBF3', accent: '#9E3861' },
      { body: '#B5EEFF', shade: '#74D3F5', highlight: '#EBFAFF', accent: '#1E698E' },
      { body: '#FFF0B3', shade: '#F5D469', highlight: '#FFFBE6', accent: '#8A6300' },
    ],
  },
  {
    id: 'sparkle-heart',
    name: 'Sparkle Heart',
    tagline: 'Glittery cosy pocket heart',
    storyTrait: 'a kind-hearted sparkly cushion squishy who cheers for every good try',
    palettes: [
      { body: '#FFD4E2', shade: '#F59BB9', highlight: '#FFF0F5', accent: '#9E3861' },
      { body: '#DFD3FA', shade: '#B69DF2', highlight: '#F5F0FF', accent: '#5F489E' },
      { body: '#FFE5B8', shade: '#F5C473', highlight: '#FFF8EB', accent: '#8A5D00' },
    ],
  },
  {
    id: 'swirl-cube',
    name: 'Swirl Cube',
    tagline: 'Marbled cotton-candy jelly cube',
    storyTrait: 'a dizzy marbled swirl cube who loves doing gentle somersaults',
    palettes: [
      { body: '#D5E9FF', shade: '#9BC8F7', highlight: '#F0F7FF', accent: '#246A9E' },
      { body: '#EAD6FF', shade: '#C49DF5', highlight: '#F9F2FF', accent: '#5F489E' },
      { body: '#FFE0CC', shade: '#F7B48A', highlight: '#FFF5EE', accent: '#A64D2E' },
    ],
  },
  {
    id: 'mello-mallo',
    name: 'Mello Mallo',
    tagline: 'Fluffy marshmallow pillow puff',
    storyTrait: 'a super-soft marshmallow puff who makes cosy pillow forts',
    palettes: [
      { body: '#FFF1DB', shade: '#F5D5A6', highlight: '#FFFAF2', accent: '#8A5D1B' },
      { body: '#FFD9E8', shade: '#F2A2C1', highlight: '#FFF2F7', accent: '#9E3861' },
      { body: '#D4EEFF', shade: '#92CCF5', highlight: '#F0F9FF', accent: '#246A9E' },
    ],
  },
  {
    id: 'cool-cat',
    name: 'Cool Cat',
    tagline: 'Purring pastel kitty squish',
    storyTrait: 'a purring pastel kitty squishy wearing tiny cosy sunnies',
    palettes: [
      { body: '#FFE4C9', shade: '#F5BD87', highlight: '#FFF6ED', accent: '#96511A' },
      { body: '#DFD3FA', shade: '#B49BF0', highlight: '#F5F0FF', accent: '#5F489E' },
      { body: '#C7E8FF', shade: '#88C8F5', highlight: '#EFF9FF', accent: '#246A9E' },
    ],
  },
  {
    id: 'rainbow-glob',
    name: 'Rainbow Glob',
    tagline: 'Prism-layered sensory star',
    storyTrait: 'a cheerful rainbow prism glob who brings sunny colours everywhere',
    palettes: [
      { body: '#FFE0EC', shade: '#F59EC0', highlight: '#FFF5F9', accent: '#9E3861' },
      { body: '#D9F5E8', shade: '#86D9B4', highlight: '#F2FFF9', accent: '#207251' },
      { body: '#D9EDFF', shade: '#8EC5F7', highlight: '#F2F9FF', accent: '#246A9E' },
    ],
  },
  {
    id: 'snowball-crunch',
    name: 'Snowball Crunch',
    tagline: 'Frosty crinkle-bead cloud ball',
    storyTrait: 'a frosty crinkle-crunch snowball who loves winter picnics indoors',
    palettes: [
      { body: '#DCEFFF', shade: '#9ACEFA', highlight: '#F5FAFF', accent: '#246A9E' },
      { body: '#D6F5EB', shade: '#8FDCC4', highlight: '#F2FFFA', accent: '#207251' },
      { body: '#EDE0FF', shade: '#C4A8F7', highlight: '#F9F5FF', accent: '#5F489E' },
    ],
  },
  {
    id: 'groovy-shroom',
    name: 'Groovy Shroom',
    tagline: 'Spotty woodland bounce cap',
    storyTrait: 'a bouncy spotted mushroom squishy who dances in the soft moss',
    palettes: [
      { body: '#FFD2C2', shade: '#F29D80', highlight: '#FFF2ED', accent: '#9C4227' },
      { body: '#C6F2DF', shade: '#80D9B3', highlight: '#ECFFF7', accent: '#207251' },
      { body: '#E3D4FC', shade: '#B69DF2', highlight: '#F6F0FF', accent: '#5F489E' },
    ],
  },
];

export const SQUISHY_ACCESSORIES: SquishyAccessory[] = [
  {
    id: 'star-crown',
    name: 'Star Crown',
    cost: 15,
    emoji: '👑',
    description: 'A shiny golden crown for a spelling superstar.',
  },
  {
    id: 'cool-sunnies',
    name: 'Cool Sunnies',
    cost: 20,
    emoji: '🕶️',
    description: 'Pastel star shades for chilled-out reading.',
  },
  {
    id: 'cosy-headphones',
    name: 'Ear-Read Headphones',
    cost: 20,
    emoji: '🎧',
    description: 'Fluffy lavender headphones for Story Lounge.',
  },
  {
    id: 'pastel-bow',
    name: 'Pastel Ribbon Bow',
    cost: 15,
    emoji: '🎀',
    description: 'A bouncy berry-pink bow perched right on top.',
  },
  {
    id: 'wizard-hat',
    name: 'Word Wizard Hat',
    cost: 30,
    emoji: '🧙',
    description: 'A starry violet hat for decoding magic words.',
  },
  {
    id: 'fairy-wings',
    name: 'Shimmer Wings',
    cost: 35,
    emoji: '🧚',
    description: 'Translucent pastel wings that flutter on every squish.',
  },
  {
    id: 'flower-clip',
    name: 'Daisy Blossom',
    cost: 15,
    emoji: '🌼',
    description: 'A sunny garden flower tucked beside the ear.',
  },
  {
    id: 'detective-cap',
    name: 'Pattern Detective Cap',
    cost: 25,
    emoji: '🕵️',
    description: 'For spotting sneaky silent letters and phonics teams.',
  },
  {
    id: 'rainbow-halo',
    name: 'Rainbow Halo',
    cost: 40,
    emoji: '🌈',
    description: 'A glowing pastel rainbow arch floating overhead.',
  },
  {
    id: 'sparkle-scarf',
    name: 'Cosy Stripe Scarf',
    cost: 25,
    emoji: '🧣',
    description: 'A warm pastel scarf for chilly Calm Corner rain.',
  },
];

export const SHELF_THEMES: ShelfTheme[] = [
  {
    id: 'cosy-wood',
    name: 'Cosy Bedroom Shelf',
    cost: 0,
    emoji: '🪴',
    description: 'Warm cream shelves with soft sunlight.',
    bgClass: 'bg-[#FFFDF9]/90',
    borderClass: 'border-[#E5DDD0]',
    badgeText: 'Warm & Cosy',
  },
  {
    id: 'cloud-palace',
    name: 'Cloud Palace',
    cost: 30,
    emoji: '☁️',
    description: 'Dreamy sky-blue clouds and floating starlight.',
    bgClass: 'bg-gradient-to-br from-[#EDF6FF] via-[#F4F0FF] to-[#FFFDF9]',
    borderClass: 'border-[#96C7F2]',
    badgeText: 'Fluffy Skies',
  },
  {
    id: 'jelly-forest',
    name: 'Jelly Moss Garden',
    cost: 35,
    emoji: '🌿',
    description: 'Soft mint moss, woodland glow, and bouncy toadstools.',
    bgClass: 'bg-gradient-to-br from-[#ECF9F2] via-[#F2FBF6] to-[#FFF8EE]',
    borderClass: 'border-[#8AD9B8]',
    badgeText: 'Mint Meadow',
  },
  {
    id: 'starry-galaxy',
    name: 'Pastel Starlight',
    cost: 45,
    emoji: '✨',
    description: 'Twinkling lilac nebula with soft golden stars.',
    bgClass: 'bg-gradient-to-br from-[#EAE1FD] via-[#FCE8F3] to-[#EDF6FF]',
    borderClass: 'border-[#B59DF0]',
    badgeText: 'Starlight Magic',
  },
];

export const DAILY_QUEST_TEMPLATES: DailyQuestTemplate[] = [
  {
    id: 'quest-words',
    title: 'Build 5 Pattern Lab words',
    emoji: '🧩',
    target: 5,
    rewardStars: 20,
    metric: 'wordsBuilt',
  },
  {
    id: 'quest-arcade',
    title: 'Play 3 Word Arcade puzzles',
    emoji: '✂️',
    target: 3,
    rewardStars: 20,
    metric: 'arcadeDone',
  },
  {
    id: 'quest-story',
    title: 'Enjoy 1 Story or Magic Scribe tale',
    emoji: '📖',
    target: 1,
    rewardStars: 20,
    metric: 'storiesDone',
  },
];

export const BRAIN_SUPERPOWER_CARDS: BrainSuperpowerCard[] = [
  {
    id: 'big-picture-thinker',
    unlockAtSquishies: 2,
    title: 'Big-Picture Thinker',
    badgeColor: '#D9F7EA',
    description:
      'Your brain zooms out like a hot-air balloon to spot how whole ideas fit together!',
    realStrengthNote:
      'Dyslexic brains are brilliant at seeing the big story and understanding complex ideas when listening or talking.',
  },
  {
    id: 'creative-storyteller',
    unlockAtSquishies: 4,
    title: 'Creative Storyteller',
    badgeColor: '#EAE1FD',
    description:
      'You have vivid imagination movies playing in your head full of funny characters and twists.',
    realStrengthNote:
      'Using Magic Scribe voice tools lets your amazing spoken vocabulary shine without getting stuck on handwriting.',
  },
  {
    id: 'problem-solver',
    unlockAtSquishies: 6,
    title: 'Problem Solver',
    badgeColor: '#C7E8FF',
    description:
      'When one path feels tricky, your brain invents clever new ways around it!',
    realStrengthNote:
      'Just like wearing glasses helps eyes focus, using Read Aloud and Reading Rulers is smart strategy, not cheating.',
  },
  {
    id: 'pattern-detective',
    unlockAtSquishies: 8,
    title: 'Pattern Detective',
    badgeColor: '#FFE4D6',
    description:
      'By looking, tracing, and listening together, you train your brain to spot sneaky spelling teams.',
    realStrengthNote:
      'Practising one pattern at a time in short 10-minute bursts builds super-strong word pathways.',
  },
  {
    id: '3d-visualiser',
    unlockAtSquishies: 10,
    title: '3D Mind Explorer',
    badgeColor: '#FFF0B3',
    description:
      'You can picture spaces, shapes, and inventions in full 3D inside your mind.',
    realStrengthNote:
      'Many architects, artists, and scientists share this amazing spatial superpower!',
  },
  {
    id: 'curiosity-champion',
    unlockAtSquishies: 12,
    title: 'Curiosity & Kindness Star',
    badgeColor: '#FFD8E6',
    description:
      'You notice feelings, ask brilliant questions, and keep going with courage.',
    realStrengthNote:
      'Reading with your ears counts 100% as real reading—never stop exploring stories you love!',
  },
];

export const STARTER_SQUISHY_IDS = ['nice-cube', 'dream-drop'];

export function getSquishyById(id: string): SquishyToy {
  return SQUISHY_COLLECTION.find((s) => s.id === id) ?? SQUISHY_COLLECTION[0];
}

export function getFriendshipStage(points: number): FriendshipStage {
  if (points >= 30) {
    return { label: 'Super Squish', hearts: 4, nextAt: null };
  }
  if (points >= 15) {
    return { label: 'Squish Bestie', hearts: 3, nextAt: 30 };
  }
  if (points >= 5) {
    return { label: 'Cosy Pal', hearts: 2, nextAt: 15 };
  }
  return { label: 'New Friend', hearts: 1, nextAt: 5 };
}

export function getUnlockedSuperpowerCards(unlockedSquishyCount: number): BrainSuperpowerCard[] {
  return BRAIN_SUPERPOWER_CARDS.filter((card) => unlockedSquishyCount >= card.unlockAtSquishies);
}

export function pickNextMysterySquishy(
  unlockedIds: string[],
  rng: () => number = Math.random,
  existingFinishes: Record<string, SquishyFinish> = {}
): {
  squishy: SquishyToy;
  isNewUnlock: boolean;
  finishAwarded: SquishyFinish;
  isFinishUpgrade: boolean;
} {
  const locked = SQUISHY_COLLECTION.filter((s) => !unlockedIds.includes(s.id));
  if (locked.length > 0) {
    const idx = Math.floor(rng() * locked.length);
    const finishRoll = rng();
    const finishAwarded: SquishyFinish =
      finishRoll > 0.85 ? 'galaxy' : finishRoll > 0.55 ? 'shimmer' : 'classic';
    return {
      squishy: locked[idx],
      isNewUnlock: true,
      finishAwarded,
      isFinishUpgrade: false,
    };
  }

  // After all 12 are unlocked, upgrade classic -> shimmer -> galaxy so Mystery Boxes stay exciting!
  const upgradeable = SQUISHY_COLLECTION.filter(
    (s) => (existingFinishes[s.id] ?? 'classic') !== 'galaxy'
  );
  if (upgradeable.length > 0) {
    const picked = upgradeable[Math.floor(rng() * upgradeable.length)];
    const current = existingFinishes[picked.id] ?? 'classic';
    const nextFinish: SquishyFinish = current === 'classic' ? 'shimmer' : 'galaxy';
    return {
      squishy: picked,
      isNewUnlock: false,
      finishAwarded: nextFinish,
      isFinishUpgrade: true,
    };
  }

  const idx = Math.floor(rng() * SQUISHY_COLLECTION.length);
  return {
    squishy: SQUISHY_COLLECTION[idx],
    isNewUnlock: false,
    finishAwarded: 'galaxy',
    isFinishUpgrade: false,
  };
}
