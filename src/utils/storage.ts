import type { WordMasteryRecord } from './phonics';
import { SAMPLE_SAVED_WRITINGS, SavedWritingPiece } from './stories';
import {
  RewardSettings,
  WalletState,
  getDefaultRewardSettings,
  getDefaultWalletState,
} from './wallet';

export type VoiceChoice = 'Kore' | 'Zephyr';
export type PaperTint = 'cream' | 'blue' | 'mint';
export type SpeechSpeed = 'slow' | 'normal';
export type BuilderMode = 'chunks' | 'letters' | 'type';

export interface EffortLogEntry {
  id: string;
  dateLabel: string;
  summary: string;
}

export interface AppProgress {
  // Structured Literacy Curriculum (Nessy-inspired)
  activeSetId: string;
  placementCompleted: boolean;
  recommendedSetIds: string[];
  completedSetIds: string[];
  customWords: string[];
  customGroupPattern: string;
  wordMastery: Record<string, WordMasteryRecord>;
  masteredHeartWords: string[];
  masteredSyllableWords: string[];
  completedSentences: string[];
  // Active Learning Time & £1 Pocket Money Wallet
  activeSessionSeconds: number;
  totalActiveSeconds: number;
  completedTenMinSessions: number;
  wordsPracticed: number;
  storiesRead: number;
  writingsCreated: number;
  savedWritings: SavedWritingPiece[];
  effortLog: EffortLogEntry[];
  wallet: WalletState;
  rewardSettings: RewardSettings;
  // Accessibility & Support Tools
  muted: boolean;
  voiceName: VoiceChoice;
  speechSpeed: SpeechSpeed;
  paperTint: PaperTint;
  readingRulerOn: boolean;
  builderMode: BuilderMode;
}

const STORAGE_KEY = 'brightpath_literacy_v1';

export function getDefaultProgress(): AppProgress {
  return {
    activeSetId: 'shch',
    placementCompleted: false,
    recommendedSetIds: ['shch', 'magice', 'oa', 'rcontrol', 'ea', 'ight'],
    completedSetIds: [],
    customWords: [],
    customGroupPattern: '',
    wordMastery: {},
    masteredHeartWords: [],
    masteredSyllableWords: [],
    completedSentences: [],
    activeSessionSeconds: 0,
    totalActiveSeconds: 0,
    completedTenMinSessions: 0,
    wordsPracticed: 0,
    storiesRead: 0,
    writingsCreated: 0,
    savedWritings: SAMPLE_SAVED_WRITINGS,
    effortLog: [],
    wallet: getDefaultWalletState(),
    rewardSettings: getDefaultRewardSettings(),
    muted: false,
    voiceName: 'Kore',
    speechSpeed: 'slow',
    paperTint: 'cream',
    readingRulerOn: false,
    builderMode: 'chunks',
  };
}

