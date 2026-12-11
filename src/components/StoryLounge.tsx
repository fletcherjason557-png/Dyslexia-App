import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Headphones, Sparkles, Square, Users } from 'lucide-react';
import {
  DECODABLE_PASSAGES,
  ReadingPassage,
  getFullStoryText,
  splitStoryTextIntoSentences,
} from '../utils/stories';
import { speakAloud, stopSpeaking } from '../utils/speech';
import { playSoftBoing, playSparkleChime, playSquishPop } from '../utils/sound';
import { ReadAloudButton } from './ReadAloudButton';
import { SquishyChecklist } from './SquishyChecklist';

interface StoryLoungeProps {
  activePracticeWords: string[];
  activeSetPatternLabel: string;
  muted: boolean;
  onPassageCompleted: (title: string) => void;
}

export const StoryLounge: React.FC<StoryLoungeProps> = ({
  activePracticeWords,
  activeSetPatternLabel,
  muted,
  onPassageCompleted,
}) => {
  const initialPassage = useMemo(() => {
    const match = DECODABLE_PASSAGES.find(
      (s) => s.patternTag.toLowerCase() === activeSetPatternLabel.toLowerCase()
    );
    return match ?? DECODABLE_PASSAGES[0];
  }, [activeSetPatternLabel]);

  const [passage, setPassage] = useState<ReadingPassage>(initialPassage);
  const [mode, setMode] = useState<'ear' | 'paired'>('ear');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const [isReadingAll, setIsReadingAll] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);
  const [activeWordIdx, setActiveWordIdx] = useState<number | null>(null);
  const [earCompletedSentences, setEarCompletedSentences] = useState(0);
  const readingCancelledRef = useRef(false);

  const [completedTurnIndices, setCompletedTurnIndices] = useState<number[]>([]);
  const [rescuedWordKey, setRescuedWordKey] = useState<string | null>(null);

  const [compSolved, setCompSolved] = useState(false);
  const [wobbleCompIdx, setWobbleCompIdx] = useState<number | null>(null);
  const [markedRead, setMarkedRead] = useState(false);

  const sentences = useMemo(() => splitStoryTextIntoSentences(getFullStoryText(passage)), [passage]);

  const highlightWordSet = useMemo(() => {
    const combined = [...activePracticeWords, ...passage.focusWords]
      .map((w) => w.toLowerCase().trim())
      .filter(Boolean);
    return new Set(combined);
  }, [activePracticeWords, passage.focusWords]);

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

  const selectPassage = (next: ReadingPassage) => {
    handleStopEarReading();
    playSquishPop(muted);
    setPassage(next);
    setCompletedTurnIndices([]);
    setEarCompletedSentences(0);
    setCompSolved(false);
    setWobbleCompIdx(null);
    setMarkedRead(false);
  };

  const readSentenceAt = (idx: number) => {
    if (readingCancelledRef.current || idx >= sentences.length) {
      setIsReadingAll(false);
      setActiveSentenceIdx(null);
      setActiveWordIdx(null);
      if (!readingCancelledRef.current && idx >= sentences.length) {
        setEarCompletedSentences(sentences.length);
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

  const handleGeneratePassage = async () => {
    handleStopEarReading();
    playSquishPop(muted);
    setGenerating(true);
    setGenError(null);
    try {
      const res = await fetch('/api/story-lounge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          practiceWords: activePracticeWords.slice(0, 5),
        }),
      });
      const data = (await res.json()) as ReadingPassage & { error?: string };
      if (!res.ok || !data.turns) {
        throw new Error(data.error || 'Could not write a new passage right now.');
      }
      setPassage(data);
      setCompletedTurnIndices([]);
      setEarCompletedSentences(0);
      setCompSolved(false);
      setMarkedRead(false);
      playSparkleChime(muted);
    } catch (err) {
      setGenError(
        err instanceof Error
          ? err.message
          : 'Could not generate a new passage right now. Enjoy our 6 built-in passages above!'
      );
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

  const handleCompOption = (idx: number) => {
    if (compSolved) return;
    if (idx === passage.comprehension.answerIndex) {
      playSparkleChime(muted);
      setCompSolved(true);
      speakAloud(passage.comprehension.celebration, 0.8);
      if (!markedRead) {
        setMarkedRead(true);
        onPassageCompleted(passage.title);
      }
    } else {
      playSoftBoing(muted);
      setWobbleCompIdx(idx);
      window.setTimeout(() => setWobbleCompIdx((p) => (p === idx ? null : p)), 450);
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
            className={`inline rounded-lg px-1 py-0.5 transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#2E6F5E] ${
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

  const checklistTotal = mode === 'ear' ? sentences.length : passage.turns.length;
  const checklistCompleted = mode === 'ear' ? earCompletedSentences : completedTurnIndices.length;

  return (
    <div className="py-4 flex flex-col items-center gap-5">
      {/* Structured Passage Selector */}
      <div className="w-full max-w-3xl space-y-2 text-left">
        <div className="text-sm font-bold uppercase tracking-wider text-[#5F5B74]">
          Choose a Decodable Reading Passage (Golden words match your phonics targets!)
        </div>
        <div className="flex flex-wrap gap-2">
          {DECODABLE_PASSAGES.map((item) => {
            const active = passage.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectPassage(item)}
                className={`squishy-press min-h-[48px] px-4 py-2 rounded-2xl border-2 text-sm sm:text-base font-bold cursor-pointer ${
                  active
                    ? 'bg-[#C7E8FF] border-[#6AB7F0] text-[#1D4E75]'
                    : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#5F5B74] hover:bg-[#F5EFE6]'
                }`}
              >
                [{item.patternTag}] {item.title}
              </button>
            );
          })}
        </div>
      </div>

      <div className="w-full flex flex-col items-center gap-2">
        <div className="text-base font-semibold text-[#5F5B74]">
          Decodable Reading · {passage.topic} · Tap ANY word for instant audio rescue
        </div>
        <SquishyChecklist
          total={checklistTotal}
          completedCount={checklistCompleted}
          currentIndex={checklistCompleted}
          label="Reading Progress"
        />
      </div>

      {/* Mode Switcher */}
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
            <span>Paired Reading (with Daddy)</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleGeneratePassage}
          disabled={generating}
          className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 rounded-2xl bg-[#F3EEFE] hover:bg-[#EAE1FD] border-2 border-[#B59DF0] text-[#45327A] font-bold text-base shadow-[0_4px_0_#B59DF0] cursor-pointer disabled:opacity-60"
        >
          <Sparkles className="w-5 h-5" aria-hidden="true" />
          <span>{generating ? 'Writing Passage...' : 'New Passage with My Words'}</span>
        </button>
      </div>

      {genError && (
        <div className="w-full max-w-3xl bg-[#FFF4DC] border-2 border-[#E5B85C] rounded-2xl px-5 py-3 text-left text-[#6B4E12]">
          {genError}
        </div>
      )}

      {/* Passage Card */}
      <article className="w-full max-w-3xl bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#E8DFD1] space-y-6 text-left">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE7DA] pb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-[#2E8B67] shrink-0" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-bold text-[#2D2A3E]">{passage.title}</h2>
          </div>
          {mode === 'ear' &&
            (isReadingAll ? (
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
                <span>Play Passage Aloud</span>
              </button>
            ))}
        </div>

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

        {mode === 'paired' && (
          <div className="space-y-5">
            {passage.turns.map((turn, idx) => {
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
                      {isParent ? 'Daddy’s Turn (Longer Read)' : 'My Turn (Short & Decodable)'}
                    </span>

                    <div className="flex items-center gap-2">
                      <ReadAloudButton textToSpeak={turn.text} label="Hear Turn" variant="soft" />
                      <button
                        type="button"
                        onClick={() => toggleTurnDone(idx)}
                        className={`squishy-press min-h-[52px] px-4 rounded-2xl border-2 font-bold text-base cursor-pointer ${
                          isDone
                            ? 'bg-[#2E8B67] border-[#1A543D] text-white'
                            : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
                        }`}
                      >
                        {isDone ? 'Read!' : 'Mark Done'}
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

        {/* Comprehension Check */}
        <section className="rounded-3xl bg-[#F3EEFE] border-2 border-[#C8B6F5] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="font-bold text-lg sm:text-xl text-[#45327A]">
              Comprehension Check
            </div>
            <ReadAloudButton
              textToSpeak={`${passage.comprehension.prompt} Options: ${passage.comprehension.options.join(', or ')}.`}
              label="Hear Question"
              variant="soft"
            />
          </div>

          <p className="text-lg font-bold text-[#2D2A3E]">{passage.comprehension.prompt}</p>

          {compSolved ? (
            <div className="flex items-center gap-2.5 bg-[#D9F7EA] border-2 border-[#8AD9B8] text-[#1D543D] rounded-2xl px-4 py-3 font-bold text-base sm:text-lg animate-squish-pop">
              <Check className="w-6 h-6 shrink-0" aria-hidden="true" />
              <span>{passage.comprehension.celebration}</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {passage.comprehension.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleCompOption(idx)}
                  className={`squishy-press min-h-[60px] px-4 py-3 rounded-2xl bg-[#FFFDF9] hover:bg-[#EAE1FD] border-2 border-[#C8B6F5] text-[#2D2A3E] font-bold text-base text-left cursor-pointer ${
                    wobbleCompIdx === idx ? 'animate-gentle-wobble' : ''
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </section>

        <div className="pt-3 border-t border-[#EFE7DA] flex flex-wrap items-center justify-between gap-4">
          <p className="text-base text-[#5F5B74]">
            Listening with your ears and following along builds real reading fluency!
          </p>
          {markedRead ? (
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#D9F7EA] text-[#1D543D] font-bold">
              <Check className="w-5 h-5" aria-hidden="true" />
              <span>Passage Logged!</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                handleStopEarReading();
                playSparkleChime(muted);
                setMarkedRead(true);
                onPassageCompleted(passage.title);
              }}
              className="squishy-press min-h-[56px] px-6 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-base sm:text-lg shadow-[0_4px_0_#1A543D] cursor-pointer"
            >
              Mark Passage Complete
            </button>
          )}
        </div>
      </article>
    </div>
  );
};
