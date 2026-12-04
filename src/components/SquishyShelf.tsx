import React, { useState } from 'react';
import { Brain, CloudRain, Lock, Sparkles } from 'lucide-react';
import {
  BRAIN_SUPERPOWER_CARDS,
  SQUISHY_COLLECTION,
  SquishyToy,
} from '../utils/squishies';
import { SquishySvg } from './SquishySvg';
import { ReadAloudButton } from './ReadAloudButton';
import { playSquishPop, playUniqueSquishySound } from '../utils/sound';
import { speakAloud } from '../utils/speech';

interface SquishyShelfProps {
  unlockedIds: string[];
  muted: boolean;
  onOpenCalmCorner: () => void;
}

const GIGGLE_PHRASES = ['Hehe!', 'Squish!', 'Boing!', 'Pop!', 'Wheee!'];

export const SquishyShelf: React.FC<SquishyShelfProps> = ({
  unlockedIds,
  muted,
  onOpenCalmCorner,
}) => {
  const [paletteIndices, setPaletteIndices] = useState<Record<string, number>>({});
  const [activeSquishId, setActiveSquishId] = useState<string | null>(null);
  const [giggleText, setGiggleText] = useState<Record<string, string>>({});

  const handleSquishTap = (toy: SquishyToy, isUnlocked: boolean) => {
    if (!isUnlocked) {
      playSquishPop(muted);
      speakAloud('Finish a round in Pattern Lab or Story Lounge to unlock this mystery squishy!');
      return;
    }

    playUniqueSquishySound(toy.id, muted);
    setPaletteIndices((prev) => ({
      ...prev,
      [toy.id]: ((prev[toy.id] ?? 0) + 1) % toy.palettes.length,
    }));
    setActiveSquishId(toy.id);
    const phrase = GIGGLE_PHRASES[Math.floor(Math.random() * GIGGLE_PHRASES.length)];
    setGiggleText((prev) => ({ ...prev, [toy.id]: phrase }));

    window.setTimeout(() => {
      setActiveSquishId((curr) => (curr === toy.id ? null : curr));
    }, 440);
  };

  return (
    <div className="flex flex-col gap-8 py-4 pb-12 text-left">
      {/* Intro & Actions */}
      <section className="bg-[#FFFDF9]/90 border-2 border-[#E5DDD0] rounded-[2rem] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold text-[#2D2A3E]">
            {unlockedIds.length} of {SQUISHY_COLLECTION.length} Squishies Collected
          </h2>
          <p className="text-lg text-[#5F5B74]">
            Tap any unlocked squishy to stretch it, shift colours, and hear its special pop!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <ReadAloudButton
            textToSpeak="This is your Squishy Shelf and Brain Superpowers gallery! Tap any unlocked squishy to squish and change its colour, and read the cards below to discover your brain superpowers."
            label="Read Aloud"
            variant="primary"
          />
          <button
            type="button"
            onClick={() => {
              playSquishPop(muted);
              onOpenCalmCorner();
            }}
            className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 py-3 rounded-2xl bg-[#C7E8FF] hover:bg-[#B2DEFC] border-2 border-[#86C7F7] text-[#1D4E75] font-bold text-base shadow-[0_4px_0_#86C7F7] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
          >
            <CloudRain className="w-5 h-5" aria-hidden="true" />
            <span>Calm Corner</span>
          </button>
        </div>
      </section>

      {/* 12 Squishies Shelf Grid */}
      <section aria-label="Squishy Collection" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {SQUISHY_COLLECTION.map((toy) => {
          const isUnlocked = unlockedIds.includes(toy.id);
          const paletteIndex = paletteIndices[toy.id] ?? 0;
          const isSquishing = activeSquishId === toy.id;
          const bubble = giggleText[toy.id];

          return (
            <button
              key={toy.id}
              type="button"
              onClick={() => handleSquishTap(toy, isUnlocked)}
              aria-label={
                isUnlocked
                  ? `${toy.name}. Tap to squish and change colour.`
                  : `${toy.name}, locked. Play to unlock.`
              }
              className={`squishy-press relative flex flex-col items-center justify-between gap-3 p-5 min-h-[220px] rounded-[2rem] border-3 text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
                isUnlocked
                  ? 'bg-[#FFFDF9] border-[#E8DFD1] shadow-[0_8px_0_#E8DFD1] hover:bg-[#FFF9F0]'
                  : 'bg-[#F5EFE6]/75 border-[#E2D9CB] shadow-[0_4px_0_#E2D9CB] text-[#7A748E]'
              }`}
            >
              {isSquishing && bubble && (
                <span
                  aria-hidden="true"
                  className="absolute -top-3 right-4 px-3 py-1 rounded-2xl bg-[#FFF0B3] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-sm shadow-sm animate-squish-pop"
                >
                  {bubble}
                </span>
              )}

              <div className={isSquishing ? 'animate-squish-pop' : ''}>
                <SquishySvg
                  squishy={toy}
                  paletteIndex={paletteIndex}
                  locked={!isUnlocked}
                  className="w-28 h-28"
                />
              </div>

              <div className="w-full space-y-1">
                <div className="text-lg font-bold text-[#2D2A3E]">
                  {isUnlocked ? toy.name : 'Mystery Squishy'}
                </div>
                <div className="text-base text-[#5F5B74] leading-snug">
                  {isUnlocked ? toy.tagline : 'Play a round to unlock'}
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Brain Superpowers Cards (Unlock every 2 squishies) */}
      <section aria-label="Brain Superpower Cards" className="space-y-4 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Brain className="w-7 h-7 text-[#5F489E] shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-2xl font-bold text-[#2D2A3E]">Brain Superpower Cards</h2>
              <p className="text-lg text-[#5F5B74]">
                Every 2 squishies reveals a true superpower about your amazing brain!
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {BRAIN_SUPERPOWER_CARDS.map((card) => {
            const isRevealed = unlockedIds.length >= card.unlockAtSquishies;
            return (
              <article
                key={card.id}
                style={{ backgroundColor: isRevealed ? card.badgeColor : undefined }}
                className={`rounded-[2rem] border-3 p-6 space-y-3 text-left ${
                  isRevealed
                    ? 'border-[#D5C9B8] shadow-[0_6px_0_#D5C9B8]'
                    : 'bg-[#F5EFE6]/70 border-[#E2D9CB] text-[#6E6985]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {isRevealed ? (
                      <Sparkles className="w-6 h-6 text-[#5F489E] shrink-0" aria-hidden="true" />
                    ) : (
                      <Lock className="w-6 h-6 text-[#7A748E] shrink-0" aria-hidden="true" />
                    )}
                    <h3 className="text-xl font-bold text-[#2D2A3E]">
                      {isRevealed ? card.title : `Mystery Superpower (${card.unlockAtSquishies} Squishies)`}
                    </h3>
                  </div>

                  {isRevealed && (
                    <ReadAloudButton
                      textToSpeak={`${card.title}. ${card.description} ${card.realStrengthNote}`}
                      label="Read Card"
                      variant="soft"
                    />
                  )}
                </div>

                {isRevealed ? (
                  <>
                    <p className="text-lg font-semibold text-[#2D2A3E] leading-relaxed">
                      {card.description}
                    </p>
                    <p className="text-base text-[#4A465C] leading-relaxed bg-[#FFFDF9]/70 rounded-2xl px-4 py-3">
                      {card.realStrengthNote}
                    </p>
                  </>
                ) : (
                  <p className="text-lg leading-relaxed">
                    Collect {card.unlockAtSquishies} squishies ({unlockedIds.length}/
                    {card.unlockAtSquishies} so far) to reveal this Brain Superpower card!
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
