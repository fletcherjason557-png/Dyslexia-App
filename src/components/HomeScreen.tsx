import React, { useState } from 'react';
import {
  Blocks,
  BookOpen,
  Check,
  CloudRain,
  Gamepad2,
  Mic,
  Shield,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  DAILY_QUEST_TEMPLATES,
  SQUISHY_COLLECTION,
  SquishyFinish,
  getFriendshipStage,
  getSquishyById,
} from '../utils/squishies';
import type { DailyQuestProgress, ParentMilestoneGoal } from '../utils/storage';
import { SquishySvg } from './SquishySvg';
import { ReadAloudButton } from './ReadAloudButton';
import { playSparkleChime, playSquishPop, playUniqueSquishySound } from '../utils/sound';
import type { ArcadeGameTab } from './WordArcade';

interface HomeScreenProps {
  activeSetLabel: string;
  wordCount: number;
  unlockedCount: number;
  totalSquishies: number;
  storiesCount: number;
  squishyStars: number;
  activeBuddyId: string;
  buddyFriendship: number;
  equippedAccessories: Record<string, string | null>;
  squishyFinishes: Record<string, SquishyFinish>;
  dailyQuests: DailyQuestProgress;
  gardenBlooms: number;
  completedSessions: number;
  parentGoal: ParentMilestoneGoal;
  muted: boolean;
  onClaimDailyQuest: (questId: string, rewardStars: number) => void;
  onStartPatternLab: () => void;
  onOpenWordArcade: (tab?: ArcadeGameTab) => void;
  onOpenStoryLounge: () => void;
  onOpenMagicScribe: () => void;
  onOpenShelf: (openBoutique?: boolean) => void;
  onOpenCalmCorner: () => void;
}

