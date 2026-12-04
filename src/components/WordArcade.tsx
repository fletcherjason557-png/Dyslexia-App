import React, { useMemo, useState } from 'react';
import { ArrowRight, Heart, Lightbulb, Repeat, Scissors, Sparkles, Star } from 'lucide-react';
import {
  HEART_WORDS,
  SYLLABLE_WORDS,
  WORD_CHAINS,
  getSyllableSplitIndices,
} from '../utils/literacyGames';
import { shuffleArray } from '../utils/phonics';
import type { SquishyFinish } from '../utils/squishies';
import { playSoftBoing, playSparkleChime, playSquishPop } from '../utils/sound';
import { speakAloud } from '../utils/speech';
import { ReadAloudButton } from './ReadAloudButton';
import { ConfettiBurst } from './ConfettiBurst';
import { SquishyChecklist } from './SquishyChecklist';
import { BuddyMood, SquishyBuddy } from './SquishyBuddy';

export type ArcadeGameTab = 'syllables' | 'chains' | 'hearts';

interface WordArcadeProps {
  initialTab?: ArcadeGameTab;
  buddyId: string;
  buddyFriendship: number;
  buddyAccessoryId?: string | null;
  buddyFinish?: SquishyFinish;
  masteredHeartWords: string[];
  masteredSyllableWords: string[];
  muted: boolean;
  onEarnArcadeReward: (params: {
    stars: number;
    game: ArcadeGameTab;
    word: string;
  }) => void;
  onFinishArcadeRound: (practicedWords: string[], headline: string, summary: string) => void;
}

const ROUND_TARGET = 4;

