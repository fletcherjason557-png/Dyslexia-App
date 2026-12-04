import React, { useEffect, useMemo, useState } from 'react';
import { Blocks, Hand, Lightbulb, Sparkles } from 'lucide-react';
import {
  PatternQuestion,
  ROUND_SIZE,
  ScrambledTile,
  WordEntry,
  buildPatternQuestion,
  buildRoundWords,
  checkNextBuilderLetter,
  findHintTileId,
  scrambleWordTiles,
} from '../utils/phonics';
import { playSoftBoing, playSparkleChime, playSquishPop } from '../utils/sound';
import { speakAloud } from '../utils/speech';
import { pickEffortPraise } from '../utils/praise';
import { ReadAloudButton } from './ReadAloudButton';
import { ConfettiBurst } from './ConfettiBurst';
import { SquishyChecklist } from './SquishyChecklist';
import { RainbowTraceCanvas } from './RainbowTraceCanvas';

interface PatternLabProps {
  words: WordEntry[];
  setName: string;
  muted: boolean;
  onWordPracticed: () => void;
  onRoundComplete: (practicedWords: string[]) => void;
}

type LabStep = 'squish' | 'trace' | 'build' | 'celebrate';

const CUBE_COLORS = [
  'bg-[#C7E8FF]/90 border-[#86C7F7] text-[#1D4E75] shadow-[0_8px_0_#86C7F7]',
  'bg-[#D9F7EA]/90 border-[#8AD9B8] text-[#1D543D] shadow-[0_8px_0_#8AD9B8]',
  'bg-[#EAE1FD]/90 border-[#B59DF0] text-[#45327A] shadow-[0_8px_0_#B59DF0]',
];

const TILE_PASTELS = [
  'bg-[#C7E8FF] border-[#86C7F7] text-[#1D4E75] shadow-[0_6px_0_#86C7F7]',
  'bg-[#EAE1FD] border-[#B59DF0] text-[#45327A] shadow-[0_6px_0_#B59DF0]',
  'bg-[#D9F7EA] border-[#8AD9B8] text-[#1D543D] shadow-[0_6px_0_#8AD9B8]',
  'bg-[#FFE4D6] border-[#F5B08D] text-[#7A351D] shadow-[0_6px_0_#F5B08D]',
];

