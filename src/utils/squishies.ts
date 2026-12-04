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
    id: 'zoey',
    name: 'Zoey',
    tagline: 'Bubbly HUNTR/X rapper, lyricist & doodle queen',
    storyTrait: 'the cheerful HUNTR/X rapper with double space buns who carries sparkly lyric notebooks everywhere',
    palettes: [
      { body: '#A8F0DC', shade: '#5ECBA9', highlight: '#E8FFF8', accent: '#1B5946' },
      { body: '#E0D4FC', shade: '#B197F5', highlight: '#F6F2FF', accent: '#4A3385' },
      { body: '#FFD4E6', shade: '#F593BA', highlight: '#FFF0F6', accent: '#8F2953' },
    ],
  },
  {
    id: 'derpy-tiger',
    name: 'Derpy Tiger',
    tagline: 'Fluffy blue spirit tiger with a goofy grin',
    storyTrait: 'a lovable fluffy blue spirit tiger who loves knocking over flowerpots and napping backstage',
    palettes: [
      { body: '#9ED8FF', shade: '#5BB0F0', highlight: '#EBF7FF', accent: '#1A4E7A' },
      { body: '#B8F0E0', shade: '#6CD4B8', highlight: '#EEFFF9', accent: '#1B5E4B' },
      { body: '#D9D0FF', shade: '#A794F5', highlight: '#F4F0FF', accent: '#4A388A' },
    ],
  },
  {
    id: 'rumi',
    name: 'Rumi',
    tagline: 'Fearless HUNTR/X lead vocalist & golden shield',
    storyTrait: 'the brave HUNTR/X leader with a long violet braid whose voice lights up the Golden Honmoon',
    palettes: [
      { body: '#DFD0FF', shade: '#AE90F2', highlight: '#F7F2FF', accent: '#482F85' },
      { body: '#FFE5B8', shade: '#F2BE63', highlight: '#FFF9EB', accent: '#7D5100' },
      { body: '#C7E8FF', shade: '#80C4F5', highlight: '#F0F9FF', accent: '#1D527D' },
    ],
  },
  {
    id: 'mira',
    name: 'Mira',
    tagline: 'Cool main dancer & fearless demon hunter',
    storyTrait: 'the stylish HUNTR/X main dancer with rose-magenta hair and unstoppable stage moves',
    palettes: [
      { body: '#FFC9DE', shade: '#F088B2', highlight: '#FFF0F6', accent: '#87224C' },
      { body: '#FFD9C4', shade: '#F2A379', highlight: '#FFF4ED', accent: '#8A3F1A' },
      { body: '#E0D4FC', shade: '#B096F0', highlight: '#F5F0FF', accent: '#4A3385' },
    ],
  },
  {
    id: 'sussie-magpie',
    name: 'Sussie Magpie',
    tagline: 'Cheeky spirit magpie in a tiny hat',
    storyTrait: 'a cheeky spirit magpie wearing a tiny traditional hat who spots hidden clues from the sky',
    palettes: [
      { body: '#B8D4F5', shade: '#6E99CC', highlight: '#EDF5FF', accent: '#233F63' },
      { body: '#D9D4FA', shade: '#9E92E3', highlight: '#F5F2FF', accent: '#3D317A' },
      { body: '#C6EFE6', shade: '#7BCBB9', highlight: '#EEFFF9', accent: '#1C5B4E' },
    ],
  },
  {
    id: 'bobby',
    name: 'Bobby',
    tagline: 'Biggest cheerleader & superstar manager',
    storyTrait: 'the warmest, most enthusiastic HUNTR/X manager who always brings backstage snacks and pep talks',
    palettes: [
      { body: '#FFE4C4', shade: '#F2BA7E', highlight: '#FFF7ED', accent: '#824B14' },
      { body: '#C7E8FF', shade: '#80C4F5', highlight: '#EFF9FF', accent: '#1D527D' },
      { body: '#D9F7EA', shade: '#86D9B4', highlight: '#F0FFF7', accent: '#1E6145' },
    ],
  },
  {
    id: 'jinu',
    name: 'Chibi Jinu',
    tagline: 'Starry-voiced rival pop idol',
    storyTrait: 'a mysterious chibi pop singer who secretly cheers for Derpy Tiger and clever rhymes',
    palettes: [
      { body: '#C9D8FF', shade: '#89A4F2', highlight: '#F0F4FF', accent: '#283F85' },
      { body: '#E2D4FC', shade: '#B296F0', highlight: '#F6F0FF', accent: '#4A3385' },
      { body: '#B8EFE8', shade: '#70CFC4', highlight: '#EBFFFC', accent: '#1A5E56' },
    ],
  },
  {
    id: 'honmoon-spark',
    name: 'Honmoon Spirit',
    tagline: 'Shimmering golden shield guardian',
    storyTrait: 'a glowing golden Honmoon spirit who hums gentle harmonies whenever a word is mastered',
    palettes: [
      { body: '#FFF0B3', shade: '#F0C954', highlight: '#FFFBE8', accent: '#7D5700' },
      { body: '#C7E8FF', shade: '#80C4F5', highlight: '#F0F9FF', accent: '#1D527D' },
      { body: '#EAE1FD', shade: '#B59DF0', highlight: '#F7F2FF', accent: '#482F85' },
    ],
  },
  {
    id: 'baby-saja',
    name: 'Chibi Baby',
    tagline: 'Mint-haired fast-beat chibi rapper',
    storyTrait: 'a speedy mint-haired chibi rapper who loves clapping out tricky syllables on beat',
    palettes: [
      { body: '#C2F5E4', shade: '#74D9B7', highlight: '#EEFFF9', accent: '#1A614A' },
      { body: '#D4EEFF', shade: '#8AC5F5', highlight: '#F0F9FF', accent: '#1D527D' },
      { body: '#FFD9E8', shade: '#F29BBF', highlight: '#FFF2F7', accent: '#8F2953' },
    ],
  },
  {
    id: 'mystery-saja',
    name: 'Chibi Mystery',
    tagline: 'Shaggy-bangs secret harmony singer',
    storyTrait: 'a playful lavender-haired singer peeking out from fluffy bangs with a quiet giggle',
    palettes: [
      { body: '#E8D9FF', shade: '#B89BF0', highlight: '#F8F2FF', accent: '#4A3385' },
      { body: '#D5E9FF', shade: '#91C1F5', highlight: '#F2F8FF', accent: '#1D527D' },
      { body: '#FFE2D1', shade: '#F2B28D', highlight: '#FFF6F0', accent: '#8A421D' },
    ],
  },
  {
    id: 'star-lightstick',
    name: 'HUNTR/X Lightstick',
    tagline: 'Glowing starlight concert baton',
    storyTrait: 'a bouncy smiling concert lightstick that flashes pastel colours during every encore',
    palettes: [
      { body: '#FFE8F4', shade: '#F29EC8', highlight: '#FFF7FB', accent: '#8F2953' },
      { body: '#FFF0B3', shade: '#F0C954', highlight: '#FFFCEB', accent: '#7D5700' },
      { body: '#C7E8FF', shade: '#80C4F5', highlight: '#F0F9FF', accent: '#1D527D' },
    ],
  },
  {
    id: 'ramyeon-cup',
    name: 'Backstage Ramyeon',
    tagline: 'Cosy tour-bus noodle mascot',
    storyTrait: 'a cheerful steaming noodle cup who fuels HUNTR/X right before every big concert',
    palettes: [
      { body: '#FFE0CC', shade: '#F2A879', highlight: '#FFF6F0', accent: '#8C3F19' },
      { body: '#FFD8E6', shade: '#F299B8', highlight: '#FFF2F7', accent: '#8F2953' },
      { body: '#FFF0C2', shade: '#F0C965', highlight: '#FFFBEB', accent: '#7D5700' },
    ],
  },
];

