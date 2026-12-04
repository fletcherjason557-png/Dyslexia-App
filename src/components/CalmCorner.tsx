import React, { useEffect, useState } from 'react';
import { CloudRain, Music, Sparkles } from 'lucide-react';
import { SQUISHY_COLLECTION, SquishyFinish, SquishyToy } from '../utils/squishies';
import { SquishySvg } from './SquishySvg';
import { ReadAloudButton } from './ReadAloudButton';
import {
  playSquishPop,
  playUniqueSquishySound,
  startAmbientMusic,
  startRainSounds,
  stopAllCalmLoops,
  stopAmbientMusic,
  stopRainSounds,
} from '../utils/sound';

interface CalmCornerProps {
  unlockedIds: string[];
  equippedAccessories?: Record<string, string | null>;
  squishyFinishes?: Record<string, SquishyFinish>;
  muted: boolean;
  onUnmuteIfNeeded: () => void;
  onOpenShelf: () => void;
}

const CALM_WORDS = ['Chill...', 'Sparkle!', 'Encore!', 'Cosy', 'Shine!'];

export const CalmCorner: React.FC<CalmCornerProps> = ({
  unlockedIds,
  equippedAccessories = {},
  squishyFinishes = {},
  muted,
  onUnmuteIfNeeded,
  onOpenShelf,
}) => {
  const [musicOn, setMusicOn] = useState(false);
  const [rainOn, setRainOn] = useState(false);
  const [paletteIndices, setPaletteIndices] = useState<Record<string, number>>({});
  const [activeSquishId, setActiveSquishId] = useState<string | null>(null);
  const [popLabel, setPopLabel] = useState<Record<string, string>>({});
  const [tapCount, setTapCount] = useState(0);

  const unlockedSquishies = SQUISHY_COLLECTION.filter((toy) => unlockedIds.includes(toy.id));

  useEffect(() => {
    if (muted) {
      stopAllCalmLoops();
      return;
    }
    if (musicOn) {
      startAmbientMusic();
    } else {
      stopAmbientMusic();
    }
    if (rainOn) {
      startRainSounds();
    } else {
      stopRainSounds();
    }
  }, [musicOn, rainOn, muted]);

  useEffect(() => {
    return () => {
      stopAllCalmLoops();
    };
  }, []);

  const handleToggleMusic = () => {
    if (muted) onUnmuteIfNeeded();
    setMusicOn((prev) => !prev);
  };

  const handleToggleRain = () => {
    if (muted) onUnmuteIfNeeded();
    setRainOn((prev) => !prev);
  };

  const handleSquishPlay = (toy: SquishyToy) => {
    playUniqueSquishySound(toy.id, muted);
    setTapCount((c) => c + 1);
    setPaletteIndices((prev) => ({
      ...prev,
      [toy.id]: ((prev[toy.id] ?? 0) + 1) % toy.palettes.length,
    }));
    setActiveSquishId(toy.id);
    const word = CALM_WORDS[Math.floor(Math.random() * CALM_WORDS.length)];
    setPopLabel((prev) => ({ ...prev, [toy.id]: word }));

    window.setTimeout(() => {
      setActiveSquishId((curr) => (curr === toy.id ? null : curr));
    }, 430);
  };

  return (
    <div className="flex flex-col gap-7 py-4 pb-12 text-left">
      {/* Calm Intro & Sensory Sound Toggles */}
      <section className="bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#E8DFD1] flex flex-col items-start gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4 w-full">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#2D2A3E] flex items-center gap-3">
              <Sparkles className="w-7 h-7 text-[#5F489E]" aria-hidden="true" />
              <span>Backstage Chill Lounge</span>
            </h2>
            <p className="text-lg text-[#5F5B74] leading-relaxed">
              No rules and no timers here. Turn on cosy sounds and tap Zoey or any unlocked crew member to hear their unique musical chime!
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              stopAllCalmLoops();
              playSquishPop(muted);
              onOpenShelf();
            }}
            className="squishy-press min-h-[56px] px-5 rounded-2xl bg-[#FFE4D6] hover:bg-[#FFD8C4] border-2 border-[#F5B08D] text-[#7A351D] font-bold text-base shadow-[0_4px_0_#F5B08D] cursor-pointer"
          >
            Back to Idol Crew
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleToggleMusic}
            aria-pressed={musicOn && !muted}
            className={`squishy-press inline-flex items-center justify-center gap-3 min-h-[56px] px-6 py-3 rounded-2xl border-2 font-bold text-base sm:text-lg cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
              musicOn && !muted
                ? 'bg-[#EAE1FD] border-[#9B82E3] text-[#45327A] shadow-[0_5px_0_#9B82E3]'
                : 'bg-[#FFFDF9] hover:bg-[#F5EFE6] border-[#DFD6C7] text-[#2D2A3E] shadow-[0_4px_0_#DFD6C7]'
            }`}
          >
            <Music className="w-6 h-6" aria-hidden="true" />
            <span>Lo-Fi Synth Chords: {musicOn && !muted ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleRain}
            aria-pressed={rainOn && !muted}
            className={`squishy-press inline-flex items-center justify-center gap-3 min-h-[56px] px-6 py-3 rounded-2xl border-2 font-bold text-base sm:text-lg cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
              rainOn && !muted
                ? 'bg-[#C7E8FF] border-[#78BDF2] text-[#1D4E75] shadow-[0_5px_0_#78BDF2]'
                : 'bg-[#FFFDF9] hover:bg-[#F5EFE6] border-[#DFD6C7] text-[#2D2A3E] shadow-[0_4px_0_#DFD6C7]'
            }`}
          >
            <CloudRain className="w-6 h-6" aria-hidden="true" />
            <span>Rain Sounds: {rainOn && !muted ? 'On' : 'Off'}</span>
          </button>

          <ReadAloudButton
            textToSpeak="Welcome to the Backstage Chill Lounge. Turn on lo-fi synth chords or rain sounds, and tap your idol crew to relax between rehearsals."
            label="Read Aloud"
            variant="soft"
          />
        </div>
      </section>

      {/* Free-Play Unlocked Crew Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-lg text-[#5F5B74]">
          <span>
            Unlocked Crew: {unlockedSquishies.length} of {SQUISHY_COLLECTION.length}
          </span>
          <span className="tabular-nums">Gentle chimes today: {tapCount}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {unlockedSquishies.map((toy) => {
            const paletteIndex = paletteIndices[toy.id] ?? 0;
            const isSquishing = activeSquishId === toy.id;
            const label = popLabel[toy.id];

            return (
              <button
                key={toy.id}
                type="button"
                onClick={() => handleSquishPlay(toy)}
                aria-label={`Tap ${toy.name} to hear a musical chime and change stage colours`}
                className="squishy-press relative flex flex-col items-center justify-between gap-3 p-6 min-h-[220px] rounded-[2rem] bg-[#FFFDF9] hover:bg-[#FAF5EB] border-3 border-[#E2D9CB] shadow-[0_8px_0_#E2D9CB] text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
              >
                {isSquishing && label && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-3 right-4 px-3 py-1 rounded-2xl bg-[#D9F7EA] border-2 border-[#8AD9B8] text-[#1D543D] font-bold text-sm shadow-sm animate-squish-pop"
                  >
                    {label}
                  </span>
                )}

                <div className={isSquishing ? 'animate-squish-pop' : ''}>
                  <SquishySvg
                    squishy={toy}
                    paletteIndex={paletteIndex}
                    accessoryId={equippedAccessories[toy.id]}
                    finish={squishyFinishes[toy.id] ?? 'classic'}
                    className="w-32 h-32"
                  />
                </div>

                <div className="w-full space-y-1">
                  <div className="text-lg font-bold text-[#2D2A3E]">{toy.name}</div>
                  <div className="text-base text-[#5F5B74]">Tap for chime &amp; colour shift</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