const WARMUP_MESSAGES = [
  'Mic check! Take one slow cosy breath before rehearsal begins.',
  'Sparkle beat! Your brain is warming up for the Golden Honmoon!',
  'Encore glow! Tap to switch stage outfit colours as many times as you like.',
  'Stage ready! Zoey and the HUNTR/X crew are cheering for you!',
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  activeSetLabel,
  wordCount,
  unlockedCount,
  totalSquishies,
  storiesCount,
  squishyStars,
  activeBuddyId,
  buddyFriendship,
  equippedAccessories,
  squishyFinishes,
  dailyQuests,
  gardenBlooms,
  completedSessions,
  parentGoal,
  muted,
  onClaimDailyQuest,
  onStartPatternLab,
  onOpenWordArcade,
  onOpenStoryLounge,
  onOpenMagicScribe,
  onOpenShelf,
  onOpenCalmCorner,
}) => {
  const activeBuddy = getSquishyById(activeBuddyId);
  const buddyStage = getFriendshipStage(buddyFriendship);
  const zoey = getSquishyById('zoey');
  const derpyTiger = getSquishyById('derpy-tiger');
  const rumi = getSquishyById('rumi');
  const mira = getSquishyById('mira');
  const lightstick = getSquishyById('star-lightstick');

  const [chillPaletteIdx, setChillPaletteIdx] = useState(0);
  const [chillBouncing, setChillBouncing] = useState(false);
  const [chillTapCount, setChillTapCount] = useState(0);

  const handleAction = (cb: () => void) => {
    playSquishPop(muted);
    cb();
  };

  const handleWarmupTap = () => {
    playUniqueSquishySound(activeBuddy.id, muted);
    setChillPaletteIdx((idx) => (idx + 1) % activeBuddy.palettes.length);
    setChillTapCount((c) => c + 1);
    setChillBouncing(true);
    window.setTimeout(() => setChillBouncing(false), 430);
  };

  const warmupMessage =
    chillTapCount === 0
      ? `Tap ${activeBuddy.name} for a calm backstage sound-check warm-up before you play!`
      : WARMUP_MESSAGES[(chillTapCount - 1) % WARMUP_MESSAGES.length];

  const goalSessions = Math.min(completedSessions, parentGoal.targetSessions);

  return (
    <div className="flex flex-col gap-6 py-5">
      {/* Welcome Banner with Live Idol Buddy */}
      <section className="bg-[#FFFDF9]/95 border-2 border-[#E5DDD0] rounded-[2rem] p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 text-left">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#5F489E]">
            <span>Buddy: {activeBuddy.name} ({buddyStage.label})</span>
            <span>·</span>
            <span>✨ {gardenBlooms} Honmoon {gardenBlooms === 1 ? 'Spark' : 'Sparks'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#2D2A3E] leading-snug">
            Power up the Golden Honmoon!
          </h2>
          <p className="text-lg text-[#5F5B74] leading-relaxed">
            Active Pattern: <strong className="text-[#2D2A3E]">{activeSetLabel}</strong> ({wordCount}{' '}
            words) · {unlockedCount}/{totalSquishies} crew unlocked · {storiesCount}{' '}
            {storiesCount === 1 ? 'story' : 'stories'}
          </p>
        </div>

        <ReadAloudButton
          textToSpeak={`Welcome to Honmoon Spell! Your buddy ${activeBuddy.name} is ready for rehearsal. Today we are practising ${activeSetLabel}. You have ${squishyStars} Honmoon Stars to spend in the Stage Boutique!`}
          label="Read Welcome"
          variant="primary"
        />
      </section>

      {/* Daily Quests + Golden Honmoon Shield (Cumulative — never resets on missed days!) */}
      <section
        aria-label="Today's Mini Quests"
        className="bg-[#FFF9E8] border-3 border-[#F0CF7A] rounded-[2rem] p-5 sm:p-6 shadow-[0_6px_0_#F0CF7A] space-y-4 text-left"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Shield className="w-6 h-6 text-[#8A6300] shrink-0" aria-hidden="true" />
            <h3 className="text-xl font-bold text-[#5C410A]">
              Today&rsquo;s Show Quests &amp; Golden Honmoon
            </h3>
          </div>
          <div className="text-sm sm:text-base font-bold text-[#6B4E12] bg-[#FFFDF9] border border-[#E5B85C] rounded-full px-3.5 py-1">
            Goal: {goalSessions}/{parentGoal.targetSessions} sessions → {parentGoal.label}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {DAILY_QUEST_TEMPLATES.map((quest) => {
            const currentVal = dailyQuests[quest.metric];
            const clamped = Math.min(quest.target, currentVal);
            const isComplete = currentVal >= quest.target;
            const isClaimed = dailyQuests.claimedQuestIds.includes(quest.id);
            const pct = Math.round((clamped / quest.target) * 100);

            return (
              <div
                key={quest.id}
                className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
                  isClaimed
                    ? 'bg-[#D9F7EA]/80 border-[#8AD9B8]'
                    : 'bg-[#FFFDF9] border-[#E8D7A7]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-base font-bold text-[#2D2A3E]">
                    <span>
                      {quest.emoji} {quest.title}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-[#F5EFE6] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#52B788] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-sm font-semibold text-[#5F5B74] tabular-nums">
                    {clamped} of {quest.target} done
                  </div>
                </div>

                {isClaimed ? (
                  <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D543D]">
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Honmoon Spark Lit!</span>
                  </div>
                ) : isComplete ? (
                  <button
                    type="button"
                    onClick={() => {
                      playSparkleChime(muted);
                      onClaimDailyQuest(quest.id, quest.rewardStars);
                    }}
                    className="squishy-press min-h-[48px] px-4 rounded-xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 shadow-[0_3px_0_#1A543D] cursor-pointer animate-squish-pop"
                  >
                    <Star className="w-4 h-4 fill-[#FFE082] text-[#FFE082]" aria-hidden="true" />
                    <span>Claim +{quest.rewardStars} Stars &amp; Spark!</span>
                  </button>
                ) : (
                  <div className="text-xs font-bold text-[#8A6300]">
                    Reward: +{quest.rewardStars} Stars + 1 Honmoon Spark
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Backstage Sound-Check Warm-Up Pad */}
      <section
        aria-label="Backstage Sound-Check Warm-Up"
        className="bg-[#EDF6FF] border-3 border-[#96C7F2] rounded-[2rem] p-6 sm:p-7 shadow-[0_6px_0_#96C7F2] flex flex-col sm:flex-row items-center justify-between gap-6 text-left"
      >
        <div className="space-y-3 flex-1">
          <div className="flex items-center gap-2 text-[#1D4E75] font-bold text-xl">
            <Sparkles className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>Backstage Beat Warm-Up</span>
          </div>
          <p className="text-lg text-[#245C8A] leading-relaxed">{warmupMessage}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <ReadAloudButton textToSpeak={warmupMessage} label="Hear" variant="soft" />
            <span className="text-base font-semibold text-[#1D4E75]">
              Stage Taps: {chillTapCount}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleWarmupTap}
          aria-label={`Tap ${activeBuddy.name} for a backstage chime and outfit colour shift.`}
          className={`squishy-press shrink-0 flex flex-col items-center justify-center gap-2 min-w-[164px] min-h-[164px] px-6 py-4 rounded-[2rem] bg-[#FFFDF9] hover:bg-[#F5FAFF] border-3 border-[#86C7F7] shadow-[0_8px_0_#86C7F7] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
            chillBouncing ? 'animate-squish-pop' : ''
          }`}
        >
          <SquishySvg
            squishy={activeBuddy}
            paletteIndex={chillPaletteIdx}
            accessoryId={equippedAccessories[activeBuddy.id]}
            finish={squishyFinishes[activeBuddy.id] ?? 'classic'}
            className="w-24 h-24"
          />
          <span className="text-base font-bold text-[#1D4E75]">High-Five {activeBuddy.name}!</span>
        </button>
      </section>

      {/* Core Literacy & Fun Activity Modes */}
      <section aria-label="Core Literacy Activities" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. Pattern Rehearsal Lab */}
        <article className="flex flex-col justify-between gap-4 p-6 rounded-[2rem] bg-[#D9F7EA] border-3 border-[#8AD9B8] shadow-[0_8px_0_#8AD9B8] text-[#1D543D] text-left">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-base font-bold text-[#1D543D]">
              <Blocks className="w-5 h-5" aria-hidden="true" />
              <span>1. Pattern Rehearsal Lab</span>
            </span>
            <ReadAloudButton
              textToSpeak="Pattern Rehearsal Lab. Tap the matching stage cube, trace the word in neon rainbow glow, and snap sound-box tiles together with Zoey."
              label="Hear"
              variant="soft"
            />
          </div>

          <button
            type="button"
            data-start="true"
            onClick={() => handleAction(onStartPatternLab)}
            className="squishy-press flex items-center gap-5 w-full min-h-[112px] p-4 rounded-3xl bg-[#FFFDF9]/80 hover:bg-[#FFFDF9] border-2 border-[#8AD9B8] text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
          >
            <SquishySvg squishy={zoey} paletteIndex={0} className="w-20 h-20 shrink-0" />
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[#1D543D]">Start Pattern Lab</div>
              <p className="text-base sm:text-lg text-[#24664B] leading-snug">
                Stage patterns, rainbow trace &amp; sound-box build (+5 Stars/word)
              </p>
            </div>
          </button>
        </article>

        {/* 2. Word Games Arcade */}
        <article className="flex flex-col justify-between gap-4 p-6 rounded-[2rem] bg-[#FFD8E6] border-3 border-[#F29BB9] shadow-[0_8px_0_#F29BB9] text-[#802344] text-left">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-base font-bold text-[#802344]">
              <Gamepad2 className="w-5 h-5" aria-hidden="true" />
              <span>2. Word Games Arcade</span>
            </span>
            <ReadAloudButton
              textToSpeak="Word Games Arcade. Slice long words on beat in Beat Slicer, climb Sound Swap ladders, and unlock tricky Heart Words!"
              label="Hear"
              variant="soft"
            />
          </div>

          <button
            type="button"
            onClick={() => handleAction(() => onOpenWordArcade('syllables'))}
            className="squishy-press flex items-center gap-5 w-full min-h-[112px] p-4 rounded-3xl bg-[#FFFDF9]/80 hover:bg-[#FFFDF9] border-2 border-[#F29BB9] text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
          >
            <SquishySvg squishy={mira} paletteIndex={0} className="w-20 h-20 shrink-0" />
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[#802344]">Play Word Arcade</div>
              <p className="text-base sm:text-lg text-[#9E3861] leading-snug">
                Beat Slicer, Sound Swap chains &amp; Heart Word Vault
              </p>
            </div>
          </button>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleAction(() => onOpenWordArcade('syllables'))}
              className="squishy-press px-3.5 py-2 rounded-xl bg-[#FFFDF9]/85 border border-[#F29BB9] text-[#802344] text-sm font-bold cursor-pointer"
            >
              ✂️ Beat Slicer
            </button>
            <button
              type="button"
              onClick={() => handleAction(() => onOpenWordArcade('chains'))}
              className="squishy-press px-3.5 py-2 rounded-xl bg-[#FFFDF9]/85 border border-[#F29BB9] text-[#802344] text-sm font-bold cursor-pointer"
            >
              🔁 Sound Swap
            </button>
            <button
              type="button"
              onClick={() => handleAction(() => onOpenWordArcade('hearts'))}
              className="squishy-press px-3.5 py-2 rounded-xl bg-[#FFFDF9]/85 border border-[#F29BB9] text-[#802344] text-sm font-bold cursor-pointer"
            >
              ❤️ Heart Words
            </button>
          </div>
        </article>

        {/* 3. Story Lounge */}
        <article className="flex flex-col justify-between gap-4 p-6 rounded-[2rem] bg-[#C7E8FF] border-3 border-[#86C7F7] shadow-[0_8px_0_#86C7F7] text-[#1D4E75] text-left">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-base font-bold text-[#1D4E75]">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
              <span>3. Story Lounge</span>
            </span>
            <ReadAloudButton
              textToSpeak="Story Lounge. Read 6 K-Pop Demon Hunters paired stories starring Zoey and Derpy Tiger, or generate a new one with your spelling words!"
              label="Hear"
              variant="soft"
            />
          </div>

          <button
            type="button"
            onClick={() => handleAction(onOpenStoryLounge)}
            className="squishy-press flex items-center gap-5 w-full min-h-[112px] p-4 rounded-3xl bg-[#FFFDF9]/80 hover:bg-[#FFFDF9] border-2 border-[#86C7F7] text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
          >
            <SquishySvg squishy={derpyTiger} paletteIndex={0} className="w-20 h-20 shrink-0" />
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[#1D4E75]">Open Story Lounge</div>
              <p className="text-base sm:text-lg text-[#245C8A] leading-snug">
                6 HUNTR/X stories, Ear Reading &amp; Story Spark quizzes
              </p>
            </div>
          </button>
        </article>

        {/* 4. Zoey's Lyric & Story Studio */}
        <article className="flex flex-col justify-between gap-4 p-6 rounded-[2rem] bg-[#EAE1FD] border-3 border-[#B59DF0] shadow-[0_8px_0_#B59DF0] text-[#45327A] text-left">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-base font-bold text-[#45327A]">
              <Mic className="w-5 h-5" aria-hidden="true" />
              <span>4. Zoey&rsquo;s Lyric &amp; Story Studio</span>
            </span>
            <ReadAloudButton
              textToSpeak="Zoey's Lyric and Story Studio. Pick two characters and speak your own concert adventure out loud to earn 15 Honmoon Stars!"
              label="Hear"
              variant="soft"
            />
          </div>

          <button
            type="button"
            onClick={() => handleAction(onOpenMagicScribe)}
            className="squishy-press flex items-center gap-5 w-full min-h-[112px] p-4 rounded-3xl bg-[#FFFDF9]/80 hover:bg-[#FFFDF9] border-2 border-[#B59DF0] text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E]"
          >
            <SquishySvg squishy={rumi} paletteIndex={0} className="w-20 h-20 shrink-0" />
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[#45327A]">Open Lyric Studio</div>
              <p className="text-base sm:text-lg text-[#594396] leading-snug">
                Speak your own K-Pop story &amp; earn +15 Stars each
              </p>
            </div>
          </button>
        </article>
      </section>

      {/* Idol Crew Boutique & Backstage Chill Lounge Row */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <button
          type="button"
          onClick={() => handleAction(() => onOpenShelf(false))}
          className="squishy-press w-full flex items-center justify-between gap-4 px-6 py-5 min-h-[92px] rounded-[1.75rem] bg-[#FFE4D6] hover:bg-[#FFD8C4] border-3 border-[#F5B08D] shadow-[0_6px_0_#F5B08D] text-[#7A351D] text-left cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <SquishySvg squishy={lightstick} paletteIndex={0} className="w-16 h-16 shrink-0" />
            <div>
              <div className="text-xl font-bold flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                <span>Idol Crew &amp; Stage Boutique</span>
              </div>
              <p className="text-base text-[#8C4327]">
                Style Zoey &amp; friends ({squishyStars} Stars) &amp; Word Trophy Vault
              </p>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleAction(onOpenCalmCorner)}
          className="squishy-press w-full flex items-center justify-between gap-4 px-6 py-5 min-h-[92px] rounded-[1.75rem] bg-[#FFFDF9] hover:bg-[#F5EFE6] border-2 border-[#DFD6C7] shadow-[0_6px_0_#DFD6C7] text-[#2D2A3E] text-left cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <CloudRain className="w-8 h-8 text-[#246A9E] shrink-0" aria-hidden="true" />
            <div>
              <div className="text-xl font-bold">Backstage Chill Lounge</div>
              <p className="text-base text-[#5F5B74]">
                Rain sounds, lo-fi synth chords &amp; tap your crew
              </p>
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold px-3.5 py-2 rounded-xl bg-[#EDF6FF] border border-[#96C7F2] text-[#1D4E75] whitespace-nowrap shrink-0">
            Chill
          </span>
        </button>
      </section>

      <footer className="text-left text-base text-[#5F5B74] py-1">
        No timers · No red marks · Little &amp; often powers up the Golden Honmoon
      </footer>
    </div>
  );
};
