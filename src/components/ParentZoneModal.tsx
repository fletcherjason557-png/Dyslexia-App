import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Coins,
  Delete,
  Heart,
  Lock,
  PlusCircle,
  Settings,
  Sparkles,
  Unlock,
  Volume2,
  X,
} from 'lucide-react';
import {
  BUILTIN_PHONICS_SETS,
  WordMasteryRecord,
  getWordConfidenceStage,
  sanitizeWord,
  validateCustomWords,
} from '../utils/phonics';
import { RewardSettings, WalletState, formatPounds } from '../utils/wallet';
import { playSoftBoing, playSparkleChime, playSquishPop } from '../utils/sound';
import { speakAloud } from '../utils/speech';
import type { EffortLogEntry, VoiceChoice } from '../utils/storage';

interface ParentZoneModalProps {
  activeSetId: string;
  placementCompleted: boolean;
  recommendedSetIds: string[];
  completedSetIds: string[];
  customWords: string[];
  customGroupPattern: string;
  voiceName: VoiceChoice;
  totalActiveSeconds: number;
  completedTenMinSessions: number;
  wordsPracticed: number;
  storiesRead: number;
  writingsCreated: number;
  effortLog: EffortLogEntry[];
  wordMastery: Record<string, WordMasteryRecord>;
  masteredHeartWords: string[];
  masteredSyllableWords: string[];
  completedSentences: string[];
  wallet: WalletState;
  rewardSettings: RewardSettings;
  muted: boolean;
  onSelectBuiltinSet: (setId: string) => void;
  onSaveCustomWords: (words: string[], groupPattern: string) => void;
  onUpdateRewardSettings: (settings: RewardSettings) => void;
  onAddBonus: (amountPence: number, note: string) => void;
  onSelectVoice: (voice: VoiceChoice) => void;
  onClose: () => void;
}

