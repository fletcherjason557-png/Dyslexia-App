import React, { useMemo, useState } from 'react';
import {
  AlignLeft,
  ArrowRight,
  Check,
  Heart,
  Lightbulb,
  Repeat,
  RotateCcw,
  Scissors,
  Sparkles,
} from 'lucide-react';
import {
  HEART_WORDS,
  SENTENCE_BUILDERS,
  SYLLABLE_WORDS,
  WORD_CHAINS,
  getSyllableSplitIndices,
} from '../utils/literacyGames';
import { shuffleArray } from '../utils/phonics';
import { playSoftBoing, playSparkleChime, playSquishPop } from '../utils/sound';
import { speakAloud } from '../utils/speech';
import { ReadAloudButton } from './ReadAloudButton';
import { ConfettiBurst } from './ConfettiBurst';
import { SquishyChecklist } from './SquishyChecklist';

export type WordSkillTab = 'syllables' | 'chains' | 'hearts' | 'sentences';

interface WordSkillsLabProps {
  initialTab?: WordSkillTab;
  masteredHeartWords: string[];
  masteredSyllableWords: string[];
  completedSentences: string[];
  muted: boolean;
  onRecordSkillWin: (params: { game: WordSkillTab; item: string }) => void;
}

const ROUND_TARGET = 4;

