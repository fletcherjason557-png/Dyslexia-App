import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Blocks,
  BookOpen,
  CheckCircle2,
  Hand,
  Keyboard,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import {
  PatternQuestion,
  PhonicsSet,
  ROUND_SIZE,
  ScrambledTile,
  WordEntry,
  WordMasteryRecord,
  buildAdaptiveRoundWords,
  buildPatternQuestion,
  checkNextBuilderUnit,
  findHintUnitTileId,
  scrambleChunkTiles,
  scrambleWordTiles,
} from '../utils/phonics';
import type { BuilderMode } from '../utils/storage';
import { playSoftBoing, playSparkleChime, playSquishPop } from '../utils/sound';
import { speakAloud } from '../utils/speech';
import { pickEffortPraise } from '../utils/praise';
import { ReadAloudButton } from './ReadAloudButton';
import { ConfettiBurst } from './ConfettiBurst';
import { SquishyChecklist } from './SquishyChecklist';
import { RainbowTraceCanvas } from './RainbowTraceCanvas';

interface PatternLabProps {
  words: WordEntry[];
  wordMastery: Record<string, WordMasteryRecord>;
  setName: string;
  activeSetObj?: PhonicsSet;
  builderMode: BuilderMode;
  onChangeBuilderMode: (mode: BuilderMode) => void;
  muted: boolean;
  onWordPracticed: (word: string, stats: { wobbles: number; hintsUsed: number }) => void;
  onLessonComplete: (practicedWords: string[]) => void;
  onGoToReading: () => void;
  onPlayNextRound: () => void;
}

type LabStep = 'rule_intro' | 'pattern' | 'trace' | 'build' | 'celebrate' | 'summary';

const CUBE_COLORS = [
  'bg-[#EDF6FF] border-[#86C7F7] text-[#1D4E75] shadow-[0_7px_0_#86C7F7]',
  'bg-[#ECF9F2] border-[#8AD9B8] text-[#1D543D] shadow-[0_7px_0_#8AD9B8]',
  'bg-[#F3EEFE] border-[#B59DF0] text-[#45327A] shadow-[0_7px_0_#B59DF0]',
];

const TILE_PASTELS = [
  'bg-[#EDF6FF] border-[#86C7F7] text-[#1D4E75] shadow-[0_5px_0_#86C7F7]',
  'bg-[#F3EEFE] border-[#B59DF0] text-[#45327A] shadow-[0_5px_0_#B59DF0]',
  'bg-[#FFF4DC] border-[#E5B85C] text-[#6B4E12] shadow-[0_5px_0_#E5B85C]',
];

