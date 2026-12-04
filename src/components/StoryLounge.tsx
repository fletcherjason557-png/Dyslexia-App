import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Headphones, Sparkles, Square, Users } from 'lucide-react';
import {
  LoungeStory,
  SAMPLE_LOUNGE_STORIES,
  getFullStoryText,
  splitStoryTextIntoSentences,
} from '../utils/stories';
import { SQUISHY_COLLECTION } from '../utils/squishies';
import { speakAloud, stopSpeaking } from '../utils/speech';
import { playSparkleChime, playSquishPop } from '../utils/sound';
import { ReadAloudButton } from './ReadAloudButton';
import { SquishyChecklist } from './SquishyChecklist';

interface StoryLoungeProps {
  unlockedSquishyIds: string[];
  muted: boolean;
  onStoryFinished: (practicedTitle: string) => void;
}

export const StoryLounge: React.FC<StoryLoungeProps> = ({
  unlockedSquishyIds,
  muted,
  onStoryFinished,
}) => {
  const [story, setStory] = useState<LoungeStory>(SAMPLE_LOUNGE_STORIES[0]);
  const [mode, setMode] = useState<'ear' | 'paired'>('ear');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Ear reading state
  const [isReadingAll, setIsReadingAll] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);
  const [activeWordIdx, setActiveWordIdx] = useState<number | null>(null);
  const readingCancelledRef = useRef(false);

  // Paired reading turn checklist
  const [completedTurnIndices, setCompletedTurnIndices] = useState<number[]>([]);

  // 3-Second Gentle Rescue word highlight
  const [rescuedWordKey, setRescuedWordKey] = useState<string | null>(null);

  const sentences = useMemo(() => splitStoryTextIntoSentences(getFullStoryText(story)), [story]);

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

  const readSentenceAt = (idx: number) => {
    if (readingCancelledRef.current || idx >= sentences.length) {
      setIsReadingAll(false);
      setActiveSentenceIdx(null);
      setActiveWordIdx(null);
      return;
    }

    const sentence = sentences[idx];
    const words = sentence.split(/\s+/).filter(Boolean);
    setActiveSentenceIdx(idx);
    setActiveWordIdx(0);

    speakAloud(sentence, {
      onProgress: (frac) => {
        if (readingCancelledRef.current) return;
        const wIdx = Math.min(words.length - 1, Math.floor(frac * words.length));
        setActiveWordIdx(wIdx);
      },
      onDone: () => {
        if (!readingCancelledRef.current) {
          readSentenceAt(idx + 1);
        }
      },
    });
  };

  const handleStartEarReading = () => {
    playSquishPop(muted);
    readingCancelledRef.current = false;
    setIsReadingAll(true);
    readSentenceAt(0);
  };

  const handleRescueWord = (rawToken: string, key: string) => {
    const clean = rawToken.replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, '');
    if (!clean) return;
    if (isReadingAll) {
      handleStopEarReading();
    }
    setRescuedWordKey(key);
    // Instant soft rescue so she never stalls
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
        body: JSON.stringify({ squishies: names.slice(0, 3) }),
      });
      const data = (await res.json()) as LoungeStory & { error?: string };
      if (!res.ok || !data.turns) {
        throw new Error(data.error || 'Could not write a new story right now.');
      }
      setStory(data);
      setCompletedTurnIndices([]);
      playSparkleChime(muted);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Story helper needed a squish! Try again.');
    } finally {
      setGenerating(false);
    }
  };

  const toggleTurnDone = (idx: number) => {
    playSquishPop(muted);
    setCompletedTurnIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const renderInteractiveWords = (text: string, sentenceIndex: number, isActiveSentence: boolean) => {
    const tokens = text.split(/\s+/).filter(Boolean);
    return tokens.map((token, wIdx) => {
      const key = `${sentenceIndex}-${wIdx}`;
      const isHighlightedWord = isActiveSentence && activeWordIdx === wIdx;
      const isRescued = rescuedWordKey === key;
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
                : 'hover:bg-[#FFF0B3]/60'
            }`}
          >
            {token}
          </button>{' '}
        </React.Fragment>
      );
    });
  };

  return (
    <div className="py-4 flex flex-col items-center gap-6">
      <div className="w-full flex flex-col items-center gap-2">
        <div className="text-base font-semibold text-[#5F5B74]">
          Story Lounge · Starring {story.starring.join(' & ')}
        </div>
        <SquishyChecklist
          total={story.turns.length}
          completedCount={mode === 'paired' ? completedTurnIndices.length : isReadingAll && activeSentenceIdx !== null ? Math.min(story.turns.length, activeSentenceIdx + 1) : 0}
          currentIndex={completedTurnIndices.length}
          label="Story Progress"
        />
      </div>

      {/* Single clear instruction */}
      <div className="w-full max-w-3xl bg-[#FFFDF9] border-2 border-[#E5DDD0] rounded-3xl px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
        <div className="flex items-start gap-3">
          <BookOpen className="w-6 h-6 text-[#5F489E] mt-1 shrink-0" aria-hidden="true" />
          <p className="text-lg font-semibold text-[#2D2A3E] leading-relaxed">
            {mode === 'ear'
              ? 'Ear Reading: Follow the yellow glow, and tap ANY word for a 3-second rescue!'
              : 'Paired Reading: Take turns reading aloud—tap ANY word if you want help!'}
          </p>
        </div>
        <ReadAloudButton
          textToSpeak={
            mode === 'ear'
              ? 'Press Play Story to listen and follow along. Tap any word anytime if you want to hear it.'
              : 'Take turns reading Parent Turn and My Turn. Tap any word anytime to hear it softly.'
          }
          label="Read Step"
          variant="soft"
        />
      </div>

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
          <span>{generating ? 'Writing Story...' : 'New Squishy Story'}</span>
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
          <h2 className="text-2xl sm:text-3xl font-bold text-[#2D2A3E]">{story.title}</h2>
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

        {/* Mode A: Ear Reading (Sentence-by-sentence with real-time word glow) */}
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

        {/* Mode B: Paired Reading (Parent Turn vs My Turn) */}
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
                  } ${isDone ? 'opacity-80' : ''}`}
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

        <div className="pt-4 border-t border-[#EFE7DA] flex flex-wrap items-center justify-between gap-4">
          <p className="text-base text-[#5F5B74]">
            Listening with your ears counts 100% as real reading!
          </p>
          <button
            type="button"
            onClick={() => {
              handleStopEarReading();
              playSparkleChime(muted);
              onStoryFinished(story.title);
            }}
            className="squishy-press min-h-[56px] px-7 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
          >
            Finished Story! Open Mystery Box
          </button>
        </div>
      </article>
    </div>
  );
};