export const WordArcade: React.FC<WordSkillsLabProps> = ({
  initialTab = 'syllables',
  masteredHeartWords,
  masteredSyllableWords,
  completedSentences,
  muted,
  onRecordSkillWin,
}) => {
  const [tab, setTab] = useState<WordSkillTab>(initialTab);

  // --- 1. SYLLABLE DIVISION ---
  const [sylRoundSeed, setSylRoundSeed] = useState(1);
  const syllableRound = useMemo(() => {
    const unmastered = SYLLABLE_WORDS.filter((w) => !masteredSyllableWords.includes(w.word));
    const pool = unmastered.length >= ROUND_TARGET ? unmastered : SYLLABLE_WORDS;
    return shuffleArray(pool).slice(0, ROUND_TARGET);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sylRoundSeed]);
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
        speakAloud(`${currentSyl.syllables.join(', ')}. ${currentSyl.word}!`, 0.78);
        onRecordSkillWin({ game: 'syllables', item: currentSyl.word });
      } else {
        playSquishPop(muted);
      }
    } else {
      playSoftBoing(muted);
      setWobbleSplit(boundaryIdx);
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
      setSylRoundSeed((s) => s + 1);
      setSylIdx(0);
    } else {
      setSylIdx((i) => i + 1);
    }
    setFoundSplits([]);
    setSylHintSplit(null);
    setSylSolved(false);
  };

  // --- 2. PHONEMIC WORD CHAINS (SOUND SWAP) ---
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
    speakAloud(`Start with ${pack.startWord}. ${pack.steps[0].clue}`, 0.78);
  };

  const handleChainOptionTap = (opt: string) => {
    if (!currentChainStep || chainWonStep) return;
    if (opt === currentChainStep.swapTarget) {
      playSparkleChime(muted);
      setChainWonStep(true);
      setChainBuiltWords((prev) => [...prev, currentChainStep.word]);
      speakAloud(currentChainStep.word, 0.76);
      onRecordSkillWin({ game: 'chains', item: currentChainStep.word });
    } else {
      playSoftBoing(muted);
      setWobbleChainOpt(opt);
      window.setTimeout(() => setWobbleChainOpt((p) => (p === opt ? null : p)), 450);
    }
  };

  const handleNextChainStep = () => {
    playSquishPop(muted);
    if (chainStepIdx + 1 >= currentPack.steps.length) {
      selectChainPack((chainPackIdx + 1) % WORD_CHAINS.length);
      return;
    }
    const nextStep = currentPack.steps[chainStepIdx + 1];
    setChainStepIdx((i) => i + 1);
    setChainWonStep(false);
    speakAloud(nextStep.clue, 0.78);
  };

  // --- 3. HEART WORDS (EXCEPTION WORDS + MNEMONICS) ---
  const [heartRoundSeed, setHeartRoundSeed] = useState(1);
  const heartRound = useMemo(() => {
    const unmastered = HEART_WORDS.filter((w) => !masteredHeartWords.includes(w.word));
    const pool = unmastered.length >= ROUND_TARGET ? unmastered : HEART_WORDS;
    return shuffleArray(pool).slice(0, ROUND_TARGET);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heartRoundSeed]);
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
      speakAloud(`${currentHeart.word}. ${currentHeart.sentence}`, 0.78);
      onRecordSkillWin({ game: 'hearts', item: currentHeart.word });
    } else {
      playSoftBoing(muted);
      setWobbleHeartOpt(opt);
      window.setTimeout(() => setWobbleHeartOpt((p) => (p === opt ? null : p)), 450);
    }
  };

  const handleNextHeart = () => {
    playSquishPop(muted);
    if (heartIdx + 1 >= heartRound.length) {
      setHeartRoundSeed((s) => s + 1);
      setHeartIdx(0);
    } else {
      setHeartIdx((i) => i + 1);
    }
    setHeartPhase('discover');
  };

  // --- 4. SENTENCE BUILDER (NESSY WRITING BEACH STYLE) ---
  const [sentenceIdx, setSentenceIdx] = useState(() => {
    const nextIdx = SENTENCE_BUILDERS.findIndex((s) => !completedSentences.includes(s.id));
    return nextIdx >= 0 ? nextIdx : 0;
  });
  const currentSentence = SENTENCE_BUILDERS[sentenceIdx % SENTENCE_BUILDERS.length];
  const scrambledSentenceChunks = useMemo(
    () => shuffleArray(currentSentence.chunks.map((text, idx) => ({ id: `${idx}-${text}`, text }))),
    [currentSentence]
  );
  const [placedChunkIds, setPlacedChunkIds] = useState<string[]>([]);
  const [wobbleChunkId, setWobbleChunkId] = useState<string | null>(null);
  const [sentenceHintVisible, setSentenceHintVisible] = useState(false);
  const [sentenceSolved, setSentenceSolved] = useState(false);

  const handleSentenceChunkTap = (chunk: { id: string; text: string }) => {
    if (sentenceSolved || placedChunkIds.includes(chunk.id)) return;
    const expectedText = currentSentence.chunks[placedChunkIds.length];
    if (chunk.text === expectedText) {
      const next = [...placedChunkIds, chunk.id];
      setPlacedChunkIds(next);
      if (next.length === currentSentence.chunks.length) {
        playSparkleChime(muted);
        setSentenceSolved(true);
        speakAloud(currentSentence.fullSentence, 0.8);
        onRecordSkillWin({ game: 'sentences', item: currentSentence.id });
      } else {
        playSquishPop(muted);
      }
    } else {
      playSoftBoing(muted);
      setWobbleChunkId(chunk.id);
      setSentenceHintVisible(true);
      window.setTimeout(() => setWobbleChunkId((p) => (p === chunk.id ? null : p)), 450);
    }
  };

  const handleNextSentence = () => {
    playSquishPop(muted);
    setSentenceIdx((i) => (i + 1) % SENTENCE_BUILDERS.length);
    setPlacedChunkIds([]);
    setSentenceHintVisible(false);
    setSentenceSolved(false);
  };

  return (
    <div className="relative py-4 flex flex-col items-center gap-5">
      <ConfettiBurst
        active={sylSolved || chainWonStep || heartPhase === 'celebrate' || sentenceSolved}
      />

      {/* 4 Structured Literacy Skill Tabs */}
      <div
        role="tablist"
        aria-label="Word Skills and Grammar Activities"
        className="w-full max-w-3xl grid grid-cols-2 sm:grid-cols-4 gap-2.5"
      >
        {(
          [
            { id: 'syllables' as WordSkillTab, label: 'Syllables', icon: Scissors, active: 'bg-[#D9F7EA] border-[#52B788] text-[#1D543D]' },
            { id: 'chains' as WordSkillTab, label: 'Sound Swap', icon: Repeat, active: 'bg-[#C7E8FF] border-[#6AB7F0] text-[#1D4E75]' },
            { id: 'hearts' as WordSkillTab, label: 'Heart Words', icon: Heart, active: 'bg-[#FFD8E6] border-[#E57399] text-[#802344]' },
            { id: 'sentences' as WordSkillTab, label: 'Sentences', icon: AlignLeft, active: 'bg-[#EAE1FD] border-[#9B82E3] text-[#45327A]' },
          ]
        ).map((item) => {
          const Icon = item.icon;
          const isSelected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                playSquishPop(muted);
                setTab(item.id);
              }}
              className={`squishy-press inline-flex items-center justify-center gap-2 min-h-[56px] px-3 rounded-2xl border-2 font-bold text-sm sm:text-base cursor-pointer ${
                isSelected ? item.active : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* ===================== 1. SYLLABLE DIVISION ===================== */}
      {tab === 'syllables' && (
        <section className="w-full max-w-3xl flex flex-col items-center gap-5">
          <SquishyChecklist
            total={syllableRound.length}
            completedCount={sylSolved ? sylIdx + 1 : sylIdx}
            currentIndex={sylIdx}
            label="Syllable Division Progress"
          />

          <div className="w-full bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#E8DFD1] space-y-6 text-left">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl" aria-hidden="true">
                  {currentSyl.emoji}
                </span>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2D2A3E]">
                    Tap between letters to divide into {currentSyl.syllables.length} syllables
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
                          aria-label={`Divide between ${ch} and ${currentSyl.word[idx + 1]}`}
                          className={`squishy-press rounded-xl flex items-center justify-center cursor-pointer transition-all ${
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
              <div className="py-5 flex flex-col items-center gap-4 animate-squish-pop">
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
                  Well done! Tap any syllable to hear it read clearly.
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
                <span className="inline-flex items-center gap-1.5 text-base font-bold text-[#1D543D]">
                  <Check className="w-5 h-5" aria-hidden="true" />
                  <span>{currentSyl.syllables.join(' · ')}</span>
                </span>
              )}

              {sylSolved && (
                <button
                  type="button"
                  onClick={handleNextSyllable}
                  className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
                >
                  <span>Next Word</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ===================== 2. SOUND SWAP (WORD CHAINS) ===================== */}
      {tab === 'chains' && currentChainStep && (
        <section className="w-full max-w-3xl flex flex-col items-center gap-5">
          <div className="w-full flex flex-wrap items-center justify-center gap-2">
            {WORD_CHAINS.map((pack, idx) => (
              <button
                key={pack.id}
                type="button"
                onClick={() => selectChainPack(idx)}
                className={`squishy-press min-h-[48px] px-4 rounded-2xl border-2 text-sm sm:text-base font-bold cursor-pointer ${
                  idx === chainPackIdx
                    ? 'bg-[#C7E8FF] border-[#6AB7F0] text-[#1D4E75]'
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
                    className={`squishy-press min-h-[88px] rounded-3xl border-3 bg-[#EDF6FF] border-[#86C7F7] text-[#1D4E75] shadow-[0_6px_0_#86C7F7] text-3xl sm:text-4xl font-bold dyslexia-word cursor-pointer ${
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
                    You transformed it into &ldquo;{currentChainStep.word}&rdquo;!
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleNextChainStep}
                  className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
                >
                  <span>
                    {chainStepIdx + 1 >= currentPack.steps.length ? 'Next Word Ladder' : 'Next Swap'}
                  </span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ===================== 3. HEART WORDS (EXCEPTION WORDS) ===================== */}
      {tab === 'hearts' && (
        <section className="w-full max-w-3xl flex flex-col items-center gap-5">
          <SquishyChecklist
            total={heartRound.length}
            completedCount={heartPhase === 'celebrate' ? heartIdx + 1 : heartIdx}
            currentIndex={heartIdx}
            label="Heart Words Progress"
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
                      ? 'Step 1: Learn the Heart Part & Mnemonic'
                      : heartPhase === 'unlock'
                      ? 'Step 2: Choose the Heart Part to Spell It'
                      : `Heart Word Mastered: "${currentHeart.word}"!`}
                  </h2>
                  <p className="text-base text-[#5F5B74]">&ldquo;{currentHeart.sentence}&rdquo;</p>
                </div>
              </div>
              <ReadAloudButton
                textToSpeak={`${currentHeart.word}. ${currentHeart.heartTip}`}
                label="Hear Strategy"
                variant="primary"
                rate={0.76}
              />
            </div>

            {heartPhase === 'discover' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-center gap-2 py-4">
                  {currentHeart.parts.map((part, pIdx) => (
                    <div
                      key={pIdx}
                      className={`flex flex-col items-center justify-center min-w-[54px] px-4 py-3 rounded-2xl border-3 text-3xl sm:text-5xl font-bold dyslexia-word ${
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
                  💡 Strategy Trick: {currentHeart.heartTip}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      playSquishPop(muted);
                      setHeartPhase('unlock');
                    }}
                    className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 rounded-2xl bg-[#D15E85] hover:bg-[#B8496E] text-white font-bold text-lg shadow-[0_5px_0_#802344] cursor-pointer"
                  >
                    <span>Ready to Practise</span>
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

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

            {heartPhase === 'celebrate' && (
              <div className="flex flex-wrap items-center justify-between gap-4 bg-[#D9F7EA] border-2 border-[#8AD9B8] rounded-3xl p-6 animate-squish-pop">
                <div className="space-y-1">
                  <div className="text-2xl font-bold text-[#1D543D] flex items-center gap-2">
                    <Heart className="w-6 h-6 fill-[#E55381] text-[#802344]" aria-hidden="true" />
                    <span>&ldquo;{currentHeart.word}&rdquo; — Great Strategy!</span>
                  </div>
                  <p className="text-base text-[#207251]">{currentHeart.heartTip}</p>
                </div>

                <button
                  type="button"
                  onClick={handleNextHeart}
                  className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
                >
                  <span>Next Heart Word</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ===================== 4. SENTENCE BUILDER (NESSY WRITING BEACH STYLE) ===================== */}
      {tab === 'sentences' && (
        <section className="w-full max-w-3xl flex flex-col items-center gap-5">
          <SquishyChecklist
            total={SENTENCE_BUILDERS.length}
            completedCount={sentenceSolved ? sentenceIdx + 1 : sentenceIdx}
            currentIndex={sentenceIdx}
            label="Sentence Builder Progress"
          />

          <div className="w-full bg-[#FFFDF9] border-3 border-[#B59DF0] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#B59DF0] space-y-6 text-left">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl" aria-hidden="true">
                  {currentSentence.emoji}
                </span>
                <div>
                  <div className="text-sm font-bold uppercase tracking-wider text-[#5F489E]">
                    Grammar Focus: {currentSentence.focusSkill}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2D2A3E]">
                    Tap the phrases in order to build a clear sentence
                  </h2>
                </div>
              </div>
              <ReadAloudButton
                textToSpeak={currentSentence.fullSentence}
                label="Hear Target Sentence"
                variant="primary"
                rate={0.8}
              />
            </div>

            {/* Constructed Sentence Line */}
            <div className="min-h-[84px] rounded-3xl bg-[#FDF8F0] border-2 border-[#E5DDD0] p-5 flex flex-wrap items-center gap-2.5">
              {placedChunkIds.length === 0 ? (
                <span className="text-lg text-[#8E87A3]">
                  Tap the first phrase below (look for the capital letter!)...
                </span>
              ) : (
                placedChunkIds.map((id) => {
                  const item = scrambledSentenceChunks.find((c) => c.id === id);
                  return (
                    <span
                      key={id}
                      className="px-4 py-2 rounded-2xl bg-[#D9F7EA] border-2 border-[#6AC79F] text-[#1D543D] font-bold text-lg sm:text-xl animate-squish-pop"
                    >
                      {item?.text}
                    </span>
                  );
                })
              )}
            </div>

            {!sentenceSolved ? (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  {scrambledSentenceChunks.map((chunk) => {
                    const used = placedChunkIds.includes(chunk.id);
                    return (
                      <button
                        key={chunk.id}
                        type="button"
                        disabled={used}
                        onClick={() => handleSentenceChunkTap(chunk)}
                        className={`squishy-press min-h-[56px] px-5 py-3 rounded-2xl border-2 bg-[#F3EEFE] hover:bg-[#EAE1FD] border-[#B59DF0] text-[#45327A] font-bold text-lg shadow-[0_4px_0_#B59DF0] cursor-pointer ${
                          used ? 'opacity-25 scale-95 cursor-default shadow-none' : ''
                        } ${wobbleChunkId === chunk.id ? 'animate-gentle-wobble' : ''}`}
                      >
                        {chunk.text}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      playSquishPop(muted);
                      setSentenceHintVisible(true);
                      speakAloud(currentSentence.hint, 0.8);
                    }}
                    className="squishy-press inline-flex items-center gap-2 min-h-[52px] px-5 rounded-2xl bg-[#FFF0B3] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-base cursor-pointer"
                  >
                    <Lightbulb className="w-5 h-5" aria-hidden="true" />
                    <span>Grammar Hint</span>
                  </button>

                  {placedChunkIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        playSquishPop(muted);
                        setPlacedChunkIds([]);
                      }}
                      className="squishy-press inline-flex items-center gap-2 min-h-[52px] px-4 rounded-2xl bg-[#FFFDF9] border-2 border-[#DFD6C7] text-[#5F5B74] font-bold text-base cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>Start Over</span>
                    </button>
                  )}
                </div>

                {sentenceHintVisible && (
                  <div className="bg-[#FFF4DC] border-2 border-[#E5B85C] rounded-2xl px-5 py-3 text-base font-semibold text-[#6B4E12]">
                    💡 {currentSentence.hint}
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4 bg-[#D9F7EA] border-2 border-[#8AD9B8] rounded-3xl p-5 animate-squish-pop">
                <div className="space-y-1">
                  <div className="text-xl font-bold text-[#1D543D]">
                    Brilliant sentence structure!
                  </div>
                  <p className="text-base text-[#207251]">{currentSentence.fullSentence}</p>
                </div>
                <button
                  type="button"
                  onClick={handleNextSentence}
                  className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
                >
                  <span>Next Sentence</span>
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