export const ParentZoneModal: React.FC<ParentZoneModalProps> = ({
  activeSetId,
  placementCompleted,
  recommendedSetIds,
  completedSetIds,
  customWords,
  customGroupPattern,
  voiceName,
  totalActiveSeconds,
  completedTenMinSessions,
  wordsPracticed,
  storiesRead,
  writingsCreated,
  effortLog,
  wordMastery,
  masteredHeartWords,
  masteredSyllableWords,
  completedSentences,
  wallet,
  rewardSettings,
  muted,
  onSelectBuiltinSet,
  onSaveCustomWords,
  onUpdateRewardSettings,
  onAddBonus,
  onSelectVoice,
  onClose,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinWobble, setPinWobble] = useState(false);

  // Reward & PIN settings
  const [draftMinutes, setDraftMinutes] = useState<number>(rewardSettings.minutesPerReward);
  const [draftRewardPounds, setDraftRewardPounds] = useState<string>(
    (rewardSettings.rewardPence / 100).toFixed(2)
  );
  const [draftPin, setDraftPin] = useState<string>(rewardSettings.parentPin);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  // Daddy bonus pocket money
  const [bonusPence, setBonusPence] = useState<number>(100);
  const [bonusNote, setBonusNote] = useState<string>('');

  // Custom school words
  const [draftWords, setDraftWords] = useState<string[]>(() => {
    const initial = [...customWords];
    while (initial.length < 5) initial.push('');
    return initial.slice(0, 5);
  });
  const [draftGroupPattern, setDraftGroupPattern] = useState<string>(customGroupPattern);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const foundationSets = useMemo(
    () => BUILTIN_PHONICS_SETS.filter((s) => s.stage === 'foundation'),
    []
  );
  const coreSets = useMemo(() => BUILTIN_PHONICS_SETS.filter((s) => s.stage === 'core'), []);
  const morphologySets = useMemo(
    () => BUILTIN_PHONICS_SETS.filter((s) => s.stage === 'morphology'),
    []
  );

  const confidenceSnapshot = useMemo(() => {
    const confident: string[] = [];
    const growing: string[] = [];
    for (const [word, rec] of Object.entries(wordMastery)) {
      const stage = getWordConfidenceStage(rec);
      if (stage === 'confident') confident.push(word);
      else if (stage === 'growing') growing.push(word);
    }
    return {
      confident: confident.sort(),
      growing: growing.sort(),
    };
  }, [wordMastery]);

  const totalMinutes = Math.floor(totalActiveSeconds / 60);

  const handleDigit = (digit: string) => {
    if (pinInput.length >= 4) return;
    playSquishPop(muted);
    const next = pinInput + digit;
    setPinInput(next);
    setPinError(null);
    if (next.length === 4) {
      if (next === rewardSettings.parentPin) {
        playSparkleChime(muted);
        setUnlocked(true);
      } else {
        playSoftBoing(muted);
        setPinWobble(true);
        setPinError(
          rewardSettings.parentPin === '1234'
            ? 'That PIN did not match. Default PIN is 1234.'
            : 'That PIN did not match. Please try again.'
        );
        window.setTimeout(() => {
          setPinWobble(false);
          setPinInput('');
        }, 520);
      }
    }
  };

  const handleBackspace = () => {
    playSquishPop(muted);
    setPinInput((p) => p.slice(0, -1));
    setPinError(null);
  };

  const handleSaveRewardSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanMinutes = Math.min(60, Math.max(1, Math.round(Number(draftMinutes) || 10)));
    const parsedPounds = Number.parseFloat(draftRewardPounds);
    const cleanPence = Number.isFinite(parsedPounds) ? Math.round(parsedPounds * 100) : 100;
    const cleanPin = draftPin.trim();

    if (cleanPence < 10 || cleanPence > 2000) {
      playSoftBoing(muted);
      setSettingsError('Please enter a reward amount between £0.10 and £20.00.');
      return;
    }
    if (!/^\d{4}$/.test(cleanPin)) {
      playSoftBoing(muted);
      setSettingsError('Parent PIN must be exactly 4 digits (e.g. 1234).');
      return;
    }

    playSparkleChime(muted);
    setSettingsError(null);
    onUpdateRewardSettings({
      minutesPerReward: cleanMinutes,
      rewardPence: cleanPence,
      parentPin: cleanPin,
    });
    setSavedBanner(
      `Saved reward settings: ${formatPounds(cleanPence)} per ${cleanMinutes} active minutes!`
    );
  };

  const handleGrantBonus = (e: React.FormEvent) => {
    e.preventDefault();
    if (bonusPence < 10) return;
    playSparkleChime(muted);
    const note = bonusNote.trim() || 'Bonus from Daddy for great reading & effort';
    onAddBonus(bonusPence, note);
    setBonusNote('');
    setSavedBanner(`Added ${formatPounds(bonusPence)} bonus to her Pocket Money Wallet!`);
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCustomWords(draftWords);
    if (!validation.valid) {
      playSoftBoing(muted);
      setFormError(validation.error ?? 'Please enter 3 to 5 valid words.');
      setSavedBanner(null);
      return;
    }
    const cleanPattern = sanitizeWord(draftGroupPattern);
    playSparkleChime(muted);
    setFormError(null);
    onSaveCustomWords(validation.words, cleanPattern);
    setSavedBanner(
      cleanPattern
        ? `Saved ${validation.words.length} school words grouped by "${cleanPattern}"!`
        : `Saved ${validation.words.length} weekly school words!`
    );
  };

  const handlePickSet = (setId: string) => {
    playSquishPop(muted);
    onSelectBuiltinSet(setId);
    setFormError(null);
    const setObj = BUILTIN_PHONICS_SETS.find((s) => s.id === setId);
    setSavedBanner(`Switched active lesson to Level ${setObj?.levelNumber ?? ''}: "${setObj?.name ?? setId}"`);
  };

  const renderSetGroup = (
    heading: string,
    sets: typeof BUILTIN_PHONICS_SETS,
    activeClass: string
  ) => (
    <div className="space-y-2.5">
      <h4 className="text-base font-bold text-[#2D2A3E]">{heading}</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {sets.map((set) => {
          const isActive = activeSetId === set.id;
          const isCompleted = completedSetIds.includes(set.id);
          const isRecommended = recommendedSetIds.includes(set.id);
          return (
            <button
              key={set.id}
              type="button"
              onClick={() => handlePickSet(set.id)}
              className={`squishy-press text-left p-4 min-h-[90px] rounded-2xl border-2 cursor-pointer focus-visible:outline-3 focus-visible:outline-[#246A9E] ${
                isActive
                  ? activeClass
                  : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E] hover:bg-[#F7F1E7]'
              }`}
            >
              <div className="font-bold text-base flex items-center justify-between gap-2">
                <span>
                  L{set.levelNumber}: {set.name}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {isRecommended && !isCompleted && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#FFF4DC] border border-[#E5B85C] text-[#6B4E12]">
                      Suggested
                    </span>
                  )}
                  {(isActive || isCompleted) && (
                    <Check className="w-5 h-5 shrink-0" aria-hidden="true" />
                  )}
                </div>
              </div>
              <div className="text-sm text-[#5F5B74] mt-1">
                {set.words.map((w) => w.word).join(', ')}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Parent Zone"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D2A3E]/40 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[var(--paper-bg)] border-3 border-[#DFD6C7] rounded-[2rem] p-6 sm:p-8 shadow-2xl my-auto space-y-6 text-left">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {unlocked ? (
              <Unlock className="w-7 h-7 text-[#2E8B67]" aria-hidden="true" />
            ) : (
              <Lock className="w-7 h-7 text-[#246A9E]" aria-hidden="true" />
            )}
            <h2 className="text-2xl font-bold text-[#2D2A3E]">Daddy&apos;s Parent Zone</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playSquishPop(muted);
              onClose();
            }}
            aria-label="Close Parent Zone"
            className="squishy-press inline-flex items-center justify-center min-h-[56px] min-w-[56px] rounded-2xl bg-[#FFFDF9] border-2 border-[#DFD6C7] text-[#2D2A3E] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#246A9E]"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        {!unlocked ? (
          <div className="flex flex-col items-center gap-3.5 py-1 text-center">
            <p className="text-base sm:text-lg text-[#5F5B74]">
              Enter Daddy&apos;s 4-digit PIN to adjust Pocket Money settings, add a bonus, choose
              structured literacy targets, or view her progress report.
            </p>
            {rewardSettings.parentPin === '1234' && (
              <p className="text-sm font-semibold text-[#7A748E]">Default PIN: 1234</p>
            )}

            {/* PIN Dots */}
            <div
              className={`flex items-center gap-3.5 py-1 ${pinWobble ? 'animate-gentle-wobble' : ''}`}
              aria-label={`Entered ${pinInput.length} of 4 digits`}
            >
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`w-12 h-12 rounded-2xl border-3 flex items-center justify-center text-2xl font-bold ${
                    pinInput[idx]
                      ? 'bg-[#C7E8FF] border-[#5BB0EB] text-[#1D4E75]'
                      : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#B5AEC4]'
                  }`}
                >
                  {pinInput[idx] ? '●' : ''}
                </div>
              ))}
            </div>

            {pinError && (
              <p className="text-sm sm:text-base font-medium text-[#8A5D1B] bg-[#FFF4DC] border border-[#E5B85C] px-4 py-2 rounded-xl">
                {pinError}
              </p>
            )}

            {/* Tactile Keypad */}
            <div className="grid grid-cols-3 gap-2.5 w-full max-w-xs">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigit(digit)}
                  className="squishy-press min-h-[52px] rounded-2xl bg-[#FFFDF9] hover:bg-[#F5EFE6] border-2 border-[#DFD6C7] text-xl font-bold text-[#2D2A3E] shadow-[0_3px_0_#DFD6C7] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#246A9E]"
                >
                  {digit}
                </button>
              ))}
              <div aria-hidden="true" />
              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="squishy-press min-h-[52px] rounded-2xl bg-[#FFFDF9] hover:bg-[#F5EFE6] border-2 border-[#DFD6C7] text-xl font-bold text-[#2D2A3E] shadow-[0_3px_0_#DFD6C7] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#246A9E]"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Delete last digit"
                className="squishy-press min-h-[52px] rounded-2xl bg-[#FFE4D6] hover:bg-[#FFD8C4] border-2 border-[#F5B08D] text-[#7A351D] flex items-center justify-center shadow-[0_3px_0_#F5B08D] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#246A9E]"
              >
                <Delete className="w-6 h-6" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {savedBanner && (
              <div className="flex items-center gap-2 bg-[#D9F7EA] border-2 border-[#8AD9B8] text-[#1D543D] px-4 py-3 rounded-2xl font-semibold">
                <Check className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{savedBanner}</span>
              </div>
            )}

            {/* 1. Pocket Money Controls & Daddy Bonus */}
            <section className="space-y-4 bg-[#FFFDF9]/95 border-2 border-[#8AD9B8] rounded-3xl p-5">
              <div className="flex items-center gap-2 text-[#1D543D]">
                <Coins className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h3 className="text-lg font-bold text-[#2D2A3E]">
                  Pocket Money &amp; Reward Settings
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#ECF9F2] border border-[#8AD9B8] p-3">
                  <div className="text-xl sm:text-2xl font-bold text-[#154230] tabular-nums">
                    {formatPounds(wallet.balancePence)}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-[#24664B]">
                    Current Balance
                  </div>
                </div>
                <div className="rounded-2xl bg-[#EDF6FF] border border-[#86C7F7] p-3">
                  <div className="text-xl sm:text-2xl font-bold text-[#1D4E75] tabular-nums">
                    {formatPounds(wallet.totalEarnedPence)}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-[#245C8A]">Total Earned</div>
                </div>
                <div className="rounded-2xl bg-[#FFF4DC] border border-[#E5B85C] p-3">
                  <div className="text-xl sm:text-2xl font-bold text-[#6B4E12] tabular-nums">
                    {formatPounds(wallet.totalWithdrawnPence)}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-[#8A5D1B]">
                    Spent w/ Daddy
                  </div>
                </div>
              </div>

              {/* Add Bonus from Daddy */}
              <form
                onSubmit={handleGrantBonus}
                className="rounded-2xl bg-[#FDF8F0] border border-[#E5DDD0] p-4 space-y-3"
              >
                <div className="flex items-center gap-2 font-bold text-[#2D2A3E]">
                  <PlusCircle className="w-5 h-5 text-[#2E8B67]" aria-hidden="true" />
                  <span>Add Bonus Pocket Money from Daddy</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {[50, 100, 200, 500].map((pence) => (
                    <button
                      key={pence}
                      type="button"
                      onClick={() => {
                        playSquishPop(muted);
                        setBonusPence(pence);
                      }}
                      className={`squishy-press min-h-[46px] px-4 rounded-xl border-2 font-bold text-base cursor-pointer ${
                        bonusPence === pence
                          ? 'bg-[#D9F7EA] border-[#2E8B67] text-[#1D543D]'
                          : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
                      }`}
                    >
                      +{formatPounds(pence)}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={bonusNote}
                    onChange={(e) => setBonusNote(e.target.value)}
                    placeholder="Reason (e.g. Great effort on school reading!)"
                    maxLength={60}
                    className="flex-1 min-h-[50px] px-4 rounded-xl bg-[#FFFDF9] border-2 border-[#DFD6C7] text-base text-[#2D2A3E]"
                  />
                  <button
                    type="submit"
                    className="squishy-press min-h-[50px] px-5 rounded-xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-base shadow-[0_3px_0_#1A543D] cursor-pointer"
                  >
                    Add {formatPounds(bonusPence)} Bonus
                  </button>
                </div>
              </form>

              {/* Reward Rate & PIN form */}
              <form
                onSubmit={handleSaveRewardSettings}
                className="rounded-2xl bg-[#FDF8F0] border border-[#E5DDD0] p-4 space-y-3"
              >
                <div className="flex items-center gap-2 font-bold text-[#2D2A3E]">
                  <Settings className="w-5 h-5 text-[#246A9E]" aria-hidden="true" />
                  <span>Rate &amp; Daddy&apos;s PIN</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="reward-minutes"
                      className="block text-sm font-semibold text-[#5F5B74] mb-1"
                    >
                      Minutes per reward
                    </label>
                    <input
                      id="reward-minutes"
                      type="number"
                      min={1}
                      max={60}
                      value={draftMinutes}
                      onChange={(e) => setDraftMinutes(Number(e.target.value))}
                      className="w-full min-h-[50px] px-3 rounded-xl bg-[#FFFDF9] border-2 border-[#DFD6C7] text-base font-bold text-[#2D2A3E]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reward-pounds"
                      className="block text-sm font-semibold text-[#5F5B74] mb-1"
                    >
                      Reward amount (£)
                    </label>
                    <input
                      id="reward-pounds"
                      type="number"
                      step="0.50"
                      min="0.10"
                      max="20"
                      value={draftRewardPounds}
                      onChange={(e) => setDraftRewardPounds(e.target.value)}
                      className="w-full min-h-[50px] px-3 rounded-xl bg-[#FFFDF9] border-2 border-[#DFD6C7] text-base font-bold text-[#2D2A3E]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="parent-pin-edit"
                      className="block text-sm font-semibold text-[#5F5B74] mb-1"
                    >
                      Daddy&apos;s 4-digit PIN
                    </label>
                    <input
                      id="parent-pin-edit"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={draftPin}
                      onChange={(e) => setDraftPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      className="w-full min-h-[50px] px-3 rounded-xl bg-[#FFFDF9] border-2 border-[#DFD6C7] text-base font-bold text-[#2D2A3E] tracking-widest"
                    />
                  </div>
                </div>
                {settingsError && (
                  <p className="text-sm font-semibold text-[#8A5D1B] bg-[#FFF4DC] border border-[#E5B85C] px-3 py-2 rounded-xl">
                    {settingsError}
                  </p>
                )}
                <button
                  type="submit"
                  className="squishy-press min-h-[48px] px-5 rounded-xl bg-[#C7E8FF] hover:bg-[#B2DEFC] border-2 border-[#86C7F7] text-[#1D4E75] font-bold text-base cursor-pointer"
                >
                  Save Reward &amp; PIN Settings
                </button>
              </form>
            </section>

            {/* 2. Nessy-Style Structured Literacy Progress Report */}
            <section className="space-y-3 bg-[#FFFDF9]/95 border-2 border-[#E5DDD0] rounded-3xl p-5">
              <div className="flex items-center gap-2 text-[#246A9E]">
                <Heart className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h3 className="text-lg font-bold text-[#2D2A3E]">
                  Structured Literacy Progress Report
                </h3>
              </div>
              <p className="text-base text-[#5F5B74]">
                Calm, grade-free insight into effort and orthographic mapping (never shown as test
                scores to her).
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="rounded-2xl bg-[#ECF9F2] border border-[#8AD9B8] p-3">
                  <div className="text-2xl font-bold text-[#1D543D] tabular-nums">
                    {totalMinutes} min
                  </div>
                  <div className="text-sm font-semibold text-[#24664B]">Active Time</div>
                </div>
                <div className="rounded-2xl bg-[#EDF6FF] border border-[#86C7F7] p-3">
                  <div className="text-2xl font-bold text-[#1D4E75] tabular-nums">
                    {completedTenMinSessions}
                  </div>
                  <div className="text-sm font-semibold text-[#245C8A]">Rewards Earned</div>
                </div>
                <div className="rounded-2xl bg-[#F3EEFE] border border-[#B59DF0] p-3">
                  <div className="text-2xl font-bold text-[#45327A] tabular-nums">
                    {wordsPracticed}
                  </div>
                  <div className="text-sm font-semibold text-[#594396]">Words Practised</div>
                </div>
                <div className="rounded-2xl bg-[#FFF4DC] border border-[#E5B85C] p-3">
                  <div className="text-2xl font-bold text-[#6B4E12] tabular-nums">
                    {completedSetIds.length} / 12
                  </div>
                  <div className="text-sm font-semibold text-[#8A5D1B]">Targets Practised</div>
                </div>
              </div>

              {(confidenceSnapshot.confident.length > 0 || confidenceSnapshot.growing.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="rounded-2xl bg-[#ECF9F2] border border-[#8AD9B8] p-3.5 space-y-1.5">
                    <div className="text-sm font-bold text-[#1D543D] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      <span>Feeling Confident ({confidenceSnapshot.confident.length})</span>
                    </div>
                    <p className="text-sm text-[#24664B]">
                      {confidenceSnapshot.confident.length > 0
                        ? confidenceSnapshot.confident.join(', ')
                        : 'Words appear here after 2 smooth runs.'}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FFF4DC] border border-[#E5B85C] p-3.5 space-y-1.5">
                    <div className="text-sm font-bold text-[#6B4E12]">
                      Ready for Gentle Review ({confidenceSnapshot.growing.length})
                    </div>
                    <p className="text-sm text-[#8A5D1B]">
                      {confidenceSnapshot.growing.length > 0
                        ? `${confidenceSnapshot.growing.join(', ')} (automatically replayed in lessons)`
                        : 'None right now — steady progress!'}
                    </p>
                  </div>
                </div>
              )}

              <div className="text-sm text-[#5F5B74] pt-1 space-y-1">
                <div>
                  Skills Placement Check:{' '}
                  <strong>{placementCompleted ? 'Completed' : 'Not taken yet'}</strong> · Heart
                  Words: <strong>{masteredHeartWords.length}</strong> · Syllables Divided:{' '}
                  <strong>{masteredSyllableWords.length}</strong>
                </div>
                <div>
                  Sentences Built: <strong>{completedSentences.length}</strong> · Passages Read:{' '}
                  <strong>{storiesRead}</strong> · Pieces Written: <strong>{writingsCreated}</strong>
                </div>
              </div>

              {effortLog.length > 0 && (
                <ul className="space-y-2 pt-2">
                  {effortLog.slice(0, 5).map((entry) => (
                    <li
                      key={entry.id}
                      className="flex flex-wrap items-center justify-between gap-2 text-sm bg-[#FDF8F0] border border-[#E5DDD0] rounded-xl px-4 py-2"
                    >
                      <span className="font-semibold text-[#2D2A3E]">{entry.summary}</span>
                      <span className="text-sm text-[#5F5B74]">{entry.dateLabel}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* 3. 12-Level Cumulative Structured Literacy Targets */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#246A9E]" aria-hidden="true" />
                <h3 className="text-lg font-bold text-[#2D2A3E]">
                  12-Level Structured Literacy Sequence
                </h3>
              </div>
              {renderSetGroup(
                `Stage 1: Foundations (Levels 1–4)`,
                foundationSets,
                'bg-[#EDF6FF] border-[#246A9E] text-[#1D4E75]'
              )}
              {renderSetGroup(
                `Stage 2: Core Spelling Rules & Silent Letters (Levels 5–10)`,
                coreSets,
                'bg-[#D9F7EA] border-[#2E8B67] text-[#1D543D]'
              )}
              {renderSetGroup(
                `Stage 3: Morphology — Prefixes & Suffixes (Levels 11–12)`,
                morphologySets,
                'bg-[#F3EEFE] border-[#5F489E] text-[#45327A]'
              )}
            </section>

            {/* 4. Custom Weekly School Spelling Words */}
            <section className="space-y-3 pt-2 border-t border-[#E6DDD0]">
              <div>
                <h3 className="text-lg font-bold text-[#2D2A3E]">
                  Custom Weekly School Spelling Words (3 to 5 words)
                </h3>
                <p className="text-base text-[#5F5B74]">
                  Match her school spelling homework by entering 3 to 5 words and an optional shared
                  pattern (like ight, oa, or ch).
                </p>
              </div>

              <form onSubmit={handleSaveCustom} className="space-y-4">
                <div>
                  <label
                    htmlFor="custom-pattern-group"
                    className="block text-base font-semibold text-[#2D2A3E] mb-1"
                  >
                    Shared Pattern Group (Optional)
                  </label>
                  <input
                    id="custom-pattern-group"
                    type="text"
                    value={draftGroupPattern}
                    onChange={(e) => setDraftGroupPattern(e.target.value)}
                    placeholder="e.g. oa, ight, ch"
                    maxLength={8}
                    className="w-full sm:w-64 min-h-[54px] px-4 rounded-2xl bg-[#FFFDF9] border-2 border-[#DFD6C7] focus:border-[#246A9E] focus:outline-none text-base font-medium text-[#2D2A3E]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  {draftWords.map((val, idx) => (
                    <div key={idx}>
                      <label htmlFor={`custom-word-${idx}`} className="sr-only">
                        Spelling word {idx + 1}
                      </label>
                      <input
                        id={`custom-word-${idx}`}
                        type="text"
                        value={val}
                        onChange={(e) => {
                          const updated = [...draftWords];
                          updated[idx] = e.target.value;
                          setDraftWords(updated);
                          setFormError(null);
                        }}
                        placeholder={`Word ${idx + 1}`}
                        maxLength={14}
                        className="w-full min-h-[54px] px-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#DFD6C7] focus:border-[#246A9E] focus:outline-none text-base font-medium text-[#2D2A3E]"
                      />
                    </div>
                  ))}
                </div>

                {formError && (
                  <p className="text-base font-medium text-[#8A5D1B] bg-[#FFF4DC] border border-[#E5B85C] px-4 py-2.5 rounded-xl">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="squishy-press min-h-[54px] px-6 py-3 rounded-2xl bg-[#F3EEFE] hover:bg-[#E7DDFC] border-2 border-[#B59DF0] text-[#45327A] font-bold text-base shadow-[0_4px_0_#B59DF0] cursor-pointer"
                >
                  Use Custom School Words
                </button>
              </form>
            </section>

            {/* 5. Read-Aloud Voice */}
            <section className="space-y-3 pt-2 border-t border-[#E6DDD0]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-[#2D2A3E]">Read-Aloud Voice</h3>
                  <p className="text-base text-[#5F5B74]">
                    Calm, clear British voices for spelling lessons and reading passages.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    speakAloud(
                      'Great effort! Look at how carefully you worked through those spelling sounds.'
                    );
                  }}
                  className="squishy-press inline-flex items-center gap-2 min-h-[54px] px-5 rounded-2xl bg-[#C7E8FF] hover:bg-[#B2DEFC] border-2 border-[#86C7F7] text-[#1D4E75] font-bold text-base cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" aria-hidden="true" />
                  <span>Test Voice</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'Kore' as VoiceChoice,
                    title: 'Warm & Gentle (Kore)',
                    desc: 'Soft, calm British teacher pace',
                  },
                  {
                    id: 'Zephyr' as VoiceChoice,
                    title: 'Bright & Clear (Zephyr)',
                    desc: 'Friendly, clear reading voice',
                  },
                ].map((opt) => {
                  const selected = voiceName === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        playSquishPop(muted);
                        onSelectVoice(opt.id);
                        setSavedBanner(`Voice changed to ${opt.title}`);
                      }}
                      className={`squishy-press text-left p-4 min-h-[76px] rounded-2xl border-2 cursor-pointer ${
                        selected
                          ? 'bg-[#D9F7EA] border-[#2E8B67] text-[#1D543D]'
                          : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E] hover:bg-[#F7F1E7]'
                      }`}
                    >
                      <div className="font-bold text-base flex items-center justify-between gap-2">
                        <span>{opt.title}</span>
                        {selected && <Check className="w-5 h-5 shrink-0" aria-hidden="true" />}
                      </div>
                      <div className="text-sm text-[#5F5B74] mt-0.5">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    playSquishPop(muted);
                    onClose();
                  }}
                  className="squishy-press min-h-[56px] px-7 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-base shadow-[0_4px_0_#1A543D] cursor-pointer"
                >
                  Done
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
