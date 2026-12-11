export type PhonicsStage = 'foundation' | 'core' | 'morphology';

export interface WordEntry {
  word: string;
  pattern: string;
  distractors: [string, string];
  hint: string;
  emoji?: string;
  sentence?: string;
  chunks?: string[];
  soundCue?: string;
}

export interface PhonicsSet {
  id: string;
  levelNumber: number;
  name: string;
  patternLabel: string;
  stage: PhonicsStage;
  description: string;
  /** Explicit Nessy-style Structured Literacy rule taught BEFORE practice */
  ruleTitle: string;
  ruleExplanation: string;
  mnemonic: string;
  exampleTransform?: {
    before: string;
    after: string;
    note: string;
  };
  words: WordEntry[];
}

export interface PatternQuestion {
  word: string;
  before: string;
  pattern: string;
  after: string;
  options: string[];
  hint: string;
  emoji: string;
  sentence: string;
  chunks: string[];
  soundCue: string;
  isReviewSparkle?: boolean;
}

export interface ScrambledTile {
  id: string;
  letter: string;
  isPattern?: boolean;
}

export interface WordMasteryRecord {
  attempts: number;
  cleanRuns: number;
  hintsUsed: number;
  wobbles: number;
  lastPracticedAt: string;
}

export interface PlacementItem {
  id: string;
  setId: string;
  levelNumber: number;
  word: string;
  before: string;
  pattern: string;
  after: string;
  options: [string, string, string];
  sentence: string;
  emoji: string;
}

export const ROUND_SIZE = 5;

/**
 * Cumulative 12-level Structured Literacy sequence inspired by Orton-Gillingham & Nessy:
 * Levels 1–4: Core Foundations (Digraphs, Magic-e, Long Vowel Teams, Bossy-R)
 * Levels 5–10: Year 3/4 Spelling Rules & Silent Letters (ea, -ight, -tion, -ture, kn-, wr-/-mb)
 * Levels 11–12: Morphology (Prefixes & Suffixes)
 */
