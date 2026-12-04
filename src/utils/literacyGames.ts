export interface SyllableWord {
  id: string;
  word: string;
  syllables: string[];
  emoji: string;
  sentence: string;
}

export interface WordChainStep {
  word: string;
  emoji: string;
  clue: string;
  /** The prefix before the swapped chunk */
  before: string;
  /** The target chunk to snap in */
  swapTarget: string;
  /** The suffix after the swapped chunk */
  after: string;
  options: [string, string, string];
}

export interface WordChainPack {
  id: string;
  title: string;
  focusLabel: string;
  startWord: string;
  startEmoji: string;
  steps: WordChainStep[];
}

export interface HeartWordPart {
  text: string;
  isHeart: boolean;
}

export interface HeartWordEntry {
  id: string;
  word: string;
  emoji: string;
  parts: HeartWordPart[];
  heartTip: string;
  sentence: string;
  distractorHeartParts: [string, string];
}

export const SYLLABLE_WORDS: SyllableWord[] = [
  {
    id: 'basket',
    word: 'basket',
    syllables: ['bas', 'ket'],
    emoji: '🧺',
    sentence: 'Bobby packed warm snacks in a backstage picnic basket.',
  },
  {
    id: 'rainbow',
    word: 'rainbow',
    syllables: ['rain', 'bow'],
    emoji: '🌈',
    sentence: 'A giant rainbow glowed over the Seoul concert rooftop.',
  },
  {
    id: 'pillow',
    word: 'pillow',
    syllables: ['pil', 'low'],
    emoji: '🛏️',
    sentence: 'Derpy Tiger built the cosiest backstage pillow fort ever.',
  },
  {
    id: 'monster',
    word: 'monster',
    syllables: ['mon', 'ster'],
    emoji: '👾',
    sentence: 'A goofy purple shadow monster tripped over a drumstick.',
  },
  {
    id: 'planet',
    word: 'planet',
    syllables: ['plan', 'et'],
    emoji: '🪐',
    sentence: 'Their hit chorus echoed across the whole sparkly planet.',
  },
  {
    id: 'dolphin',
    word: 'dolphin',
    syllables: ['dol', 'phin'],
    emoji: '🐬',
    sentence: 'A playful dolphin leaped over the turquoise Busan wave.',
  },
  {
    id: 'adventure',
    word: 'adventure',
    syllables: ['ad', 'ven', 'ture'],
    emoji: '🗺️',
    sentence: 'Every song opens the door to a brand new adventure.',
  },
  {
    id: 'fantastic',
    word: 'fantastic',
    syllables: ['fan', 'tas', 'tic'],
    emoji: '🌟',
    sentence: 'Zoey cheered that you did a fantastic job slicing that word!',
  },
  {
    id: 'remember',
    word: 'remember',
    syllables: ['re', 'mem', 'ber'],
    emoji: '🧠',
    sentence: 'Slicing syllables helps your brain remember tricky lyrics.',
  },
  {
    id: 'butterfly',
    word: 'butterfly',
    syllables: ['but', 'ter', 'fly'],
    emoji: '🦋',
    sentence: 'A pastel butterfly rested on Mira’s stage ribbon.',
  },
  {
    id: 'wonderful',
    word: 'wonderful',
    syllables: ['won', 'der', 'ful'],
    emoji: '✨',
    sentence: 'Rumi sang a wonderful harmony that lit up the arena.',
  },
  {
    id: 'dinosaur',
    word: 'dinosaur',
    syllables: ['di', 'no', 'saur'],
    emoji: '🦕',
    sentence: 'Zoey doodled a friendly green dinosaur wearing glittery trainers.',
  },
  {
    id: 'discover',
    word: 'discover',
    syllables: ['dis', 'cov', 'er'],
    emoji: '🔍',
    sentence: 'Let us discover what is hiding inside the mystery stage box.',
  },
  {
    id: 'magical',
    word: 'magical',
    syllables: ['mag', 'i', 'cal'],
    emoji: '🪄',
    sentence: 'The Golden Honmoon shimmered with a magical glow.',
  },
  {
    id: 'imagine',
    word: 'imagine',
    syllables: ['im', 'ag', 'ine'],
    emoji: '🎨',
    sentence: 'Imagine singing on a neon rooftop with Zoey and Derpy Tiger.',
  },
  {
    id: 'happiness',
    word: 'happiness',
    syllables: ['hap', 'pi', 'ness'],
    emoji: '💛',
    sentence: 'Music and kindness fill the arena with happiness.',
  },
];

/**
 * Computes the exact 1-based letter boundary indices where a word splits into syllables.
 * For example, ['bas', 'ket'] -> [3]; ['ad', 'ven', 'ture'] -> [2, 5].
 */
export function getSyllableSplitIndices(syllables: string[]): number[] {
  const indices: number[] = [];
  let running = 0;
  for (let i = 0; i < syllables.length - 1; i++) {
    running += syllables[i].length;
    indices.push(running);
  }
  return indices;
}

