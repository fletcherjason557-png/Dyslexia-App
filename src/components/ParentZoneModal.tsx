import React, { useMemo, useState } from 'react';
import { Check, Delete, Gift, Heart, Lock, Sparkles, Unlock, Volume2, X } from 'lucide-react';
import {
  BUILTIN_PHONICS_SETS,
  WordMasteryRecord,
  getWordConfidenceStage,
  sanitizeWord,
  validateCustomWords,
} from '../utils/phonics';
import { playSoftBoing, playSparkleChime, playSquishPop } from '../utils/sound';
import { speakAloud } from '../utils/speech';
import type { EffortLogEntry, ParentMilestoneGoal, VoiceChoice } from '../utils/storage';

interface ParentZoneModalProps {
  activeSetId: string;
  customWords: string[];
  customGroupPattern: string;
  voiceName: VoiceChoice;
  completedSessions: number;
  wordsPracticed: number;
  storiesCreated: number;
  unlockedSquishyCount: number;
  effortLog: EffortLogEntry[];
  wordMastery: Record<string, WordMasteryRecord>;
  masteredHeartWords: string[];
  masteredSyllableWords: string[];
  parentGoal: ParentMilestoneGoal;
  muted: boolean;
  onSelectBuiltinSet: (setId: string) => void;
  onSaveCustomWords: (words: string[], groupPattern: string) => void;
  onSaveParentGoal: (goal: ParentMilestoneGoal) => void;
  onSelectVoice: (voice: VoiceChoice) => void;
  onClose: () => void;
}

const PARENT_PIN = '1234';