export const BUILTIN_PHONICS_SETS: PhonicsSet[] = [
  {
    id: 'shch',
    levelNumber: 1,
    name: 'Digraphs sh, ch & ck',
    patternLabel: 'sh/ch/ck',
    stage: 'foundation',
    description: 'Two-letter consonant teams that work together as one sound',
    ruleTitle: 'Two Letters, One Crisp Sound (and the Short-Vowel ck Rule)',
    ruleExplanation:
      'When s+h or c+h stand side by side, they make one brand-new sound ("sh" or "ch"). And when you hear a /k/ sound right after a single short vowel (a, e, i, o, u), use the c+k team together!',
    mnemonic: 'Short vowel protects the /k/ with two guards: c and k (ro-ck-et, po-ck-et)!',
    exampleTransform: {
      before: 's + h',
      after: 'sh (splash)',
      note: 'Two letters merge into one sound box.',
    },
    words: [
      {
        word: 'splash',
        pattern: 'sh',
        distractors: ['ch', 'th'],
        hint: 'Splash ends with the quiet "sh" sound.',
        emoji: '💦',
        sentence: 'The duck made a big splash in the rain puddle.',
        chunks: ['s', 'p', 'l', 'a', 'sh'],
        soundCue: 's and h work together to make the quiet "sh" sound.',
      },
      {
        word: 'crunch',
        pattern: 'ch',
        distractors: ['sh', 'th'],
        hint: 'Crunch finishes with the "ch" team.',
        emoji: '🍎',
        sentence: 'The crisp red apple made a loud crunch.',
        chunks: ['c', 'r', 'u', 'n', 'ch'],
        soundCue: 'c and h team up to say "ch" at the end.',
      },
      {
        word: 'shadow',
        pattern: 'sh',
        distractors: ['ch', 'zh'],
        hint: 'Shadow starts with the soft "sh" team.',
        emoji: '🔦',
        sentence: 'We made rabbit shadow puppets on the bedroom wall.',
        chunks: ['sh', 'a', 'd', 'ow'],
        soundCue: 'Start with the "sh" team, then a-d-ow.',
      },
      {
        word: 'rocket',
        pattern: 'ck',
        distractors: ['k', 'cc'],
        hint: 'After short "o", use the "ck" team in rocket.',
        emoji: '🚀',
        sentence: 'The silver model rocket zoomed across the park.',
        chunks: ['r', 'o', 'ck', 'e', 't'],
        soundCue: 'c and k team up right after short o to say /k/.',
      },
      {
        word: 'pocket',
        pattern: 'ck',
        distractors: ['k', 'cc'],
        hint: 'Rhymes with rocket and uses the "ck" team after short "o".',
        emoji: '🧥',
        sentence: 'She kept a smooth pebble tucked in her coat pocket.',
        chunks: ['p', 'o', 'ck', 'e', 't'],
        soundCue: 'Blend p, short o, the ck team, and e-t.',
      },
    ],
  },
  {
    id: 'magice',
    levelNumber: 2,
    name: 'Magic-e (-ake Family)',
    patternLabel: '-ake',
    stage: 'foundation',
    description: 'Silent magic "e" hops over a consonant to make "a" say its name',
    ruleTitle: 'The Magic-e Split Digraph Rule',
    ruleExplanation:
      'A silent "e" at the end of a word is super helpful: it stays quiet itself, reaches back over one consonant, and makes the vowel say its long alphabet name (a says "ay"!).',
    mnemonic: 'Silent e gives its magic to the vowel: bak → bake, snak → snake!',
    exampleTransform: {
      before: 'cap',
      after: 'cape',
      note: 'Adding silent e flips short "a" into long "ay"!',
    },
    words: [
      {
        word: 'snake',
        pattern: 'ake',
        distractors: ['ak', 'aik'],
        hint: 'Silent magic "e" at the end makes the long "a" in snake.',
        emoji: '🐍',
        sentence: 'A harmless grass snake slithered beside the garden pond.',
        chunks: ['s', 'n', 'ake'],
        soundCue: 'a-k-e works as one magic-e family saying "ayk".',
      },
      {
        word: 'flake',
        pattern: 'ake',
        distractors: ['ak', 'ayk'],
        hint: 'Starts with "fl" and finishes with the -ake team.',
        emoji: '❄️',
        sentence: 'A delicate snow flake landed gently on her mitten.',
        chunks: ['f', 'l', 'ake'],
        soundCue: 'Blend f, l, and the magic-e -ake chunk.',
      },
      {
        word: 'shake',
        pattern: 'ake',
        distractors: ['ak', 'aik'],
        hint: 'Starts with "sh" and ends with -ake.',
        emoji: '🥤',
        sentence: 'Give the strawberry milk shake a good mix before drinking.',
        chunks: ['sh', 'ake'],
        soundCue: 'Blend the sh team with the -ake chunk.',
      },
      {
        word: 'awake',
        pattern: 'ake',
        distractors: ['ak', 'aek'],
        hint: 'Starts with "aw" and ends with the -ake family.',
        emoji: '☀️',
        sentence: 'The barn owl stayed wide awake under the silver moon.',
        chunks: ['a', 'w', 'ake'],
        soundCue: 'Blend a, w, and the -ake chunk.',
      },
      {
        word: 'bake',
        pattern: 'ake',
        distractors: ['ak', 'aik'],
        hint: 'Starts with "b" and finishes with -ake.',
        emoji: '🧁',
        sentence: 'Let us bake six lemon cupcakes this afternoon.',
        chunks: ['b', 'ake'],
        soundCue: 'Blend b with the magic-e -ake chunk.',
      },
    ],
  },
  {
    id: 'oa',
    levelNumber: 3,
    name: 'oa Vowel Team',
    patternLabel: 'oa',
    stage: 'foundation',
    description: 'The "oa" vowel team making a smooth long "o" sound in the middle of words',
    ruleTitle: 'The "oa" Vowel Team (Middle-of-Word Long O)',
    ruleExplanation:
      'When you hear a long "o" sound tucked in the middle of a short word (like boat, float, toast), it is very often spelt with the vowel team "oa".',
    mnemonic: 'Picture a goat eating toast in a boat on the coast — all spelt with "oa"!',
    exampleTransform: {
      before: 'o + a',
      after: 'oa (float)',
      note: 'Two vowels stand together to make one smooth long "o".',
    },
    words: [
      {
        word: 'float',
        pattern: 'oa',
        distractors: ['ow', 'oe'],
        hint: 'Float uses "oa" right in the middle.',
        emoji: '🎈',
        sentence: 'Wooden toy boats float smoothly across the stream.',
        chunks: ['f', 'l', 'oa', 't'],
        soundCue: 'o and a team up together to say long "o".',
      },
      {
        word: 'toast',
        pattern: 'oa',
        distractors: ['ow', 'oe'],
        hint: 'Warm toast has the "oa" team after "t".',
        emoji: '🍞',
        sentence: 'Crunchy toast with honey is delicious for breakfast.',
        chunks: ['t', 'oa', 's', 't'],
        soundCue: 'Blend t, the "oa" team, s, and t.',
      },
      {
        word: 'coach',
        pattern: 'oa',
        distractors: ['ow', 'oo'],
        hint: 'Uses "oa" before the "ch" team.',
        emoji: '🚌',
        sentence: 'Our class rode a bright blue coach to the museum.',
        chunks: ['c', 'oa', 'ch'],
        soundCue: 'Blend c, the "oa" team, and the "ch" team.',
      },
      {
        word: 'cloak',
        pattern: 'oa',
        distractors: ['ow', 'oe'],
        hint: 'Starts with "cl" and uses the "oa" team.',
        emoji: '🧥',
        sentence: 'The traveller wrapped a warm woollen cloak around his shoulders.',
        chunks: ['c', 'l', 'oa', 'k'],
        soundCue: 'Blend c, l, "oa", and k.',
      },
      {
        word: 'coast',
        pattern: 'oa',
        distractors: ['ow', 'oo'],
        hint: 'Rhymes with toast and uses "oa".',
        emoji: '🏖️',
        sentence: 'We searched for fossils along the rocky Dorset coast.',
        chunks: ['c', 'oa', 's', 't'],
        soundCue: 'Blend c, "oa", s, and t.',
      },
    ],
  },
  {
    id: 'rcontrol',
    levelNumber: 4,
    name: 'Bossy-R (ar & or)',
    patternLabel: 'ar/or',
    stage: 'foundation',
    description: 'Vowel + r teams where "r" changes the vowel sound completely',
    ruleTitle: 'The Bossy-R Rule (ar and or)',
    ruleExplanation:
      'Whenever the letter "r" sits right behind a vowel, it becomes Bossy-R and takes charge of the sound: "a+r" says "ar" like in star, and "o+r" says "or" like in fork.',
    mnemonic: 'Keep the vowel and Bossy-R locked in the same sound box: sp-ar-k, st-or-m!',
    exampleTransform: {
      before: 'cat → cart',
      after: 'spot → sport',
      note: 'Adding "r" transforms the short vowel into a Bossy-R team.',
    },
    words: [
      {
        word: 'spark',
        pattern: 'ar',
        distractors: ['er', 'or'],
        hint: 'Hear the "ar" sound like in star inside spark.',
        emoji: '✨',
        sentence: 'A tiny orange spark floated up from the campfire.',
        chunks: ['s', 'p', 'ar', 'k'],
        soundCue: 'a and r work together to say "ar".',
      },
      {
        word: 'charm',
        pattern: 'ar',
        distractors: ['er', 'or'],
        hint: 'Starts with "ch" and uses the "ar" team.',
        emoji: '🍀',
        sentence: 'She clipped a lucky clover charm onto her backpack.',
        chunks: ['ch', 'ar', 'm'],
        soundCue: 'Blend ch, the "ar" team, and m.',
      },
      {
        word: 'storm',
        pattern: 'or',
        distractors: ['ar', 'er'],
        hint: 'Listen for the "or" team tucked after "st".',
        emoji: '⛈️',
        sentence: 'We listened to the rain storm from inside the cosy lounge.',
        chunks: ['s', 't', 'or', 'm'],
        soundCue: 'o and r work together to say "or".',
      },
      {
        word: 'torch',
        pattern: 'or',
        distractors: ['ar', 'ur'],
        hint: 'Starts with "t", uses "or", and finishes with "ch".',
        emoji: '🔦',
        sentence: 'Shine your pocket torch along the garden path.',
        chunks: ['t', 'or', 'ch'],
        soundCue: 'Blend t, the "or" team, and the "ch" team.',
      },
      {
        word: 'garden',
        pattern: 'ar',
        distractors: ['er', 'or'],
        hint: 'Gar-den begins with g + the "ar" team.',
        emoji: '🌷',
        sentence: 'A hedgehog waddled quietly across the back garden.',
        chunks: ['g', 'ar', 'd', 'e', 'n'],
        soundCue: 'Blend g, "ar", then d-e-n.',
      },
    ],
  },
  {
    id: 'ea',
    levelNumber: 5,
    name: 'ea Vowel Team',
    patternLabel: 'ea',
    stage: 'core',
    description: 'The "ea" vowel team making a long "ee" sound',
    ruleTitle: 'The "ea" Vowel Team (Eat a Peach by the Sea)',
    ruleExplanation:
      'Both "ee" and "ea" can say long "ee", so grouping "ea" words together by meaning helps your brain store them cleanly! Many food, nature, and cosy words use "ea".',
    mnemonic: 'Eat a clean peach leaf while you dream beside the steamy tea!',
    exampleTransform: {
      before: 'e + a',
      after: 'ea (dream)',
      note: 'Keep e and a glued together as one long "ee" sound.',
    },
    words: [
      {
        word: 'dream',
        pattern: 'ea',
        distractors: ['ee', 'ae'],
        hint: 'Think of "ea" like in tea and sea for dream.',
        emoji: '☁️',
        sentence: 'She had a vivid dream about flying over snowy mountains.',
        chunks: ['d', 'r', 'ea', 'm'],
        soundCue: 'e and a team up together to say long "ee".',
      },
      {
        word: 'peach',
        pattern: 'ea',
        distractors: ['ee', 'ai'],
        hint: 'A sweet fruit spelt with "ea" in the middle.',
        emoji: '🍑',
        sentence: 'A juicy peach is the sweetest picnic snack.',
        chunks: ['p', 'ea', 'ch'],
        soundCue: 'Blend p, the "ea" team, and "ch" to make peach.',
      },
      {
        word: 'steam',
        pattern: 'ea',
        distractors: ['ee', 'ai'],
        hint: 'Starts with "st" and uses "ea" just like dream.',
        emoji: '♨️',
        sentence: 'Warm steam rose from the mug of hot chocolate.',
        chunks: ['s', 't', 'ea', 'm'],
        soundCue: 'Blend s, t, "ea", and m to make steam.',
      },
      {
        word: 'clean',
        pattern: 'ea',
        distractors: ['ee', 'ie'],
        hint: 'Notice the "ea" team tucked right after "cl".',
        emoji: '🫧',
        sentence: 'Warm soapy water left the kitchen table sparkling clean.',
        chunks: ['c', 'l', 'ea', 'n'],
        soundCue: 'Blend c, l, "ea", and n to make clean.',
      },
      {
        word: 'leaf',
        pattern: 'ea',
        distractors: ['ee', 'ei'],
        hint: 'Starts with "l", uses "ea", and ends with "f".',
        emoji: '🍃',
        sentence: 'A green oak leaf floated gently down the stream.',
        chunks: ['l', 'ea', 'f'],
        soundCue: 'Blend l, "ea", and f to make leaf.',
      },
    ],
  },
  {
    id: 'ight',
    levelNumber: 6,
    name: '-ight Spelling Team',
    patternLabel: '-ight',
    stage: 'core',
    description: 'Long "i" sound before "t" spelt with quiet "gh"',
    ruleTitle: 'The 4-Letter "-ight" Spelling Team',
    ruleExplanation:
      'Hundreds of years ago, people actually pronounced the "gh" sound in the back of their throat! Today "g" and "h" stay completely silent, leaving "i-g-h-t" as one handy rhyming family.',
    mnemonic: 'I Go Home Tonight — i-g-h-t spells night, light, bright, sight, and fright!',
    exampleTransform: {
      before: 'n + ight',
      after: 'night → bright',
      note: 'Swap the front sound and keep the whole -ight team intact.',
    },
    words: [
      {
        word: 'bright',
        pattern: 'ight',
        distractors: ['ite', 'ate'],
        hint: 'Listen to the long "i" sound at the end of bright.',
        emoji: '🌟',
        sentence: 'The bright silver moon shone clearly above the garden trees.',
        chunks: ['b', 'r', 'ight'],
        soundCue: 'i-g-h-t works as one team saying "igh-t" with quiet g and h.',
      },
      {
        word: 'night',
        pattern: 'ight',
        distractors: ['ite', 'igh'],
        hint: 'Starts with "n" and ends with the four-letter -ight team.',
        emoji: '🌙',
        sentence: 'Owls love gliding silently through the night sky.',
        chunks: ['n', 'ight'],
        soundCue: 'Blend n plus the -ight team to make night.',
      },
      {
        word: 'light',
        pattern: 'ight',
        distractors: ['ite', 'iet'],
        hint: 'Just like bright and night, light uses -ight.',
        emoji: '💡',
        sentence: 'Switch on the warm bedside light to read a chapter.',
        chunks: ['l', 'ight'],
        soundCue: 'Blend l plus the -ight team to make light.',
      },
      {
        word: 'sight',
        pattern: 'ight',
        distractors: ['ite', 'ait'],
        hint: 'Sound out s-igh-t with the quiet "gh" letters.',
        emoji: '👀',
        sentence: 'A rainbow over the hills is a wonderful sight.',
        chunks: ['s', 'ight'],
        soundCue: 'Blend s plus the -ight team to make sight.',
      },
      {
        word: 'fright',
        pattern: 'ight',
        distractors: ['ite', 'oat'],
        hint: 'Begins with "fr" and finishes with -ight.',
        emoji: '😮',
        sentence: 'The tiny leaping frog gave the cat a funny fright.',
        chunks: ['f', 'r', 'ight'],
        soundCue: 'Blend f, r, and the -ight team to make fright.',
      },
    ],
  },
  {
    id: 'tion',
    levelNumber: 7,
    name: '-tion Endings',
    patternLabel: '-tion',
    stage: 'core',
    description: 'Common noun ending that sounds like "shun"',
    ruleTitle: 'The "-tion" Ending Rule (Sounds Like "Shun")',
    ruleExplanation:
      'Almost no English word is actually spelt "shun" at the end! When you hear "shun" at the end of a naming word (a noun like station or potion), the most common spelling team is t-i-o-n.',
    mnemonic: 'Hear "shun" at the end? Snap on the 4-letter team: t-i-o-n!',
    exampleTransform: {
      before: 'act + ion',
      after: 'action',
      note: 'T-I-O-N works together as one neat ending block.',
    },
    words: [
      {
        word: 'station',
        pattern: 'tion',
        distractors: ['shun', 'sion'],
        hint: 'Train station ends with the -tion spelling team.',
        emoji: '🚂',
        sentence: 'The morning express train pulled smoothly into the station.',
        chunks: ['s', 't', 'a', 'tion'],
        soundCue: 't-i-o-n works together at the end to say "shun".',
      },
      {
        word: 'action',
        pattern: 'tion',
        distractors: ['shun', 'cian'],
        hint: 'Starts with "ac" and finishes with -tion.',
        emoji: '🎬',
        sentence: 'The coach clapped her hands and everyone sprang into action.',
        chunks: ['a', 'c', 'tion'],
        soundCue: 'Blend a, c, and the -tion team saying "shun".',
      },
      {
        word: 'potion',
        pattern: 'tion',
        distractors: ['sion', 'shun'],
        hint: 'A bubbly science potion ends with -tion.',
        emoji: '🧪',
        sentence: 'We mixed a fizzy kitchen science potion with vinegar.',
        chunks: ['p', 'o', 'tion'],
        soundCue: 'Blend p, long o, and the -tion team saying "shun".',
      },
      {
        word: 'lotion',
        pattern: 'tion',
        distractors: ['shun', 'tain'],
        hint: 'Rhymes with potion and uses -tion at the end.',
        emoji: '🧴',
        sentence: 'Sun lotion keeps your skin safe at the beach.',
        chunks: ['l', 'o', 'tion'],
        soundCue: 'Blend l, long o, and -tion saying "shun".',
      },
      {
        word: 'motion',
        pattern: 'tion',
        distractors: ['sion', 'shon'],
        hint: 'Starts with "mo" and ends with -tion.',
        emoji: '🌊',
        sentence: 'The gentle motion of the sea waves felt very calm.',
        chunks: ['m', 'o', 'tion'],
        soundCue: 'Blend m, long o, and -tion saying "shun".',
      },
    ],
  },
  {
    id: 'ture',
    levelNumber: 8,
    name: '-ture Endings',
    patternLabel: '-ture',
    stage: 'core',
    description: 'Ending chunk sounding like "chur"',
    ruleTitle: 'The "-ture" Ending Rule (Sounds Like "Chur")',
    ruleExplanation:
      'When you hear "chur" at the end of a word like picture, nature, or adventure, it is almost always spelt t-u-r-e — not "cher" (unless it is a person who does something, like teacher!).',
    mnemonic: 'A teacher is a person (-er), while a picture of nature uses -ture!',
    exampleTransform: {
      before: 'mix + ture',
      after: 'mixture',
      note: 'Snap the 4-letter -ture team onto the end of the root.',
    },
    words: [
      {
        word: 'picture',
        pattern: 'ture',
        distractors: ['cher', 'chur'],
        hint: 'Picture finishes with the -ture spelling chunk.',
        emoji: '🖼️',
        sentence: 'She painted a watercolour picture of a robin in the snow.',
        chunks: ['p', 'i', 'c', 'ture'],
        soundCue: 't-u-r-e works as one ending team saying "chur".',
      },
      {
        word: 'nature',
        pattern: 'ture',
        distractors: ['cher', 'teur'],
        hint: 'Starts with "na" and ends with -ture.',
        emoji: '🌿',
        sentence: 'We spotted red squirrels and woodpeckers on our nature walk.',
        chunks: ['n', 'a', 'ture'],
        soundCue: 'Blend n, long a, and the -ture ending.',
      },
      {
        word: 'future',
        pattern: 'ture',
        distractors: ['chur', 'tuer'],
        hint: 'Uses "fu" followed by the -ture ending.',
        emoji: '🔭',
        sentence: 'In the future, trains might travel even faster and quieter.',
        chunks: ['f', 'u', 'ture'],
        soundCue: 'Blend f, long u, and the -ture ending.',
      },
      {
        word: 'mixture',
        pattern: 'ture',
        distractors: ['cher', 'sure'],
        hint: 'Mix + ture makes mixture!',
        emoji: '🥣',
        sentence: 'Stir the cake mixture gently with a wooden spoon.',
        chunks: ['m', 'i', 'x', 'ture'],
        soundCue: 'Start with mix, then snap on the -ture team.',
      },
      {
        word: 'capture',
        pattern: 'ture',
        distractors: ['chur', 'cher'],
        hint: 'Cap + ture spells capture.',
        emoji: '📸',
        sentence: 'Hold the camera steady to capture a sharp wildlife photo.',
        chunks: ['c', 'a', 'p', 'ture'],
        soundCue: 'Start with cap, then snap on the -ture team.',
      },
    ],
  },
  {
    id: 'kn',
    levelNumber: 9,
    name: 'Silent kn- Team',
    patternLabel: 'kn-',
    stage: 'core',
    description: 'Silent "k" sitting quietly before "n" at the start of words',
    ruleTitle: 'The Silent "k" in kn- Words',
    ruleExplanation:
      'Long ago, people spoke the "k" right before "n" — say "k-nee" quickly! Over time the "k" went quiet, but the spelling stayed. Notice how many kn- words are about hands, knees, knots, and knights!',
    mnemonic: 'A brave knight knocked his knee while tying a knot with a butter knife!',
    exampleTransform: {
      before: 'night (dark sky)',
      after: 'knight (armour)',
      note: 'The silent "k" shows the difference between night and knight!',
    },
    words: [
      {
        word: 'knight',
        pattern: 'kn',
        distractors: ['n', 'gn'],
        hint: 'A brave knight starts with a silent "k" before "n".',
        emoji: '🛡️',
        sentence: 'The brave knight carried a shiny shield to the castle.',
        chunks: ['kn', 'igh', 't'],
        soundCue: 'Silent k and n team up to say /n/, followed by igh-t.',
      },
      {
        word: 'knife',
        pattern: 'kn',
        distractors: ['n', 'gn'],
        hint: 'Starts with silent "k" + "n" before "ife".',
        emoji: '🧈',
        sentence: 'Use a butter knife to spread strawberry jam on toast.',
        chunks: ['kn', 'i', 'f', 'e'],
        soundCue: 'k and n say /n/ quietly, then i-f-e.',
      },
      {
        word: 'knock',
        pattern: 'kn',
        distractors: ['n', 'cn'],
        hint: 'Knock on the door starts with the kn- team.',
        emoji: '🚪',
        sentence: 'Give a polite knock on the wooden treehouse door.',
        chunks: ['kn', 'o', 'ck'],
        soundCue: 'Blend kn saying /n/, short o, and ck.',
      },
      {
        word: 'knee',
        pattern: 'kn',
        distractors: ['n', 'gn'],
        hint: 'Silent "k" plus "n" plus double "ee" spells knee.',
        emoji: '🦵',
        sentence: 'She rested her sketchbook comfortably on her knee.',
        chunks: ['kn', 'ee'],
        soundCue: 'Blend kn saying /n/ with the ee vowel team.',
      },
      {
        word: 'knot',
        pattern: 'kn',
        distractors: ['n', 'gn'],
        hint: 'A tied knot begins with the quiet "k" in kn-.',
        emoji: '🪢',
        sentence: 'Tie a neat knot in your shoelace before running.',
        chunks: ['kn', 'o', 't'],
        soundCue: 'Blend kn saying /n/, short o, and t.',
      },
    ],
  },
  {
    id: 'wr_mb',
    levelNumber: 10,
    name: 'Silent wr- & -mb',
    patternLabel: 'wr/-mb',
    stage: 'core',
    description: 'Silent "w" before "r" (twisting words) and silent "b" after "m"',
    ruleTitle: 'Silent Letters: Twisty wr- and Quiet -mb',
    ruleExplanation:
      'Many "wr-" words describe twisting or bending motions — like turning your wrist to write or wrap a parcel! And at the end of short words after "m", a quiet "b" often tags along (thumb, climb, lamb).',
    mnemonic: 'Twist your wrist to write and wrap — then give a thumb up as you climb!',
    exampleTransform: {
      before: 'right (correct)',
      after: 'write (with a pen)',
      note: 'The silent "w" tells your eyes this word means writing!',
    },
    words: [
      {
        word: 'write',
        pattern: 'wr',
        distractors: ['r', 'wh'],
        hint: 'Write starts with a quiet "w" before "r".',
        emoji: '✏️',
        sentence: 'You can dictate or write your own adventure story.',
        chunks: ['wr', 'i', 't', 'e'],
        soundCue: 'Silent w and r team up to say /r/.',
      },
      {
        word: 'wrist',
        pattern: 'wr',
        distractors: ['r', 'wh'],
        hint: 'Wrist begins with the silent "wr" team.',
        emoji: '⌚',
        sentence: 'She wore a woven friendship bracelet around her wrist.',
        chunks: ['wr', 'i', 's', 't'],
        soundCue: 'Blend wr saying /r/, short i, s, and t.',
      },
      {
        word: 'wrap',
        pattern: 'wr',
        distractors: ['r', 'wh'],
        hint: 'Wrap a present uses silent "w" + "r".',
        emoji: '🎁',
        sentence: 'Let us wrap Daddy’s birthday present in recycled paper.',
        chunks: ['wr', 'a', 'p'],
        soundCue: 'Blend wr saying /r/, short a, and p.',
      },
      {
        word: 'thumb',
        pattern: 'mb',
        distractors: ['m', 'mp'],
        hint: 'Thumb ends with a quiet "b" after "m".',
        emoji: '👍',
        sentence: 'Give yourself a big thumbs up for steady concentration!',
        chunks: ['th', 'u', 'mb'],
        soundCue: 'm and silent b team up at the end to say /m/.',
      },
      {
        word: 'climb',
        pattern: 'mb',
        distractors: ['m', 'mp'],
        hint: 'Climb finishes with the silent -mb team.',
        emoji: '🧗',
        sentence: 'Red squirrels can climb straight up tall oak trunks.',
        chunks: ['c', 'l', 'i', 'mb'],
        soundCue: 'Blend c, l, long i, and the -mb team.',
      },
    ],
  },
  {
    id: 'prefixes',
    levelNumber: 11,
    name: 'Prefixes un-, re-, dis-',
    patternLabel: 'un/re/dis',
    stage: 'morphology',
    description: 'Meaning blocks snapped onto the front of root words without changing the root',
    ruleTitle: 'Morphology: Snap-On Prefixes (un-, re-, dis-)',
    ruleExplanation:
      'A prefix snaps onto the front of a root word to change its meaning — and the best part is the root word spelling stays completely unchanged! "un-" and "dis-" mean "not / opposite", and "re-" means "again".',
    mnemonic: 'Un- = not, Re- = again, Dis- = opposite. Snap them right onto the front!',
    exampleTransform: {
      before: 're + build',
      after: 'rebuild',
      note: 'Prefix + root word = longer word made easy!',
    },
    words: [
      {
        word: 'unlock',
        pattern: 'un',
        distractors: ['on', 'in'],
        hint: 'Prefix "un-" means the opposite, snapped onto lock.',
        emoji: '🔓',
        sentence: 'Turn the brass key gently to unlock the garden gate.',
        chunks: ['un', 'l', 'o', 'ck'],
        soundCue: 'Start with the prefix chunk un-, then lock.',
      },
      {
        word: 'unfair',
        pattern: 'un',
        distractors: ['on', 'an'],
        hint: 'Prefix "un-" + fair makes unfair.',
        emoji: '⚖️',
        sentence: 'Sharing turns evenly makes sure nobody feels it is unfair.',
        chunks: ['un', 'f', 'air'],
        soundCue: 'Start with un-, then blend f and air.',
      },
      {
        word: 'replay',
        pattern: 're',
        distractors: ['ri', 'ra'],
        hint: 'Prefix "re-" means again, snapped onto play.',
        emoji: '🔁',
        sentence: 'Tap the speaker button to replay any sentence slowly.',
        chunks: ['re', 'p', 'l', 'ay'],
        soundCue: 'Start with re- meaning again, then play.',
      },
      {
        word: 'rebuild',
        pattern: 're',
        distractors: ['ri', 'er'],
        hint: 'Prefix "re-" + build means build again!',
        emoji: '🧱',
        sentence: 'When the wooden tower tumbled, they smiled and began to rebuild it.',
        chunks: ['re', 'b', 'ui', 'l', 'd'],
        soundCue: 'Start with re-, then build.',
      },
      {
        word: 'discover',
        pattern: 'dis',
        distractors: ['des', 'diz'],
        hint: 'Prefix "dis-" + cover makes discover.',
        emoji: '🧭',
        sentence: 'Walk slowly along the trail to discover hidden wildflowers.',
        chunks: ['dis', 'c', 'o', 'v', 'er'],
        soundCue: 'Start with the prefix dis-, then cover.',
      },
    ],
  },
  {
    id: 'suffixes',
    levelNumber: 12,
    name: 'Suffixes -ful & -less',
    patternLabel: '-ful/-less',
    stage: 'morphology',
    description: 'Meaning endings: "-ful" (full of, only 1 L!) and "-less" (without, 2 S’s)',
    ruleTitle: 'Morphology: The One-L "-ful" & Double-S "-less" Rule',
    ruleExplanation:
      'The word "full" on its own has two L’s, but when it becomes the suffix "-ful" at the end of another word (playful, careful, hopeful), it drops one L! Meanwhile "-less" means "without" and keeps both S’s.',
    mnemonic: 'Only ONE L fits inside a cup-ful! (-ful has 1 L, -less has 2 S’s).',
    exampleTransform: {
      before: 'hope + full',
      after: 'hopeful',
      note: 'Drop the second L when adding -ful to a root word.',
    },
    words: [
      {
        word: 'playful',
        pattern: 'ful',
        distractors: ['full', 'fel'],
        hint: 'Play + ful — remember the suffix -ful only uses one "l"!',
        emoji: '🐾',
        sentence: 'The playful puppy chased fallen autumn leaves across the grass.',
        chunks: ['p', 'l', 'ay', 'ful'],
        soundCue: 'Root word play plus the one-L suffix -ful.',
      },
      {
        word: 'hopeful',
        pattern: 'ful',
        distractors: ['full', 'fol'],
        hint: 'Hope + ful uses just one "l" at the end.',
        emoji: '🌈',
        sentence: 'She felt hopeful and proud after completing her reading session.',
        chunks: ['h', 'o', 'p', 'e', 'ful'],
        soundCue: 'Root word hope plus the suffix -ful.',
      },
      {
        word: 'careful',
        pattern: 'ful',
        distractors: ['full', 'fel'],
        hint: 'Care + ful finishes with single-L -ful.',
        emoji: '🪴',
        sentence: 'Be careful carrying the full watering can into the greenhouse.',
        chunks: ['c', 'a', 'r', 'e', 'ful'],
        soundCue: 'Root word care plus the suffix -ful.',
      },
      {
        word: 'fearless',
        pattern: 'less',
        distractors: ['les', 'liss'],
        hint: 'Fear + less means without fear (double "s" in -less).',
        emoji: '🦁',
        sentence: 'The fearless robin hopped right up to the bird table.',
        chunks: ['f', 'ear', 'less'],
        soundCue: 'Root word fear plus the ending chunk -less.',
      },
      {
        word: 'endless',
        pattern: 'less',
        distractors: ['les', 'lass'],
        hint: 'End + less uses the double-s -less ending.',
        emoji: '🌌',
        sentence: 'A curious mind has endless brilliant questions to explore.',
        chunks: ['e', 'n', 'd', 'less'],
        soundCue: 'Root word end plus the ending chunk -less.',
      },
    ],
  },
];