export const WORD_CHAINS: WordChainPack[] = [
  {
    id: 'chain-ight',
    title: 'Starlight Ladder (-ight)',
    focusLabel: '-ight',
    startWord: 'night',
    startEmoji: '🌙',
    steps: [
      {
        word: 'light',
        emoji: '💡',
        clue: 'Swap the first sound to make something that glows in the dark: light.',
        before: '',
        swapTarget: 'l',
        after: 'ight',
        options: ['l', 'm', 'p'],
      },
      {
        word: 'sight',
        emoji: '👀',
        clue: 'Swap the first sound to make a word for seeing: sight.',
        before: '',
        swapTarget: 's',
        after: 'ight',
        options: ['s', 'r', 't'],
      },
      {
        word: 'bright',
        emoji: '🌟',
        clue: 'Snap on a blend at the front to make a shiny star word: bright.',
        before: '',
        swapTarget: 'br',
        after: 'ight',
        options: ['br', 'tr', 'pl'],
      },
      {
        word: 'fright',
        emoji: '👻',
        clue: 'Change the front blend for a silly jump-scare word: fright.',
        before: '',
        swapTarget: 'fr',
        after: 'ight',
        options: ['fr', 'dr', 'gr'],
      },
    ],
  },
  {
    id: 'chain-ea',
    title: 'Backstage Tea Swap (ea)',
    focusLabel: 'ea',
    startWord: 'sea',
    startEmoji: '🌊',
    steps: [
      {
        word: 'tea',
        emoji: '🍵',
        clue: 'Swap the front sound for a cosy warm drink: tea.',
        before: '',
        swapTarget: 't',
        after: 'ea',
        options: ['t', 'b', 'p'],
      },
      {
        word: 'team',
        emoji: '🤝',
        clue: 'Add an ending sound for friends working together: team.',
        before: 'tea',
        swapTarget: 'm',
        after: '',
        options: ['m', 'p', 'k'],
      },
      {
        word: 'steam',
        emoji: '♨️',
        clue: 'Change the front to a blend for hot mist rising from a kettle: steam.',
        before: '',
        swapTarget: 'st',
        after: 'eam',
        options: ['st', 'sp', 'sl'],
      },
      {
        word: 'dream',
        emoji: '☁️',
        clue: 'Swap the front blend for a bedtime adventure in your head: dream.',
        before: '',
        swapTarget: 'dr',
        after: 'eam',
        options: ['dr', 'cr', 'gr'],
      },
    ],
  },
  {
    id: 'chain-digraph',
    title: 'Encore Beat Swap (sh / ch)',
    focusLabel: 'sh & ch',
    startWord: 'ship',
    startEmoji: '🚢',
    steps: [
      {
        word: 'shop',
        emoji: '🛍️',
        clue: 'Swap the middle vowel to make a place to buy treats: shop.',
        before: 'sh',
        swapTarget: 'o',
        after: 'p',
        options: ['o', 'a', 'u'],
      },
      {
        word: 'chop',
        emoji: '🥕',
        clue: 'Swap the front digraph for cutting up veggies: chop.',
        before: '',
        swapTarget: 'ch',
        after: 'op',
        options: ['ch', 'th', 'wh'],
      },
      {
        word: 'chip',
        emoji: '🍟',
        clue: 'Swap the middle vowel for a crispy golden snack: chip.',
        before: 'ch',
        swapTarget: 'i',
        after: 'p',
        options: ['i', 'e', 'a'],
      },
      {
        word: 'chin',
        emoji: '😊',
        clue: 'Swap the last sound for the part right under your smile: chin.',
        before: 'chi',
        swapTarget: 'n',
        after: '',
        options: ['n', 't', 'g'],
      },
    ],
  },
  {
    id: 'chain-oa',
    title: 'Floating Boat Chain (oa)',
    focusLabel: 'oa',
    startWord: 'boat',
    startEmoji: '⛵',
    steps: [
      {
        word: 'coat',
        emoji: '🧥',
        clue: 'Swap the first letter for something warm to wear in rain: coat.',
        before: '',
        swapTarget: 'c',
        after: 'oat',
        options: ['c', 'm', 's'],
      },
      {
        word: 'goat',
        emoji: '🐐',
        clue: 'Swap the first letter for a cheeky farm animal: goat.',
        before: '',
        swapTarget: 'g',
        after: 'oat',
        options: ['g', 'd', 'p'],
      },
      {
        word: 'float',
        emoji: '🎈',
        clue: 'Swap the start for a blend meaning to drift in air or water: float.',
        before: '',
        swapTarget: 'fl',
        after: 'oat',
        options: ['fl', 'bl', 'cl'],
      },
      {
        word: 'toast',
        emoji: '🍞',
        clue: 'Start with "t" and add "s" before "t" for warm crunchy toast!',
        before: 't',
        swapTarget: 'oa',
        after: 'st',
        options: ['oa', 'oo', 'ou'],
      },
    ],
  },
];