export const WordArcade: React.FC<WordArcadeProps> = ({
  initialTab = 'syllables',
  buddyId,
  buddyFriendship,
  buddyAccessoryId,
  buddyFinish,
  masteredHeartWords,
  masteredSyllableWords,
  muted,
  onEarnArcadeReward,
  onFinishArcadeRound,
}) => {
  const [tab, setTab] = useState<ArcadeGameTab>(initialTab);
  const [buddyMood, setBuddyMood] = useState<BuddyMood>('idle');
  const [buddyMessage, setBuddyMessage] = useState(
    'Pick a word game! Every puzzle earns Honmoon Stars and helps your brain decode like a pro.'
  );

  // --- 1. BEAT SLICER (SYLLABLES) STATE ---
  const syllableRound = useMemo(() => {
    const unmastered = SYLLABLE_WORDS.filter((w) => !masteredSyllableWords.includes(w.word));
    const pool = unmastered.length >= ROUND_TARGET ? unmastered : SYLLABLE_WORDS;
    return shuffleArray(pool).slice(0, ROUND_TARGET);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [sylIdx, setSylIdx] = useState(0);
  const [foundSplits, setFoundSplits] = useState<number[]>([]);
  const [wobbleSplit, setWobbleSplit] = useState<number | null>(null);
  const [sylHintSplit, setSylHintSplit] = useState<number | null>(null);
  const [sylSolved, setSylSolved] = useState(false);

  const currentSyl = syllableRound[sylIdx] ?? SYLLABLE_WORDS[0];
  const expectedSplits = useMemo(
    () => getSyllableSplitIndices(currentSyl.syllables),
    [currentSyl]
  );

  const handleSliceTap = (boundaryIdx: number) => {
    if (sylSolved || foundSplits.includes(boundaryIdx)) return;
    if (expectedSplits.includes(boundaryIdx)) {
      const next = [...foundSplits, boundaryIdx].sort((a, b) => a - b);
      setFoundSplits(next);
      setSylHintSplit(null);
      if (next.length === expectedSplits.length) {
        playSparkleChime(muted);
        setSylSolved(true);
        setBuddyMood('cheer');
        setBuddyMessage(
          `On beat! ${currentSyl.syllables.join(' - ')} makes "${currentSyl.word}"! +6 Honmoon Stars!`
        );
        speakAloud(`${currentSyl.syllables.join(', ')}. ${currentSyl.word}!`, 0.78);
        onEarnArcadeReward({ stars: 6, game: 'syllables', word: currentSyl.word });
      } else {
        playSquishPop(muted);
        setBuddyMood('cheer');
        setBuddyMessage('Nice slice! Can you find one more syllable beat?');
      }
    } else {
      playSoftBoing(muted);
      setWobbleSplit(boundaryIdx);
      setBuddyMood('encourage');
      setBuddyMessage('Clap the beats of the word slowly, or tap Hint to see a glowing scissor line!');
      window.setTimeout(() => setWobbleSplit((p) => (p === boundaryIdx ? null : p)), 450);
    }
  };

  const handleSyllableHint = () => {
    playSquishPop(muted);
    const missing = expectedSplits.find((idx) => !foundSplits.includes(idx)) ?? null;
    setSylHintSplit(missing);
    speakAloud(currentSyl.syllables.join(' ... '), 0.72);
  };

  const handleNextSyllable = () => {
    playSquishPop(muted);
    if (sylIdx + 1 >= syllableRound.length) {
      onFinishArcadeRound(
        syllableRound.map((s) => s.word),
        'You sliced all 4 multi-syllable words on beat!',
        `Completed Beat Slicer (${syllableRound.map((s) => s.word).join(', ')})`
      );
      return;
    }
    setSylIdx((i) => i + 1);
    setFoundSplits([]);
    setSylHintSplit(null);
    setSylSolved(false);
    setBuddyMood('idle');
    setBuddyMessage('Tap Hear Word, clap the rhythm beats, and slice the word bar!');
  };

  // --- 2. WORD CHAINS (SOUND SWAP) STATE ---
  const [chainPackIdx, setChainPackIdx] = useState(0);
  const currentPack = WORD_CHAINS[chainPackIdx % WORD_CHAINS.length];
  const [chainStepIdx, setChainStepIdx] = useState(0);
  const [chainWonStep, setChainWonStep] = useState(false);
  const [wobbleChainOpt, setWobbleChainOpt] = useState<string | null>(null);
  const [chainBuiltWords, setChainBuiltWords] = useState<string[]>([WORD_CHAINS[0].startWord]);

  const currentChainStep = currentPack.steps[chainStepIdx];
  const chainOptions = useMemo(
    () => (currentChainStep ? shuffleArray([...currentChainStep.options]) : []),
    [currentChainStep]
  );

  const selectChainPack = (idx: number) => {
    playSquishPop(muted);
    const pack = WORD_CHAINS[idx];
    setChainPackIdx(idx);
    setChainStepIdx(0);
    setChainWonStep(false);
    setChainBuiltWords([pack.startWord]);
    setBuddyMood('idle');
    setBuddyMessage(`Starting from "${pack.startWord}" — swap one sound tile to climb the word ladder!`);
    speakAloud(`Start with ${pack.startWord}. ${pack.steps[0].clue}`, 0.78);
  };

  const handleChainOptionTap = (opt: string) => {
    if (!currentChainStep || chainWonStep) return;
    if (opt === currentChainStep.swapTarget) {
      playSparkleChime(muted);
      setChainWonStep(true);
      const updatedChain = [...chainBuiltWords, currentChainStep.word];
      setChainBuiltWords(updatedChain);
      setBuddyMood('cheer');
      setBuddyMessage(`Boom! You transformed it into "${currentChainStep.word}"! +5 Honmoon Stars!`);
      speakAloud(currentChainStep.word, 0.76);
      onEarnArcadeReward({ stars: 5, game: 'chains', word: currentChainStep.word });
    } else {
      playSoftBoing(muted);
      setWobbleChainOpt(opt);
      setBuddyMood('encourage');
      setBuddyMessage(`Good try! Listen to the clue again for "${currentChainStep.word}".`);
      window.setTimeout(() => setWobbleChainOpt((p) => (p === opt ? null : p)), 450);
    }
  };

  const handleNextChainStep = () => {
    playSquishPop(muted);
    if (chainStepIdx + 1 >= currentPack.steps.length) {
      onFinishArcadeRound(
        chainBuiltWords.slice(0, 5),
        `You climbed the whole ${currentPack.title}!`,
        `Completed Sound Swap: ${currentPack.title}`
      );
      return;
    }
    const nextStep = currentPack.steps[chainStepIdx + 1];
    setChainStepIdx((i) => i + 1);
    setChainWonStep(false);
    setBuddyMood('idle');
    setBuddyMessage(nextStep.clue);
    speakAloud(nextStep.clue, 0.78);
  };

  // --- 3. HEART WORD VAULT STATE ---
  const heartRound = useMemo(() => {
    const unmastered = HEART_WORDS.filter((w) => !masteredHeartWords.includes(w.word));
    const pool = unmastered.length >= ROUND_TARGET ? unmastered : HEART_WORDS;
    return shuffleArray(pool).slice(0, ROUND_TARGET);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [heartIdx, setHeartIdx] = useState(0);
  const [heartPhase, setHeartPhase] = useState<'discover' | 'unlock' | 'celebrate'>('discover');
  const [wobbleHeartOpt, setWobbleHeartOpt] = useState<string | null>(null);

  const currentHeart = heartRound[heartIdx] ?? HEART_WORDS[0];
  const primaryHeartPart = useMemo(
    () => currentHeart.parts.find((p) => p.isHeart)?.text ?? currentHeart.parts[0].text,
    [currentHeart]
  );
  const heartOptions = useMemo(
    () => shuffleArray([primaryHeartPart, ...currentHeart.distractorHeartParts]),
    [primaryHeartPart, currentHeart]
  );

  const handleHeartOptionTap = (opt: string) => {
    if (heartPhase !== 'unlock') return;
    if (opt === primaryHeartPart) {
      playSparkleChime(muted);
      setHeartPhase('celebrate');
      setBuddyMood('cheer');
      setBuddyMessage(`Vault unlocked! You tucked "${primaryHeartPart}" in your heart for "${currentHeart.word}"! +6 Honmoon Stars!`);
      speakAloud(`${currentHeart.word}. ${currentHeart.sentence}`, 0.78);
      onEarnArcadeReward({ stars: 6, game: 'hearts', word: currentHeart.word });
    } else {
      playSoftBoing(muted);
      setWobbleHeartOpt(opt);
      setBuddyMood('encourage');
      setBuddyMessage(currentHeart.heartTip);
      window.setTimeout(() => setWobbleHeartOpt((p) => (p === opt ? null : p)), 450);
    }
  };

  const handleNextHeart = () => {
    playSquishPop(muted);
    if (heartIdx + 1 >= heartRound.length) {
      onFinishArcadeRound(
        heartRound.map((h) => h.word),
        'You unlocked 4 Tricky Heart Words!',
        `Mastered Heart Words: ${heartRound.map((h) => h.word).join(', ')}`
      );
      return;
    }
    setHeartIdx((i) => i + 1);
    setHeartPhase('discover');
    setBuddyMood('idle');
    setBuddyMessage('Spot the pink Heart Part that plays by its own sneaky rule!');
  };

  const switchTab = (next: ArcadeGameTab) => {
    playSquishPop(muted);
    setTab(next);
    setBuddyMood('idle');
    if (next === 'syllables') {
      setBuddyMessage('Beat Slicer! Tap between the letters to split long words into rhythmic beats.');
    } else if (next === 'chains') {
      setBuddyMessage('Sound Swap! Change just one sound tile to climb from one word to the next.');
    } else {
      setBuddyMessage('Heart Word Vault! Some words have a sneaky part we learn by heart—let us unlock them!');
    }
  };

  return (
    <div className="relative py-4 flex flex-col items-center gap-5">
      <ConfettiBurst active={sylSolved || chainWonStep || heartPhase === 'celebrate'} />

      {/* 3-Game Arcade Mode Switcher */}
      <div
        role="tablist"
        aria-label="Word Arcade Games"
        className="w-full max-w-3xl grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'syllables'}
          onClick={() => switchTab('syllables')}
          className={`squishy-press inline-flex items-center justify-center gap-2.5 min-h-[60px] px-4 rounded-2xl border-2 font-bold text-base sm:text-lg cursor-pointer ${
            tab === 'syllables'
              ? 'bg-[#D9F7EA] border-[#52B788] text-[#1D543D] shadow-[0_5px_0_#52B788]'
              : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
          }`}
        >
          <Scissors className="w-5 h-5" aria-hidden="true" />
          <span>Beat Slicer</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'chains'}
          onClick={() => switchTab('chains')}
          className={`squishy-press inline-flex items-center justify-center gap-2.5 min-h-[60px] px-4 rounded-2xl border-2 font-bold text-base sm:text-lg cursor-pointer ${
            tab === 'chains'
              ? 'bg-[#C7E8FF] border-[#6AB7F0] text-[#1D4E75] shadow-[0_5px_0_#6AB7F0]'
              : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
          }`}
        >
          <Repeat className="w-5 h-5" aria-hidden="true" />
          <span>Sound Swap</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'hearts'}
          onClick={() => switchTab('hearts')}
          className={`squishy-press inline-flex items-center justify-center gap-2.5 min-h-[60px] px-4 rounded-2xl border-2 font-bold text-base sm:text-lg cursor-pointer ${
            tab === 'hearts'
              ? 'bg-[#FFD8E6] border-[#E57399] text-[#802344] shadow-[0_5px_0_#E57399]'
              : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
          }`}
        >
          <Heart className="w-5 h-5" aria-hidden="true" />
          <span>Heart Words</span>
        </button>
      </div>

      {/* Live Idol Buddy */}
      <SquishyBuddy
        buddyId={buddyId}
        friendshipPoints={buddyFriendship}
        accessoryId={buddyAccessoryId}
        finish={buddyFinish}
        mood={buddyMood}
        message={buddyMessage}
        muted={muted}
      />

      {/* ===================== GAME 1: BEAT SLICER (SYLLABLES) ===================== */}
      {tab === 'syllables' && (
        <section className="w-full max-w-3xl flex flex-col items-center gap-5">
          <SquishyChecklist
            total={syllableRound.length}
            completedCount={sylSolved ? sylIdx + 1 : sylIdx}
            currentIndex={sylIdx}
            label="Beat Slicer Progress"
          />

          <div className="w-full bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#E8DFD1] space-y-6 text-left">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl" aria-hidden="true">
                  {currentSyl.emoji}
                </span>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2D2A3E]">
                    Tap between letters to slice into {currentSyl.syllables.length} beats!
                  </h2>
                  <p className="text-base text-[#5F5B74]">&ldquo;{currentSyl.sentence}&rdquo;</p>
                </div>
              </div>
              <ReadAloudButton
                textToSpeak={currentSyl.word}
                label="Hear Word"
                variant="primary"
                rate={0.72}
              />
            </div>

            {/* Interactive Sliceable Rhythm Word Bar */}
            {!sylSolved ? (
              <div className="py-6 flex flex-wrap items-center justify-center gap-y-4">
                {currentSyl.word.split('').map((ch, idx) => {
                  const isLast = idx === currentSyl.word.length - 1;
                  const boundaryIdx = idx + 1;
                  const isSliced = foundSplits.includes(boundaryIdx);
                  const isWobbling = wobbleSplit === boundaryIdx;
                  const isHint = sylHintSplit === boundaryIdx;
                  const isLongWord = currentSyl.word.length >= 8;

                  return (
                    <React.Fragment key={idx}>
                      <span
                        className={`inline-flex items-center justify-center font-bold dyslexia-word select-none rounded-2xl ${
                          isLongWord
                            ? 'min-w-[34px] sm:min-w-[42px] h-[58px] sm:h-[66px] text-2xl sm:text-4xl'
                            : 'min-w-[44px] sm:min-w-[54px] h-[68px] sm:h-[76px] text-3xl sm:text-5xl'
                        } ${
                          isSliced
                            ? 'bg-[#D9F7EA] text-[#1D543D]'
                            : 'bg-[#EDF6FF] text-[#1D4E75]'
                        }`}
                      >
                        {ch}
                      </span>

                      {!isLast && (
                        <button
                          type="button"
                          onClick={() => handleSliceTap(boundaryIdx)}
                          aria-label={`Slice between ${ch} and ${currentSyl.word[idx + 1]}`}
                          className={`squishy-press rounded-xl flex items-center justify-center cursor-pointer transition-all focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
                            isLongWord
                              ? 'mx-0.5 w-6 sm:w-7 h-[58px] sm:h-[66px]'
                              : 'mx-0.5 sm:mx-1 w-7 sm:w-9 h-[68px] sm:h-[76px]'
                          } ${
                            isSliced
                              ? 'bg-[#2E8B67] text-white w-8 sm:w-9 mx-1.5 shadow-sm'
                              : isHint
                              ? 'bg-[#FFF0B3] border-2 border-[#E5B85C] text-[#6B4E12] animate-hint-pulse'
                              : isWobbling
                              ? 'bg-[#FFE4D6] text-[#8A5D1B] animate-gentle-wobble'
                              : 'bg-transparent hover:bg-[#EAE1FD]/80 border-2 border-dashed border-[#DFD6C7] text-[#8E87A3]'
                          }`}
                        >
                          <Scissors className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                        </button>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            ) : (
              /* Sliced Syllables Celebration View */
              <div className="py-5 flex flex-col items-center gap-5 animate-squish-pop">
                <div className="flex flex-wrap items-center justify-center gap-4">
                  {currentSyl.syllables.map((part, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => {
                        playSquishPop(muted);
                        speakAloud(part, 0.72);
                      }}
                      className="squishy-press min-h-[72px] px-6 py-3 rounded-3xl bg-[#D9F7EA] border-3 border-[#52B788] text-[#1D543D] text-3xl sm:text-4xl font-bold dyslexia-word shadow-[0_6px_0_#52B788] cursor-pointer"
                    >
                      {part}
                    </button>
                  ))}
                </div>
                <p className="text-base font-semibold text-[#207251]">
                  Tap any beat slice to hear that syllable again!
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EFE7DA]">
              {!sylSolved ? (
                <button
                  type="button"
                  onClick={handleSyllableHint}
                  className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 rounded-2xl bg-[#FFF0B3] hover:bg-[#FFE794] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-base shadow-[0_4px_0_#E5B85C] cursor-pointer"
                >
                  <Lightbulb className="w-5 h-5" aria-hidden="true" />
                  <span>Clap &amp; Hint</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFF4DC] border border-[#E5B85C] text-[#6B4E12] font-bold">
                  <Star className="w-5 h-5 fill-[#F5B82E] text-[#C98A0C]" aria-hidden="true" />
                  <span>+6 Honmoon Stars!</span>
                </span>
              )}

              {sylSolved && (
                <button
                  type="button"
                  onClick={handleNextSyllable}
                  className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
                >
                  <span>
                    {sylIdx + 1 >= syllableRound.length ? 'Open Mystery Box!' : 'Next Word'}
                  </span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ===================== GAME 2: SOUND SWAP (WORD CHAINS) ===================== */}
      {tab === 'chains' && currentChainStep && (
        <section className="w-full max-w-3xl flex flex-col items-center gap-5">
          {/* Chain Pack Selector */}
          <div className="w-full flex flex-wrap items-center justify-center gap-2">
            {WORD_CHAINS.map((pack, idx) => (
              <button
                key={pack.id}
                type="button"
                onClick={() => selectChainPack(idx)}
                className={`squishy-press min-h-[48px] px-4 rounded-2xl border-2 text-sm sm:text-base font-bold cursor-pointer ${
                  idx === chainPackIdx
                    ? 'bg-[#EAE1FD] border-[#7E63C9] text-[#3E2C73]'
                    : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#5F5B74]'
                }`}
              >
                {pack.startEmoji} {pack.title}
              </button>
            ))}
          </div>

          <SquishyChecklist
            total={currentPack.steps.length}
            completedCount={chainWonStep ? chainStepIdx + 1 : chainStepIdx}
            currentIndex={chainStepIdx}
            label="Word Ladder Progress"
          />

          <div className="w-full bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#E8DFD1] space-y-6 text-left">
            {/* Growing Word Ladder Breadcrumb */}
            <div className="flex flex-wrap items-center gap-2">
              {chainBuiltWords.map((w, idx) => (
                <React.Fragment key={`${w}-${idx}`}>
                  <span className="px-3.5 py-1.5 rounded-2xl bg-[#D9F7EA] border border-[#8AD9B8] text-[#1D543D] font-bold text-lg dyslexia-word">
                    {w}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#8E87A3]" aria-hidden="true" />
                </React.Fragment>
              ))}
              {!chainWonStep && (
                <span className="px-3.5 py-1.5 rounded-2xl bg-[#FFF4DC] border-2 border-dashed border-[#E5B85C] text-[#6B4E12] font-bold text-lg">
                  {currentChainStep.emoji} ???
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="text-4xl" aria-hidden="true">
                  {currentChainStep.emoji}
                </span>
                <p className="text-lg sm:text-xl font-bold text-[#2D2A3E] leading-relaxed">
                  {currentChainStep.clue}
                </p>
              </div>
              <ReadAloudButton
                textToSpeak={currentChainStep.clue}
                label="Hear Clue"
                variant="primary"
                rate={0.78}
              />
            </div>

            {/* Word Frame with Swap Slot */}
            <div className="bg-[#FDF8F0] border-2 border-[#E5DDD0] rounded-3xl py-7 px-4 text-center">
              <div className="dyslexia-word text-4xl sm:text-6xl font-bold text-[#2D2A3E] flex items-center justify-center flex-wrap gap-1">
                {currentChainStep.before && <span>{currentChainStep.before}</span>}
                {chainWonStep ? (
                  <span className="px-4 py-1 mx-1 rounded-2xl bg-[#D9F7EA] border-2 border-[#52B788] text-[#1D543D] animate-squish-pop">
                    {currentChainStep.swapTarget}
                  </span>
                ) : (
                  <span className="min-w-[84px] px-4 py-1 mx-1 rounded-2xl bg-[#FFF4DC] border-3 border-dashed border-[#E5B85C] text-[#A1761D]">
                    ?
                  </span>
                )}
                {currentChainStep.after && <span>{currentChainStep.after}</span>}
              </div>
            </div>

            {!chainWonStep ? (
              <div className="grid grid-cols-3 gap-4">
                {chainOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleChainOptionTap(opt)}
                    className={`squishy-press min-h-[88px] rounded-3xl border-3 bg-[#C7E8FF] border-[#6AB7F0] text-[#1D4E75] shadow-[0_6px_0_#6AB7F0] text-3xl sm:text-4xl font-bold dyslexia-word cursor-pointer ${
                      wobbleChainOpt === opt ? 'animate-gentle-wobble opacity-80' : ''
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4 bg-[#D9F7EA] border-2 border-[#8AD9B8] rounded-3xl p-5 animate-squish-pop">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-6 h-6 text-[#1D543D]" aria-hidden="true" />
                  <span className="text-xl font-bold text-[#1D543D]">
                    You swapped into &ldquo;{currentChainStep.word}&rdquo;! (+5 Stars)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleNextChainStep}
                  className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
                >
                  <span>
                    {chainStepIdx + 1 >= currentPack.steps.length
                      ? 'Open Mystery Box!'
                      : 'Next Swap'}
                  </span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ===================== GAME 3: HEART WORD VAULT ===================== */}
      {tab === 'hearts' && (
        <section className="w-full max-w-3xl flex flex-col items-center gap-5">
          <SquishyChecklist
            total={heartRound.length}
            completedCount={heartPhase === 'celebrate' ? heartIdx + 1 : heartIdx}
            currentIndex={heartIdx}
            label="Heart Word Vault Progress"
          />

          <div className="w-full bg-[#FFFDF9] border-3 border-[#F5B0C8] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#F5B0C8] space-y-6 text-left">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl" aria-hidden="true">
                  {currentHeart.emoji}
                </span>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#802344]">
                    {heartPhase === 'discover'
                      ? 'Step 1: Spot the Heart Part!'
                      : heartPhase === 'unlock'
                      ? 'Step 2: Snap the Heart Part to Unlock the Vault!'
                      : `Heart Word Unlocked: "${currentHeart.word}"!`}
                  </h2>
                  <p className="text-base text-[#5F5B74]">&ldquo;{currentHeart.sentence}&rdquo;</p>
                </div>
              </div>
              <ReadAloudButton
                textToSpeak={`${currentHeart.word}. ${currentHeart.heartTip}`}
                label="Hear Tip"
                variant="primary"
                rate={0.76}
              />
            </div>

            {/* Phase 1: Discover the Heart Part */}
            {heartPhase === 'discover' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-center gap-2 py-4">
                  {currentHeart.parts.map((part, pIdx) => (
                    <div
                      key={pIdx}
                      className={`relative flex flex-col items-center justify-center min-w-[54px] px-4 py-3 rounded-2xl border-3 text-3xl sm:text-5xl font-bold dyslexia-word ${
                        part.isHeart
                          ? 'bg-[#FFD8E6] border-[#E57399] text-[#802344] shadow-[0_5px_0_#E57399]'
                          : 'bg-[#EDF6FF] border-[#96C7F2] text-[#1D4E75]'
                      }`}
                    >
                      {part.isHeart && (
                        <Heart
                          className="w-5 h-5 fill-[#E55381] text-[#802344] mb-1"
                          aria-label="Heart part to remember by heart"
                        />
                      )}
                      <span>{part.text}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-[#FFF4DC] border-2 border-[#E5B85C] rounded-3xl p-5 text-lg font-semibold text-[#6B4E12]">
                  💡 Memory Trick: {currentHeart.heartTip}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      playSquishPop(muted);
                      setHeartPhase('unlock');
                      setBuddyMessage(
                        `Now pick the missing Heart Part to unlock "${currentHeart.word}"!`
                      );
                    }}
                    className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 rounded-2xl bg-[#D15E85] hover:bg-[#B8496E] text-white font-bold text-lg shadow-[0_5px_0_#802344] cursor-pointer"
                  >
                    <span>I Spotted It! Unlock Vault</span>
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* Phase 2: Snap the Heart Part */}
            {heartPhase === 'unlock' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-center gap-2 py-4">
                  {currentHeart.parts.map((part, pIdx) => {
                    const isPrimaryBlank = part.isHeart && part.text === primaryHeartPart;
                    return (
                      <div
                        key={pIdx}
                        className={`flex flex-col items-center justify-center min-w-[54px] px-4 py-3 rounded-2xl border-3 text-3xl sm:text-5xl font-bold dyslexia-word ${
                          isPrimaryBlank
                            ? 'min-w-[100px] bg-[#FFD8E6] border-dashed border-[#E57399] text-[#802344]'
                            : 'bg-[#EDF6FF] border-[#96C7F2] text-[#1D4E75]'
                        }`}
                      >
                        {isPrimaryBlank ? (
                          <span className="inline-flex items-center gap-1">
                            <Heart className="w-6 h-6 fill-[#E55381] text-[#802344]" aria-hidden="true" />
                            <span>?</span>
                          </span>
                        ) : (
                          <span>{part.text}</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {heartOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleHeartOptionTap(opt)}
                      className={`squishy-press min-h-[88px] rounded-3xl border-3 bg-[#FFD8E6] border-[#E57399] text-[#802344] shadow-[0_6px_0_#E57399] text-3xl sm:text-4xl font-bold dyslexia-word cursor-pointer ${
                        wobbleHeartOpt === opt ? 'animate-gentle-wobble opacity-80' : ''
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Phase 3: Celebrate */}
            {heartPhase === 'celebrate' && (
              <div className="flex flex-wrap items-center justify-between gap-4 bg-[#D9F7EA] border-2 border-[#8AD9B8] rounded-3xl p-6 animate-squish-pop">
                <div className="space-y-1">
                  <div className="text-2xl font-bold text-[#1D543D] flex items-center gap-2">
                    <Heart className="w-6 h-6 fill-[#E55381] text-[#802344]" aria-hidden="true" />
                    <span>{currentHeart.word} — Saved in Your Heart Vault! (+6 Stars)</span>
                  </div>
                  <p className="text-base text-[#207251]">{currentHeart.heartTip}</p>
                </div>

                <button
                  type="button"
                  onClick={handleNextHeart}
                  className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
                >
                  <span>
                    {heartIdx + 1 >= heartRound.length ? 'Open Mystery Box!' : 'Next Heart Word'}
                  </span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