/**
 * 8-item Baseline Skills Placement Check (Nessy Challenge style) spanning levels 1–12.
 * Calm, zero-stress check that automatically recommends her starting target level.
 */
export const PLACEMENT_ITEMS: PlacementItem[] = [
  {
    id: 'pl-1',
    setId: 'shch',
    levelNumber: 1,
    word: 'rocket',
    before: 'ro',
    pattern: 'ck',
    after: 'et',
    options: ['ck', 'k', 'cc'],
    sentence: 'The silver model rocket zoomed across the park.',
    emoji: '🚀',
  },
  {
    id: 'pl-2',
    setId: 'magice',
    levelNumber: 2,
    word: 'snake',
    before: 'sn',
    pattern: 'ake',
    after: '',
    options: ['ake', 'ak', 'aik'],
    sentence: 'A harmless grass snake slithered beside the garden pond.',
    emoji: '🐍',
  },
  {
    id: 'pl-3',
    setId: 'oa',
    levelNumber: 3,
    word: 'float',
    before: 'fl',
    pattern: 'oa',
    after: 't',
    options: ['oa', 'ow', 'oe'],
    sentence: 'Wooden toy boats float smoothly across the stream.',
    emoji: '🎈',
  },
  {
    id: 'pl-4',
    setId: 'ea',
    levelNumber: 5,
    word: 'peach',
    before: 'p',
    pattern: 'ea',
    after: 'ch',
    options: ['ea', 'ee', 'ai'],
    sentence: 'A juicy peach is the sweetest picnic snack.',
    emoji: '🍑',
  },
  {
    id: 'pl-5',
    setId: 'ight',
    levelNumber: 6,
    word: 'bright',
    before: 'br',
    pattern: 'ight',
    after: '',
    options: ['ight', 'ite', 'ate'],
    sentence: 'The bright silver moon shone clearly above the trees.',
    emoji: '🌟',
  },
  {
    id: 'pl-6',
    setId: 'tion',
    levelNumber: 7,
    word: 'station',
    before: 'sta',
    pattern: 'tion',
    after: '',
    options: ['tion', 'shun', 'sion'],
    sentence: 'The morning express train pulled smoothly into the station.',
    emoji: '🚂',
  },
  {
    id: 'pl-7',
    setId: 'kn',
    levelNumber: 9,
    word: 'knight',
    before: '',
    pattern: 'kn',
    after: 'ight',
    options: ['kn', 'n', 'gn'],
    sentence: 'The brave knight carried a shiny shield to the castle.',
    emoji: '🛡️',
  },
  {
    id: 'pl-8',
    setId: 'suffixes',
    levelNumber: 12,
    word: 'playful',
    before: 'play',
    pattern: 'ful',
    after: '',
    options: ['ful', 'full', 'fel'],
    sentence: 'The playful puppy chased fallen autumn leaves across the grass.',
    emoji: '🐾',
  },
];