export const SQUISHY_ACCESSORIES: SquishyAccessory[] = [
  {
    id: 'star-crown',
    name: 'Golden Stage Tiara',
    cost: 15,
    emoji: '👑',
    description: 'A sparkling golden concert tiara for a reading superstar.',
  },
  {
    id: 'cool-sunnies',
    name: 'Idol Star Shades',
    cost: 20,
    emoji: '🕶️',
    description: 'Cool backstage sunglasses for chilled-out rehearsals.',
  },
  {
    id: 'cosy-headphones',
    name: 'Idol Mic Headset',
    cost: 20,
    emoji: '🎧',
    description: 'Cosy lavender studio headphones for Story Lounge.',
  },
  {
    id: 'pastel-bow',
    name: 'Neon Concert Bow',
    cost: 15,
    emoji: '🎀',
    description: 'A bouncy pastel-pink stage ribbon bow.',
  },
  {
    id: 'wizard-hat',
    name: 'Starlight Stage Hat',
    cost: 30,
    emoji: '🎩',
    description: 'A starry violet idol hat for decoding magic words.',
  },
  {
    id: 'fairy-wings',
    name: 'Honmoon Shimmer Wings',
    cost: 35,
    emoji: '🦋',
    description: 'Glowing pastel Honmoon wings for the grand finale.',
  },
  {
    id: 'flower-clip',
    name: 'Cherry Blossom Pin',
    cost: 15,
    emoji: '🌸',
    description: 'A spring Seoul blossom tucked neatly in the hair.',
  },
  {
    id: 'detective-cap',
    name: 'Zoey’s Lyricist Cap',
    cost: 25,
    emoji: '🧢',
    description: 'For spotting sneaky silent letters and rhyme patterns.',
  },
  {
    id: 'rainbow-halo',
    name: 'Golden Honmoon Halo',
    cost: 40,
    emoji: '🌈',
    description: 'A radiant pastel rainbow shield arch overhead.',
  },
  {
    id: 'sparkle-scarf',
    name: 'Tour Bus Scarf',
    cost: 25,
    emoji: '🧣',
    description: 'A warm striped scarf for rainy backstage chill time.',
  },
];

