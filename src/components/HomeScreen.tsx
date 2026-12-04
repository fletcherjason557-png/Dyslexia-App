import React, { useState } from 'react';
import {
  BookOpen,
  Blocks,
  CloudRain,
  Mic,
  Sparkles,
} from 'lucide-react';
import { SQUISHY_COLLECTION } from '../utils/squishies';
import { SquishySvg } from './SquishySvg';
import { ReadAloudButton } from './ReadAloudButton';
import { playSquishPop, playUniqueSquishySound } from '../utils/sound';

interface HomeScreenProps {
  activeSetLabel: string;
  wordCount: number;
  unlockedCount: number;
  totalSquishies: number;
  storiesCount: number;
  muted: boolean;
  onStartPatternLab: () => void;
  onOpenStoryLounge: () => void;
  onOpenMagicScribe: () => void;
  onOpenShelf: () => void;
  onOpenCalmCorner: () => void;
}

const CHILL_MESSAGES = [
  'Squish! Take one slow cosy breath before you begin.',
  'Boing! Soft jelly squish—your brain is warming up nicely.',
  'Pop! Shift the colours as many times as you like.',
  'Ooh, soft and bouncy! Ready whenever you are.',
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  activeSetLabel,
  wordCount,
  unlockedCount,
  totalSquishies,
  storiesCount,
  muted,
  onStartPatternLab,
  onOpenStoryLounge,
  onOpenMagicScribe,
  onOpenShelf,
  onOpenCalmCorner,
}) => {
  const niceCube = SQUISHY_COLLECTION[0];
  const dreamDrop = SQUISHY_COLLECTION[1];
  const jellyDohnut = SQUISHY_COLLECTION[2];
  const sparkleHeart = SQUISHY_COLLECTION[5];

  const [chillPaletteIdx, setChillPaletteIdx] = useState(0);
  const [chillSquishing, setChillSquishing] = useState(false);
  const [chillTapCount, setChillTapCount] = useState(0);

  const handleAction = (cb: () => void) => {
    playSquishPop(muted);
    cb();
  };

  const handleChillSquish = () => {
    playUniqueSquishySound(niceCube.id, muted);
    setChillPaletteIdx((idx) => (idx + 1) % niceCube.palettes.length);
    setChillTapCount((c) => c + 1);
    setChillSquishing(true);
    window.setTimeout(() => setChillSquishing(false), 430);
  };

  const chillMessage =
    chillTapCount === 0
      ? 'Poke or stretch the giant NeeDoh cube for a calm sensory warm-up!'
      : CHILL_MESSAGES[(chillTapCount - 1) % CHILL_MESSAGES.length];

  return (
    <div className="flex flex-col gap-7 py-5">
      {/* Welcome Banner (left-aligned prose, min 18px body text) */}
      <section className="bg-[#FFFDF9]/90 border-2 border-[#E5DDD0] rounded-[2rem] p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 text-left">
        <div className="space-y-2 max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#2D2A3E] leading-snug">
            Pick a squishy superpower activity!
          </h2>
          <p className="text-lg text-[#5F5B74] leading-relaxed">
            Practising: <strong className="text-[#2D2A3E]">{activeSetLabel}</strong> ({wordCount}{' '}
            words) · {unlockedCount} of {totalSquishies} squishies · {storiesCount} saved{' '}
            {storiesCount === 1 ? 'story' : 'stories'}
          </p>
        </div>

        <ReadAloudButton
          textToSpeak={`Welcome to Squish and Spell! Today we are practising ${activeSetLabel}. You can warm up with the Chill and Squish cube, or choose Pattern Lab, Story Lounge, Magic Scribe Studio, or My Squishy Shelf.`}
          label="Read Welcome"
          variant="primary"
        />
      </section>

      {/* Squishy Chill Zone: Decompression Warm-Up Pad */}
      <section
        aria-label="Squishy Chill Zone"
        className="bg-[#EDF6FF] border-3 border-[#96C7F2] rounded-[2rem] p-6 sm:p-7 shadow-[0_6px_0_#96C7F2] flex flex-col sm:flex-row items-center justify-between gap-6 text-left"
      >
        <div className="space-y-3 flex-1">
          <div className="flex items-center gap-2 text-[#1D4E75] font-bold text-xl">
            <Sparkles className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>Chill &amp; Squish Warm-Up</span>
          </div>
          <p className="text-lg text-[#245C8A] leading-relaxed">{chillMessage}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <ReadAloudButton textToSpeak={chillMessage} label="Hear" variant="soft" />
            <span className="text-base font-semibold text-[#1D4E75]">
              Squishes: {chillTapCount}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleChillSquish}
          aria-label="Chill and Squish giant NeeDoh cube. Tap to squish and shift colour."
          className={`squishy-press shrink-0 flex flex-col items-center justify-center gap-2 min-w-[160px] min-h-[160px] px-6 py-4 rounded-[2rem] bg-[#FFFDF9] hover:bg-[#F5FAFF] border-3 border-[#86C7F7] shadow-[0_8px_0_#86C7F7] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
            chillSquishing ? 'animate-squish-pop' : ''
          }`}
        >
          <SquishySvg
            squishy={niceCube}
            paletteIndex={chillPaletteIdx}
            className="w-24 h-24"
          />
          <span className="text-base font-bold text-[#1D4E75]">Squish Cube!</span>
        </button>
      </section>

      {/* 4 Core Activity Modes */}
      <section aria-label="Core Literacy Activities" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. Multisensory Pattern Lab */}
        <article className="flex flex-col justify-between gap-4 p-6 rounded-[2rem] bg-[#D9F7EA] border-3 border-[#8AD9B8] shadow-[0_8px_0_#8AD9B8] text-[#1D543D] text-left">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-base font-bold text-[#1D543D]">
              <Blocks className="w-5 h-5" aria-hidden="true" />
              <span>1. Multisensory Pattern Lab</span>
            </span>
            <ReadAloudButton
              textToSpeak="Multisensory Pattern Lab. Squish the matching jelly cube, trace the word in rainbow foam, and build it with squishy letter tiles."
              label="Hear"
              variant="soft"
            />
          </div>

          <button
            type="button"
            data-start="true"
            onClick={() => handleAction(onStartPatternLab)}
            className="squishy-press flex items-center gap-5 w-full min-h-[112px] p-4 rounded-3xl bg-[#FFFDF9]/75 hover:bg-[#FFFDF9] border-2 border-[#8AD9B8] text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
          >
            <SquishySvg squishy={niceCube} paletteIndex={1} className="w-20 h-20 shrink-0" />
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[#1D543D]">Start Pattern Lab</div>
              <p className="text-lg text-[#24664B] leading-snug">
                Squish patterns, rainbow trace &amp; build 5 words
              </p>
            </div>
          </button>
        </article>

        {/* 2. Story Lounge */}
        <article className="flex flex-col justify-between gap-4 p-6 rounded-[2rem] bg-[#C7E8FF] border-3 border-[#86C7F7] shadow-[0_8px_0_#86C7F7] text-[#1D4E75] text-left">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-base font-bold text-[#1D4E75]">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
              <span>2. Story Lounge</span>
            </span>
            <ReadAloudButton
              textToSpeak="Story Lounge. Listen with Ear Reading highlights, or take turns in Paired Reading. Tap any word for a 3-second gentle rescue."
              label="Hear"
              variant="soft"
            />
          </div>

          <button
            type="button"
            onClick={() => handleAction(onOpenStoryLounge)}
            className="squishy-press flex items-center gap-5 w-full min-h-[112px] p-4 rounded-3xl bg-[#FFFDF9]/75 hover:bg-[#FFFDF9] border-2 border-[#86C7F7] text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
          >
            <SquishySvg squishy={dreamDrop} paletteIndex={1} className="w-20 h-20 shrink-0" />
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[#1D4E75]">Open Story Lounge</div>
              <p className="text-lg text-[#245C8A] leading-snug">
                Ear Reading, Paired Reading &amp; 3-second word help
              </p>
            </div>
          </button>
        </article>

        {/* 3. Magic Scribe Studio */}
        <article className="flex flex-col justify-between gap-4 p-6 rounded-[2rem] bg-[#EAE1FD] border-3 border-[#B59DF0] shadow-[0_8px_0_#B59DF0] text-[#45327A] text-left">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-base font-bold text-[#45327A]">
              <Mic className="w-5 h-5" aria-hidden="true" />
              <span>3. Magic Scribe Studio</span>
            </span>
            <ReadAloudButton
              textToSpeak="Magic Scribe Studio. Pick two squishies and speak your story out loud without spelling or handwriting strain."
              label="Hear"
              variant="soft"
            />
          </div>

          <button
            type="button"
            onClick={() => handleAction(onOpenMagicScribe)}
            className="squishy-press flex items-center gap-5 w-full min-h-[112px] p-4 rounded-3xl bg-[#FFFDF9]/75 hover:bg-[#FFFDF9] border-2 border-[#B59DF0] text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
          >
            <SquishySvg squishy={sparkleHeart} paletteIndex={1} className="w-20 h-20 shrink-0" />
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[#45327A]">Open Magic Scribe</div>
              <p className="text-lg text-[#594396] leading-snug">
                Speak your own squishy adventure &amp; hear it back
              </p>
            </div>
          </button>
        </article>

        {/* 4. My Squishy Shelf & Brain Superpowers */}
        <article className="flex flex-col justify-between gap-4 p-6 rounded-[2rem] bg-[#FFE4D6] border-3 border-[#F5B08D] shadow-[0_8px_0_#F5B08D] text-[#7A351D] text-left">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-base font-bold text-[#7A351D]">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
              <span>4. Shelf &amp; Brain Superpowers</span>
            </span>
            <ReadAloudButton
              textToSpeak="My Squishy Shelf and Brain Superpowers. Play with your unlocked squishies and reveal amazing cards about how brilliant your brain is."
              label="Hear"
              variant="soft"
            />
          </div>

          <button
            type="button"
            onClick={() => handleAction(onOpenShelf)}
            className="squishy-press flex items-center gap-5 w-full min-h-[112px] p-4 rounded-3xl bg-[#FFFDF9]/75 hover:bg-[#FFFDF9] border-2 border-[#F5B08D] text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
          >
            <SquishySvg squishy={jellyDohnut} paletteIndex={0} className="w-20 h-20 shrink-0" />
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[#7A351D]">My Squishy Shelf</div>
              <p className="text-lg text-[#8C4327] leading-snug">
                {unlockedCount} of {totalSquishies} squishies &amp; Brain Superpowers
              </p>
            </div>
          </button>
        </article>
      </section>

      {/* Calm Corner Free-Play Mode Button */}
      <button
        type="button"
        onClick={() => handleAction(onOpenCalmCorner)}
        className="squishy-press w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-7 py-5 min-h-[76px] rounded-[1.75rem] bg-[#FFFDF9] hover:bg-[#F5EFE6] border-2 border-[#DFD6C7] shadow-[0_5px_0_#DFD6C7] text-[#2D2A3E] text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
      >
        <div className="flex items-center gap-3">
          <CloudRain className="w-7 h-7 text-[#246A9E] shrink-0" aria-hidden="true" />
          <div>
            <div className="text-xl font-bold">Calm Corner (Free-Play)</div>
            <p className="text-base text-[#5F5B74]">
              Rain sounds, cosy ambient music, and unique squishy pops
            </p>
          </div>
        </div>
        <span className="text-base font-bold px-4 py-2 rounded-xl bg-[#EDF6FF] border border-[#96C7F2] text-[#1D4E75] whitespace-nowrap shrink-0">
          Relax &amp; Squish
        </span>
      </button>

      <footer className="text-left text-base text-[#5F5B74] py-1">
        No timers · No red marks · Little &amp; often wins every time
      </footer>
    </div>
  );
};
