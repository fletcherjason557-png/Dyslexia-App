import type { WordMasteryRecord } from './phonics';
import { SQUISHY_COLLECTION, STARTER_SQUISHY_IDS, SquishyFinish } from './squishies';
import { SAMPLE_SAVED_STORIES, SavedUserStory } from './stories';

export type VoiceChoice = 'Kore' | 'Zephyr';
export type PaperTint = 'cream' | 'blue' | 'mint';
export type SpeechSpeed = 'slow' | 'normal';
export type BuilderMode = 'chunks' | 'letters';

export interface EffortLogEntry {
  id: string;
  dateLabel: string;
  summary: string;
}

export interface DailyQuestProgress {
  dateKey: string;
  wordsBuilt: number;
  arcadeDone: number;
  storiesDone: number;
  claimedQuestIds: string[];
}

export interface ParentMilestoneGoal {
  label: string;
  targetSessions: number;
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
  builderMode: BuilderMode;
  completedSessions: number;
  wordsPracticed: number;
  storiesCreated: number;
  savedStories: SavedUserStory[];
  effortLog: EffortLogEntry[];
  // Gamification & Rewards
  squishyStars: number;
  activeBuddyId: string;
  buddyFriendship: Record<string, number>;
  squishyFinishes: Record<string, SquishyFinish>;
  ownedAccessories: string[];
  equippedAccessories: Record<string, string | null>;
  ownedShelfThemes: string[];
  activeShelfTheme: string;
  dailyQuests: DailyQuestProgress;
  gardenBlooms: number;
  // Adaptive Learning & Heart Words
  wordMastery: Record<string, WordMasteryRecord>;
  masteredHeartWords: string[];
  masteredSyllableWords: string[];
  // Parent Real-World Goal
  parentGoal: ParentMilestoneGoal;
}

const STORAGE_KEY = 'honmoon_spell_progress_v3';

export function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDefaultDailyQuests(dateKey: string = getTodayDateKey()): DailyQuestProgress {
  return {
    dateKey,
    wordsBuilt: 0,
    arcadeDone: 0,
    storiesDone: 0,
    claimedQuestIds: [],
  };
}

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
    builderMode: 'chunks',
    completedSessions: 0,
    wordsPracticed: 0,
    storiesCreated: 0,
    savedStories: SAMPLE_SAVED_STORIES,
    effortLog: [],
    squishyStars: 20, // Welcome starter Honmoon Stars for the Stage Boutique!
    activeBuddyId: 'zoey',
    buddyFriendship: {
      zoey: 3,
      'derpy-tiger': 1,
    },
    squishyFinishes: {
      zoey: 'classic',
      'derpy-tiger': 'classic',
    },
    ownedAccessories: [],
    equippedAccessories: {},
    ownedShelfThemes: ['cosy-wood'],
    activeShelfTheme: 'cosy-wood',
    dailyQuests: getDefaultDailyQuests(),
    gardenBlooms: 1,
    wordMastery: {},
    masteredHeartWords: [],
    masteredSyllableWords: [],
    parentGoal: {
      label: 'Pick Friday family film night',
      targetSessions: 5,
    },
  };
}

export function refreshDailyQuestsIfNeeded(
  daily: DailyQuestProgress | undefined,
  todayKey: string = getTodayDateKey()
): DailyQuestProgress {
  if (!daily || daily.dateKey !== todayKey) {
    return getDefaultDailyQuests(todayKey);
  }
  return {
    dateKey: todayKey,
    wordsBuilt: typeof daily.wordsBuilt === 'number' && daily.wordsBuilt >= 0 ? daily.wordsBuilt : 0,
    arcadeDone: typeof daily.arcadeDone === 'number' && daily.arcadeDone >= 0 ? daily.arcadeDone : 0,
    storiesDone:
      typeof daily.storiesDone === 'number' && daily.storiesDone >= 0 ? daily.storiesDone : 0,
    claimedQuestIds: Array.isArray(daily.claimedQuestIds)
      ? daily.claimedQuestIds.filter((id): id is string => typeof id === 'string')
      : [],
  };
}

export function loadProgress(): AppProgress {
  const defaults = getDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AppProgress>;
    const validIds = new Set(SQUISHY_COLLECTION.map((s) => s.id));
    const rawUnlocked = Array.isArray(parsed.unlockedSquishies)
      ? parsed.unlockedSquishies.filter((id): id is string => typeof id === 'string' && validIds.has(id))
      : [];
    const mergedUnlocked = Array.from(new Set([...STARTER_SQUISHY_IDS, ...rawUnlocked]));

    const activeBuddyId =
      typeof parsed.activeBuddyId === 'string' && mergedUnlocked.includes(parsed.activeBuddyId)
        ? parsed.activeBuddyId
        : defaults.activeBuddyId;

    const ownedShelfThemes = Array.isArray(parsed.ownedShelfThemes)
      ? Array.from(
          new Set([
            'cosy-wood',
            ...parsed.ownedShelfThemes.filter((id): id is string => typeof id === 'string'),
          ])
        )
      : defaults.ownedShelfThemes;

    const activeShelfTheme =
      typeof parsed.activeShelfTheme === 'string' && ownedShelfThemes.includes(parsed.activeShelfTheme)
        ? parsed.activeShelfTheme
        : 'cosy-wood';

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
      builderMode: parsed.builderMode === 'letters' ? 'letters' : 'chunks',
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
      squishyStars:
        typeof parsed.squishyStars === 'number' && parsed.squishyStars >= 0
          ? parsed.squishyStars
          : defaults.squishyStars,
      activeBuddyId,
      buddyFriendship:
        parsed.buddyFriendship && typeof parsed.buddyFriendship === 'object'
          ? parsed.buddyFriendship
          : defaults.buddyFriendship,
      squishyFinishes:
        parsed.squishyFinishes && typeof parsed.squishyFinishes === 'object'
          ? parsed.squishyFinishes
          : defaults.squishyFinishes,
      ownedAccessories: Array.isArray(parsed.ownedAccessories)
        ? parsed.ownedAccessories.filter((id): id is string => typeof id === 'string')
        : [],
      equippedAccessories:
        parsed.equippedAccessories && typeof parsed.equippedAccessories === 'object'
          ? parsed.equippedAccessories
          : {},
      ownedShelfThemes,
      activeShelfTheme,
      dailyQuests: refreshDailyQuestsIfNeeded(parsed.dailyQuests),
      gardenBlooms:
        typeof parsed.gardenBlooms === 'number' && parsed.gardenBlooms >= 0
          ? parsed.gardenBlooms
          : defaults.gardenBlooms,
      wordMastery:
        parsed.wordMastery && typeof parsed.wordMastery === 'object' ? parsed.wordMastery : {},
      masteredHeartWords: Array.isArray(parsed.masteredHeartWords)
        ? parsed.masteredHeartWords.filter((w): w is string => typeof w === 'string')
        : [],
      masteredSyllableWords: Array.isArray(parsed.masteredSyllableWords)
        ? parsed.masteredSyllableWords.filter((w): w is string => typeof w === 'string')
        : [],
      parentGoal:
        parsed.parentGoal &&
        typeof parsed.parentGoal.label === 'string' &&
        typeof parsed.parentGoal.targetSessions === 'number' &&
        parsed.parentGoal.targetSessions >= 1
          ? {
              label: parsed.parentGoal.label,
              targetSessions: Math.min(30, Math.max(1, Math.round(parsed.parentGoal.targetSessions))),
            }
          : defaults.parentGoal,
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
