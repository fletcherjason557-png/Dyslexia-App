import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Gift, RefreshCw, Sparkles, Star } from 'lucide-react';
import { SquishyFinish, SquishyToy } from '../utils/squishies';
import { buildOfflineFallbackStory } from '../utils/stories';
import { SquishySvg } from './SquishySvg';
import { ConfettiBurst } from './ConfettiBurst';
import { ReadAloudButton } from './ReadAloudButton';
import { playBoxOpenFanfare, playSquishPop, playUniqueSquishySound } from '../utils/sound';
import { pickEffortPraise } from '../utils/praise';

interface RewardScreenProps {
  squishy: SquishyToy;
  isNewUnlock: boolean;
  finishAwarded: SquishyFinish;
  isFinishUpgrade: boolean;
  starsEarned: number;
  accessoryId?: string | null;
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

const TAP_PROMPTS = [
  'Tap 1 of 3: Squish the Box!',
  'Tap 2 of 3: Wiggle & Shake!',
  'Tap 3 of 3: POP IT OPEN!',
];

export const RewardScreen: React.FC<RewardScreenProps> = ({
  squishy,
  isNewUnlock,
  finishAwarded,
  isFinishUpgrade,
  starsEarned,
  accessoryId,
  practicedWords,
  headline = 'Amazing effort! You earned a mystery squishy!',
  muted,
  onPlayAgain,
  onOpenShelf,
}) => {
  const [boxTaps, setBoxTaps] = useState(0);
  const [boxWiggling, setBoxWiggling] = useState(false);
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [squishing, setSquishing] = useState(false);

  const [story, setStory] = useState<string>('');
  const [storyLoading, setStoryLoading] = useState<boolean>(false);
  const [usingFallback, setUsingFallback] = useState<boolean>(false);

  const boxOpened = boxTaps >= 3;

  const storyWords = useMemo(
    () => (practicedWords.length >= 3 ? practicedWords.slice(0, 5) : ['bright', 'dream', 'magic', 'smile']),
    [practicedWords]
  );

  const fetchStory = useCallback(async () => {
    setStoryLoading(true);
    setUsingFallback(false);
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
        throw new Error(data.error || 'fallback');
      }
      setStory(data.story);
    } catch {
      // Seamless local story so reward screen NEVER fails offline
      setStory(buildOfflineFallbackStory(squishy.name, squishy.storyTrait, storyWords));
      setUsingFallback(true);
    } finally {
      setStoryLoading(false);
    }
  }, [squishy.name, squishy.storyTrait, storyWords]);

  useEffect(() => {
    fetchStory();
  }, [fetchStory]);

  const handleTapBox = () => {
    const next = boxTaps + 1;
    setBoxTaps(next);
    if (next >= 3) {
      playBoxOpenFanfare(muted);
    } else {
      playSquishPop(muted);
      setBoxWiggling(true);
      window.setTimeout(() => setBoxWiggling(false), 450);
    }
  };

  const handleSquishToy = () => {
    playUniqueSquishySound(squishy.id, muted);
    setPaletteIdx((i) => (i + 1) % squishy.palettes.length);
    setSquishing(true);
    window.setTimeout(() => setSquishing(false), 430);
  };

  const finishBadgeLabel =
    finishAwarded === 'galaxy'
      ? '🌌 Ultra Galaxy Finish!'
      : finishAwarded === 'shimmer'
      ? '✨ Shimmer Sparkle Finish!'
      : '🫧 Classic Squishy';

  return (
    <div className="relative py-6 pb-12 flex flex-col items-center gap-7">
      <ConfettiBurst active={boxOpened} />

      {!boxOpened ? (
        <div className="w-full max-w-lg bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2.25rem] p-8 sm:p-10 shadow-[0_10px_0_#E8DFD1] flex flex-col items-start gap-6 text-left">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF4DC] border border-[#E5B85C] text-[#6B4E12] font-bold text-base">
            <Star className="w-5 h-5 fill-[#F5B82E] text-[#C98A0C]" aria-hidden="true" />
            <span>+{starsEarned} Squishy Stars Earned!</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#2D2A3E]">{headline}</h2>
          <p className="text-lg text-[#5F5B74] leading-relaxed">{pickEffortPraise(practicedWords.length)}</p>
          <div className="w-full flex flex-col items-center gap-4 pt-2">
            <button
              type="button"
              onClick={handleTapBox}
              aria-label={TAP_PROMPTS[boxTaps] ?? 'Pop open Mystery Squishy Box'}
              className={`squishy-press flex flex-col items-center justify-center gap-4 w-60 h-60 rounded-[2rem] border-4 text-[#45327A] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] transition-all ${
                boxTaps === 0
                  ? 'bg-[#EAE1FD] hover:bg-[#DFD2FC] border-[#B59DF0] shadow-[0_10px_0_#B59DF0]'
                  : boxTaps === 1
                  ? 'bg-[#FFE4D6] hover:bg-[#FFD6C2] border-[#F5B08D] shadow-[0_10px_0_#F5B08D] scale-105'
                  : 'bg-[#FFF0B3] hover:bg-[#FFE58A] border-[#E5B85C] shadow-[0_10px_0_#E5B85C] scale-110'
              } ${boxWiggling ? 'animate-gentle-wobble' : ''}`}
            >
              <Gift className="w-20 h-20 animate-jelly-float" aria-hidden="true" />
              <span className="text-xl font-bold px-4 text-center">
                {TAP_PROMPTS[boxTaps] ?? 'POP IT OPEN!'}
              </span>
            </button>
            <div className="flex items-center gap-2" aria-label={`${boxTaps} of 3 squish taps`}>
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className={`w-4 h-4 rounded-full border-2 transition-colors ${
                    dot < boxTaps
                      ? 'bg-[#8AD9B8] border-[#2E8B67]'
                      : 'bg-[#F5EFE6] border-[#DFD6C7]'
                  }`}
                />
              ))}
            </div>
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
              className={`squishy-press shrink-0 p-3 rounded-3xl bg-[#FFFDF9]/85 border-2 border-[#8AD9B8] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
                squishing ? 'animate-squish-pop' : ''
              }`}
            >
              <SquishySvg
                squishy={squishy}
                paletteIndex={paletteIdx}
                accessoryId={accessoryId}
                finish={finishAwarded}
                className="w-32 h-32"
              />
            </button>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold uppercase tracking-wider text-[#207251]">
                  {isNewUnlock
                    ? 'New Squishy Unlocked!'
                    : isFinishUpgrade
                    ? 'Rarity Finish Upgraded!'
                    : 'Bonus Squishy Surprise!'}
                </span>
                <span className="px-3 py-0.5 rounded-full bg-[#FFF4DC] border border-[#E5B85C] text-[#6B4E12] text-xs font-bold">
                  {finishBadgeLabel}
                </span>
              </div>
              <h2 className="text-3xl font-bold text-[#1D543D]">{squishy.name}</h2>
              <p className="text-lg text-[#2B6B50]">{squishy.tagline}</p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFFDF9] border border-[#8AD9B8] text-[#1D543D] font-bold text-sm">
                  <Star className="w-4 h-4 fill-[#F5B82E] text-[#C98A0C]" aria-hidden="true" />
                  <span>+{starsEarned} Stars added to your Boutique!</span>
                </span>
              </div>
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
              <div className="flex items-center gap-2">
                {story && (
                  <ReadAloudButton
                    textToSpeak={story}
                    label="Read Story to Me"
                    variant="primary"
                    rate={0.84}
                  />
                )}
                {usingFallback && (
                  <button
                    type="button"
                    onClick={fetchStory}
                    aria-label="Try generating an AI story"
                    className="squishy-press inline-flex items-center justify-center min-h-[56px] min-w-[56px] rounded-2xl bg-[#FFFDF9] border-2 border-[#DFD6C7] text-[#5F5B74] cursor-pointer"
                  >
                    <RefreshCw className="w-5 h-5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {storyLoading ? (
              <div className="py-8 text-center space-y-3">
                <div className="inline-block w-10 h-10 rounded-full border-4 border-[#B59DF0] border-t-transparent animate-spin" />
                <p className="text-lg text-[#5F5B74]">Writing a silly story starring {squishy.name}...</p>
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
              Visit Shelf &amp; Boutique
            </button>
          </div>
        </>
      )}
    </div>
  );
};
