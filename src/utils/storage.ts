import { STARTER_SQUISHY_IDS } from './squishies';
import { SAMPLE_SAVED_STORIES, SavedUserStory } from './stories';

export type VoiceChoice = 'Kore' | 'Zephyr';
export type PaperTint = 'cream' | 'blue' | 'mint';
export type SpeechSpeed = 'slow' | 'normal';

export interface EffortLogEntry {
  id: string;
  dateLabel: string;
  summary: string;
}

export interface AppProgress {
  unlockedSquishies: string[];
  activeSetId: string;
  customWords: string[];
  customGroupPattern: string;
  muted: boolean;
  voiceName: VoiceChoice;
  speechSpeed: SpeechSpeed;
  paperTint: PaperTint;
  readingRulerOn: boolean;
  completedSessions: number;
  wordsPracticed: number;
  storiesCreated: number;
  savedStories: SavedUserStory[];
  effortLog: EffortLogEntry[];
}

const STORAGE_KEY = 'squish_and_spell_progress_v2';

export function getDefaultProgress(): AppProgress {
  return {
    unlockedSquishies: [...STARTER_SQUISHY_IDS],
    activeSetId: 'ight',
    customWords: [],
    customGroupPattern: '',
    muted: false,
    voiceName: 'Kore',
    speechSpeed: 'slow',
    paperTint: 'cream',
    readingRulerOn: false,
    completedSessions: 0,
    wordsPracticed: 0,
    storiesCreated: 0,
    savedStories: SAMPLE_SAVED_STORIES,
    effortLog: [],
  };
}

export function loadProgress(): AppProgress {
  const defaults = getDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AppProgress>;
    const rawUnlocked = Array.isArray(parsed.unlockedSquishies)
      ? parsed.unlockedSquishies.filter((id): id is string => typeof id === 'string')
      : [];
    const mergedUnlocked = Array.from(new Set([...STARTER_SQUISHY_IDS, ...rawUnlocked]));

    return {
      unlockedSquishies: mergedUnlocked,
      activeSetId: typeof parsed.activeSetId === 'string' ? parsed.activeSetId : defaults.activeSetId,
      customWords: Array.isArray(parsed.customWords)
        ? parsed.customWords.filter((w): w is string => typeof w === 'string')
        : defaults.customWords,
      customGroupPattern:
        typeof parsed.customGroupPattern === 'string' ? parsed.customGroupPattern : '',
      muted: Boolean(parsed.muted),
      voiceName: parsed.voiceName === 'Zephyr' ? 'Zephyr' : 'Kore',
      speechSpeed: parsed.speechSpeed === 'normal' ? 'normal' : 'slow',
      paperTint:
        parsed.paperTint === 'blue' || parsed.paperTint === 'mint' ? parsed.paperTint : 'cream',
      readingRulerOn: Boolean(parsed.readingRulerOn),
      completedSessions:
        typeof parsed.completedSessions === 'number' && parsed.completedSessions >= 0
          ? parsed.completedSessions
          : 0,
      wordsPracticed:
        typeof parsed.wordsPracticed === 'number' && parsed.wordsPracticed >= 0
          ? parsed.wordsPracticed
          : 0,
      storiesCreated:
        typeof parsed.storiesCreated === 'number' && parsed.storiesCreated >= 0
          ? parsed.storiesCreated
          : 0,
      savedStories:
        Array.isArray(parsed.savedStories) && parsed.savedStories.length > 0
          ? parsed.savedStories
          : defaults.savedStories,
      effortLog: Array.isArray(parsed.effortLog) ? parsed.effortLog : [],
    };
  } catch {
    return defaults;
  }
}

export function saveProgress(progress: AppProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
