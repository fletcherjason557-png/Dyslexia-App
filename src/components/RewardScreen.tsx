import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Gift, RefreshCw, Sparkles } from 'lucide-react';
import { SquishyToy } from '../utils/squishies';
import { SquishySvg } from './SquishySvg';
import { ConfettiBurst } from './ConfettiBurst';
import { ReadAloudButton } from './ReadAloudButton';
import { playBoxOpenFanfare, playSquishPop, playUniqueSquishySound } from '../utils/sound';
import { pickEffortPraise } from '../utils/praise';

interface RewardScreenProps {
  squishy: SquishyToy;
  isNewUnlock: boolean;
  practicedWords: string[];
  headline?: string;
  muted: boolean;
  onPlayAgain: () => void;
  onOpenShelf: () => void;
}

function renderHighlightedStory(story: string, words: string[]) {
  const unique = Array.from(new Set(words.map((w) => w.toLowerCase()).filter(Boolean)));
  if (unique.length === 0) return story;
  const escaped = unique.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(\\b(?:${escaped.join('|')})\\b)`, 'gi');
  const parts = story.split(regex);

  return parts.map((part, idx) => {
    const isWord = unique.includes(part.toLowerCase());
    if (!isWord) return <React.Fragment key={idx}>{part}</React.Fragment>;
    return (
      <span
        key={idx}
        className="inline-block px-2 py-0.5 mx-0.5 rounded-xl bg-[#FFF0B3] border border-[#E5B85C] text-[#5C410A] font-bold"
      >
        {part}
      </span>
    );
  });
}

export const RewardScreen: React.FC<RewardScreenProps> = ({
  squishy,
  isNewUnlock,
  practicedWords,
  headline = 'Amazing effort! You earned a mystery squishy!',
  muted,
  onPlayAgain,
  onOpenShelf,
}) => {
  const [boxOpened, setBoxOpened] = useState(false);
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [squishing, setSquishing] = useState(false);

  const [story, setStory] = useState<string>('');
  const [storyLoading, setStoryLoading] = useState<boolean>(false);
  const [storyError, setStoryError] = useState<string | null>(null);

  const storyWords = useMemo(
    () => (practicedWords.length >= 3 ? practicedWords.slice(0, 5) : ['bright', 'dream', 'magic', 'smile']),
    [practicedWords]
  );

  const fetchStory = useCallback(async () => {
    setStoryLoading(true);
    setStoryError(null);
    try {
      const response = await fetch('/api/story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          squishyName: squishy.name,
          squishyTrait: squishy.storyTrait,
          words: storyWords,
        }),
      });
      const data = (await response.json()) as { story?: string; error?: string };
      if (!response.ok || !data.story) {
        throw new Error(data.error || 'Could not write your story right now.');
      }
      setStory(data.story);
    } catch (err) {
      setStoryError(err instanceof Error ? err.message : 'Oops! Could not load your story.');
    } finally {
      setStoryLoading(false);
    }
  }, [squishy.name, squishy.storyTrait, storyWords]);

  useEffect(() => {
    fetchStory();
  }, [fetchStory]);

  const handleOpenBox = () => {
    setBoxOpened(true);
    playBoxOpenFanfare(muted);
  };

  const handleSquishToy = () => {
    playUniqueSquishySound(squishy.id, muted);
    setPaletteIdx((i) => (i + 1) % squishy.palettes.length);
    setSquishing(true);
    window.setTimeout(() => setSquishing(false), 430);
  };

  return (
    <div className="relative py-6 pb-12 flex flex-col items-center gap-7">
      <ConfettiBurst active={boxOpened} />

      {!boxOpened ? (
        <div className="w-full max-w-lg bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2.25rem] p-8 sm:p-10 shadow-[0_10px_0_#E8DFD1] flex flex-col items-start gap-6 text-left">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#2D2A3E]">{headline}</h2>
          <p className="text-lg text-[#5F5B74] leading-relaxed">{pickEffortPraise(practicedWords.length)}</p>
          <div className="w-full flex flex-col items-center gap-4 pt-2">
            <button
              type="button"
              onClick={handleOpenBox}
              aria-label="Tap to pop open Mystery Squishy Box"
              className="squishy-press flex flex-col items-center justify-center gap-4 w-56 h-56 rounded-[2rem] bg-[#EAE1FD] hover:bg-[#DFD2FC] border-4 border-[#B59DF0] shadow-[0_10px_0_#B59DF0] text-[#45327A] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
            >
              <Gift className="w-20 h-20 animate-jelly-float" aria-hidden="true" />
              <span className="text-xl font-bold px-4">Tap to Pop Open!</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Revealed Squishy Card */}
          <div className="w-full max-w-2xl bg-[#D9F7EA] border-3 border-[#8AD9B8] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#8AD9B8] flex flex-col sm:flex-row items-center gap-6 animate-squish-pop text-left">
            <button
              type="button"
              onClick={handleSquishToy}
              aria-label={`Squish ${squishy.name}`}
              className={`squishy-press shrink-0 p-3 rounded-3xl bg-[#FFFDF9]/80 border-2 border-[#8AD9B8] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
                squishing ? 'animate-squish-pop' : ''
              }`}
            >
              <SquishySvg squishy={squishy} paletteIndex={paletteIdx} className="w-32 h-32" />
            </button>
            <div className="space-y-2">
              <div className="text-sm font-bold uppercase tracking-wider text-[#207251]">
                {isNewUnlock ? 'New Squishy Unlocked!' : 'Bonus Squishy Surprise!'}
              </div>
              <h2 className="text-3xl font-bold text-[#1D543D]">{squishy.name}</h2>
              <p className="text-lg text-[#2B6B50]">{squishy.tagline}</p>
              <p className="text-base text-[#207251]">
                Tap {squishy.name} to squish &amp; change colour!
              </p>
            </div>
          </div>

          {/* Silly 3-Sentence Story Card */}
          <section
            aria-label="Silly Squishy Story"
            className="w-full max-w-2xl bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#E8DFD1] space-y-5 text-left"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xl sm:text-2xl font-bold text-[#2D2A3E] flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-[#8A6300]" aria-hidden="true" />
                <span>{squishy.name}&rsquo;s Silly Story</span>
              </h3>
              {story && (
                <ReadAloudButton
                  textToSpeak={story}
                  label="Read Story to Me"
                  variant="primary"
                  rate={0.84}
                />
              )}
            </div>

            {storyLoading ? (
              <div className="py-8 text-center space-y-3">
                <div className="inline-block w-10 h-10 rounded-full border-4 border-[#B59DF0] border-t-transparent animate-spin" />
                <p className="text-lg text-[#5F5B74]">Writing a silly story starring {squishy.name}...</p>
              </div>
            ) : storyError ? (
              <div className="bg-[#FFF4DC] border-2 border-[#E5B85C] rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <p className="text-base text-[#6B4E12]">{storyError}</p>
                <button
                  type="button"
                  onClick={fetchStory}
                  className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 rounded-2xl bg-[#FFFDF9] border-2 border-[#E5B85C] text-[#6B4E12] font-bold whitespace-nowrap cursor-pointer"
                >
                  <RefreshCw className="w-5 h-5" aria-hidden="true" />
                  <span>Try Again</span>
                </button>
              </div>
            ) : (
              <p className="text-xl sm:text-2xl leading-[1.85] text-[#2D2A3E]">
                {renderHighlightedStory(story, storyWords)}
              </p>
            )}

            <div className="pt-2 text-base text-[#5F5B74]">
              Story words: {Array.from(new Set(storyWords)).join(' · ')}
            </div>
          </section>

          {/* Bottom Navigation CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 w-full max-w-2xl">
            <button
              type="button"
              onClick={() => {
                playSquishPop(muted);
                onPlayAgain();
              }}
              className="squishy-press min-h-[56px] px-7 py-3.5 rounded-2xl bg-[#C7E8FF] hover:bg-[#B2DEFC] border-2 border-[#86C7F7] text-[#1D4E75] font-bold text-lg shadow-[0_5px_0_#86C7F7] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
            >
              Keep Practising
            </button>
            <button
              type="button"
              onClick={() => {
                playSquishPop(muted);
                onOpenShelf();
              }}
              className="squishy-press min-h-[56px] px-7 py-3.5 rounded-2xl bg-[#FFE4D6] hover:bg-[#FFD8C4] border-2 border-[#F5B08D] text-[#7A351D] font-bold text-lg shadow-[0_5px_0_#F5B08D] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
            >
              Visit My Squishy Shelf
            </button>
          </div>
        </>
      )}
    </div>
  );
};