export const PatternLab: React.FC<PatternLabProps> = ({
  words,
  wordMastery,
  setName,
  activeSetObj,
  builderMode,
  onChangeBuilderMode,
  muted,
  onWordPracticed,
  onLessonComplete,
  onGoToReading,
  onPlayNextRound,
}) => {
  const questions: PatternQuestion[] = useMemo(() => {
    const adaptiveEntries = buildAdaptiveRoundWords(words, wordMastery, ROUND_SIZE);
    return adaptiveEntries.map(({ entry, isReviewSparkle }) =>
      buildPatternQuestion(entry, Math.random, isReviewSparkle)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words]);

  const [wordIdx, setWordIdx] = useState(0);
  const [step, setStep] = useState<LabStep>(activeSetObj ? 'rule_intro' : 'pattern');
  const [showRuleDrawer, setShowRuleDrawer] = useState(false);

  // Step 1 state
  const [wobblingOption, setWobblingOption] = useState<string | null>(null);
  const [matchedOption, setMatchedOption] = useState<string | null>(null);
  const [step1Hint, setStep1Hint] = useState<string | null>(null);

  // Step 3 state (Sound Boxes / Single Letters / Type Word)
  const [tiles, setTiles] = useState<ScrambledTile[]>([]);
  const [placedTileIds, setPlacedTileIds] = useState<string[]>([]);
  const [wobblingTileId, setWobblingTileId] = useState<string | null>(null);
  const [hintTileId, setHintTileId] = useState<string | null>(null);
  const [step3Hint, setStep3Hint] = useState<string | null>(null);
  const [typedInput, setTypedInput] = useState('');
  const [typeWobble, setTypeWobble] = useState(false);

  // Quiet adaptive mastery tracking
  const [wobbleCount, setWobbleCount] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);

  const currentQuestion = questions[wordIdx];
  const targetWord = currentQuestion?.word ?? '';

  const expectedUnits = useMemo(() => {
    if (!currentQuestion) return [];
    return builderMode === 'chunks'
      ? currentQuestion.chunks.map((c) => c.toLowerCase())
      : currentQuestion.word.toLowerCase().split('');
  }, [currentQuestion, builderMode]);

  useEffect(() => {
    if (!currentQuestion || step === 'rule_intro' || step === 'summary') return;
    if (step === 'pattern') {
      speakAloud(currentQuestion.word, 0.74);
    }
  }, [wordIdx, currentQuestion, step]);

  useEffect(() => {
    if (!currentQuestion) return;
    setPlacedTileIds([]);
    setHintTileId(null);
    setStep3Hint(null);
    setTypedInput('');
    if (builderMode === 'chunks') {
      setTiles(scrambleChunkTiles(currentQuestion.chunks, currentQuestion.pattern));
    } else {
      setTiles(scrambleWordTiles(currentQuestion.word));
    }
  }, [currentQuestion, builderMode]);

  // Auto-glow hint after 8 seconds of pause in tile builder
  useEffect(() => {
    if (
      step !== 'build' ||
      builderMode === 'type' ||
      expectedUnits.length === 0 ||
      placedTileIds.length >= expectedUnits.length
    ) {
      return;
    }
    const remaining = tiles.filter((t) => !placedTileIds.includes(t.id));
    const timer = window.setTimeout(() => {
      const nextId = findHintUnitTileId(expectedUnits, placedTileIds.length, remaining);
      setHintTileId(nextId);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [step, builderMode, expectedUnits, placedTileIds, tiles]);

  const resetForWord = (nextIdx: number) => {
    setWordIdx(nextIdx);
    setStep('pattern');
    setWobblingOption(null);
    setMatchedOption(null);
    setStep1Hint(null);
    setPlacedTileIds([]);
    setWobblingTileId(null);
    setHintTileId(null);
    setStep3Hint(null);
    setTypedInput('');
    setWobbleCount(0);
    setHintsUsed(0);
  };

  if (!currentQuestion) return null;

  const completedDots =
    step === 'summary' ? questions.length : step === 'celebrate' ? wordIdx + 1 : wordIdx;

  const handlePatternTap = (option: string) => {
    if (step !== 'pattern') return;
    if (option === currentQuestion.pattern) {
      setMatchedOption(option);
      setStep1Hint(null);
      playSparkleChime(muted);
      speakAloud(targetWord, 0.76);
      window.setTimeout(() => {
        setStep('trace');
      }, 650);
    } else {
      playSoftBoing(muted);
      setWobbleCount((c) => c + 1);
      setWobblingOption(option);
      setStep1Hint(currentQuestion.hint);
      window.setTimeout(() => {
        setWobblingOption((prev) => (prev === option ? null : prev));
      }, 480);
    }
  };

  const finishCurrentWord = () => {
    playSparkleChime(muted);
    speakAloud(targetWord, 0.78);
    onWordPracticed(targetWord, { wobbles: wobbleCount, hintsUsed });
    setStep('celebrate');
  };

  const handleTileTap = (tile: ScrambledTile) => {
    if (step !== 'build' || placedTileIds.includes(tile.id)) return;
    const isRight = checkNextBuilderUnit(expectedUnits, placedTileIds.length, tile.letter);
    if (isRight) {
      const nextPlaced = [...placedTileIds, tile.id];
      setPlacedTileIds(nextPlaced);
      setHintTileId(null);
      setStep3Hint(null);
      if (nextPlaced.length === expectedUnits.length) {
        finishCurrentWord();
      } else {
        playSquishPop(muted);
      }
    } else {
      playSoftBoing(muted);
      setWobbleCount((c) => c + 1);
      setWobblingTileId(tile.id);
      setStep3Hint('Good try! Listen to the next sound, or tap Hint for a glow.');
      window.setTimeout(() => {
        setWobblingTileId((prev) => (prev === tile.id ? null : prev));
      }, 480);
    }
  };

  const handleTypeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = typedInput.trim().toLowerCase();
    if (cleaned === targetWord.toLowerCase()) {
      finishCurrentWord();
    } else {
      playSoftBoing(muted);
      setWobbleCount((c) => c + 1);
      setTypeWobble(true);
      setStep3Hint(`Close! Listen to "${targetWord}" again — remember the "${currentQuestion.pattern}" team.`);
      window.setTimeout(() => setTypeWobble(false), 450);
    }
  };

  const handleShowTileHint = () => {
    playSquishPop(muted);
    setHintsUsed((h) => h + 1);
    if (builderMode === 'type') {
      const revealCount = Math.min(targetWord.length, typedInput.trim().length + 1);
      const prefix = targetWord.slice(0, revealCount);
      setTypedInput(prefix);
      setStep3Hint(`Hint: starts with "${prefix}" — ${currentQuestion.soundCue}`);
      speakAloud(`${targetWord}. ${currentQuestion.soundCue}`, 0.78);
      return;
    }

    const remaining = tiles.filter((t) => !placedTileIds.includes(t.id));
    const nextId = findHintUnitTileId(expectedUnits, placedTileIds.length, remaining);
    setHintTileId(nextId);
    const nextUnit = expectedUnits[placedTileIds.length];
    if (nextUnit) {
      const isTeam = nextUnit.length > 1;
      const msg = isTeam
        ? `Look for the glowing "${nextUnit}" sound-team tile!`
        : `Look for the glowing "${nextUnit}" tile!`;
      setStep3Hint(msg);
      speakAloud(
        isTeam
          ? `Next comes the ${nextUnit.split('').join(' ')} team in ${targetWord}`
          : `Next comes ${nextUnit} in ${targetWord}`,
        0.78
      );
    }
  };

  const handleAdvanceWord = () => {
    playSquishPop(muted);
    if (wordIdx + 1 >= questions.length) {
      onLessonComplete(questions.map((q) => q.word));
      setStep('summary');
    } else {
      resetForWord(wordIdx + 1);
    }
  };

  return (
    <div className="relative py-4 flex flex-col items-center gap-5">
      <ConfettiBurst active={step === 'celebrate' || step === 'summary'} />

      {/* Progress Header */}
      <div className="w-full flex flex-col items-center gap-2">
        <div className="flex flex-wrap items-center justify-center gap-2 text-base font-semibold text-[#5F5B74]">
          <span>
            Structured Lesson · {activeSetObj ? `Level ${activeSetObj.levelNumber}: ` : ''}
            {setName}
            {step !== 'rule_intro' && step !== 'summary'
              ? ` · Word ${wordIdx + 1} of ${questions.length}`
              : ''}
          </span>
          {currentQuestion.isReviewSparkle && step !== 'rule_intro' && step !== 'summary' && (
            <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-[#FFF0B3] border border-[#E5B85C] text-[#6B4E12] text-sm font-bold">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Spaced Review</span>
            </span>
          )}
        </div>
        <SquishyChecklist
          total={questions.length}
          completedCount={completedDots}
          currentIndex={wordIdx}
          label="Lesson Progress"
        />
      </div>

      {/* ===================== STEP 0: NESSY-STYLE EXPLICIT RULE LESSON ===================== */}
      {step === 'rule_intro' && activeSetObj && (
        <section className="w-full max-w-2xl bg-[#FFFDF9] border-3 border-[#8AD9B8] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#8AD9B8] space-y-6 text-left">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-bold uppercase tracking-wider text-[#2E8B67]">
                Learn the Rule First · Level {activeSetObj.levelNumber}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#2D2A3E]">
                {activeSetObj.ruleTitle}
              </h2>
            </div>
            <ReadAloudButton
              textToSpeak={`${activeSetObj.ruleTitle}. ${activeSetObj.ruleExplanation} Memory strategy: ${activeSetObj.mnemonic}`}
              label="Hear Rule"
              variant="primary"
              rate={0.78}
            />
          </div>

          <p className="text-lg sm:text-xl text-[#2D2A3E] leading-relaxed">
            {activeSetObj.ruleExplanation}
          </p>

          {activeSetObj.exampleTransform && (
            <div className="rounded-3xl bg-[#EDF6FF] border-2 border-[#96C7F2] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="dyslexia-word text-2xl sm:text-3xl font-bold text-[#1D4E75]">
                {activeSetObj.exampleTransform.before} → {activeSetObj.exampleTransform.after}
              </div>
              <span className="text-base font-semibold text-[#245C8A]">
                {activeSetObj.exampleTransform.note}
              </span>
            </div>
          )}

          <div className="rounded-3xl bg-[#FFF4DC] border-2 border-[#E5B85C] p-5 space-y-1">
            <div className="text-sm font-bold uppercase tracking-wider text-[#8A6300]">
              Memory Strategy
            </div>
            <p className="text-lg font-bold text-[#5C410A]">{activeSetObj.mnemonic}</p>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-bold uppercase tracking-wider text-[#5F5B74]">
              Today&rsquo;s 5 Target Words (tap any word to hear it):
            </div>
            <div className="flex flex-wrap gap-2">
              {activeSetObj.words.map((w) => (
                <button
                  key={w.word}
                  type="button"
                  onClick={() => {
                    playSquishPop(muted);
                    speakAloud(w.word, 0.76);
                  }}
                  className="squishy-press min-h-[48px] px-4 rounded-2xl bg-[#ECF9F2] border-2 border-[#8AD9B8] text-[#1D543D] font-bold text-lg dyslexia-word cursor-pointer"
                >
                  {w.emoji} {w.word}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => {
                playSparkleChime(muted);
                setStep('pattern');
              }}
              className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
            >
              <span>Start Practising 5 Words</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* Active Word Context & Optional Rule Drawer */}
      {step !== 'rule_intro' && step !== 'summary' && (
        <>
          <div className="w-full max-w-2xl bg-[#FFFDF9] border-2 border-[#E5DDD0] rounded-3xl px-5 py-4 space-y-3 text-left">
            <div className="flex flex-col gap-3.5">
              <div className="flex items-start gap-3.5">
                <span className="text-3xl sm:text-4xl leading-none select-none shrink-0 mt-0.5" aria-hidden="true">
                  {currentQuestion.emoji}
                </span>
                <div className="space-y-1 min-w-0">
                  <div className="flex items-start gap-2 text-base sm:text-lg font-bold text-[#2D2A3E]">
                    {step === 'pattern' && <Sparkles className="w-5 h-5 text-[#2E8B67] shrink-0 mt-1" />}
                    {step === 'trace' && <Hand className="w-5 h-5 text-[#5F489E] shrink-0 mt-1" />}
                    {step === 'build' && <Blocks className="w-5 h-5 text-[#246A9E] shrink-0 mt-1" />}
                    <span>
                      {step === 'pattern'
                        ? 'Step 1 of 3: Choose the spelling pattern that completes this word.'
                        : step === 'trace'
                        ? `Step 2 of 3: Trace across "${targetWord}" to lock the pattern in memory.`
                        : step === 'build'
                        ? builderMode === 'chunks'
                          ? 'Step 3 of 3: Snap the sound boxes in order.'
                          : builderMode === 'letters'
                          ? 'Step 3 of 3: Tap each letter tile in order.'
                          : `Step 3 of 3: Type "${targetWord}" using the keyboard.`
                        : pickEffortPraise(wordIdx)}
                    </span>
                  </div>
                  <p className="text-base text-[#5F5B74] leading-relaxed">
                    &ldquo;{currentQuestion.sentence}&rdquo;
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1 border-t border-[#EFE7DB]">
                <ReadAloudButton
                  textToSpeak={targetWord}
                  label="Hear Word"
                  variant="primary"
                  rate={0.74}
                />
                <ReadAloudButton
                  textToSpeak={currentQuestion.sentence}
                  label="Sentence"
                  variant="soft"
                  rate={0.8}
                />
                {activeSetObj && (
                  <button
                    type="button"
                    onClick={() => {
                      playSquishPop(muted);
                      setShowRuleDrawer((v) => !v);
                    }}
                    className="squishy-press min-h-[52px] px-4 rounded-2xl bg-[#FFF4DC] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-sm cursor-pointer"
                  >
                    {showRuleDrawer ? 'Hide Rule' : 'Strategy Tip'}
                  </button>
                )}
              </div>
            </div>

            {showRuleDrawer && activeSetObj && (
              <div className="rounded-2xl bg-[#FFF9E8] border border-[#E5B85C] px-4 py-3 text-base text-[#5C410A]">
                <strong>{activeSetObj.ruleTitle}:</strong> {activeSetObj.mnemonic}
              </div>
            )}
          </div>
        </>
      )}

      {/* ===================== STEP 1: PATTERN RECOGNITION ===================== */}
      {step === 'pattern' && (
        <div className="w-full max-w-2xl flex flex-col items-center gap-6">
          <div className="w-full bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] px-6 py-10 shadow-[0_8px_0_#E8DFD1] text-center">
            <div className="dyslexia-word text-4xl sm:text-6xl font-bold text-[#2D2A3E] flex items-center justify-center flex-wrap gap-1">
              {currentQuestion.before && <span>{currentQuestion.before}</span>}
              {matchedOption ? (
                <span className="inline-flex items-center justify-center px-4 py-1 mx-1 rounded-2xl bg-[#D9F7EA] border-2 border-[#8AD9B8] text-[#1D543D] animate-squish-pop">
                  {currentQuestion.pattern}
                </span>
              ) : (
                <span
                  aria-label="missing pattern"
                  className="inline-flex items-center justify-center min-w-[116px] px-4 py-1 mx-1 rounded-2xl bg-[#FFF4DC] border-3 border-dashed border-[#E5B85C] text-[#A1761D]"
                >
                  ___
                </span>
              )}
              {currentQuestion.after && <span>{currentQuestion.after}</span>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 w-full">
            {currentQuestion.options.map((option, idx) => {
              const isWobbling = wobblingOption === option;
              const isMatched = matchedOption === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handlePatternTap(option)}
                  aria-label={`Pattern option ${option}`}
                  className={`squishy-press flex items-center justify-center min-h-[100px] px-6 py-5 rounded-[1.75rem] border-3 text-3xl sm:text-4xl font-bold dyslexia-word cursor-pointer focus-visible:outline-3 focus-visible:outline-[#2E6F5E] ${
                    CUBE_COLORS[idx % CUBE_COLORS.length]
                  } ${isWobbling ? 'animate-gentle-wobble opacity-85' : ''} ${
                    isMatched ? 'animate-squish-pop ring-4 ring-[#8AD9B8]' : ''
                  }`}
                >
                  <span>{option}</span>
                </button>
              );
            })}
          </div>

          {step1Hint && (
            <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#FFF4DC] border-2 border-[#E5B85C] rounded-3xl px-6 py-4 text-left">
              <p className="text-lg font-medium text-[#6B4E12]">Good try! {step1Hint}</p>
              <ReadAloudButton textToSpeak={step1Hint} label="Hear Hint" variant="soft" />
            </div>
          )}
        </div>
      )}

      {/* ===================== STEP 2: MULTISENSORY RAINBOW TRACE ===================== */}
      {step === 'trace' && (
        <RainbowTraceCanvas
          word={targetWord}
          pattern={currentQuestion.pattern}
          soundCue={currentQuestion.soundCue}
          muted={muted}
          onComplete={() => setStep('build')}
        />
      )}

      {/* ===================== STEP 3: ENCODING (SOUND BOXES / LETTERS / TYPE) ===================== */}
      {step === 'build' && (
        <div className="w-full max-w-2xl flex flex-col items-center gap-6">
          {/* 3 Encoding Modes */}
          <div className="w-full flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm sm:text-base font-semibold text-[#5F5B74]">
              Choose encoding style:
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Encoding mode">
              {(
                [
                  { id: 'chunks' as BuilderMode, label: 'Sound Boxes' },
                  { id: 'letters' as BuilderMode, label: 'Single Letters' },
                  { id: 'type' as BuilderMode, label: 'Type Word' },
                ]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    playSquishPop(muted);
                    onChangeBuilderMode(m.id);
                  }}
                  aria-pressed={builderMode === m.id}
                  className={`squishy-press min-h-[46px] px-4 rounded-2xl border-2 font-bold text-sm sm:text-base cursor-pointer ${
                    builderMode === m.id
                      ? 'bg-[#2E8B67] border-[#1A543D] text-white'
                      : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {builderMode !== 'type' ? (
            <>
              {/* Elkonin Sound-Box Slots */}
              <div className="w-full bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] px-5 py-8 shadow-[0_8px_0_#E8DFD1]">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {expectedUnits.map((unit, slotIdx) => {
                    const placedId = placedTileIds[slotIdx];
                    const placedTile = placedId ? tiles.find((t) => t.id === placedId) : null;
                    const isCurrent = slotIdx === placedTileIds.length;
                    const isTeamSlot = unit.length > 1;
                    return (
                      <div
                        key={`${builderMode}-${slotIdx}`}
                        className={`min-h-[68px] sm:min-h-[76px] px-4 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl font-bold dyslexia-word ${
                          isTeamSlot ? 'min-w-[104px] sm:min-w-[124px]' : 'min-w-[58px] sm:min-w-[66px]'
                        } ${
                          placedTile
                            ? 'bg-[#D9F7EA] border-3 border-[#8AD9B8] text-[#1D543D] animate-squish-pop'
                            : isCurrent
                            ? 'bg-[#FFF4DC] border-3 border-dashed border-[#E5B85C] text-[#A1761D]'
                            : isTeamSlot
                            ? 'bg-[#ECF9F2] border-2 border-dashed border-[#8AD9B8] text-[#8AD9B8]'
                            : 'bg-[#F7F1E7] border-2 border-[#DFD6C7] text-[#B5AEC4]'
                        }`}
                      >
                        {placedTile ? placedTile.letter : isTeamSlot ? '•••' : ''}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Scrambled Tiles */}
              <div className="flex flex-wrap items-center justify-center gap-4">
                {tiles.map((tile, idx) => {
                  const used = placedTileIds.includes(tile.id);
                  const isWobbling = wobblingTileId === tile.id;
                  const isHinted = hintTileId === tile.id;
                  const isTeam = Boolean(tile.isPattern && tile.letter.length > 1);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      disabled={used}
                      onClick={() => handleTileTap(tile)}
                      aria-label={isTeam ? `Sound team ${tile.letter}` : `Letter ${tile.letter}`}
                      className={`squishy-press min-h-[72px] sm:min-h-[80px] px-5 rounded-3xl border-3 text-3xl sm:text-4xl font-bold dyslexia-word cursor-pointer focus-visible:outline-3 focus-visible:outline-[#2E6F5E] ${
                        isTeam
                          ? 'min-w-[96px] bg-[#D9F7EA] border-[#52B788] text-[#1D543D] shadow-[0_6px_0_#52B788]'
                          : `min-w-[68px] sm:min-w-[76px] ${TILE_PASTELS[idx % TILE_PASTELS.length]}`
                      } ${used ? 'opacity-20 scale-90 cursor-default shadow-none' : ''} ${
                        isWobbling ? 'animate-gentle-wobble' : ''
                      } ${isHinted ? 'animate-hint-pulse ring-4 ring-[#F5C443]' : ''}`}
                    >
                      <span>{tile.letter}</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            /* Nessy Fingers-inspired Keyboard Typing Recall */
            <form
              onSubmit={handleTypeSubmit}
              className={`w-full bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#E8DFD1] space-y-5 text-center ${
                typeWobble ? 'animate-gentle-wobble' : ''
              }`}
            >
              <div className="inline-flex items-center gap-2 text-base font-bold text-[#1D4E75]">
                <Keyboard className="w-5 h-5" aria-hidden="true" />
                <span>Listen and type the whole word ({targetWord.length} letters):</span>
              </div>
              <input
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                placeholder="Type here..."
                aria-label={`Type the word ${targetWord}`}
                className="w-full max-w-md mx-auto block min-h-[72px] px-5 rounded-2xl bg-[#FDF8F0] border-3 border-[#86C7F7] focus:border-[#2E8B67] focus:outline-none text-3xl sm:text-4xl font-bold text-center dyslexia-word text-[#2D2A3E]"
              />
              <button
                type="submit"
                className="squishy-press min-h-[56px] px-8 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
              >
                Check Spelling
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={handleShowTileHint}
            className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-6 py-3 rounded-2xl bg-[#FFF0B3] hover:bg-[#FFE794] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-lg shadow-[0_4px_0_#E5B85C] cursor-pointer"
          >
            <Lightbulb className="w-6 h-6" aria-hidden="true" />
            <span>Hint</span>
          </button>

          {step3Hint && (
            <div className="w-full bg-[#FFF4DC] border-2 border-[#E5B85C] rounded-3xl px-6 py-4 text-left">
              <p className="text-lg font-medium text-[#6B4E12]">{step3Hint}</p>
            </div>
          )}
        </div>
      )}

      {/* ===================== WORD COMPLETE CELEBRATION ===================== */}
      {step === 'celebrate' && (
        <div className="w-full max-w-2xl bg-[#D9F7EA] border-3 border-[#8AD9B8] rounded-[2rem] p-7 shadow-[0_8px_0_#8AD9B8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 text-left animate-squish-pop">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl" aria-hidden="true">
                {currentQuestion.emoji}
              </span>
              <span className="text-2xl font-bold text-[#1D543D]">
                Well done! &ldquo;{targetWord}&rdquo;
              </span>
            </div>
            <p className="text-lg text-[#207251]">{pickEffortPraise(wordIdx)}</p>
          </div>

          <button
            type="button"
            onClick={handleAdvanceWord}
            className="squishy-press min-h-[56px] px-7 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {wordIdx + 1 >= questions.length ? 'Finish Lesson' : 'Next Word'}
          </button>
        </div>
      )}

      {/* ===================== LESSON COMPLETE SUMMARY ===================== */}
      {step === 'summary' && (
        <section className="w-full max-w-2xl bg-[#FFFDF9] border-3 border-[#6AC79F] rounded-[2rem] p-7 sm:p-9 shadow-[0_8px_0_#6AC79F] space-y-6 text-left animate-squish-pop">
          <div className="flex items-center gap-3 text-[#1D543D]">
            <CheckCircle2 className="w-9 h-9 text-[#2E8B67] shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold">Lesson Complete!</h2>
              <p className="text-lg text-[#24664B]">
                You worked through all 5 words in <strong>{setName}</strong>. Every minute counts toward your next £1.00!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {questions.map((q) => (
              <button
                key={q.word}
                type="button"
                onClick={() => speakAloud(q.word, 0.78)}
                className="squishy-press min-h-[48px] px-4 rounded-2xl bg-[#D9F7EA] border border-[#8AD9B8] text-[#1D543D] font-bold text-lg dyslexia-word cursor-pointer"
              >
                {q.emoji} {q.word}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                playSquishPop(muted);
                onPlayNextRound();
              }}
              className="squishy-press min-h-[56px] px-6 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_4px_0_#1A543D] cursor-pointer"
            >
              Practise Again
            </button>

            <button
              type="button"
              onClick={() => {
                playSquishPop(muted);
                onGoToReading();
              }}
              className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-6 py-3 rounded-2xl bg-[#EDF6FF] hover:bg-[#DCEEFF] border-2 border-[#86C7F7] text-[#1D4E75] font-bold text-lg shadow-[0_4px_0_#86C7F7] cursor-pointer"
            >
              <BookOpen className="w-5 h-5" aria-hidden="true" />
              <span>Read a Matching Passage</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