export const SHELF_THEMES: ShelfTheme[] = [
  {
    id: 'cosy-wood',
    name: 'Idol Practice Studio',
    cost: 0,
    emoji: '🎤',
    description: 'Warm sunlit studio floors ready for vocal warm-ups.',
    bgClass: 'bg-[#FFFDF9]/90',
    borderClass: 'border-[#E5DDD0]',
    badgeText: 'Warm Studio',
  },
  {
    id: 'cloud-palace',
    name: 'Seoul Neon Rooftop',
    cost: 30,
    emoji: '🌆',
    description: 'Soft twilight sky blue with dreamy city starlight.',
    bgClass: 'bg-gradient-to-br from-[#EDF6FF] via-[#F4F0FF] to-[#FFFDF9]',
    borderClass: 'border-[#96C7F2]',
    badgeText: 'City Lights',
  },
  {
    id: 'jelly-forest',
    name: 'Backstage Green Room',
    cost: 35,
    emoji: '🪴',
    description: 'Mint fairy lights, cosy sofas, and ramyeon snacks.',
    bgClass: 'bg-gradient-to-br from-[#ECF9F2] via-[#F2FBF6] to-[#FFF8EE]',
    borderClass: 'border-[#8AD9B8]',
    badgeText: 'Cosy Lounge',
  },
  {
    id: 'starry-galaxy',
    name: 'Golden Honmoon Arena',
    cost: 45,
    emoji: '✨',
    description: 'Twinkling lilac and rose concert glow under the Honmoon.',
    bgClass: 'bg-gradient-to-br from-[#EAE1FD] via-[#FCE8F3] to-[#FFF6DF]',
    borderClass: 'border-[#B59DF0]',
    badgeText: 'Encore Stage',
  },
];

