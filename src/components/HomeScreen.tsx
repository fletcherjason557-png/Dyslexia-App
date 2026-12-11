import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ClipboardCheck,
  Clock,
  Layers,
  Mic,
  PenTool,
  PiggyBank,
  Scissors,
  Wallet,
} from 'lucide-react';
import { BUILTIN_PHONICS_SETS, PhonicsSet } from '../utils/phonics';
import { RewardSettings, WalletState, computeSessionProgress, formatPounds } from '../utils/wallet';
import { ReadAloudButton } from './ReadAloudButton';
import { playSquishPop } from '../utils/sound';
import type { WordSkillTab } from './WordArcade';

interface HomeScreenProps {
  activeSetLabel: string;
  activeSetObj?: PhonicsSet;
  wordCount: number;
  placementCompleted: boolean;
  completedSetIds: string[];
  storiesRead: number;
  writingsCount: number;
  activeSessionSeconds: number;
  wallet: WalletState;
  rewardSettings: RewardSettings;
  muted: boolean;
  onOpenPlacementCheck: () => void;
  onStartPatternLab: () => void;
  onSelectSetAndStart: (setId: string) => void;
  onOpenWordSkills: (tab?: WordSkillTab) => void;
  onOpenReadingRoom: () => void;
  onOpenWritingStudio: () => void;
  onOpenWallet: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  activeSetLabel,
  activeSetObj,
  wordCount,
  placementCompleted,
  completedSetIds,
  storiesRead,
  writingsCount,
  activeSessionSeconds,
  wallet,
  rewardSettings,
  muted,
  onOpenPlacementCheck,
  onStartPatternLab,
  onSelectSetAndStart,
  onOpenWordSkills,
  onOpenReadingRoom,
  onOpenWritingStudio,
  onOpenWallet,
}) => {
  const sessionProg = computeSessionProgress(activeSessionSeconds, rewardSettings.minutesPerReward);

  const handleAction = (cb: () => void) => {
    playSquishPop(muted);
    cb();
  };

  return (
    <div className="flex flex-col gap-6 py-5 text-left">
      {/* 1. Pocket Money & Active 10-Min Progress Card */}
      <section
        aria-label="My Pocket Money and Learning Progress"
        className="bg-[#D9F7EA] border-3 border-[#6AC79F] rounded-[2rem] p-6 sm:p-7 shadow-[0_7px_0_#6AC79F] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
      >
        <div className="space-y-3 flex-1 w-full">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFFDF9] border border-[#6AC79F] text-[#1D543D] font-bold text-sm">
              <Wallet className="w-4 h-4" aria-hidden="true" />
              <span>Pocket Money: {formatPounds(wallet.balancePence)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#24664B]">
              <PiggyBank className="w-4 h-4" aria-hidden="true" />
              <span>Saving for: {wallet.savingsGoalName}</span>
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-[#154230] leading-snug">
            Every {rewardSettings.minutesPerReward} minutes of learning earns{' '}
            {formatPounds(rewardSettings.rewardPence)} to save or spend with Daddy!
          </h2>

          {/* Smooth 10-minute bar */}
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center justify-between text-base font-bold text-[#1D543D]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>Next {formatPounds(rewardSettings.rewardPence)} progress</span>
              </span>
              <span className="tabular-nums">
                {sessionProg.timeDisplay} / {rewardSettings.minutesPerReward}m 00s
              </span>
            </div>
            <div className="w-full h-4 rounded-full bg-[#FFFDF9] border border-[#8AD9B8] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2E8B67] transition-all duration-300"
                style={{ width: `${sessionProg.percent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <ReadAloudButton
            textToSpeak={`Welcome to BrightPath Literacy! You have ${formatPounds(wallet.balancePence)} saved in your pocket money wallet. Every ${rewardSettings.minutesPerReward} minutes of reading, spelling, or writing earns ${formatPounds(rewardSettings.rewardPence)} to save or withdraw to spend with Daddy!`}
            label="Read Welcome"
            variant="soft"
          />
          <button
            type="button"
            onClick={() => handleAction(onOpenWallet)}
            className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-6 py-3 rounded-2xl bg-[#FFF4DC] hover:bg-[#FFEBB8] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-base sm:text-lg shadow-[0_4px_0_#E5B85C] cursor-pointer"
          >
            <Wallet className="w-5 h-5" aria-hidden="true" />
            <span>Open Wallet ({formatPounds(wallet.balancePence)})</span>
          </button>
        </div>
      </section>

      {/* 2. Nessy-Style Structured Learning Path & Placement Check */}
      <section
        aria-label="My Structured Learning Path"
        className="bg-[#FFFDF9] border-2 border-[#E5DDD0] rounded-[2rem] p-6 space-y-5 shadow-[0_6px_0_#E5DDD0]"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-bold uppercase tracking-wider text-[#2E8B67]">
              Structured Literacy Path · {completedSetIds.length} of {BUILTIN_PHONICS_SETS.length}{' '}
              Targets Practised
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#2D2A3E]">
              Current Target:{' '}
              {activeSetObj ? `Level ${activeSetObj.levelNumber} — ${activeSetObj.name}` : activeSetLabel}
            </h3>
            {activeSetObj && (
              <p className="text-base text-[#5F5B74]">
                Rule focus: <strong className="text-[#2D2A3E]">{activeSetObj.ruleTitle}</strong>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleAction(onOpenPlacementCheck)}
              className="squishy-press inline-flex items-center gap-2 min-h-[52px] px-5 rounded-2xl bg-[#EDF6FF] hover:bg-[#DCEEFF] border-2 border-[#86C7F7] text-[#1D4E75] font-bold text-base cursor-pointer"
            >
              <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
              <span>{placementCompleted ? 'Retake Skills Check' : 'Quick Skills Check (8 Words)'}</span>
            </button>

            <button
              type="button"
              data-start="true"
              onClick={() => handleAction(onStartPatternLab)}
              className="squishy-press inline-flex items-center gap-2 min-h-[52px] px-6 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-base sm:text-lg shadow-[0_4px_0_#1A543D] cursor-pointer"
            >
              <span>Start Target Lesson</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Visual 12-Level Cumulative Target Map */}
        <div className="flex flex-wrap gap-2 pt-1">
          {BUILTIN_PHONICS_SETS.map((set) => {
            const isCurrent = activeSetObj?.id === set.id;
            const isDone = completedSetIds.includes(set.id);
            return (
              <button
                key={set.id}
                type="button"
                onClick={() => handleAction(() => onSelectSetAndStart(set.id))}
                title={`Level ${set.levelNumber}: ${set.name}`}
                className={`squishy-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-2xl border-2 text-sm font-bold cursor-pointer ${
                  isCurrent
                    ? 'bg-[#2E8B67] border-[#1A543D] text-white'
                    : isDone
                    ? 'bg-[#D9F7EA] border-[#8AD9B8] text-[#1D543D]'
                    : 'bg-[#FDF8F0] border-[#DFD6C7] text-[#5F5B74] hover:bg-[#F5EFE6]'
                }`}
              >
                {isDone && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                <span>
                  L{set.levelNumber}: {set.patternLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Four Core Structured Literacy Workspaces */}
      <section aria-label="Structured Literacy Activities" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. Explicit Rule & Spelling Lesson */}
        <article className="flex flex-col justify-between gap-4 p-6 rounded-[2rem] bg-[#EDF6FF] border-3 border-[#86C7F7] shadow-[0_7px_0_#86C7F7] text-[#1D4E75]">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-base font-bold">
              <Layers className="w-5 h-5" aria-hidden="true" />
              <span>1. Structured Spelling Lesson</span>
            </span>
            <ReadAloudButton
              textToSpeak="Structured Spelling Lesson. Learn why the spelling rule works, spot the pattern, trace in rainbow guide, and build or type your words."
              label="Hear"
              variant="soft"
            />
          </div>

          <button
            type="button"
            onClick={() => handleAction(onStartPatternLab)}
            className="squishy-press w-full min-h-[104px] p-5 rounded-3xl bg-[#FFFDF9]/85 hover:bg-[#FFFDF9] border-2 border-[#86C7F7] text-left space-y-1 cursor-pointer"
          >
            <div className="text-2xl font-bold text-[#1D4E75]">
              {activeSetLabel} ({wordCount} words)
            </div>
            <p className="text-base sm:text-lg text-[#245C8A] leading-snug">
              Learn the rule → Spot the pattern → Rainbow trace → Build or type
            </p>
          </button>
        </article>

        {/* 2. Word Skills Lab (Syllables, Word Chains, Heart Words, Sentence Builder) */}
        <article className="flex flex-col justify-between gap-4 p-6 rounded-[2rem] bg-[#FFF4DC] border-3 border-[#E5B85C] shadow-[0_7px_0_#E5B85C] text-[#6B4E12]">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-base font-bold">
              <Scissors className="w-5 h-5" aria-hidden="true" />
              <span>2. Word Skills &amp; Grammar Lab</span>
            </span>
            <ReadAloudButton
              textToSpeak="Word Skills and Grammar Lab. Practise dividing syllables, swapping phonemes in word chains, learning tricky Heart Words, and building strong sentences."
              label="Hear"
              variant="soft"
            />
          </div>

          <button
            type="button"
            onClick={() => handleAction(() => onOpenWordSkills('syllables'))}
            className="squishy-press w-full min-h-[104px] p-5 rounded-3xl bg-[#FFFDF9]/85 hover:bg-[#FFFDF9] border-2 border-[#E5B85C] text-left space-y-1 cursor-pointer"
          >
            <div className="text-2xl font-bold text-[#5C410A]">Open Word Skills Lab</div>
            <p className="text-base sm:text-lg text-[#7A5915] leading-snug">
              Syllable division, phoneme chains, Heart Words &amp; sentence building
            </p>
          </button>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleAction(() => onOpenWordSkills('syllables'))}
              className="squishy-press px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#E5B85C] text-[#5C410A] text-sm font-bold cursor-pointer"
            >
              ✂️ Syllables
            </button>
            <button
              type="button"
              onClick={() => handleAction(() => onOpenWordSkills('chains'))}
              className="squishy-press px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#E5B85C] text-[#5C410A] text-sm font-bold cursor-pointer"
            >
              🔁 Sound Swap
            </button>
            <button
              type="button"
              onClick={() => handleAction(() => onOpenWordSkills('hearts'))}
              className="squishy-press px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#E5B85C] text-[#5C410A] text-sm font-bold cursor-pointer"
            >
              ❤️ Heart Words
            </button>
            <button
              type="button"
              onClick={() => handleAction(() => onOpenWordSkills('sentences'))}
              className="squishy-press px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#E5B85C] text-[#5C410A] text-sm font-bold cursor-pointer"
            >
              📝 Sentences
            </button>
          </div>
        </article>

        {/* 3. Decodable & Paired Reading */}
        <article className="flex flex-col justify-between gap-4 p-6 rounded-[2rem] bg-[#ECF9F2] border-3 border-[#8AD9B8] shadow-[0_7px_0_#8AD9B8] text-[#1D543D]">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-base font-bold">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
              <span>3. Decodable Reading Room</span>
            </span>
            <ReadAloudButton
              textToSpeak="Decodable Reading Room. Read structured passages matched to your spelling rules with Ear Reading, Paired Reading with Daddy, and instant tap-to-hear word rescue."
              label="Hear"
              variant="soft"
            />
          </div>

          <button
            type="button"
            onClick={() => handleAction(onOpenReadingRoom)}
            className="squishy-press w-full min-h-[104px] p-5 rounded-3xl bg-[#FFFDF9]/85 hover:bg-[#FFFDF9] border-2 border-[#8AD9B8] text-left space-y-1 cursor-pointer"
          >
            <div className="text-2xl font-bold text-[#1D543D]">Open Reading Room</div>
            <p className="text-base sm:text-lg text-[#24664B] leading-snug">
              6 structured passages, Paired Reading &amp; tap-any-word help ({storiesRead} read)
            </p>
          </button>
        </article>

        {/* 4. Voice & Keyboard Writing Studio */}
        <article className="flex flex-col justify-between gap-4 p-6 rounded-[2rem] bg-[#F3EEFE] border-3 border-[#B59DF0] shadow-[0_7px_0_#B59DF0] text-[#45327A]">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-base font-bold">
              <PenTool className="w-5 h-5" aria-hidden="true" />
              <span>4. Writing &amp; Dictation Studio</span>
            </span>
            <ReadAloudButton
              textToSpeak="Writing and Dictation Studio. Speak or type your own stories and sentences, hear them read back aloud, and save them to your notebook."
              label="Hear"
              variant="soft"
            />
          </div>

          <button
            type="button"
            onClick={() => handleAction(onOpenWritingStudio)}
            className="squishy-press w-full min-h-[104px] p-5 rounded-3xl bg-[#FFFDF9]/85 hover:bg-[#FFFDF9] border-2 border-[#B59DF0] text-left space-y-1 cursor-pointer"
          >
            <div className="text-2xl font-bold text-[#45327A] flex items-center gap-2">
              <Mic className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Open Writing Studio</span>
            </div>
            <p className="text-base sm:text-lg text-[#594396] leading-snug">
              Speak or type your own writing &amp; hear it back ({writingsCount} saved)
            </p>
          </button>
        </article>
      </section>

      <footer className="text-left text-base text-[#5F5B74] py-1">
        Orton-Gillingham &amp; Structured Literacy foundations · No red marks ·{' '}
        {formatPounds(rewardSettings.rewardPence)} earned every {rewardSettings.minutesPerReward}{' '}
        active minutes
      </footer>
    </div>
  );
};
