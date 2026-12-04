import React, { useState } from 'react';
import {
  Brain,
  Check,
  CloudRain,
  Heart,
  Lock,
  Palette,
  ShoppingBag,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import {
  BRAIN_SUPERPOWER_CARDS,
  SHELF_THEMES,
  SQUISHY_ACCESSORIES,
  SQUISHY_COLLECTION,
  SquishyFinish,
  SquishyToy,
  getFriendshipStage,
  getSquishyById,
} from '../utils/squishies';
import type { WordMasteryRecord } from '../utils/phonics';
import { SquishySvg } from './SquishySvg';
import { ReadAloudButton } from './ReadAloudButton';
import { playSoftBoing, playSparkleChime, playSquishPop, playUniqueSquishySound } from '../utils/sound';
import { speakAloud } from '../utils/speech';

export type ShelfTab = 'collection' | 'boutique' | 'superpowers';

interface SquishyShelfProps {
  initialTab?: ShelfTab;
  unlockedIds: string[];
  activeBuddyId: string;
  buddyFriendship: Record<string, number>;
  squishyFinishes: Record<string, SquishyFinish>;
  squishyStars: number;
  ownedAccessories: string[];
  equippedAccessories: Record<string, string | null>;
  ownedShelfThemes: string[];
  activeShelfTheme: string;
  wordMastery: Record<string, WordMasteryRecord>;
  masteredHeartWords: string[];
  masteredSyllableWords: string[];
  muted: boolean;
  onSelectBuddy: (squishyId: string) => void;
  onBuyAccessory: (accessoryId: string, cost: number) => void;
  onEquipAccessory: (squishyId: string, accessoryId: string | null) => void;
  onBuyTheme: (themeId: string, cost: number) => void;
  onSelectTheme: (themeId: string) => void;
  onOpenCalmCorner: () => void;
}

const GIGGLE_PHRASES = ['Encore!', 'Shine!', 'Let’s go!', 'Starlight!', 'Golden!'];

export const SquishyShelf: React.FC<SquishyShelfProps> = ({
  initialTab = 'collection',
  unlockedIds,
  activeBuddyId,
  buddyFriendship,
  squishyFinishes,
  squishyStars,
  ownedAccessories,
  equippedAccessories,
  ownedShelfThemes,
  activeShelfTheme,
  wordMastery,
  masteredHeartWords,
  masteredSyllableWords,
  muted,
  onSelectBuddy,
  onBuyAccessory,
  onEquipAccessory,
  onBuyTheme,
  onSelectTheme,
  onOpenCalmCorner,
}) => {
  const [tab, setTab] = useState<ShelfTab>(initialTab);
  const [selectedSquishyId, setSelectedSquishyId] = useState<string>(activeBuddyId);
  const [paletteIndices, setPaletteIndices] = useState<Record<string, number>>({});
  const [activeSquishId, setActiveSquishId] = useState<string | null>(null);
  const [giggleText, setGiggleText] = useState<Record<string, string>>({});
  const [shopNotice, setShopNotice] = useState<string | null>(null);

  const currentTheme =
    SHELF_THEMES.find((t) => t.id === activeShelfTheme) ?? SHELF_THEMES[0];
  const selectedToy = getSquishyById(selectedSquishyId);
  const selectedFriendship = getFriendshipStage(buddyFriendship[selectedToy.id] ?? 0);

  const conqueredPatternWords = Object.keys(wordMastery).sort();

  const handleSquishTap = (toy: SquishyToy, isUnlocked: boolean) => {
    if (!isUnlocked) {
      playSquishPop(muted);
      speakAloud('Finish a round in Pattern Lab, Word Arcade, or Story Lounge to unlock this mystery character!');
      return;
    }

    setSelectedSquishyId(toy.id);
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

  const handlePurchaseAccessory = (accId: string, name: string, cost: number) => {
    if (ownedAccessories.includes(accId)) {
      playSquishPop(muted);
      const alreadyEquipped = equippedAccessories[selectedToy.id] === accId;
      onEquipAccessory(selectedToy.id, alreadyEquipped ? null : accId);
      setShopNotice(
        alreadyEquipped
          ? `Took ${name} off ${selectedToy.name}.`
          : `${selectedToy.name} is now wearing ${name}!`
      );
      return;
    }
    if (squishyStars < cost) {
      playSoftBoing(muted);
      setShopNotice(`You need ${cost - squishyStars} more Honmoon Stars for ${name}! Play a quick round to earn more!`);
      return;
    }
    playSparkleChime(muted);
    onBuyAccessory(accId, cost);
    onEquipAccessory(selectedToy.id, accId);
    setShopNotice(`Encore! You unlocked ${name} and styled ${selectedToy.name}!`);
  };

  const handlePurchaseTheme = (themeId: string, name: string, cost: number) => {
    if (ownedShelfThemes.includes(themeId)) {
      playSquishPop(muted);
      onSelectTheme(themeId);
      setShopNotice(`Your stage room is now styled as ${name}!`);
      return;
    }
    if (squishyStars < cost) {
      playSoftBoing(muted);
      setShopNotice(`You need ${cost - squishyStars} more Honmoon Stars for ${name}!`);
      return;
    }
    playSparkleChime(muted);
    onBuyTheme(themeId, cost);
    onSelectTheme(themeId);
    setShopNotice(`Welcome to your new ${name}!`);
  };

  return (
    <div className="flex flex-col gap-6 py-4 pb-12 text-left">
      {/* Header & Tabs */}
      <section
        className={`${currentTheme.bgClass} border-2 ${currentTheme.borderClass} rounded-[2rem] p-6 flex flex-col gap-5`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-[#2D2A3E]">
              {unlockedIds.length} of {SQUISHY_COLLECTION.length} Crew Unlocked · {squishyStars} Honmoon Stars
            </h2>
            <p className="text-lg text-[#5F5B74]">
              Style Zoey and the HUNTR/X crew, pick your study buddy, and explore your Brain Superpowers!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <ReadAloudButton
              textToSpeak="Welcome to your Idol Crew and Stage Boutique! Tap any unlocked character to style them or make them your study buddy, spend Honmoon Stars in the Boutique, and check your Brain Superpowers."
              label="Read Aloud"
              variant="primary"
            />
            <button
              type="button"
              onClick={() => {
                playSquishPop(muted);
                onOpenCalmCorner();
              }}
              className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 py-3 rounded-2xl bg-[#C7E8FF] hover:bg-[#B2DEFC] border-2 border-[#86C7F7] text-[#1D4E75] font-bold text-base shadow-[0_4px_0_#86C7F7] cursor-pointer"
            >
              <CloudRain className="w-5 h-5" aria-hidden="true" />
              <span>Chill Lounge</span>
            </button>
          </div>
        </div>

        {/* 3 Clean Tabs */}
        <div role="tablist" aria-label="Idol Crew Sections" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'collection'}
            onClick={() => {
              playSquishPop(muted);
              setTab('collection');
            }}
            className={`squishy-press inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-2xl border-2 font-bold text-base cursor-pointer ${
              tab === 'collection'
                ? 'bg-[#FFE4D6] border-[#F5B08D] text-[#7A351D] shadow-[0_4px_0_#F5B08D]'
                : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
            }`}
          >
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            <span>Idol Crew &amp; Buddy</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'boutique'}
            onClick={() => {
              playSquishPop(muted);
              setTab('boutique');
            }}
            className={`squishy-press inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-2xl border-2 font-bold text-base cursor-pointer ${
              tab === 'boutique'
                ? 'bg-[#FFF0B3] border-[#E5B85C] text-[#6B4E12] shadow-[0_4px_0_#E5B85C]'
                : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
            }`}
          >
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            <span>Stage Boutique</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'superpowers'}
            onClick={() => {
              playSquishPop(muted);
              setTab('superpowers');
            }}
            className={`squishy-press inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-2xl border-2 font-bold text-base cursor-pointer ${
              tab === 'superpowers'
                ? 'bg-[#EAE1FD] border-[#B59DF0] text-[#45327A] shadow-[0_4px_0_#B59DF0]'
                : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
            }`}
          >
            <Brain className="w-5 h-5" aria-hidden="true" />
            <span>Superpowers &amp; Trophies</span>
          </button>
        </div>
      </section>

      {shopNotice && (
        <div className="bg-[#D9F7EA] border-2 border-[#8AD9B8] text-[#1D543D] rounded-2xl px-5 py-3 font-bold text-base">
          {shopNotice}
        </div>
      )}

      {/* ===================== TAB 1: COLLECTION & BUDDY DRESS-UP ===================== */}
      {tab === 'collection' && (
        <div className="space-y-6">
          {/* Selected Squishy Spotlight & Dress-Up Bar */}
          <section className="bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] p-6 shadow-[0_6px_0_#E8DFD1] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="p-3 rounded-3xl bg-[#FDF8F0] border-2 border-[#E5DDD0] shrink-0">
                <SquishySvg
                  squishy={selectedToy}
                  paletteIndex={paletteIndices[selectedToy.id] ?? 0}
                  accessoryId={equippedAccessories[selectedToy.id]}
                  finish={squishyFinishes[selectedToy.id] ?? 'classic'}
                  className="w-24 h-24 sm:w-28 sm:h-28"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-2xl font-bold text-[#2D2A3E]">{selectedToy.name}</h3>
                  {activeBuddyId === selectedToy.id && (
                    <span className="px-3 py-0.5 rounded-full bg-[#D9F7EA] border border-[#8AD9B8] text-[#1D543D] text-xs font-bold">
                      Active Study Buddy
                    </span>
                  )}
                </div>
                <p className="text-base text-[#5F5B74]">{selectedToy.tagline}</p>
                <div className="flex items-center gap-2 text-sm font-bold text-[#802344]">
                  <span className="inline-flex items-center gap-0.5">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Heart
                        key={i}
                        className={`w-4 h-4 ${
                          i < selectedFriendship.hearts
                            ? 'fill-[#FF7FA3] text-[#D15E85]'
                            : 'text-[#DFD6C7]'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                  <span>{selectedFriendship.label}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {activeBuddyId !== selectedToy.id && (
                <button
                  type="button"
                  onClick={() => {
                    playSparkleChime(muted);
                    onSelectBuddy(selectedToy.id);
                    setShopNotice(`${selectedToy.name} is now your live Study Buddy!`);
                  }}
                  className="squishy-press min-h-[56px] px-5 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-base shadow-[0_4px_0_#1A543D] cursor-pointer"
                >
                  Make Study Buddy
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  playSquishPop(muted);
                  setTab('boutique');
                }}
                className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 rounded-2xl bg-[#FFF0B3] hover:bg-[#FFE794] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-base shadow-[0_4px_0_#E5B85C] cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                <span>Dress Up ({ownedAccessories.length} Owned)</span>
              </button>
            </div>
          </section>

          {/* 12 Crew Shelf Grid */}
          <section
            aria-label="Idol Crew Collection"
            className={`${currentTheme.bgClass} border-2 ${currentTheme.borderClass} rounded-[2rem] p-5 sm:p-6`}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {SQUISHY_COLLECTION.map((toy) => {
                const isUnlocked = unlockedIds.includes(toy.id);
                const paletteIndex = paletteIndices[toy.id] ?? 0;
                const isSquishing = activeSquishId === toy.id;
                const bubble = giggleText[toy.id];
                const finish = squishyFinishes[toy.id] ?? 'classic';
                const isSelected = selectedSquishyId === toy.id;
                const isBuddy = activeBuddyId === toy.id;

                return (
                  <button
                    key={toy.id}
                    type="button"
                    onClick={() => handleSquishTap(toy, isUnlocked)}
                    aria-label={
                      isUnlocked
                        ? `${toy.name}. Tap to select, chime, and shift outfit colour.`
                        : `${toy.name}, locked. Play to unlock.`
                    }
                    className={`squishy-press relative flex flex-col items-center justify-between gap-3 p-5 min-h-[230px] rounded-[2rem] border-3 text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
                      isUnlocked
                        ? isSelected
                          ? 'bg-[#FFFDF9] border-[#7E63C9] shadow-[0_8px_0_#B59DF0]'
                          : 'bg-[#FFFDF9] border-[#E8DFD1] shadow-[0_8px_0_#E8DFD1] hover:bg-[#FFF9F0]'
                        : 'bg-[#F5EFE6]/75 border-[#E2D9CB] shadow-[0_4px_0_#E2D9CB] text-[#7A748E]'
                    }`}
                  >
                    {isUnlocked && isBuddy && (
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#D9F7EA] border border-[#8AD9B8] text-[#1D543D] font-bold text-xs">
                        Buddy
                      </span>
                    )}

                    {isUnlocked && finish !== 'classic' && (
                      <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-[#FFF0B3] border border-[#E5B85C] text-[#6B4E12] font-bold text-xs">
                        {finish === 'galaxy' ? '🌟' : '✨'}
                      </span>
                    )}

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
                        accessoryId={equippedAccessories[toy.id]}
                        finish={finish}
                        className="w-28 h-28"
                      />
                    </div>

                    <div className="w-full space-y-1">
                      <div className="text-lg font-bold text-[#2D2A3E]">
                        {isUnlocked ? toy.name : 'Mystery Star'}
                      </div>
                      <div className="text-sm text-[#5F5B74] leading-snug">
                        {isUnlocked ? toy.tagline : 'Play a round to unlock'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ===================== TAB 2: STAGE BOUTIQUE ===================== */}
      {tab === 'boutique' && (
        <div className="space-y-8">
          {/* Dressing target picker */}
          <section className="bg-[#FFFDF9] border-2 border-[#E5DDD0] rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <SquishySvg
                squishy={selectedToy}
                accessoryId={equippedAccessories[selectedToy.id]}
                finish={squishyFinishes[selectedToy.id] ?? 'classic'}
                className="w-16 h-16"
              />
              <div>
                <div className="text-lg font-bold text-[#2D2A3E]">
                  Styling: {selectedToy.name}
                </div>
                <p className="text-sm text-[#5F5B74]">
                  Switch crew member below or unlock a new stage accessory with your Honmoon Stars!
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {SQUISHY_COLLECTION.filter((s) => unlockedIds.includes(s.id)).map((toy) => (
                <button
                  key={toy.id}
                  type="button"
                  onClick={() => {
                    playSquishPop(muted);
                    setSelectedSquishyId(toy.id);
                  }}
                  className={`squishy-press min-h-[44px] px-3 rounded-xl border-2 text-sm font-bold cursor-pointer ${
                    selectedSquishyId === toy.id
                      ? 'bg-[#EAE1FD] border-[#7E63C9] text-[#3E2C73]'
                      : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#5F5B74]'
                  }`}
                >
                  {toy.name}
                </button>
              ))}
            </div>
          </section>

          {/* Wearable Stage Accessories Grid */}
          <section className="space-y-4">
            <h3 className="text-2xl font-bold text-[#2D2A3E] flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-[#8A6300]" aria-hidden="true" />
              <span>Stage Wardrobe Accessories</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SQUISHY_ACCESSORIES.map((acc) => {
                const owned = ownedAccessories.includes(acc.id);
                const equipped = equippedAccessories[selectedToy.id] === acc.id;
                const canAfford = squishyStars >= acc.cost;

                return (
                  <div
                    key={acc.id}
                    className={`rounded-3xl border-2 p-5 flex flex-col justify-between gap-4 ${
                      equipped
                        ? 'bg-[#D9F7EA] border-[#52B788]'
                        : 'bg-[#FFFDF9] border-[#E5DDD0]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-2xl bg-[#FDF8F0] border border-[#E5DDD0] shrink-0">
                        <SquishySvg
                          squishy={selectedToy}
                          accessoryId={acc.id}
                          className="w-16 h-16"
                        />
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-lg font-bold text-[#2D2A3E]">
                          {acc.emoji} {acc.name}
                        </div>
                        <p className="text-sm text-[#5F5B74] leading-snug">{acc.description}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePurchaseAccessory(acc.id, acc.name, acc.cost)}
                      className={`squishy-press w-full min-h-[52px] px-4 rounded-2xl border-2 font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer ${
                        equipped
                          ? 'bg-[#2E8B67] border-[#1A543D] text-white'
                          : owned
                          ? 'bg-[#EAE1FD] border-[#B59DF0] text-[#45327A]'
                          : canAfford
                          ? 'bg-[#FFF0B3] border-[#E5B85C] text-[#6B4E12] shadow-[0_4px_0_#E5B85C]'
                          : 'bg-[#F5EFE6] border-[#DFD6C7] text-[#7A748E]'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="w-5 h-5" aria-hidden="true" />
                          <span>Wearing! (Tap to Take Off)</span>
                        </>
                      ) : owned ? (
                        <span>Wear on {selectedToy.name}</span>
                      ) : (
                        <>
                          <Star className="w-5 h-5 fill-[#F5B82E] text-[#C98A0C]" aria-hidden="true" />
                          <span>Unlock for {acc.cost} Stars</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Stage Room Themes */}
          <section className="space-y-4">
            <h3 className="text-2xl font-bold text-[#2D2A3E] flex items-center gap-2">
              <Palette className="w-6 h-6 text-[#5F489E]" aria-hidden="true" />
              <span>Stage &amp; Backstage Room Themes</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SHELF_THEMES.map((theme) => {
                const owned = ownedShelfThemes.includes(theme.id);
                const active = activeShelfTheme === theme.id;
                const canAfford = squishyStars >= theme.cost;

                return (
                  <div
                    key={theme.id}
                    className={`${theme.bgClass} rounded-3xl border-3 ${theme.borderClass} p-5 flex flex-col justify-between gap-4`}
                  >
                    <div className="space-y-1">
                      <div className="text-xl font-bold text-[#2D2A3E]">
                        {theme.emoji} {theme.name}
                      </div>
                      <p className="text-base text-[#5F5B74]">{theme.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePurchaseTheme(theme.id, theme.name, theme.cost)}
                      className={`squishy-press min-h-[52px] px-5 rounded-2xl border-2 font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer ${
                        active
                          ? 'bg-[#2E8B67] border-[#1A543D] text-white'
                          : owned
                          ? 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
                          : canAfford
                          ? 'bg-[#FFF0B3] border-[#E5B85C] text-[#6B4E12]'
                          : 'bg-[#F5EFE6] border-[#DFD6C7] text-[#7A748E]'
                      }`}
                    >
                      {active ? (
                        <>
                          <Check className="w-5 h-5" aria-hidden="true" />
                          <span>Active Stage Theme</span>
                        </>
                      ) : owned ? (
                        <span>Use This Stage</span>
                      ) : (
                        <>
                          <Star className="w-5 h-5 fill-[#F5B82E] text-[#C98A0C]" aria-hidden="true" />
                          <span>Unlock for {theme.cost} Stars</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ===================== TAB 3: BRAIN SUPERPOWERS & WORD TROPHIES ===================== */}
      {tab === 'superpowers' && (
        <div className="space-y-8">
          {/* Word Trophy Book */}
          <section className="bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Trophy className="w-7 h-7 text-[#C98A0C] shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-2xl font-bold text-[#2D2A3E]">My Word Trophy Vault</h3>
                <p className="text-base text-[#5F5B74]">
                  Every word you have built, sliced on beat, or unlocked by heart — tap any word to hear it!
                </p>
              </div>
            </div>

            {conqueredPatternWords.length === 0 &&
            masteredHeartWords.length === 0 &&
            masteredSyllableWords.length === 0 ? (
              <p className="text-base text-[#5F5B74] bg-[#FDF8F0] rounded-2xl p-4">
                Play Pattern Rehearsal Lab or Word Arcade to start filling your Word Trophy Vault!
              </p>
            ) : (
              <div className="space-y-4">
                {conqueredPatternWords.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-sm font-bold uppercase tracking-wider text-[#207251]">
                      Pattern Words ({conqueredPatternWords.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {conqueredPatternWords.map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => {
                            playSquishPop(muted);
                            speakAloud(w, 0.78);
                          }}
                          className="squishy-press min-h-[44px] px-4 rounded-2xl bg-[#D9F7EA] border border-[#8AD9B8] text-[#1D543D] font-bold text-base dyslexia-word cursor-pointer"
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {masteredHeartWords.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-sm font-bold uppercase tracking-wider text-[#802344]">
                      Heart Words ({masteredHeartWords.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {masteredHeartWords.map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => {
                            playSquishPop(muted);
                            speakAloud(w, 0.78);
                          }}
                          className="squishy-press min-h-[44px] px-4 rounded-2xl bg-[#FFD8E6] border border-[#E57399] text-[#802344] font-bold text-base dyslexia-word cursor-pointer"
                        >
                          ❤️ {w}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {masteredSyllableWords.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-sm font-bold uppercase tracking-wider text-[#1D4E75]">
                      Beat-Sliced Multi-Syllable Words ({masteredSyllableWords.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {masteredSyllableWords.map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => {
                            playSquishPop(muted);
                            speakAloud(w, 0.78);
                          }}
                          className="squishy-press min-h-[44px] px-4 rounded-2xl bg-[#C7E8FF] border border-[#86C7F7] text-[#1D4E75] font-bold text-base dyslexia-word cursor-pointer"
                        >
                          ✂️ {w}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Brain Superpower Cards */}
          <section aria-label="Brain Superpower Cards" className="space-y-4">
            <div className="flex items-center gap-3">
              <Brain className="w-7 h-7 text-[#5F489E] shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-2xl font-bold text-[#2D2A3E]">Brain Superpower Cards</h3>
                <p className="text-lg text-[#5F5B74]">
                  Every 2 unlocked crew members reveals a true superpower about your amazing brain!
                </p>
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
                        <h4 className="text-xl font-bold text-[#2D2A3E]">
                          {isRevealed ? card.title : `Mystery Superpower (${card.unlockAtSquishies} Crew)`}
                        </h4>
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
                        Unlock {card.unlockAtSquishies} crew members ({unlockedIds.length}/
                        {card.unlockAtSquishies} so far) to reveal this Brain Superpower card!
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