export const DAILY_QUEST_TEMPLATES: DailyQuestTemplate[] = [
  {
    id: 'quest-words',
    title: 'Master 5 Pattern Lab words',
    emoji: '🎤',
    target: 5,
    rewardStars: 20,
    metric: 'wordsBuilt',
  },
  {
    id: 'quest-arcade',
    title: 'Clear 3 Word Arcade puzzles',
    emoji: '✂️',
    target: 3,
    rewardStars: 20,
    metric: 'arcadeDone',
  },
  {
    id: 'quest-story',
    title: 'Enjoy 1 Story or Lyric Studio tale',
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
    title: 'Big-Picture Producer',
    badgeColor: '#D9F7EA',
    description:
      'Just like a headliner planning the whole concert, your brain zooms out to see how big ideas fit together!',
    realStrengthNote:
      'Dyslexic brains are brilliant at seeing the big story and understanding complex ideas when listening or talking.',
  },
  {
    id: 'creative-storyteller',
    unlockAtSquishies: 4,
    title: 'Zoey-Level Lyricist',
    badgeColor: '#EAE1FD',
    description:
      'You have vivid imagination movies and rhymes playing in your head full of funny twists.',
    realStrengthNote:
      'Using Zoey’s Lyric & Story voice tool lets your amazing spoken vocabulary shine without handwriting strain.',
  },
  {
    id: 'problem-solver',
    unlockAtSquishies: 6,
    title: 'Stage Problem Solver',
    badgeColor: '#C7E8FF',
    description:
      'When a word tries to trip you up, your brain invents clever new strategies around it!',
    realStrengthNote:
      'Just like stage lights help performers shine, Read Aloud and Reading Rulers are smart tools, never cheating.',
  },
  {
    id: 'pattern-detective',
    unlockAtSquishies: 8,
    title: 'Honmoon Pattern Detective',
    badgeColor: '#FFE4D6',
    description:
      'By looking, tracing, and listening together, you train your brain to spot sneaky spelling teams.',
    realStrengthNote:
      'Practising one pattern at a time in short 10-minute rehearsals builds super-strong reading pathways.',
  },
  {
    id: '3d-visualiser',
    unlockAtSquishies: 10,
    title: '3D Choreography Mind',
    badgeColor: '#FFF0B3',
    description:
      'You can picture stages, spaces, shapes, and inventions in full 3D inside your mind.',
    realStrengthNote:
      'Many choreographers, architects, artists, and scientists share this amazing spatial superpower!',
  },
  {
    id: 'curiosity-champion',
    unlockAtSquishies: 12,
    title: 'Golden Heart Star',
    badgeColor: '#FFD8E6',
    description:
      'You notice feelings, cheer on friends, and keep shining with courage.',
    realStrengthNote:
      'Reading with your ears counts 100% as real reading—never stop exploring stories you love!',
  },
];

export const STARTER_SQUISHY_IDS = ['zoey', 'derpy-tiger'];

export function getSquishyById(id: string): SquishyToy {
  return SQUISHY_COLLECTION.find((s) => s.id === id) ?? SQUISHY_COLLECTION[0];
}

export function getFriendshipStage(points: number): FriendshipStage {
  if (points >= 30) {
    return { label: 'Golden Legend', hearts: 4, nextAt: null };
  }
  if (points >= 15) {
    return { label: 'Tour Bestie', hearts: 3, nextAt: 30 };
  }
  if (points >= 5) {
    return { label: 'Backstage Pal', hearts: 2, nextAt: 15 };
  }
  return { label: 'Rookie Fan', hearts: 1, nextAt: 5 };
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

  // After all 12 are unlocked, upgrade Debut -> Encore Shimmer -> Golden Honmoon!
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
