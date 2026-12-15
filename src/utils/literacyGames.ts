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
  before: string;
  swapTarget: string;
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

/**
 * Inspired by Nessy Writing Beach: sentence construction with conjunctions,
 * clause order, and clear punctuation.
 */
export interface SentenceBuilderItem {
  id: string;
  focusSkill: string;
  emoji: string;
  hint: string;
  chunks: string[];
  fullSentence: string;
}

export const SYLLABLE_WORDS: SyllableWord[] = [
  {
    id: 'basket',
    word: 'basket',
    syllables: ['bas', 'ket'],
    emoji: '🧺',
    sentence: 'We packed warm scones and apples into the picnic basket.',
  },
  {
    id: 'rainbow',
    word: 'rainbow',
    syllables: ['rain', 'bow'],
    emoji: '🌈',
    sentence: 'A bright rainbow arched across the hills after the shower.',
  },
  {
    id: 'pillow',
    word: 'pillow',
    syllables: ['pil', 'low'],
    emoji: '🛏️',
    sentence: 'She fluffed up her soft feather pillow before bedtime reading.',
  },
  {
    id: 'lantern',
    word: 'lantern',
    syllables: ['lan', 'tern'],
    emoji: '🏮',
    sentence: 'The warm paper lantern glowed softly in the evening dusk.',
  },
  {
    id: 'planet',
    word: 'planet',
    syllables: ['plan', 'et'],
    emoji: '🪐',
    sentence: 'Saturn is a giant ringed planet in our solar system.',
  },
  {
    id: 'dolphin',
    word: 'dolphin',
    syllables: ['dol', 'phin'],
    emoji: '🐬',
    sentence: 'A playful dolphin leaped smoothly over the sparkling wave.',
  },
  {
    id: 'adventure',
    word: 'adventure',
    syllables: ['ad', 'ven', 'ture'],
    emoji: '🗺️',
    sentence: 'Every good book opens the door to a brand-new adventure.',
  },
  {
    id: 'fantastic',
    word: 'fantastic',
    syllables: ['fan', 'tas', 'tic'],
    emoji: '🌟',
    sentence: 'Breaking long words into syllables is a fantastic reading strategy.',
  },
  {
    id: 'remember',
    word: 'remember',
    syllables: ['re', 'mem', 'ber'],
    emoji: '🧠',
    sentence: 'Saying each syllable clearly helps your brain remember spellings.',
  },
  {
    id: 'butterfly',
    word: 'butterfly',
    syllables: ['but', 'ter', 'fly'],
    emoji: '🦋',
    sentence: 'A blue butterfly rested quietly on a lavender bush.',
  },
  {
    id: 'wonderful',
    word: 'wonderful',
    syllables: ['won', 'der', 'ful'],
    emoji: '✨',
    sentence: 'She built a wonderful cardboard treehouse on Saturday.',
  },
  {
    id: 'dinosaur',
    word: 'dinosaur',
    syllables: ['di', 'no', 'saur'],
    emoji: '🦕',
    sentence: 'We saw a huge dinosaur skeleton at the Natural History Museum.',
  },
  {
    id: 'discover',
    word: 'discover',
    syllables: ['dis', 'cov', 'er'],
    emoji: '🔍',
    sentence: 'Look under the mossy stones to discover tiny woodland beetles.',
  },
  {
    id: 'umbrella',
    word: 'umbrella',
    syllables: ['um', 'brel', 'la'],
    emoji: '☂️',
    sentence: 'Pop open your bright yellow umbrella before stepping outside.',
  },
  {
    id: 'imagine',
    word: 'imagine',
    syllables: ['im', 'ag', 'ine'],
    emoji: '🎨',
    sentence: 'Close your eyes and imagine designing your dream treehouse.',
  },
  {
    id: 'happiness',
    word: 'happiness',
    syllables: ['hap', 'pi', 'ness'],
    emoji: '💛',
    sentence: 'Kindness and time together fill the home with happiness.',
  },
];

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
    title: 'The -ight Word Ladder',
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
        emoji: '😮',
        clue: 'Change the front blend for a sudden jump-scare word: fright.',
        before: '',
        swapTarget: 'fr',
        after: 'ight',
        options: ['fr', 'dr', 'gr'],
      },
    ],
  },
  {
    id: 'chain-ea',
    title: 'Long "ea" Sound Chain',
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
        clue: 'Add an ending sound for people working together: team.',
        before: 'tea',
        swapTarget: 'm',
        after: '',
        options: ['m', 'p', 'k'],
      },
      {
        word: 'steam',
        emoji: '♨️',
        clue: 'Change the front to a blend for warm mist rising from a kettle: steam.',
        before: '',
        swapTarget: 'st',
        after: 'eam',
        options: ['st', 'sp', 'sl'],
      },
      {
        word: 'dream',
        emoji: '☁️',
        clue: 'Swap the front blend for a story in your sleep: dream.',
        before: '',
        swapTarget: 'dr',
        after: 'eam',
        options: ['dr', 'cr', 'gr'],
      },
    ],
  },
  {
    id: 'chain-digraph',
    title: 'Digraph Sound Swap (sh / ch)',
    focusLabel: 'sh & ch',
    startWord: 'ship',
    startEmoji: '🚢',
    steps: [
      {
        word: 'shop',
        emoji: '🛍️',
        clue: 'Swap the middle vowel to make a place to buy things: shop.',
        before: 'sh',
        swapTarget: 'o',
        after: 'p',
        options: ['o', 'a', 'u'],
      },
      {
        word: 'chop',
        emoji: '🥕',
        clue: 'Swap the front digraph for cutting up vegetables: chop.',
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
    title: 'Long "oa" Vowel Chain',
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
        clue: 'Swap the start for a blend meaning to drift on water: float.',
        before: '',
        swapTarget: 'fl',
        after: 'oat',
        options: ['fl', 'bl', 'cl'],
      },
      {
        word: 'toast',
        emoji: '🍞',
        clue: 'Put the "oa" vowel team in the middle for warm crunchy toast!',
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
    heartTip: 'Nessy-style mnemonic: "Big Elephants Can Always Understand Small Elephants" — remember "au" and quiet "e"!',
    sentence: 'She felt proud because she mastered a brand-new spelling rule.',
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
    heartTip: 'A good friend stays with you right to the "end" — remember the "ie" Heart Part in the middle!',
    sentence: 'A kind friend always shares and listens well.',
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
    heartTip: 'The "eo" chunk in the middle says "ee" — picture "People Eat Oranges, People Love Eggs"!',
    sentence: 'Many people visited the bookshop on Saturday morning.',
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
    heartTip: 'The four-letter "ough" Heart Part makes an "or" sound in thought.',
    sentence: 'She thought of a clever solution to the puzzle.',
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
    heartTip: 'Here the "ough" Heart Part sounds like "oo" as you walk right through!',
    sentence: 'We walked through the sunny botanical gardens together.',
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
    heartTip: 'Never believe a "lie" — spot l-i-e tucked right inside believe!',
    sentence: 'I believe in my creative, capable brain.',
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
    sentence: 'We took the ferry across to a quiet green island.',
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
    heartTip: 'In British English, "our" sits right in the middle — remember OUR favourite!',
    sentence: 'Reading together before bed is our favourite routine.',
    distractorHeartParts: ['or', 'er'],
  },
  {
    id: 'laugh',
    word: 'laugh',
    emoji: '😊',
    parts: [
      { text: 'l', isHeart: false },
      { text: 'au', isHeart: true },
      { text: 'gh', isHeart: true },
    ],
    heartTip: 'Laughing Aunties Usually Giggle Happily — l-a-u-g-h!',
    sentence: 'The silly joke made everyone laugh around the dinner table.',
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
    sentence: 'She saved her pocket money for a special treat with Daddy.',
    distractorHeartParts: ['shul', 'sial'],
  },
];

export const SENTENCE_BUILDERS: SentenceBuilderItem[] = [
  {
    id: 'sb-1',
    focusSkill: 'Conjunction: because',
    emoji: '☂️',
    hint: 'Start with Who (We) + Action (carried umbrellas) + Conjunction (because) + Reason!',
    chunks: ['We', 'carried umbrellas', 'because', 'the dark clouds', 'looked rainy.'],
    fullSentence: 'We carried umbrellas because the dark clouds looked rainy.',
  },
  {
    id: 'sb-2',
    focusSkill: 'Conjunction: while',
    emoji: '🦔',
    hint: 'Start with Who (The hedgehog) + Action (drank water) + while + what we did!',
    chunks: ['The hedgehog', 'drank water', 'while', 'we watched quietly', 'from the window.'],
    fullSentence: 'The hedgehog drank water while we watched quietly from the window.',
  },
  {
    id: 'sb-3',
    focusSkill: 'Time Starter + Comma',
    emoji: '🏖️',
    hint: 'Start with When (After lunch,) + Who (we) + Action (searched for fossils) + Where!',
    chunks: ['After lunch,', 'we', 'searched for fossils', 'along the rocky', 'Dorset coast.'],
    fullSentence: 'After lunch, we searched for fossils along the rocky Dorset coast.',
  },
  {
    id: 'sb-4',
    focusSkill: 'Conjunction: until',
    emoji: '🧁',
    hint: 'Start with Who (Maya) + Action (stirred the mixture) + until + how it looked!',
    chunks: ['Maya', 'stirred the mixture', 'until', 'the cake batter', 'was smooth.'],
    fullSentence: 'Maya stirred the mixture until the cake batter was smooth.',
  },
  {
    id: 'sb-5',
    focusSkill: 'Conjunction: although',
    emoji: '🌟',
    hint: 'Start with Although + first idea (the word looked long,) + second idea!',
    chunks: ['Although', 'the word looked long,', 'she sliced', 'the syllables', 'with ease.'],
    fullSentence: 'Although the word looked long, she sliced the syllables with ease.',
  },
];