export const ParentZoneModal: React.FC<ParentZoneModalProps> = ({
  activeSetId,
  customWords,
  customGroupPattern,
  voiceName,
  completedSessions,
  wordsPracticed,
  storiesCreated,
  unlockedSquishyCount,
  effortLog,
  wordMastery,
  masteredHeartWords,
  masteredSyllableWords,
  parentGoal,
  muted,
  onSelectBuiltinSet,
  onSaveCustomWords,
  onSaveParentGoal,
  onSelectVoice,
  onClose,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinWobble, setPinWobble] = useState(false);

  const [draftWords, setDraftWords] = useState<string[]>(() => {
    const initial = [...customWords];
    while (initial.length < 5) initial.push('');
    return initial.slice(0, 5);
  });
  const [draftGroupPattern, setDraftGroupPattern] = useState<string>(customGroupPattern);
  const [draftGoalLabel, setDraftGoalLabel] = useState<string>(parentGoal.label);
  const [draftGoalSessions, setDraftGoalSessions] = useState<number>(parentGoal.targetSessions);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const foundationSets = useMemo(
    () => BUILTIN_PHONICS_SETS.filter((s) => s.stage === 'foundation'),
    []
  );
  const year34Sets = useMemo(
    () => BUILTIN_PHONICS_SETS.filter((s) => s.stage === 'year34'),
    []
  );

  // Warm, grade-free confidence snapshot for parents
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

  const handleDigit = (digit: string) => {
    if (pinInput.length >= 4) return;
    playSquishPop(muted);
    const next = pinInput + digit;
    setPinInput(next);
    setPinError(null);
    if (next.length === 4) {
      if (next === PARENT_PIN) {
        playSparkleChime(muted);
        setUnlocked(true);
      } else {
        playSoftBoing(muted);
        setPinWobble(true);
        setPinError('That PIN did not match. Try 1234!');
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
        ? `Saved ${validation.words.length} weekly words grouped by "${cleanPattern}"!`
        : `Saved ${validation.words.length} weekly words!`
    );
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLabel = draftGoalLabel.trim() || 'Pick Friday family film night';
    const cleanTarget = Math.min(30, Math.max(1, Number(draftGoalSessions) || 5));
    playSparkleChime(muted);
    onSaveParentGoal({ label: cleanLabel, targetSessions: cleanTarget });
    setSavedBanner(`Saved family reward goal: "${cleanLabel}" (${cleanTarget} sessions)!`);
  };

  const handlePickSet = (setId: string) => {
    playSquishPop(muted);
    onSelectBuiltinSet(setId);
    setFormError(null);
    const setObj = BUILTIN_PHONICS_SETS.find((s) => s.id === setId);
    setSavedBanner(`Switched to "${setObj?.name ?? setId}"!`);
  };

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
              <Lock className="w-7 h-7 text-[#5F489E]" aria-hidden="true" />
            )}
            <h2 className="text-2xl font-bold text-[#2D2A3E]">Parent Zone</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playSquishPop(muted);
              onClose();
            }}
            aria-label="Close Parent Zone"
            className="squishy-press inline-flex items-center justify-center min-h-[56px] min-w-[56px] rounded-2xl bg-[#FFFDF9] border-2 border-[#DFD6C7] text-[#2D2A3E] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        {!unlocked ? (
          <div className="flex flex-col items-center gap-5 py-2 text-center">
            <p className="text-lg text-[#5F5B74]">
              Enter the 4-digit Parent PIN to adjust word sets, set family reward milestones, or view gentle learning insights.
            </p>
            <p className="text-base text-[#7A748E]">Default PIN: 1234</p>

            {/* PIN Dots */}
            <div
              className={`flex items-center gap-4 py-2 ${pinWobble ? 'animate-gentle-wobble' : ''}`}
              aria-label={`Entered ${pinInput.length} of 4 digits`}
            >
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`w-12 h-14 rounded-2xl border-3 flex items-center justify-center text-2xl font-bold ${
                    pinInput[idx]
                      ? 'bg-[#EAE1FD] border-[#B59DF0] text-[#45327A]'
                      : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#B5AEC4]'
                  }`}
                >
                  {pinInput[idx] ? '●' : ''}
                </div>
              ))}
            </div>

            {pinError && (
              <p className="text-base font-medium text-[#8A5D1B] bg-[#FFF4DC] border border-[#E5B85C] px-4 py-2 rounded-xl">
                {pinError}
              </p>
            )}

            {/* Tactile Keypad */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-xs">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigit(digit)}
                  className="squishy-press min-h-[58px] rounded-2xl bg-[#FFFDF9] hover:bg-[#F5EFE6] border-2 border-[#DFD6C7] text-2xl font-bold text-[#2D2A3E] shadow-[0_4px_0_#DFD6C7] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
                >
                  {digit}
                </button>
              ))}
              <div aria-hidden="true" />
              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="squishy-press min-h-[58px] rounded-2xl bg-[#FFFDF9] hover:bg-[#F5EFE6] border-2 border-[#DFD6C7] text-2xl font-bold text-[#2D2A3E] shadow-[0_4px_0_#DFD6C7] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Delete last digit"
                className="squishy-press min-h-[58px] rounded-2xl bg-[#FFE4D6] hover:bg-[#FFD8C4] border-2 border-[#F5B08D] text-[#7A351D] flex items-center justify-center shadow-[0_4px_0_#F5B08D] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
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

            {/* Effort & Confidence Snapshot (NO grades or percentages!) */}
            <section className="space-y-3 bg-[#FFFDF9]/95 border-2 border-[#E5DDD0] rounded-3xl p-5">
              <div className="flex items-center gap-2 text-[#5F489E]">
                <Heart className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h3 className="text-lg font-bold text-[#2D2A3E]">
                  Effort &amp; Pattern Confidence Snapshot
                </h3>
              </div>
              <p className="text-base text-[#5F5B74]">
                Celebrating showing up and steady orthographic mapping (never shown as grades or scores to her).
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="rounded-2xl bg-[#D9F7EA] border border-[#8AD9B8] p-3">
                  <div className="text-2xl font-bold text-[#1D543D] tabular-nums">
                    {completedSessions}
                  </div>
                  <div className="text-sm font-semibold text-[#24664B]">10-Min Sessions</div>
                </div>
                <div className="rounded-2xl bg-[#C7E8FF] border border-[#86C7F7] p-3">
                  <div className="text-2xl font-bold text-[#1D4E75] tabular-nums">
                    {wordsPracticed}
                  </div>
                  <div className="text-sm font-semibold text-[#245C8A]">Words Built</div>
                </div>
                <div className="rounded-2xl bg-[#EAE1FD] border border-[#B59DF0] p-3">
                  <div className="text-2xl font-bold text-[#45327A] tabular-nums">
                    {masteredHeartWords.length + masteredSyllableWords.length}
                  </div>
                  <div className="text-sm font-semibold text-[#594396]">Arcade Wins</div>
                </div>
                <div className="rounded-2xl bg-[#FFE4D6] border border-[#F5B08D] p-3">
                  <div className="text-2xl font-bold text-[#7A351D] tabular-nums">
                    {unlockedSquishyCount} / 12
                  </div>
                  <div className="text-sm font-semibold text-[#8C4327]">Squishies Found</div>
                </div>
              </div>

              {/* Adaptive Word Confidence Insight */}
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
                        : 'Words appear here after 2 smooth runs!'}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FFF4DC] border border-[#E5B85C] p-3.5 space-y-1.5">
                    <div className="text-sm font-bold text-[#6B4E12]">
                      Ready for Gentle Replay ({confidenceSnapshot.growing.length})
                    </div>
                    <p className="text-sm text-[#8A5D1B]">
                      {confidenceSnapshot.growing.length > 0
                        ? `${confidenceSnapshot.growing.join(', ')} (auto-replayed as Review Sparkles!)`
                        : 'None right now — great steady flow!'}
                    </p>
                  </div>
                </div>
              )}

              {effortLog.length > 0 && (
                <ul className="space-y-2 pt-2">
                  {effortLog.slice(0, 5).map((entry) => (
                    <li
                      key={entry.id}
                      className="flex flex-wrap items-center justify-between gap-2 text-sm sm:text-base bg-[#FDF8F0] border border-[#E5DDD0] rounded-xl px-4 py-2"
                    >
                      <span className="font-semibold text-[#2D2A3E]">{entry.summary}</span>
                      <span className="text-sm text-[#5F5B74]">{entry.dateLabel}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="text-sm text-[#5F5B74] pt-1">
                Stories dictated in Magic Scribe: <strong>{storiesCreated}</strong> · Heart Words unlocked:{' '}
                <strong>{masteredHeartWords.length}</strong> · Multi-syllable words sliced:{' '}
                <strong>{masteredSyllableWords.length}</strong>
              </div>
            </section>

            {/* Family Real-World Reward Milestone */}
            <section className="space-y-3 bg-[#FFFDF9]/95 border-2 border-[#E5DDD0] rounded-3xl p-5">
              <div className="flex items-center gap-2 text-[#8A6300]">
                <Gift className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h3 className="text-lg font-bold text-[#2D2A3E]">Family Reward Milestone</h3>
              </div>
              <p className="text-sm sm:text-base text-[#5F5B74]">
                Set a real-world celebration together on the Home screen when she reaches her session goal!
              </p>
              <form onSubmit={handleSaveGoal} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={draftGoalLabel}
                  onChange={(e) => setDraftGoalLabel(e.target.value)}
                  placeholder="e.g. Pick Friday family film night"
                  maxLength={50}
                  className="flex-1 min-h-[52px] px-4 rounded-2xl bg-[#FDF8F0] border-2 border-[#DFD6C7] text-base font-medium text-[#2D2A3E]"
                />
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={draftGoalSessions}
                  onChange={(e) => setDraftGoalSessions(Number(e.target.value))}
                  aria-label="Target number of sessions"
                  className="w-24 min-h-[52px] px-3 rounded-2xl bg-[#FDF8F0] border-2 border-[#DFD6C7] text-base font-bold text-[#2D2A3E]"
                />
                <button
                  type="submit"
                  className="squishy-press min-h-[52px] px-5 rounded-2xl bg-[#FFF0B3] hover:bg-[#FFE794] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-base cursor-pointer"
                >
                  Save Goal
                </button>
              </form>
            </section>

            {/* Built-in Year 3/4 Phonics Sets */}
            <section className="space-y-4">
              <h3 className="text-lg font-bold text-[#2D2A3E]">
                Year 3 &amp; 4 Pattern Sets ({year34Sets.length} sets)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {year34Sets.map((set) => {
                  const isActive = activeSetId === set.id;
                  return (
                    <button
                      key={set.id}
                      type="button"
                      onClick={() => handlePickSet(set.id)}
                      className={`squishy-press text-left p-4 min-h-[84px] rounded-2xl border-2 cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
                        isActive
                          ? 'bg-[#D9F7EA] border-[#2E8B67] text-[#1D543D]'
                          : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E] hover:bg-[#F7F1E7]'
                      }`}
                    >
                      <div className="font-bold text-base flex items-center justify-between gap-2">
                        <span>{set.name}</span>
                        {isActive && <Check className="w-5 h-5 shrink-0" aria-hidden="true" />}
                      </div>
                      <div className="text-sm text-[#5F5B74] mt-1">
                        {set.words.map((w) => w.word).join(', ')}
                      </div>
                    </button>
                  );
                })}
              </div>

              <h3 className="text-lg font-bold text-[#2D2A3E] pt-2">
                Core Foundation Consolidation Sets ({foundationSets.length} sets)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {foundationSets.map((set) => {
                  const isActive = activeSetId === set.id;
                  return (
                    <button
                      key={set.id}
                      type="button"
                      onClick={() => handlePickSet(set.id)}
                      className={`squishy-press text-left p-4 min-h-[84px] rounded-2xl border-2 cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
                        isActive
                          ? 'bg-[#C7E8FF] border-[#246A9E] text-[#1D4E75]'
                          : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E] hover:bg-[#F7F1E7]'
                      }`}
                    >
                      <div className="font-bold text-base flex items-center justify-between gap-2">
                        <span>{set.name}</span>
                        {isActive && <Check className="w-5 h-5 shrink-0" aria-hidden="true" />}
                      </div>
                      <div className="text-sm text-[#5F5B74] mt-1">
                        {set.words.map((w) => w.word).join(', ')}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Custom 3 to 5 Weekly Spelling Words (Grouped by Pattern) */}
            <section className="space-y-3 pt-2 border-t border-[#E6DDD0]">
              <div>
                <h3 className="text-lg font-bold text-[#2D2A3E]">
                  Custom Weekly School Spelling Words (3 to 5 words)
                </h3>
                <p className="text-base text-[#5F5B74]">
                  Enter 3 to 5 school spelling words and an optional shared pattern (like ight, oa, or ch).
                </p>
              </div>

              <form onSubmit={handleSaveCustom} className="space-y-4">
                <div>
                  <label htmlFor="custom-pattern-group" className="block text-base font-semibold text-[#2D2A3E] mb-1">
                    Shared Pattern Group (Optional)
                  </label>
                  <input
                    id="custom-pattern-group"
                    type="text"
                    value={draftGroupPattern}
                    onChange={(e) => setDraftGroupPattern(e.target.value)}
                    placeholder="e.g. oa, ight, ch"
                    maxLength={8}
                    className="w-full sm:w-64 min-h-[56px] px-4 rounded-2xl bg-[#FFFDF9] border-2 border-[#DFD6C7] focus:border-[#5F489E] focus:outline-none text-base font-medium text-[#2D2A3E]"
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
                        className="w-full min-h-[56px] px-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#DFD6C7] focus:border-[#5F489E] focus:outline-none text-base font-medium text-[#2D2A3E]"
                      />
                    </div>
                  ))}
                </div>

                {formError && (
                  <p className="text-base font-medium text-[#8A5D1B] bg-[#FFF4DC] border border-[#E5B85C] px-4 py-2.5 rounded-xl">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    className="squishy-press min-h-[56px] px-6 py-3 rounded-2xl bg-[#EAE1FD] hover:bg-[#DFD2FC] border-2 border-[#B59DF0] text-[#45327A] font-bold text-base shadow-[0_4px_0_#B59DF0] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
                  >
                    Use Custom Words
                  </button>
                </div>
              </form>
            </section>

            {/* Read-Aloud Voice Selection */}
            <section className="space-y-3 pt-2 border-t border-[#E6DDD0]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-[#2D2A3E]">Read-Aloud Voice</h3>
                  <p className="text-base text-[#5F5B74]">
                    Soft, warm, and encouraging female voices for spelling &amp; stories.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    speakAloud('Great effort! Look at how carefully you worked through those sounds.');
                  }}
                  className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 rounded-2xl bg-[#C7E8FF] hover:bg-[#B2DEFC] border-2 border-[#86C7F7] text-[#1D4E75] font-bold text-base cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
                >
                  <Volume2 className="w-5 h-5" aria-hidden="true" />
                  <span>Test Voice</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'Kore' as VoiceChoice, title: 'Warm & Gentle (Kore)', desc: 'Soft, calm British teacher pace' },
                  { id: 'Zephyr' as VoiceChoice, title: 'Bright & Cosy (Zephyr)', desc: 'Friendly, cheerful storybook tone' },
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
                      className={`squishy-press text-left p-4 min-h-[76px] rounded-2xl border-2 cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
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
                  className="squishy-press min-h-[56px] px-7 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-base shadow-[0_4px_0_#1A543D] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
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
