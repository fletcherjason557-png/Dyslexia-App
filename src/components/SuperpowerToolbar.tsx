import React from 'react';
import { ArrowLeft, Clock, Gauge, Lock, Ruler, Volume2, VolumeX, Wallet } from 'lucide-react';
import type { PaperTint, SpeechSpeed } from '../utils/storage';
import { computeSessionProgress, formatPounds } from '../utils/wallet';
import { playSquishPop } from '../utils/sound';

interface SuperpowerToolbarProps {
  showBackHome?: boolean;
  onBackHome?: () => void;
  paperTint: PaperTint;
  onChangeTint: (tint: PaperTint) => void;
  readingRulerOn: boolean;
  onToggleRuler: () => void;
  speechSpeed: SpeechSpeed;
  onToggleSpeed: () => void;
  muted: boolean;
  onToggleMute: () => void;
  balancePence: number;
  activeSessionSeconds: number;
  minutesPerReward: number;
  rewardPence: number;
  isTimerRunning: boolean;
  onOpenWallet?: () => void;
  onOpenParentZone?: () => void;
  title?: string;
}

const TINTS: Array<{ id: PaperTint; label: string; swatch: string }> = [
  { id: 'cream', label: 'Cream', swatch: 'bg-[#FDF8F0] border-[#D8CBB8]' },
  { id: 'blue', label: 'Blue', swatch: 'bg-[#EDF6FF] border-[#96C7F2]' },
  { id: 'mint', label: 'Mint', swatch: 'bg-[#ECF9F2] border-[#8AD9B8]' },
];

