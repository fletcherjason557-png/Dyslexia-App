import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Headphones, Sparkles, Square, Star, Users } from 'lucide-react';
import {
  LoungeStory,
  SAMPLE_LOUNGE_STORIES,
  getFullStoryText,
  splitStoryTextIntoSentences,
} from '../utils/stories';
import { SQUISHY_COLLECTION, SquishyFinish } from '../utils/squishies';
import { speakAloud, stopSpeaking } from '../utils/speech';
import { playSoftBoing, playSparkleChime, playSquishPop } from '../utils/sound';
import { ReadAloudButton } from './ReadAloudButton';
import { SquishyChecklist } from './SquishyChecklist';
import { BuddyMood, SquishyBuddy } from './SquishyBuddy';

interface StoryLoungeProps {
  unlockedSquishyIds: string[];
  activePracticeWords: string[];
  activeSetPatternLabel: string;
  buddyId: string;
  buddyFriendship: number;
  buddyAccessoryId?: string | null;
  buddyFinish?: SquishyFinish;
  muted: boolean;
  onSparkBonus: () => void;
  onStoryFinished: (practicedTitle: string) => void;
}

export const StoryLounge: React.FC<StoryLoungeProps> = ({
  unlockedSquishyIds,
  activePracticeWords,
  activeSetPatternLabel,
  buddyId,
  buddyFriendship,
  buddyAccessoryId,
  buddyFinish,
  muted,
  onSparkBonus,
  onStoryFinished,
}) => {
  // Pick a built-in story matching her active phonics pattern if available
  const initialStory = useMemo(() => {
    const match = SAMPLE_LOUNGE_STORIES.find(
      (s) => s.patternTag && s.patternTag.toLowerCase() === activeSetPatternLabel.toLowerCase()
    );
    return match ?? SAMPLE_LOUNGE_STORIES[0];
  }, [activeSetPatternLabel]);

  const [story, setStory] = useState<LoungeStory>(initialStory);
  const [mode, setMode] = useState<'ear' | 'paired'>('ear');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Ear reading state
  const [isReadingAll, setIsReadingAll] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);
  const [activeWordIdx, setActiveWordIdx] = useState<number | null>(null);
  const [earCompletedSentences, setEarCompletedSentences] = useState(0);
  const readingCancelledRef = useRef(false);

  // Paired reading turn checklist
  const [completedTurnIndices, setCompletedTurnIndices] = useState<number[]>([]);

  // 3-Second Gentle Rescue word highlight
  const [rescuedWordKey, setRescuedWordKey] = useState<string | null>(null);

  // Story Spark comprehension question
  const [sparkSolved, setSparkSolved] = useState(false);
  const [wobbleSparkIdx, setWobbleSparkIdx] = useState<number | null>(null);

  // Buddy live reaction
  const [buddyMood, setBuddyMood] = useState<BuddyMood>('idle');
  const [buddyMessage, setBuddyMessage] = useState(
    'Listening with your ears counts 100% as real reading! Tap any word for a gentle rescue.'
  );

  const sentences = useMemo(() => splitStoryTextIntoSentences(getFullStoryText(story)), [story]);

  const highlightWordSet = useMemo(() => {
    const combined = [...activePracticeWords, ...(story.focusWords ?? [])]
      .map((w) => w.toLowerCase().trim())
      .filter(Boolean);
    return new Set(combined);
  }, [activePracticeWords, story.focusWords]);

  useEffect(() => {
    return () => {
      readingCancelledRef.current = true;
      stopSpeaking();
    };
  }, []);

  const handleStopEarReading = () => {
    readingCancelledRef.current = true;
    stopSpeaking();
    setIsReadingAll(false);
    setActiveSentenceIdx(null);
    setActiveWordIdx(null);
  };

  const selectBuiltInStory = (nextStory: LoungeStory) => {
    handleStopEarReading();
    playSquishPop(muted);
    setStory(nextStory);
    setCompletedTurnIndices([]);
    setEarCompletedSentences(0);
    setSparkSolved(false);
    setWobbleSparkIdx(null);
    setBuddyMood('idle');
    setBuddyMessage(`Ooh! "${nextStory.title}" is a great pick! Ready to listen or take turns?`);
  };

  const readSentenceAt = (idx: number) => {
    if (readingCancelledRef.current || idx >= sentences.length) {
      setIsReadingAll(false);
      setActiveSentenceIdx(null);
      setActiveWordIdx(null);
      if (!readingCancelledRef.current && idx >= sentences.length) {
        setEarCompletedSentences(sentences.length);
        setBuddyMood('cheer');
        setBuddyMessage('Awesome ear reading! Try the Story Spark question below, or pop your Mystery Box!');
      }
      return;
    }

    const sentence = sentences[idx];
    const words = sentence.split(/\s+/).filter(Boolean);
    setActiveSentenceIdx(idx);
    setActiveWordIdx(0);
    setEarCompletedSentences((prev) => Math.max(prev, idx));

    speakAloud(sentence, {
      onProgress: (frac) => {
        if (readingCancelledRef.current) return;
        const wIdx = Math.min(words.length - 1, Math.floor(frac * words.length));
        setActiveWordIdx(wIdx);
      },
      onDone: () => {
        if (!readingCancelledRef.current) {
          setEarCompletedSentences((prev) => Math.max(prev, idx + 1));
          readSentenceAt(idx + 1);
        }
      },
    });
  };

  const handleStartEarReading = () => {
    playSquishPop(muted);
    readingCancelledRef.current = false;
    setIsReadingAll(true);
    setBuddyMood('idle');
    setBuddyMessage('Follow the warm yellow glow as the story plays aloud!');
    readSentenceAt(0);
  };

  const handleRescueWord = (rawToken: string, key: string) => {
    const clean = rawToken.replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, '');
    if (!clean) return;
    if (isReadingAll) {
      handleStopEarReading();
    }
    setRescuedWordKey(key);
    speakAloud(clean, { rate: 0.72, forceBrowserFast: true });
    window.setTimeout(() => {
      setRescuedWordKey((curr) => (curr === key ? null : curr));
    }, 900);
  };

  const handleGenerateStory = async () => {
    handleStopEarReading();
    playSquishPop(muted);
    setGenerating(true);
    setGenError(null);
    try {
      const names = SQUISHY_COLLECTION.filter((s) => unlockedSquishyIds.includes(s.id)).map((s) => s.name);
      const res = await fetch('/api/story-lounge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          squishies: names.slice(0, 3),
          practiceWords: activePracticeWords.slice(0, 5),
        }),
      });
      const data = (await res.json()) as LoungeStory & { error?: string };
      if (!res.ok || !data.turns) {
        throw new Error(data.error || 'Could not write a new story right now.');
      }
      setStory(data);
      setCompletedTurnIndices([]);
      setEarCompletedSentences(0);
      setSparkSolved(false);
      setBuddyMood('cheer');
      setBuddyMessage('A brand new K-Pop Demon Hunters story woven with your spelling words!');
      playSparkleChime(muted);
    } catch (err) {
      setGenError(
        err instanceof Error
          ? `${err.message} You can enjoy all 6 built-in HUNTR/X stories above anytime!`
          : 'Story helper needed a quick breather! Enjoy any of the 6 built-in stories above!'
      );
    } finally {
      setGenerating(false);
    }
  };

  const toggleTurnDone = (idx: number) => {
    playSquishPop(muted);
    setCompletedTurnIndices((prev) => {
      const exists = prev.includes(idx);
      const next = exists ? prev.filter((i) => i !== idx) : [...prev, idx];
      if (!exists && next.length === story.turns.length) {
        setBuddyMood('cheer');
        setBuddyMessage('Every turn read! You make Paired Reading look awesome!');
      }
      return next;
    });
  };

  const handleSparkOption = (idx: number) => {
    if (!story.sparkQuestion || sparkSolved) return;
    if (idx === story.sparkQuestion.answerIndex) {
      playSparkleChime(muted);
      setSparkSolved(true);
      setBuddyMood('cheer');
      setBuddyMessage(`${story.sparkQuestion.celebration} +10 Bonus Stars!`);
      speakAloud(story.sparkQuestion.celebration, 0.8);
      onSparkBonus();
    } else {
      playSoftBoing(muted);
      setWobbleSparkIdx(idx);
      setBuddyMood('encourage');
      setBuddyMessage('Good guess! Have another peek at the story and try another answer.');
      window.setTimeout(() => setWobbleSparkIdx((p) => (p === idx ? null : p)), 450);
    }
  };

  const renderInteractiveWords = (text: string, sentenceIndex: number, isActiveSentence: boolean) => {
    const tokens = text.split(/\s+/).filter(Boolean);
    return tokens.map((token, wIdx) => {
      const key = `${sentenceIndex}-${wIdx}`;
      const isHighlightedWord = isActiveSentence && activeWordIdx === wIdx;
      const isRescued = rescuedWordKey === key;
      const cleanLower = token.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '').toLowerCase();
      const isPracticeWord = highlightWordSet.has(cleanLower);
      return (
        <React.Fragment key={key}>
          <button
            type="button"
            onClick={() => handleRescueWord(token, key)}
            aria-label={`Hear word ${token}`}
            className={`inline rounded-lg px-1 py-0.5 transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#5F489E] ${
              isRescued
                ? 'bg-[#B8F0D8] text-[#1D543D] font-bold'
                : isHighlightedWord
                ? 'bg-[#FFF0B3] text-[#2D2A3E] font-bold'
                : isPracticeWord
                ? 'bg-[#FFF4DC] border-b-2 border-[#E5B85C] text-[#5C410A] font-semibold hover:bg-[#FFEBB8]'
                : 'hover:bg-[#FFF0B3]/60'
            }`}
          >
            {token}
          </button>{' '}
        </React.Fragment>
      );
    });
  };

  const checklistTotal = mode === 'ear' ? sentences.length : story.turns.length;
  const checklistCompleted =
    mode === 'ear' ? earCompletedSentences : completedTurnIndices.length;

  const hasEngagedWithStory =
    earCompletedSentences >= 1 || completedTurnIndices.length >= 1 || sparkSolved;

  return (
    <div className="py-4 flex flex-col items-center gap-5">
      {/* Built-in Story Library Picker */}
      <div className="w-full max-w-3xl space-y-2 text-left">
        <div className="text-sm font-bold uppercase tracking-wider text-[#5F5B74]">
          Pick a Built-In Story (Golden words match your phonics patterns!)
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_LOUNGE_STORIES.map((item) => {
            const active = story.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectBuiltInStory(item)}
                className={`squishy-press min-h-[48px] px-4 py-2 rounded-2xl border-2 text-sm sm:text-base font-bold cursor-pointer ${
                  active
                    ? 'bg-[#C7E8FF] border-[#6AB7F0] text-[#1D4E75]'
                    : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#5F5B74] hover:bg-[#F5EFE6]'
                }`}
              >
                {item.patternTag ? `[${item.patternTag}] ` : ''}
                {item.title}
              </button>
            );
          })}
        </div>
      </div>

      <div className="w-full flex flex-col items-center gap-2">
        <div className="text-base font-semibold text-[#5F5B74]">
          Story Lounge · Starring {story.starring.join(' & ')}
        </div>
        <SquishyChecklist
          total={checklistTotal}
          completedCount={checklistCompleted}
          currentIndex={checklistCompleted}
          label="Story Progress"
        />
      </div>

      {/* Live Squishy Buddy */}
      <SquishyBuddy
        buddyId={buddyId}
        friendshipPoints={buddyFriendship}
        accessoryId={buddyAccessoryId}
        finish={buddyFinish}
        mood={buddyMood}
        message={buddyMessage}
        muted={muted}
      />

      {/* Mode Switcher + New Gemini Story Button */}
      <div className="w-full max-w-3xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Reading mode">
          <button
            type="button"
            onClick={() => {
              handleStopEarReading();
              playSquishPop(muted);
              setMode('ear');
            }}
            aria-pressed={mode === 'ear'}
            className={`squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 rounded-2xl border-2 font-bold text-base cursor-pointer ${
              mode === 'ear'
                ? 'bg-[#C7E8FF] border-[#6AB7F0] text-[#1D4E75] shadow-[0_4px_0_#6AB7F0]'
                : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
            }`}
          >
            <Headphones className="w-5 h-5" aria-hidden="true" />
            <span>Ear Reading</span>
          </button>

          <button
            type="button"
            onClick={() => {
              handleStopEarReading();
              playSquishPop(muted);
              setMode('paired');
            }}
            aria-pressed={mode === 'paired'}
            className={`squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 rounded-2xl border-2 font-bold text-base cursor-pointer ${
              mode === 'paired'
                ? 'bg-[#D9F7EA] border-[#6AC79F] text-[#1D543D] shadow-[0_4px_0_#6AC79F]'
                : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
            }`}
          >
            <Users className="w-5 h-5" aria-hidden="true" />
            <span>Paired Reading</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleGenerateStory}
          disabled={generating}
          className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 rounded-2xl bg-[#EAE1FD] hover:bg-[#DFD2FC] border-2 border-[#B59DF0] text-[#45327A] font-bold text-base shadow-[0_4px_0_#B59DF0] cursor-pointer disabled:opacity-60"
        >
          <Sparkles className="w-5 h-5" aria-hidden="true" />
          <span>{generating ? 'Writing Story...' : 'New AI Story with My Words'}</span>
        </button>
      </div>

      {genError && (
        <div className="w-full max-w-3xl bg-[#FFF4DC] border-2 border-[#E5B85C] rounded-2xl px-5 py-3 text-left text-[#6B4E12]">
          {genError}
        </div>
      )}

      {/* Story Book Card */}
      <article className="w-full max-w-3xl bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#E8DFD1] space-y-6 text-left">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE7DA] pb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-[#5F489E] shrink-0" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-bold text-[#2D2A3E]">{story.title}</h2>
          </div>
          {mode === 'ear' && (
            isReadingAll ? (
              <button
                type="button"
                onClick={handleStopEarReading}
                className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-6 rounded-2xl bg-[#FFE4D6] border-2 border-[#F5B08D] text-[#7A351D] font-bold text-base shadow-[0_4px_0_#F5B08D] cursor-pointer"
              >
                <Square className="w-5 h-5 fill-current" aria-hidden="true" />
                <span>Stop Reading</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartEarReading}
                className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-6 rounded-2xl bg-[#C7E8FF] hover:bg-[#B2DEFC] border-2 border-[#86C7F7] text-[#1D4E75] font-bold text-base shadow-[0_4px_0_#86C7F7] cursor-pointer"
              >
                <Headphones className="w-5 h-5" aria-hidden="true" />
                <span>Play Story Aloud</span>
              </button>
            )
          )}
        </div>

        {/* Mode A: Ear Reading */}
        {mode === 'ear' && (
          <div className="space-y-4 text-xl sm:text-2xl leading-[1.9] text-[#2D2A3E]">
            {sentences.map((sentence, sIdx) => {
              const isActive = activeSentenceIdx === sIdx;
              return (
                <p
                  key={sIdx}
                  className={`p-3 rounded-2xl transition-colors ${
                    isActive ? 'bg-[#FFF9E6] border-2 border-[#F5D469]' : ''
                  }`}
                >
                  {renderInteractiveWords(sentence, sIdx, isActive)}
                </p>
              );
            })}
          </div>
        )}

        {/* Mode B: Paired Reading */}
        {mode === 'paired' && (
          <div className="space-y-5">
            {story.turns.map((turn, idx) => {
              const isParent = turn.role === 'parent';
              const isDone = completedTurnIndices.includes(idx);
              return (
                <div
                  key={idx}
                  className={`rounded-3xl p-5 sm:p-6 border-2 space-y-3 ${
                    isParent
                      ? 'bg-[#EDF6FF] border-[#96C7F2]'
                      : 'bg-[#ECF9F2] border-[#8AD9B8]'
                  } ${isDone ? 'opacity-85' : ''}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`text-base font-bold ${
                        isParent ? 'text-[#1D4E75]' : 'text-[#1D543D]'
                      }`}
                    >
                      {isParent ? 'Parent Turn (Longer Read)' : 'My Turn (Short & Clear)'}
                    </span>

                    <div className="flex items-center gap-2">
                      <ReadAloudButton
                        textToSpeak={turn.text}
                        label="Hear Turn"
                        variant="soft"
                      />
                      <button
                        type="button"
                        onClick={() => toggleTurnDone(idx)}
                        className={`squishy-press min-h-[56px] px-4 rounded-2xl border-2 font-bold text-base cursor-pointer ${
                          isDone
                            ? 'bg-[#2E8B67] border-[#1A543D] text-white'
                            : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
                        }`}
                      >
                        {isDone ? 'Read!' : 'Done Turn'}
                      </button>
                    </div>
                  </div>

                  <p className="text-xl sm:text-2xl leading-[1.9] text-[#2D2A3E]">
                    {renderInteractiveWords(turn.text, idx, false)}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Story Spark Comprehension Mini-Quiz */}
        {story.sparkQuestion && (
          <section className="rounded-3xl bg-[#F6F1FF] border-2 border-[#C8B6F5] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[#45327A] font-bold text-lg sm:text-xl">
                <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Story Spark Bonus (+10 Stars)</span>
              </div>
              <ReadAloudButton
                textToSpeak={`${story.sparkQuestion.prompt} Options: ${story.sparkQuestion.options.join(', or ')}.`}
                label="Hear Question"
                variant="soft"
              />
            </div>

            <p className="text-lg font-bold text-[#2D2A3E]">{story.sparkQuestion.prompt}</p>

            {sparkSolved ? (
              <div className="flex items-center gap-2.5 bg-[#D9F7EA] border-2 border-[#8AD9B8] text-[#1D543D] rounded-2xl px-4 py-3 font-bold text-base sm:text-lg animate-squish-pop">
                <Check className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>{story.sparkQuestion.celebration}</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {story.sparkQuestion.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSparkOption(idx)}
                    className={`squishy-press min-h-[60px] px-4 py-3 rounded-2xl bg-[#FFFDF9] hover:bg-[#EAE1FD] border-2 border-[#C8B6F5] text-[#2D2A3E] font-bold text-base text-left cursor-pointer ${
                      wobbleSparkIdx === idx ? 'animate-gentle-wobble' : ''
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        <div className="pt-4 border-t border-[#EFE7DA] flex flex-wrap items-center justify-between gap-4">
          <p className="text-base text-[#5F5B74]">
            {hasEngagedWithStory
              ? 'Ready to celebrate your reading with a Mystery Stage Box!'
              : 'Press Play Story Aloud or check off a turn first to unlock your Mystery Stage Box!'}
          </p>
          <button
            type="button"
            disabled={!hasEngagedWithStory}
            onClick={() => {
              handleStopEarReading();
              playSparkleChime(muted);
              onStoryFinished(story.title);
            }}
            className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] disabled:bg-[#B8D9CB] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] disabled:shadow-none cursor-pointer"
          >
            <Star className="w-5 h-5 fill-[#FFE082] text-[#FFE082]" aria-hidden="true" />
            <span>Finished Story! Open Mystery Box</span>
          </button>
        </div>
      </article>
    </div>
  );
};