export const HEART_WORDS: HeartWordEntry[] = [
  {
    id: 'because',
    word: 'because',
    emoji: '🐘',
    parts: [
      { text: 'b', isHeart: false },
      { text: 'e', isHeart: false },
      { text: 'c', isHeart: false },
      { text: 'au', isHeart: true },
      { text: 's', isHeart: false },
      { text: 'e', isHeart: true },
    ],
    heartTip: 'Remember "Big Elephants Can Always Understand Small Elephants" — the "au" and quiet "e" are the Heart Parts!',
    sentence: 'Zoey beamed because she cracked the tricky word!',
    distractorHeartParts: ['o', 'aw'],
  },
  {
    id: 'friend',
    word: 'friend',
    emoji: '🤗',
    parts: [
      { text: 'f', isHeart: false },
      { text: 'r', isHeart: false },
      { text: 'ie', isHeart: true },
      { text: 'n', isHeart: false },
      { text: 'd', isHeart: false },
    ],
    heartTip: 'A good friend stays with you to the "end" — remember the "ie" Heart Part in the middle!',
    sentence: 'Zoey is a cheerful, supportive friend to everyone.',
    distractorHeartParts: ['e', 'ei'],
  },
  {
    id: 'people',
    word: 'people',
    emoji: '🧑‍🤝‍🧑',
    parts: [
      { text: 'p', isHeart: false },
      { text: 'eo', isHeart: true },
      { text: 'p', isHeart: false },
      { text: 'le', isHeart: false },
    ],
    heartTip: 'The "eo" chunk in the middle says "ee" — tuck "eo" in your heart!',
    sentence: 'Thousands of people waved lightsticks at the concert.',
    distractorHeartParts: ['ee', 'ea'],
  },
  {
    id: 'thought',
    word: 'thought',
    emoji: '💭',
    parts: [
      { text: 'th', isHeart: false },
      { text: 'ough', isHeart: true },
      { text: 't', isHeart: false },
    ],
    heartTip: 'The sneaky four-letter "ough" Heart Part makes an "or" sound in thought.',
    sentence: 'Zoey thought of a hilarious new rap lyric.',
    distractorHeartParts: ['or', 'aw'],
  },
  {
    id: 'through',
    word: 'through',
    emoji: '🚪',
    parts: [
      { text: 'th', isHeart: false },
      { text: 'r', isHeart: false },
      { text: 'ough', isHeart: true },
    ],
    heartTip: 'Here the "ough" Heart Part sounds like "oo" as you zoom through!',
    sentence: 'Derpy Tiger bounced right through the backstage curtain.',
    distractorHeartParts: ['oo', 'ew'],
  },
  {
    id: 'believe',
    word: 'believe',
    emoji: '🌟',
    parts: [
      { text: 'b', isHeart: false },
      { text: 'e', isHeart: false },
      { text: 'l', isHeart: false },
      { text: 'ie', isHeart: true },
      { text: 'v', isHeart: false },
      { text: 'e', isHeart: false },
    ],
    heartTip: 'Spot the "ie" Heart Part in believe — i before e makes a long "ee" sound!',
    sentence: 'I believe in my creative, brilliant brain!',
    distractorHeartParts: ['ei', 'ea'],
  },
  {
    id: 'island',
    word: 'island',
    emoji: '🏝️',
    parts: [
      { text: 'i', isHeart: false },
      { text: 's', isHeart: true },
      { text: 'land', isHeart: false },
    ],
    heartTip: 'An island IS LAND surrounded by water — that quiet "s" is the Heart Part!',
    sentence: 'HUNTR/X played a sunny summer show on Jeju Island.',
    distractorHeartParts: ['z', 'c'],
  },
  {
    id: 'favourite',
    word: 'favourite',
    emoji: '💖',
    parts: [
      { text: 'f', isHeart: false },
      { text: 'a', isHeart: false },
      { text: 'v', isHeart: false },
      { text: 'our', isHeart: true },
      { text: 'ite', isHeart: false },
    ],
    heartTip: 'In British English, "our" sits right in the middle of favourite — remember OUR favourite!',
    sentence: 'Zoey is our favourite K-Pop Demon Hunter!',
    distractorHeartParts: ['or', 'er'],
  },
  {
    id: 'laugh',
    word: 'laugh',
    emoji: '😂',
    parts: [
      { text: 'l', isHeart: false },
      { text: 'au', isHeart: true },
      { text: 'gh', isHeart: true },
    ],
    heartTip: 'Both "au" and "gh" (sounding like "f") are silly Heart Parts in laugh!',
    sentence: 'Derpy Tiger’s goofy dance made everyone laugh out loud.',
    distractorHeartParts: ['ar', 'af'],
  },
  {
    id: 'special',
    word: 'special',
    emoji: '🎀',
    parts: [
      { text: 's', isHeart: false },
      { text: 'p', isHeart: false },
      { text: 'e', isHeart: false },
      { text: 'cial', isHeart: true },
    ],
    heartTip: 'The ending chunk "cial" sounds like "shul" — keep "cial" as your Heart Part!',
    sentence: 'Every member of HUNTR/X has a special stage talent.',
    distractorHeartParts: ['shul', 'sial'],
  },
];
