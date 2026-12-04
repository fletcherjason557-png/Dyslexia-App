import React, { useEffect, useMemo, useState } from 'react';
import { Blocks, Hand, Lightbulb, Sparkles, Star } from 'lucide-react';
import {
  PatternQuestion,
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
import type { SquishyFinish } from '../utils/squishies';
import { playSoftBoing, playSparkleChime, playSquishPop } from '../utils/sound';
import { speakAloud } from '../utils/speech';
import { pickEffortPraise } from '../utils/praise';
import { ReadAloudButton } from './ReadAloudButton';
import { ConfettiBurst } from './ConfettiBurst';
import { SquishyChecklist } from './SquishyChecklist';
import { RainbowTraceCanvas } from './RainbowTraceCanvas';
import { BuddyMood, SquishyBuddy } from './SquishyBuddy';

interface PatternLabProps {
  words: WordEntry[];
  wordMastery: Record<string, WordMasteryRecord>;
  setName: string;
  builderMode: BuilderMode;
  onToggleBuilderMode: () => void;
  buddyId: string;
  buddyFriendship: number;
  buddyAccessoryId?: string | null;
  buddyFinish?: SquishyFinish;
  muted: boolean;
  onWordPracticed: (word: string, stats: { wobbles: number; hintsUsed: number }) => void;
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
  'bg-[#FFE4D6] border-[#F5B08D] text-[#7A351D] shadow-[0_6px_0_#F5B08D]',
];

export const PatternLab: React.FC<PatternLabProps> = ({
  words,
  wordMastery,
  setName,
  builderMode,
  onToggleBuilderMode,
  buddyId,
  buddyFriendship,
  buddyAccessoryId,
  buddyFinish,
  muted,
  onWordPracticed,
  onRoundComplete,
}) => {
  // Capture adaptive round once per mount (keyed by roundId in App)
  const questions: PatternQuestion[] = useMemo(() => {
    const adaptiveEntries = buildAdaptiveRoundWords(words, wordMastery, ROUND_SIZE);
    return adaptiveEntries.map(({ entry, isReviewSparkle }) =>
      buildPatternQuestion(entry, Math.random, isReviewSparkle)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words]);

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

  // Quiet per-word adaptive tracking (never displayed as a score)
  const [wobbleCount, setWobbleCount] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);

  // Buddy live reaction
  const [buddyMood, setBuddyMood] = useState<BuddyMood>('idle');
  const [buddyMessage, setBuddyMessage] = useState<string>(
    'Let us spot the sneaky spelling team together! Tap Hear Word anytime.'
  );

  const currentQuestion = questions[wordIdx];
  const targetWord = currentQuestion?.word ?? '';

  const expectedUnits = useMemo(() => {
    if (!currentQuestion) return [];
    return builderMode === 'chunks'
      ? currentQuestion.chunks.map((c) => c.toLowerCase())
      : currentQuestion.word.toLowerCase().split('');
  }, [currentQuestion, builderMode]);

  // Reset per-word state when wordIdx changes
  useEffect(() => {
    if (!currentQuestion) return;
    setStep('squish');
    setWobblingOption(null);
    setSquishedOption(null);
    setStepAHint(null);
    setPlacedTileIds([]);
    setWobblingTileId(null);
    setHintTileId(null);
    setStepCHint(null);
    setWobbleCount(0);
    setHintsUsed(0);
    setBuddyMood('idle');
    setBuddyMessage(
      currentQuestion.isReviewSparkle
        ? `Sparkle Replay! You have met "${currentQuestion.word}" before—let us squish it again!`
        : `Listen closely for the pattern chunk inside "${currentQuestion.word}"!`
    );
    speakAloud(currentQuestion.word, 0.74);
  }, [wordIdx, currentQuestion]);

  // Build scrambled tiles whenever word or builderMode changes
  useEffect(() => {
    if (!currentQuestion) return;
    setPlacedTileIds([]);
    setHintTileId(null);
    setStepCHint(null);
    if (builderMode === 'chunks') {
      setTiles(scrambleChunkTiles(currentQuestion.chunks, currentQuestion.pattern));
    } else {
      setTiles(scrambleWordTiles(currentQuestion.word));
    }
  }, [currentQuestion, builderMode]);

  // Gentle auto-glow hint in Step C if she pauses for 8 seconds
  useEffect(() => {
    if (step !== 'build' || expectedUnits.length === 0 || placedTileIds.length >= expectedUnits.length) {
      return;
    }
    const remaining = tiles.filter((t) => !placedTileIds.includes(t.id));
    const timer = window.setTimeout(() => {
      const nextId = findHintUnitTileId(expectedUnits, placedTileIds.length, remaining);
      setHintTileId(nextId);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [step, expectedUnits, placedTileIds, tiles]);

  if (!currentQuestion) return null;

  const completedBubbles = step === 'celebrate' ? wordIdx + 1 : wordIdx;

  // Step A handler
  const handlePatternTap = (option: string) => {
    if (step !== 'squish') return;
    if (option === currentQuestion.pattern) {
      setSquishedOption(option);
      setStepAHint(null);
      setBuddyMood('cheer');
      setBuddyMessage(`Squish-tastic! "${currentQuestion.pattern}" completes "${targetWord}"! Now trace it in rainbow foam.`);
      playSparkleChime(muted);
      speakAloud(targetWord, 0.76);
      window.setTimeout(() => {
        setStep('trace');
      }, 650);
    } else {
      playSoftBoing(muted);
      setWobbleCount((c) => c + 1);
      setWobblingOption(option);
      setStepAHint(currentQuestion.hint);
      setBuddyMood('encourage');
      setBuddyMessage(`Nice try! ${currentQuestion.hint}`);
      window.setTimeout(() => {
        setWobblingOption((prev) => (prev === option ? null : prev));
      }, 480);
    }
  };

  // Step C handlers
  const handleTileTap = (tile: ScrambledTile) => {
    if (step !== 'build' || placedTileIds.includes(tile.id)) return;
    const isRight = checkNextBuilderUnit(expectedUnits, placedTileIds.length, tile.letter);
    if (isRight) {
      const nextPlaced = [...placedTileIds, tile.id];
      setPlacedTileIds(nextPlaced);
      setHintTileId(null);
      setStepCHint(null);

      if (nextPlaced.length === expectedUnits.length) {
        playSparkleChime(muted);
        speakAloud(targetWord, 0.78);
        setBuddyMood('cheer');
        setBuddyMessage(`Woohoo! +5 Squishy Stars for building "${targetWord}"!`);
        onWordPracticed(targetWord, { wobbles: wobbleCount, hintsUsed });
        setStep('celebrate');
      } else {
        playSquishPop(muted);
        setBuddyMood('idle');
      }
    } else {
      playSoftBoing(muted);
      setWobbleCount((c) => c + 1);
      setWobblingTileId(tile.id);
      setStepCHint('Nice try! Listen to the next sound chunk, or tap Hint for a glow.');
      setBuddyMood('encourage');
      setBuddyMessage('Almost! Take a slow breath and tap Hint anytime if you want a golden glow.');
      window.setTimeout(() => {
        setWobblingTileId((prev) => (prev === tile.id ? null : prev));
      }, 480);
    }
  };

  const handleShowTileHint = () => {
    playSquishPop(muted);
    setHintsUsed((h) => h + 1);
    const remaining = tiles.filter((t) => !placedTileIds.includes(t.id));
    const nextId = findHintUnitTileId(expectedUnits, placedTileIds.length, remaining);
    setHintTileId(nextId);
    const nextUnit = expectedUnits[placedTileIds.length];
    if (nextUnit) {
      const isTeam = nextUnit.length > 1;
      const msg = isTeam
        ? `Look for the glowing "${nextUnit}" sound-team tile!`
        : `Look for the glowing "${nextUnit}" tile!`;
      setStepCHint(msg);
      setBuddyMood('encourage');
      setBuddyMessage(isTeam ? currentQuestion.soundCue : msg);
      speakAloud(isTeam ? `Next comes the ${nextUnit.split('').join(' ')} team in ${targetWord}` : `Next comes ${nextUnit} in ${targetWord}`, 0.78);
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

  const instructionMeta =
    step === 'squish'
      ? {
          icon: <Sparkles className="w-6 h-6 text-[#2E8B67] shrink-0" aria-hidden="true" />,
          text: 'Step 1 of 3: Squish the jelly cube that completes this word.',
        }
      : step === 'trace'
      ? {
          icon: <Hand className="w-6 h-6 text-[#5F489E] shrink-0" aria-hidden="true" />,
          text: `Step 2 of 3: Trace across "${targetWord}" in rainbow foam with your finger.`,
        }
      : step === 'build'
      ? {
          icon: <Blocks className="w-6 h-6 text-[#246A9E] shrink-0" aria-hidden="true" />,
          text:
            builderMode === 'chunks'
              ? 'Step 3 of 3: Snap the sound-team tiles in order to build the word.'
              : 'Step 3 of 3: Tap every single letter tile in order to build the word.',
        }
      : {
          icon: <Sparkles className="w-6 h-6 text-[#8A6300] shrink-0" aria-hidden="true" />,
          text: pickEffortPraise(wordIdx),
        };

  return (
    <div className="relative py-4 flex flex-col items-center gap-5">
      <ConfettiBurst active={step === 'celebrate'} />

      {/* 5 Squishy Bubbles Checklist */}
      <div className="w-full flex flex-col items-center gap-2">
        <div className="flex flex-wrap items-center justify-center gap-2 text-base font-semibold text-[#5F5B74]">
          <span>
            Pattern Lab · {setName} · Word {wordIdx + 1} of {questions.length}
          </span>
          {currentQuestion.isReviewSparkle && (
            <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-[#FFF0B3] border border-[#E5B85C] text-[#6B4E12] text-sm font-bold">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Review Sparkle</span>
            </span>
          )}
        </div>
        <SquishyChecklist
          total={questions.length}
          completedCount={completedBubbles}
          currentIndex={wordIdx}
        />
      </div>

      {/* Live Squishy Buddy Sidekick */}
      <SquishyBuddy
        buddyId={buddyId}
        friendshipPoints={buddyFriendship}
        accessoryId={buddyAccessoryId}
        finish={buddyFinish}
        mood={buddyMood}
        message={buddyMessage}
        muted={muted}
      />

      {/* Meaning & Context Strip (Picture cue + Spoken Sentence for homophones) */}
      <div className="w-full max-w-2xl bg-[#FFFDF9] border-2 border-[#E5DDD0] rounded-3xl px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
        <div className="flex items-start gap-3.5">
          <span
            className="text-3xl sm:text-4xl leading-none select-none shrink-0 mt-0.5"
            aria-hidden="true"
          >
            {currentQuestion.emoji}
          </span>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {instructionMeta.icon}
              <p className="text-base sm:text-lg font-bold text-[#2D2A3E] leading-snug">
                {instructionMeta.text}
              </p>
            </div>
            <p className="text-base text-[#5F5B74] leading-relaxed">
              &ldquo;{currentQuestion.sentence}&rdquo;
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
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
          pattern={currentQuestion.pattern}
          soundCue={currentQuestion.soundCue}
          muted={muted}
          onComplete={() => {
            setBuddyMood('idle');
            setBuddyMessage(
              builderMode === 'chunks'
                ? 'Now snap the colour-coded sound boxes in order! Green tiles keep sound teams together.'
                : 'Letter Challenge! Tap each letter in order to spell the word.'
            );
            setStep('build');
          }}
        />
      )}

      {/* STEP C: SOUND-BOX CHUNK BUILDER (with Single-Letter Toggle) */}
      {step === 'build' && (
        <div className="w-full max-w-2xl flex flex-col items-center gap-6">
          {/* Mode Switcher: Sound Chunks vs Single Letters */}
          <div className="w-full flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm sm:text-base font-semibold text-[#5F5B74]">
              {builderMode === 'chunks'
                ? 'Sound-Box Mode: green tiles keep spelling teams together!'
                : 'Single-Letter Challenge: build one letter at a time!'}
            </span>
            <button
              type="button"
              onClick={() => {
                playSquishPop(muted);
                onToggleBuilderMode();
              }}
              className="squishy-press min-h-[48px] px-4 rounded-2xl bg-[#FFFDF9] hover:bg-[#F5EFE6] border-2 border-[#DFD6C7] text-[#45327A] font-bold text-sm sm:text-base cursor-pointer"
            >
              Switch to {builderMode === 'chunks' ? 'Single Letters' : 'Sound Boxes'}
            </button>
          </div>

          {/* Elkonin Sound-Box Answer Slots */}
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

          {/* Tactile Scrambled Sound / Letter Tiles */}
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
                  className={`squishy-press relative min-h-[72px] sm:min-h-[80px] px-5 rounded-3xl border-3 text-3xl sm:text-4xl font-bold dyslexia-word cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
                    isTeam
                      ? 'min-w-[96px] bg-[#D9F7EA] border-[#52B788] text-[#1D543D] shadow-[0_6px_0_#52B788]'
                      : `min-w-[68px] sm:min-w-[76px] ${TILE_PASTELS[idx % TILE_PASTELS.length]}`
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
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-3xl" aria-hidden="true">
                {currentQuestion.emoji}
              </span>
              <span className="text-2xl font-bold text-[#1D543D]">
                You built &ldquo;{targetWord}&rdquo;!
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF4DC] border border-[#E5B85C] text-[#6B4E12] text-sm font-bold">
                <Star className="w-4 h-4 fill-[#F5B82E] text-[#C98A0C]" aria-hidden="true" />
                <span>+5 Stars</span>
              </span>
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