export function evaluatePlacementResults(
  results: Array<{ setId: string; correct: boolean }>
): {
  startingSetId: string;
  recommendedSetIds: string[];
  solidSetIds: string[];
} {
  const solidSetIds = results.filter((r) => r.correct).map((r) => r.setId);
  const missedSetIds = results.filter((r) => !r.correct).map((r) => r.setId);

  // Recommend all missed sets first, followed by un-checked sets in cumulative order
  const orderedIds = BUILTIN_PHONICS_SETS.map((s) => s.id);
  const solidLookup = new Set(solidSetIds);
  const remainingOrdered = orderedIds.filter((id) => !solidLookup.has(id));

  const recommendedSetIds =
    remainingOrdered.length > 0
      ? Array.from(new Set([...missedSetIds, ...remainingOrdered]))
      : [BUILTIN_PHONICS_SETS[BUILTIN_PHONICS_SETS.length - 1].id];

  const startingSetId = recommendedSetIds[0] ?? BUILTIN_PHONICS_SETS[0].id;

  return {
    startingSetId,
    recommendedSetIds,
    solidSetIds,
  };
}

const PATTERN_CANDIDATES: Array<{ pattern: string; distractors: [string, string] }> = [
  { pattern: 'ight', distractors: ['ite', 'ate'] },
  { pattern: 'tion', distractors: ['shun', 'sion'] },
  { pattern: 'ture', distractors: ['cher', 'chur'] },
  { pattern: 'sion', distractors: ['tion', 'shun'] },
  { pattern: 'ough', distractors: ['uff', 'ow'] },
  { pattern: 'eigh', distractors: ['ay', 'ai'] },
  { pattern: 'less', distractors: ['les', 'liss'] },
  { pattern: 'ful', distractors: ['full', 'fel'] },
  { pattern: 'dis', distractors: ['des', 'diz'] },
  { pattern: 'kn', distractors: ['n', 'gn'] },
  { pattern: 'wr', distractors: ['r', 'wh'] },
  { pattern: 'mb', distractors: ['m', 'mp'] },
  { pattern: 'gn', distractors: ['n', 'kn'] },
  { pattern: 'ee', distractors: ['ea', 'ie'] },
  { pattern: 'ea', distractors: ['ee', 'ai'] },
  { pattern: 'oo', distractors: ['ou', 'ew'] },
  { pattern: 'ai', distractors: ['ay', 'ae'] },
  { pattern: 'ay', distractors: ['ai', 'ey'] },
  { pattern: 'oa', distractors: ['ow', 'oe'] },
  { pattern: 'ow', distractors: ['oa', 'ou'] },
  { pattern: 'ou', distractors: ['ow', 'oo'] },
  { pattern: 'ch', distractors: ['sh', 'th'] },
  { pattern: 'sh', distractors: ['ch', 'zh'] },
  { pattern: 'th', distractors: ['dh', 'sh'] },
  { pattern: 'ph', distractors: ['f', 'gh'] },
  { pattern: 'ck', distractors: ['k', 'cc'] },
  { pattern: 'qu', distractors: ['kw', 'cw'] },
  { pattern: 'ar', distractors: ['er', 'or'] },
  { pattern: 'or', distractors: ['ar', 'er'] },
  { pattern: 'er', distractors: ['ir', 'ur'] },
  { pattern: 'ir', distractors: ['er', 'ur'] },
  { pattern: 'ur', distractors: ['er', 'ir'] },
];