export const PatternLab: React.FC<PatternLabProps> = ({
  words,
  setName,
  muted,
  onWordPracticed,
  onRoundComplete,
}) => {
  const roundEntries = useMemo(() => buildRoundWords(words, ROUND_SIZE), [words]);
  const questions: PatternQuestion[] = useMemo(
    () => roundEntries.map((entry) => buildPatternQuestion(entry)),
    [roundEntries]
  );

  const [wordIdx, setWordIdx] = useState(0);
  const [step, setStep] = useState<LabStep>('squish');

  // Step A state
  const [wobblingOption, setWobblingOption] = useState<string | null>(null);
  const [squishedOption, setSquishedOption] = useState<string | null>(null);
  const [stepAHint, setStepAHint] = useState<string | null>(null);

  // Step C state
  const [tiles, setTiles] = useState<ScrambledTile[]>([]);
  const [placedTileIds, setPlacedTileIds] = useState<string[]>([]);
  const [wobblingTileId, setWobblingTileId] = useState<string | null>(null);
  const [hintTileId, setHintTileId] = useState<string | null>(null);
  const [stepCHint, setStepCHint] = useState<string | null>(null);

  const currentQuestion = questions[wordIdx];
  const targetWord = currentQuestion?.word ?? '';

  // Reset per-word state when wordIdx changes
  useEffect(() => {
    if (!currentQuestion) return;
    setStep('squish');
    setWobblingOption(null);
    setSquishedOption(null);
    setStepAHint(null);
    setTiles(scrambleWordTiles(currentQuestion.word));
    setPlacedTileIds([]);
    setWobblingTileId(null);
    setHintTileId(null);
    setStepCHint(null);
    speakAloud(currentQuestion.word, 0.74);
  }, [wordIdx, currentQuestion]);

  // Gentle auto-glow hint in Step C if she pauses for 7 seconds
  useEffect(() => {
    if (step !== 'build' || !targetWord || placedTileIds.length >= targetWord.length) return;
    const remaining = tiles.filter((t) => !placedTileIds.includes(t.id));
    const timer = window.setTimeout(() => {
      const nextId = findHintTileId(targetWord, placedTileIds.length, remaining);
      setHintTileId(nextId);
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [step, targetWord, placedTileIds, tiles]);

  if (!currentQuestion) return null;

  const completedBubbles = step === 'celebrate' ? wordIdx + 1 : wordIdx;

  // Step A handler
  const handlePatternTap = (option: string) => {
    if (step !== 'squish') return;
    if (option === currentQuestion.pattern) {
      setSquishedOption(option);
      setStepAHint(null);
      playSparkleChime(muted);
      speakAloud(targetWord, 0.76);
      window.setTimeout(() => {
        setStep('trace');
      }, 650);
    } else {
      playSoftBoing(muted);
      setWobblingOption(option);
      setStepAHint(currentQuestion.hint);
      window.setTimeout(() => {
        setWobblingOption((prev) => (prev === option ? null : prev));
      }, 480);
    }
  };

  // Step C handlers
  const handleTileTap = (tile: ScrambledTile) => {
    if (step !== 'build' || placedTileIds.includes(tile.id)) return;
    const isRight = checkNextBuilderLetter(targetWord, placedTileIds.length, tile.letter);
    if (isRight) {
      const nextPlaced = [...placedTileIds, tile.id];
      setPlacedTileIds(nextPlaced);
      setHintTileId(null);
      setStepCHint(null);

      if (nextPlaced.length === targetWord.length) {
        playSparkleChime(muted);
        speakAloud(targetWord, 0.78);
        onWordPracticed();
        setStep('celebrate');
      } else {
        playSquishPop(muted);
      }
    } else {
      playSoftBoing(muted);
      setWobblingTileId(tile.id);
      setStepCHint('Nice try! Look for the next sound, or tap Hint for a glow.');
      window.setTimeout(() => {
        setWobblingTileId((prev) => (prev === tile.id ? null : prev));
      }, 480);
    }
  };

  const handleShowTileHint = () => {
    playSquishPop(muted);
    const remaining = tiles.filter((t) => !placedTileIds.includes(t.id));
    const nextId = findHintTileId(targetWord, placedTileIds.length, remaining);
    setHintTileId(nextId);
    const nextChar = targetWord[placedTileIds.length];
    if (nextChar) {
      setStepCHint(`Look for the glowing "${nextChar}" tile!`);
      speakAloud(`The next letter is ${nextChar}`, 0.78);
    }
  };

  const handleAdvanceWord = () => {
    playSquishPop(muted);
    if (wordIdx + 1 >= questions.length) {
      onRoundComplete(questions.map((q) => q.word));
    } else {
      setWordIdx((i) => i + 1);
    }
  };

  // Single clear instruction per step
  const instructionMeta =
    step === 'squish'
      ? {
          icon: <Sparkles className="w-6 h-6 text-[#2E8B67] shrink-0" aria-hidden="true" />,
          text: 'Step 1 of 3: Squish the jelly cube that completes this word.',
        }
      : step === 'trace'
      ? {
          icon: <Hand className="w-6 h-6 text-[#5F489E] shrink-0" aria-hidden="true" />,
          text: `Step 2 of 3: Trace "${targetWord}" in rainbow foam with your finger.`,
        }
      : step === 'build'
      ? {
          icon: <Blocks className="w-6 h-6 text-[#246A9E] shrink-0" aria-hidden="true" />,
          text: 'Step 3 of 3: Tap the squishy letter tiles in order to build the word.',
        }
      : {
          icon: <Sparkles className="w-6 h-6 text-[#8A6300] shrink-0" aria-hidden="true" />,
          text: pickEffortPraise(wordIdx),
        };

  return (
    <div className="relative py-4 flex flex-col items-center gap-6">
      <ConfettiBurst active={step === 'celebrate'} />

      {/* 5 Squishy Bubbles Checklist */}
      <div className="w-full flex flex-col items-center gap-2">
        <div className="text-base font-semibold text-[#5F5B74]">
          Pattern Lab · {setName} · Word {wordIdx + 1} of {questions.length}
        </div>
        <SquishyChecklist
          total={questions.length}
          completedCount={completedBubbles}
          currentIndex={wordIdx}
        />
      </div>

      {/* ONLY ONE clear instruction at a time + matching icon + Read Aloud */}
      <div className="w-full max-w-2xl bg-[#FFFDF9] border-2 border-[#E5DDD0] rounded-3xl px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
        <div className="flex items-start gap-3">
          <div className="mt-1">{instructionMeta.icon}</div>
          <p className="text-lg font-semibold text-[#2D2A3E] leading-relaxed">
            {instructionMeta.text}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <ReadAloudButton
            textToSpeak={targetWord}
            label="Hear Word"
            variant="primary"
            rate={0.74}
          />
          <ReadAloudButton
            textToSpeak={instructionMeta.text}
            label="Read Step"
            variant="soft"
          />
        </div>
      </div>

      {/* STEP A: SQUISH THE PATTERN */}
      {step === 'squish' && (
        <div className="w-full max-w-2xl flex flex-col items-center gap-6">
          <div className="w-full bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] px-6 py-10 shadow-[0_8px_0_#E8DFD1] text-center">
            <div className="dyslexia-word text-4xl sm:text-6xl font-bold text-[#2D2A3E] flex items-center justify-center flex-wrap gap-1">
              {currentQuestion.before && <span>{currentQuestion.before}</span>}
              {squishedOption ? (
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
              const isSquished = squishedOption === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handlePatternTap(option)}
                  aria-label={`Pattern option ${option}`}
                  className={`squishy-press relative flex items-center justify-center min-h-[104px] px-6 py-5 rounded-[1.75rem] border-3 text-3xl sm:text-4xl font-bold dyslexia-word cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
                    CUBE_COLORS[idx % CUBE_COLORS.length]
                  } ${isWobbling ? 'animate-gentle-wobble opacity-85' : ''} ${
                    isSquished ? 'animate-squish-pop ring-4 ring-[#8AD9B8]' : ''
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 left-5 right-5 h-3 rounded-full bg-white/55"
                  />
                  <span>{option}</span>
                </button>
              );
            })}
          </div>

          {stepAHint && (
            <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#FFF4DC] border-2 border-[#E5B85C] rounded-3xl px-6 py-4 text-left">
              <p className="text-lg font-medium text-[#6B4E12]">Good try! {stepAHint}</p>
              <ReadAloudButton textToSpeak={stepAHint} label="Hear Hint" variant="soft" />
            </div>
          )}
        </div>
      )}

      {/* STEP B: SENSORY RAINBOW TRACE */}
      {step === 'trace' && (
        <RainbowTraceCanvas
          word={targetWord}
          muted={muted}
          onComplete={() => setStep('build')}
        />
      )}

      {/* STEP C: SQUISHY TILE BUILDER */}
      {step === 'build' && (
        <div className="w-full max-w-2xl flex flex-col items-center gap-6">
          {/* Answer Slots */}
          <div className="w-full bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] px-5 py-8 shadow-[0_8px_0_#E8DFD1]">
            <div className="flex flex-wrap items-center justify-center gap-3">
              {targetWord.split('').map((_, slotIdx) => {
                const placedId = placedTileIds[slotIdx];
                const placedTile = placedId ? tiles.find((t) => t.id === placedId) : null;
                const isCurrent = slotIdx === placedTileIds.length;
                return (
                  <div
                    key={slotIdx}
                    className={`min-w-[56px] min-h-[68px] sm:min-w-[64px] sm:min-h-[76px] px-3 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl font-bold dyslexia-word ${
                      placedTile
                        ? 'bg-[#D9F7EA] border-3 border-[#8AD9B8] text-[#1D543D] animate-squish-pop'
                        : isCurrent
                        ? 'bg-[#FFF4DC] border-3 border-dashed border-[#E5B85C] text-[#A1761D]'
                        : 'bg-[#F7F1E7] border-2 border-[#DFD6C7] text-[#B5AEC4]'
                    }`}
                  >
                    {placedTile ? placedTile.letter : ''}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tactile Scrambled Tiles */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            {tiles.map((tile, idx) => {
              const used = placedTileIds.includes(tile.id);
              const isWobbling = wobblingTileId === tile.id;
              const isHinted = hintTileId === tile.id;
              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={used}
                  onClick={() => handleTileTap(tile)}
                  aria-label={`Letter ${tile.letter}`}
                  className={`squishy-press relative min-w-[68px] min-h-[72px] sm:min-w-[76px] sm:min-h-[80px] px-4 rounded-3xl border-3 text-3xl sm:text-4xl font-bold dyslexia-word cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
                    TILE_PASTELS[idx % TILE_PASTELS.length]
                  } ${used ? 'opacity-20 scale-90 cursor-default shadow-none' : ''} ${
                    isWobbling ? 'animate-gentle-wobble' : ''
                  } ${isHinted ? 'animate-hint-pulse ring-4 ring-[#F5C443]' : ''}`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 left-3 right-3 h-2.5 rounded-full bg-white/50"
                  />
                  <span>{tile.letter}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleShowTileHint}
              className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-6 py-3 rounded-2xl bg-[#FFF0B3] hover:bg-[#FFE794] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-lg shadow-[0_4px_0_#E5B85C] cursor-pointer"
            >
              <Lightbulb className="w-6 h-6" aria-hidden="true" />
              <span>Hint</span>
            </button>
          </div>

          {stepCHint && (
            <div className="w-full bg-[#FFF4DC] border-2 border-[#E5B85C] rounded-3xl px-6 py-4 text-left">
              <p className="text-lg font-medium text-[#6B4E12]">{stepCHint}</p>
            </div>
          )}
        </div>
      )}

      {/* EFFORT PRAISE CELEBRATION */}
      {step === 'celebrate' && (
        <div className="w-full max-w-2xl bg-[#D9F7EA] border-3 border-[#8AD9B8] rounded-[2rem] p-7 shadow-[0_8px_0_#8AD9B8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 text-left animate-squish-pop">
          <div className="space-y-2">
            <div className="text-2xl font-bold text-[#1D543D]">
              You built &ldquo;{targetWord}&rdquo;!
            </div>
            <p className="text-lg text-[#207251]">{pickEffortPraise(wordIdx)}</p>
          </div>

          <button
            type="button"
            onClick={handleAdvanceWord}
            className="squishy-press min-h-[56px] px-7 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {wordIdx + 1 >= questions.length ? 'Open Mystery Box!' : 'Next Word'}
          </button>
        </div>
      )}
    </div>
  );
};