export const SuperpowerToolbar: React.FC<SuperpowerToolbarProps> = ({
  showBackHome = false,
  onBackHome,
  paperTint,
  onChangeTint,
  readingRulerOn,
  onToggleRuler,
  speechSpeed,
  onToggleSpeed,
  muted,
  onToggleMute,
  balancePence,
  activeSessionSeconds,
  minutesPerReward,
  rewardPence,
  isTimerRunning,
  onOpenWallet,
  onOpenParentZone,
  title = 'BrightPath Literacy',
}) => {
  const sessionProg = computeSessionProgress(activeSessionSeconds, minutesPerReward);

  return (
    <header className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {showBackHome && onBackHome && (
            <button
              type="button"
              onClick={() => {
                playSquishPop(muted);
                onBackHome();
              }}
              className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 rounded-2xl bg-[#FFFDF9] border-2 border-[#DFD6C7] text-[#2D2A3E] font-semibold text-base shadow-[0_4px_0_#DFD6C7] shrink-0 cursor-pointer focus-visible:outline-3 focus-visible:outline-[#2E6F5E]"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              <span>Home</span>
            </button>
          )}
          <h1 className="text-xl sm:text-3xl font-bold text-[#2D2A3E] truncate">
            {title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
          {/* Calm 10-Min Progress toward next £1 */}
          <div
            aria-label={`${sessionProg.timeDisplay} of ${minutesPerReward} minutes toward next ${formatPounds(rewardPence)}`}
            title={`Active learning time toward your next ${formatPounds(rewardPence)}`}
            className={`inline-flex items-center gap-2.5 min-h-[56px] px-4 rounded-2xl border-2 text-sm sm:text-base font-bold ${
              isTimerRunning
                ? 'bg-[#ECF9F2] border-[#6AC79F] text-[#1D543D]'
                : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#5F5B74]'
            }`}
          >
            <Clock
              className={`w-5 h-5 shrink-0 ${isTimerRunning ? 'text-[#2E8B67]' : 'text-[#8E87A3]'}`}
              aria-hidden="true"
            />
            <div className="flex flex-col leading-tight">
              <span className="tabular-nums">
                {sessionProg.minutesDone}/{minutesPerReward} min → {formatPounds(rewardPence)}
              </span>
              <span className="w-24 h-1.5 rounded-full bg-[#DFD6C7]/70 overflow-hidden mt-1">
                <span
                  className="block h-full rounded-full bg-[#2E8B67] transition-all duration-300"
                  style={{ width: `${sessionProg.percent}%` }}
                />
              </span>
            </div>
          </div>

          {/* Pocket Money Wallet Button */}
          <button
            type="button"
            onClick={() => {
              playSquishPop(muted);
              onOpenWallet?.();
            }}
            aria-label={`My Pocket Money balance is ${formatPounds(balancePence)}. Open Pocket Money Wallet.`}
            title="Open My Pocket Money Wallet"
            className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-4 rounded-2xl bg-[#FFF4DC] hover:bg-[#FFEBB8] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-base sm:text-lg shadow-[0_4px_0_#E5B85C] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#2E6F5E]"
          >
            <Wallet className="w-5 h-5 text-[#A67408] shrink-0" aria-hidden="true" />
            <span className="tabular-nums">{formatPounds(balancePence)}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Turn sound effects on' : 'Mute sound effects'}
            className="squishy-press inline-flex items-center justify-center min-h-[56px] min-w-[56px] rounded-2xl bg-[#FFFDF9] border-2 border-[#DFD6C7] text-[#2D2A3E] shadow-[0_4px_0_#DFD6C7] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#2E6F5E]"
          >
            {muted ? (
              <VolumeX className="w-6 h-6 text-[#7A748E]" aria-hidden="true" />
            ) : (
              <Volume2 className="w-6 h-6 text-[#2E8B67]" aria-hidden="true" />
            )}
          </button>

          {onOpenParentZone && (
            <button
              type="button"
              onClick={() => {
                playSquishPop(muted);
                onOpenParentZone();
              }}
              aria-label="Open Parent Zone"
              title="Parent Zone (Daddy)"
              className="squishy-press inline-flex items-center justify-center min-h-[56px] min-w-[56px] rounded-2xl bg-[#FFFDF9] border-2 border-[#DFD6C7] text-[#5F5B74] hover:text-[#2D2A3E] shadow-[0_4px_0_#DFD6C7] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#2E6F5E]"
            >
              <Lock className="w-6 h-6" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Dyslexia Reading Support Bar */}
      <div
        role="region"
        aria-label="Reading Support Tools"
        className="flex flex-wrap items-center justify-between gap-3 bg-[#FFFDF9]/90 border-2 border-[#E5DDD0] rounded-3xl px-4 py-2.5"
      >
        <span className="text-sm sm:text-base font-bold text-[#1D543D] whitespace-nowrap">
          Reading Support Tools:
        </span>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* 3 Paper Tint Swatches */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Paper colour tint">
            {TINTS.map((t) => {
              const active = paperTint === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playSquishPop(muted);
                    onChangeTint(t.id);
                  }}
                  aria-pressed={active}
                  aria-label={`${t.label} paper tint`}
                  className={`squishy-press inline-flex items-center gap-1.5 min-h-[52px] px-3 rounded-2xl border-2 text-sm sm:text-base font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-3 focus-visible:outline-[#2E6F5E] ${
                    active
                      ? 'bg-[#D9F7EA] border-[#52B788] text-[#1D543D]'
                      : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E] hover:bg-[#F5EFE6]'
                  }`}
                >
                  <span className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 shrink-0 ${t.swatch}`} aria-hidden="true" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Reading Ruler Toggle */}
          <button
            type="button"
            onClick={() => {
              playSquishPop(muted);
              onToggleRuler();
            }}
            aria-pressed={readingRulerOn}
            className={`squishy-press inline-flex items-center gap-2 min-h-[52px] px-4 rounded-2xl border-2 text-sm sm:text-base font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-3 focus-visible:outline-[#2E6F5E] ${
              readingRulerOn
                ? 'bg-[#C7E8FF] border-[#6AB7F0] text-[#1D4E75]'
                : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E] hover:bg-[#F5EFE6]'
            }`}
          >
            <Ruler className="w-5 h-5" aria-hidden="true" />
            <span>Reading Ruler: {readingRulerOn ? 'On' : 'Off'}</span>
          </button>

          {/* Voice Speed Toggle */}
          <button
            type="button"
            onClick={() => {
              playSquishPop(muted);
              onToggleSpeed();
            }}
            aria-label={`Voice speed: ${speechSpeed}. Tap to switch.`}
            className="squishy-press inline-flex items-center gap-2 min-h-[52px] px-4 rounded-2xl bg-[#FFFDF9] hover:bg-[#F5EFE6] border-2 border-[#DFD6C7] text-[#2D2A3E] text-sm sm:text-base font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-3 focus-visible:outline-[#2E6F5E]"
          >
            <Gauge className="w-5 h-5 text-[#2E8B67]" aria-hidden="true" />
            <span>Voice: {speechSpeed === 'slow' ? 'Slow' : 'Normal'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