const AUTO_CHUNKS = [
  'ight',
  'tion',
  'ture',
  'sion',
  'ough',
  'eigh',
  'less',
  'ful',
  'air',
  'ear',
  'igh',
  'kn',
  'wr',
  'mb',
  'gn',
  'sh',
  'ch',
  'th',
  'ph',
  'ck',
  'qu',
  'wh',
  'ea',
  'ee',
  'oa',
  'oo',
  'ai',
  'ay',
  'ow',
  'ou',
  'ar',
  'or',
  'er',
  'ir',
  'ur',
];

export function sanitizeWord(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z]/g, '');
}

export function validateCustomWords(rawList: string[]): {
  valid: boolean;
  words: string[];
  error?: string;
} {
  const cleaned = rawList.map(sanitizeWord).filter((w) => w.length > 0);

  if (cleaned.length < 3 || cleaned.length > 5) {
    return {
      valid: false,
      words: cleaned,
      error: 'Please enter between 3 and 5 spelling words.',
    };
  }

  for (const w of cleaned) {
    if (w.length < 2 || w.length > 14) {
      return {
        valid: false,
        words: cleaned,
        error: `Each word should be between 2 and 14 letters (check "${w}").`,
      };
    }
  }

  if (new Set(cleaned).size !== cleaned.length) {
    return {
      valid: false,
      words: cleaned,
      error: 'Please make sure each spelling word is different.',
    };
  }

  return { valid: true, words: cleaned };
}