export function loadProgress(): AppProgress {
  const defaults = getDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AppProgress>;

    const parsedWallet = parsed.wallet && typeof parsed.wallet === 'object' ? parsed.wallet : undefined;
    const wallet: WalletState = {
      balancePence:
        typeof parsedWallet?.balancePence === 'number' && parsedWallet.balancePence >= 0
          ? Math.round(parsedWallet.balancePence)
          : defaults.wallet.balancePence,
      totalEarnedPence:
        typeof parsedWallet?.totalEarnedPence === 'number' && parsedWallet.totalEarnedPence >= 0
          ? Math.round(parsedWallet.totalEarnedPence)
          : defaults.wallet.totalEarnedPence,
      totalWithdrawnPence:
        typeof parsedWallet?.totalWithdrawnPence === 'number' && parsedWallet.totalWithdrawnPence >= 0
          ? Math.round(parsedWallet.totalWithdrawnPence)
          : defaults.wallet.totalWithdrawnPence,
      savingsGoalName:
        typeof parsedWallet?.savingsGoalName === 'string' && parsedWallet.savingsGoalName.trim()
          ? parsedWallet.savingsGoalName
          : defaults.wallet.savingsGoalName,
      savingsGoalPence:
        typeof parsedWallet?.savingsGoalPence === 'number' && parsedWallet.savingsGoalPence >= 100
          ? Math.round(parsedWallet.savingsGoalPence)
          : defaults.wallet.savingsGoalPence,
      transactions: Array.isArray(parsedWallet?.transactions) ? parsedWallet.transactions : [],
    };

    const parsedSettings =
      parsed.rewardSettings && typeof parsed.rewardSettings === 'object'
        ? parsed.rewardSettings
        : undefined;
    const rewardSettings: RewardSettings = {
      minutesPerReward:
        typeof parsedSettings?.minutesPerReward === 'number' &&
        parsedSettings.minutesPerReward >= 1 &&
        parsedSettings.minutesPerReward <= 60
          ? Math.round(parsedSettings.minutesPerReward)
          : defaults.rewardSettings.minutesPerReward,
      rewardPence:
        typeof parsedSettings?.rewardPence === 'number' &&
        parsedSettings.rewardPence >= 10 &&
        parsedSettings.rewardPence <= 2000
          ? Math.round(parsedSettings.rewardPence)
          : defaults.rewardSettings.rewardPence,
      parentPin:
        typeof parsedSettings?.parentPin === 'string' && /^\d{4}$/.test(parsedSettings.parentPin)
          ? parsedSettings.parentPin
          : defaults.rewardSettings.parentPin,
    };

    return {
      activeSetId: typeof parsed.activeSetId === 'string' ? parsed.activeSetId : defaults.activeSetId,
      placementCompleted: Boolean(parsed.placementCompleted),
      recommendedSetIds: Array.isArray(parsed.recommendedSetIds)
        ? parsed.recommendedSetIds.filter((s): s is string => typeof s === 'string')
        : defaults.recommendedSetIds,
      completedSetIds: Array.isArray(parsed.completedSetIds)
        ? parsed.completedSetIds.filter((s): s is string => typeof s === 'string')
        : [],
      customWords: Array.isArray(parsed.customWords)
        ? parsed.customWords.filter((w): w is string => typeof w === 'string')
        : [],
      customGroupPattern:
        typeof parsed.customGroupPattern === 'string' ? parsed.customGroupPattern : '',
      wordMastery:
        parsed.wordMastery && typeof parsed.wordMastery === 'object' ? parsed.wordMastery : {},
      masteredHeartWords: Array.isArray(parsed.masteredHeartWords)
        ? parsed.masteredHeartWords.filter((w): w is string => typeof w === 'string')
        : [],
      masteredSyllableWords: Array.isArray(parsed.masteredSyllableWords)
        ? parsed.masteredSyllableWords.filter((w): w is string => typeof w === 'string')
        : [],
      completedSentences: Array.isArray(parsed.completedSentences)
        ? parsed.completedSentences.filter((s): s is string => typeof s === 'string')
        : [],
      activeSessionSeconds:
        typeof parsed.activeSessionSeconds === 'number' && parsed.activeSessionSeconds >= 0
          ? Math.floor(parsed.activeSessionSeconds)
          : 0,
      totalActiveSeconds:
        typeof parsed.totalActiveSeconds === 'number' && parsed.totalActiveSeconds >= 0
          ? Math.floor(parsed.totalActiveSeconds)
          : 0,
      completedTenMinSessions:
        typeof parsed.completedTenMinSessions === 'number' && parsed.completedTenMinSessions >= 0
          ? parsed.completedTenMinSessions
          : 0,
      wordsPracticed:
        typeof parsed.wordsPracticed === 'number' && parsed.wordsPracticed >= 0
          ? parsed.wordsPracticed
          : 0,
      storiesRead:
        typeof parsed.storiesRead === 'number' && parsed.storiesRead >= 0 ? parsed.storiesRead : 0,
      writingsCreated:
        typeof parsed.writingsCreated === 'number' && parsed.writingsCreated >= 0
          ? parsed.writingsCreated
          : 0,
      savedWritings:
        Array.isArray(parsed.savedWritings) && parsed.savedWritings.length > 0
          ? parsed.savedWritings
          : defaults.savedWritings,
      effortLog: Array.isArray(parsed.effortLog) ? parsed.effortLog : [],
      wallet,
      rewardSettings,
      muted: Boolean(parsed.muted),
      voiceName: parsed.voiceName === 'Zephyr' ? 'Zephyr' : 'Kore',
      speechSpeed: parsed.speechSpeed === 'normal' ? 'normal' : 'slow',
      paperTint:
        parsed.paperTint === 'blue' || parsed.paperTint === 'mint' ? parsed.paperTint : 'cream',
      readingRulerOn: Boolean(parsed.readingRulerOn),
      builderMode:
        parsed.builderMode === 'letters' || parsed.builderMode === 'type'
          ? parsed.builderMode
          : 'chunks',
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