export function autoChunkWord(word: string, focusPattern?: string): string[] {
  const lower = word.toLowerCase();
  if (!lower) return [];

  const chunks: string[] = [];
  let i = 0;
  const cleanFocus = focusPattern ? focusPattern.toLowerCase() : '';

  while (i < lower.length) {
    if (cleanFocus && lower.startsWith(cleanFocus, i)) {
      chunks.push(cleanFocus);
      i += cleanFocus.length;
      continue;
    }

    const matched = AUTO_CHUNKS.find(
      (team) => lower.startsWith(team, i) && team.length < lower.length
    );
    if (matched) {
      chunks.push(matched);
      i += matched.length;
    } else {
      chunks.push(lower[i]);
      i += 1;
    }
  }

  return chunks;
}

export function buildWordChunks(entry: WordEntry): string[] {
  if (entry.chunks && entry.chunks.join('').toLowerCase() === entry.word.toLowerCase()) {
    return entry.chunks;
  }
  return autoChunkWord(entry.word, entry.pattern);
}

export function buildCustomWordEntry(rawWord: string, groupPattern?: string): WordEntry {
  const word = sanitizeWord(rawWord) || 'star';
  const cleanGroup = groupPattern ? sanitizeWord(groupPattern) : '';

  if (cleanGroup && word.includes(cleanGroup) && cleanGroup.length < word.length) {
    const matched = PATTERN_CANDIDATES.find((c) => c.pattern === cleanGroup);
    return {
      word,
      pattern: cleanGroup,
      distractors: matched ? matched.distractors : [`${cleanGroup[0]}e`, `a${cleanGroup.slice(-1)}`],
      hint: `Spot the "${cleanGroup}" pattern chunk inside ${word}.`,
      emoji: '📝',
      sentence: `Let us practise the weekly word "${word}" together.`,
      chunks: autoChunkWord(word, cleanGroup),
      soundCue: `Keep the "${cleanGroup}" team together inside ${word}.`,
    };
  }

  for (const candidate of PATTERN_CANDIDATES) {
    if (word.includes(candidate.pattern) && candidate.pattern.length < word.length) {
      return {
        word,
        pattern: candidate.pattern,
        distractors: candidate.distractors,
        hint: `Listen carefully to the "${candidate.pattern}" sound in ${word}.`,
        emoji: '📝',
        sentence: `Listen closely and build the word "${word}".`,
        chunks: autoChunkWord(word, candidate.pattern),
        soundCue: `Spot the "${candidate.pattern}" spelling team inside ${word}.`,
      };
    }
  }

  const sliceLen = word.length >= 4 ? 2 : 1;
  const startIdx = Math.max(0, Math.floor((word.length - sliceLen) / 2));
  const pattern = word.slice(startIdx, startIdx + sliceLen);
  const candidates =
    sliceLen === 1
      ? ['a', 'e', 'i', 'o', 'u', 's', 't', 'n']
      : [
          pattern.replace(/[aeiou]/, (v) => (v === 'e' ? 'a' : 'e')),
          pattern.split('').reverse().join(''),
          `${pattern[0]}e`,
          `${pattern[0]}a`,
          `o${pattern[sliceLen - 1]}`,
          'th',
          'st',
        ];

  const distinct = Array.from(new Set(candidates)).filter((c) => c !== pattern && c.length > 0);
  const safeAlt1 = distinct[0] ?? 'ea';
  const safeAlt2 = distinct[1] ?? 'oo';

  return {
    word,
    pattern,
    distractors: [safeAlt1, safeAlt2],
    hint: `Sound out each part of "${word}" slowly.`,
    emoji: '📝',
    sentence: `Sound out each part slowly to spell "${word}".`,
    chunks: autoChunkWord(word, pattern),
    soundCue: `Break "${word}" into gentle sounds one by one.`,
  };
}

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function isWordNeedingReview(record?: WordMasteryRecord): boolean {
  if (!record || record.attempts === 0) return false;
  if (record.cleanRuns >= 2 && record.cleanRuns >= record.wobbles + record.hintsUsed) {
    return false;
  }
  return record.wobbles > 0 || record.hintsUsed > 0;
}

export function getWordConfidenceStage(
  record?: WordMasteryRecord
): 'new' | 'growing' | 'confident' {
  if (!record || record.attempts === 0) return 'new';
  if (record.cleanRuns >= 2 && record.cleanRuns >= record.wobbles) return 'confident';
  return 'growing';
}

export function buildRoundWords(
  entries: WordEntry[],
  count: number = ROUND_SIZE,
  rng: () => number = Math.random
): WordEntry[] {
  if (entries.length === 0) return [];
  const shuffled = shuffleArray(entries, rng);
  if (shuffled.length >= count) {
    return shuffled.slice(0, count);
  }
  const result = [...shuffled];
  let idx = 0;
  while (result.length < count) {
    const next = shuffled[idx % shuffled.length];
    if (result[result.length - 1]?.word !== next.word || shuffled.length === 1) {
      result.push(next);
    } else {
      result.push(shuffled[(idx + 1) % shuffled.length]);
    }
    idx++;
  }
  return result;
}

export function buildAdaptiveRoundWords(
  entries: WordEntry[],
  mastery: Record<string, WordMasteryRecord>,
  count: number = ROUND_SIZE,
  rng: () => number = Math.random
): Array<{ entry: WordEntry; isReviewSparkle: boolean }> {
  const baseRound = buildRoundWords(entries, count, rng);
  const activeWordsSet = new Set(baseRound.map((e) => e.word.toLowerCase()));

  const allBuiltinWords = BUILTIN_PHONICS_SETS.flatMap((s) => s.words);
  const externalReview = allBuiltinWords.filter(
    (w) =>
      !activeWordsSet.has(w.word.toLowerCase()) &&
      isWordNeedingReview(mastery[w.word.toLowerCase()])
  );

  const tagged = baseRound.map((entry) => ({
    entry,
    isReviewSparkle: isWordNeedingReview(mastery[entry.word.toLowerCase()]),
  }));

  if (
    externalReview.length > 0 &&
    tagged.length >= count &&
    !tagged.some((t) => t.isReviewSparkle)
  ) {
    const picked = shuffleArray(externalReview, rng)[0];
    if (picked) {
      tagged[tagged.length - 1] = { entry: picked, isReviewSparkle: true };
    }
  }

  return tagged;
}

export function buildPatternQuestion(
  entry: WordEntry,
  rng: () => number = Math.random,
  isReviewSparkle: boolean = false
): PatternQuestion {
  const idx = entry.word.indexOf(entry.pattern);
  const safeIdx = idx >= 0 ? idx : Math.max(0, entry.word.length - entry.pattern.length);
  const before = entry.word.slice(0, safeIdx);
  const after = entry.word.slice(safeIdx + entry.pattern.length);
  const options = shuffleArray([entry.pattern, entry.distractors[0], entry.distractors[1]], rng);

  return {
    word: entry.word,
    before,
    pattern: entry.pattern,
    after,
    options,
    hint: entry.hint,
    emoji: entry.emoji ?? '📝',
    sentence: entry.sentence ?? `Listen carefully to the word "${entry.word}".`,
    chunks: buildWordChunks(entry),
    soundCue: entry.soundCue ?? entry.hint,
    isReviewSparkle,
  };
}

export function scrambleWordTiles(word: string, rng: () => number = Math.random): ScrambledTile[] {
  const letters = word.toLowerCase().split('');
  const tiles: ScrambledTile[] = letters.map((letter, idx) => ({
    id: `${idx}-${letter}`,
    letter,
  }));

  const hasDistinctLetters = new Set(letters).size > 1;
  if (!hasDistinctLetters || letters.length < 2) {
    return tiles;
  }

  let shuffled = shuffleArray(tiles, rng);
  let attempts = 0;
  while (shuffled.map((t) => t.letter).join('') === word.toLowerCase() && attempts < 8) {
    shuffled = shuffleArray(tiles, rng);
    attempts++;
  }
  if (shuffled.map((t) => t.letter).join('') === word.toLowerCase()) {
    [shuffled[0], shuffled[shuffled.length - 1]] = [shuffled[shuffled.length - 1], shuffled[0]];
  }
  return shuffled;
}

export function scrambleChunkTiles(
  chunks: string[],
  pattern: string,
  rng: () => number = Math.random
): ScrambledTile[] {
  const lowerPattern = pattern.toLowerCase();
  const tiles: ScrambledTile[] = chunks.map((chunk, idx) => ({
    id: `chunk-${idx}-${chunk}`,
    letter: chunk.toLowerCase(),
    isPattern: chunk.toLowerCase() === lowerPattern || chunk.length > 1,
  }));

  const hasDistinct = new Set(tiles.map((t) => t.letter)).size > 1;
  if (!hasDistinct || tiles.length < 2) {
    return tiles;
  }

  const target = chunks.map((c) => c.toLowerCase()).join('');
  let shuffled = shuffleArray(tiles, rng);
  let attempts = 0;
  while (shuffled.map((t) => t.letter).join('') === target && attempts < 8) {
    shuffled = shuffleArray(tiles, rng);
    attempts++;
  }
  if (shuffled.map((t) => t.letter).join('') === target) {
    [shuffled[0], shuffled[shuffled.length - 1]] = [shuffled[shuffled.length - 1], shuffled[0]];
  }
  return shuffled;
}

export function checkNextBuilderLetter(
  targetWord: string,
  placedCount: number,
  tappedLetter: string
): boolean {
  const expected = targetWord[placedCount]?.toLowerCase();
  return Boolean(expected && tappedLetter.toLowerCase() === expected);
}

export function checkNextBuilderUnit(
  expectedUnits: string[],
  placedCount: number,
  tappedUnit: string
): boolean {
  const expected = expectedUnits[placedCount]?.toLowerCase();
  return Boolean(expected && tappedUnit.toLowerCase() === expected);
}

export function findHintTileId(
  targetWord: string,
  placedCount: number,
  remainingTiles: ScrambledTile[]
): string | null {
  const expected = targetWord[placedCount]?.toLowerCase();
  if (!expected) return null;
  const match = remainingTiles.find((t) => t.letter.toLowerCase() === expected);
  return match ? match.id : null;
}

export function findHintUnitTileId(
  expectedUnits: string[],
  placedCount: number,
  remainingTiles: ScrambledTile[]
): string | null {
  const expected = expectedUnits[placedCount]?.toLowerCase();
  if (!expected) return null;
  const match = remainingTiles.find((t) => t.letter.toLowerCase() === expected);
  return match ? match.id : null;
}
