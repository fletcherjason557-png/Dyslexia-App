import React, { useState } from 'react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Check,
  Clock,
  Delete,
  Heart,
  Lock,
  PiggyBank,
  ShoppingBag,
  Sparkles,
  Wallet,
} from 'lucide-react';
import {
  RewardSettings,
  WalletState,
  computeSessionProgress,
  formatPounds,
} from '../utils/wallet';
import { playSoftBoing, playSparkleChime, playSquishPop } from '../utils/sound';
import { ReadAloudButton } from './ReadAloudButton';
import { ConfettiBurst } from './ConfettiBurst';

interface PocketMoneyWalletProps {
  wallet: WalletState;
  rewardSettings: RewardSettings;
  activeSessionSeconds: number;
  completedTenMinSessions: number;
  muted: boolean;
  onWithdraw: (amountPence: number, note: string) => void;
  onUpdateSavingsGoal: (name: string, goalPence: number) => void;
  onStartLearning: () => void;
}

const QUICK_AMOUNTS_PENCE = [100, 200, 500];

export const PocketMoneyWallet: React.FC<PocketMoneyWalletProps> = ({
  wallet,
  rewardSettings,
  activeSessionSeconds,
  completedTenMinSessions,
  muted,
  onWithdraw,
  onUpdateSavingsGoal,
  onStartLearning,
}) => {
  const [selectedPence, setSelectedPence] = useState<number>(100);
  const [customPoundsText, setCustomPoundsText] = useState<string>('');
  const [spendNote, setSpendNote] = useState<string>('');
  const [awaitingPin, setAwaitingPin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinWobble, setPinWobble] = useState(false);
  const [withdrawReceipt, setWithdrawReceipt] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Editable Savings Wish
  const [editingGoal, setEditingGoal] = useState(false);
  const [draftGoalName, setDraftGoalName] = useState(wallet.savingsGoalName);
  const [draftGoalPounds, setDraftGoalPounds] = useState((wallet.savingsGoalPence / 100).toFixed(0));

  const sessionProg = computeSessionProgress(activeSessionSeconds, rewardSettings.minutesPerReward);
  const goalPct = Math.min(
    100,
    Math.round((wallet.balancePence / Math.max(100, wallet.savingsGoalPence)) * 100)
  );

  const effectiveWithdrawPence = customPoundsText.trim()
    ? Math.round(parseFloat(customPoundsText) * 100)
    : selectedPence;

  const handleRequestWithdraw = () => {
    setWithdrawReceipt(null);
    if (!Number.isFinite(effectiveWithdrawPence) || effectiveWithdrawPence <= 0) {
      playSoftBoing(muted);
      setFormError('Please choose an amount greater than £0.00.');
      return;
    }
    if (effectiveWithdrawPence > wallet.balancePence) {
      playSoftBoing(muted);
      setFormError(`You have ${formatPounds(wallet.balancePence)} saved right now.`);
      return;
    }
    playSquishPop(muted);
    setFormError(null);
    setPinInput('');
    setPinError(null);
    setAwaitingPin(true);
  };

  const handlePinDigit = (digit: string) => {
    if (pinInput.length >= 4) return;
    playSquishPop(muted);
    const next = pinInput + digit;
    setPinInput(next);
    setPinError(null);

    if (next.length === 4) {
      if (next === rewardSettings.parentPin) {
        playSparkleChime(muted);
        const note = spendNote.trim() || 'Spent with Daddy';
        onWithdraw(effectiveWithdrawPence, note);
        setWithdrawReceipt(
          `Withdrawn ${formatPounds(effectiveWithdrawPence)} to spend with Daddy (${note})!`
        );
        setAwaitingPin(false);
        setPinInput('');
        setSpendNote('');
        setCustomPoundsText('');
      } else {
        playSoftBoing(muted);
        setPinWobble(true);
        setPinError('PIN did not match. Ask Daddy to type his 4-digit PIN!');
        window.setTimeout(() => {
          setPinWobble(false);
          setPinInput('');
        }, 520);
      }
    }
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const pounds = Math.max(1, Math.min(200, Number(draftGoalPounds) || 5));
    playSparkleChime(muted);
    onUpdateSavingsGoal(draftGoalName.trim() || 'A special treat with Daddy', Math.round(pounds * 100));
    setEditingGoal(false);
  };

  return (
    <div className="relative flex flex-col gap-6 py-4 pb-12 text-left">
      <ConfettiBurst active={Boolean(withdrawReceipt)} />

      {/* Main Balance Hero */}
      <section className="bg-[#D9F7EA] border-3 border-[#6AC79F] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#6AC79F] space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#1D543D]">
              <Wallet className="w-5 h-5" aria-hidden="true" />
              <span>My Pocket Money Balance</span>
            </div>
            <div className="text-5xl sm:text-6xl font-bold text-[#154230] tabular-nums">
              {formatPounds(wallet.balancePence)}
            </div>
            <p className="text-lg text-[#24664B]">
              Every {rewardSettings.minutesPerReward} minutes of learning earns{' '}
              <strong>{formatPounds(rewardSettings.rewardPence)}</strong> to save or spend with Daddy!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ReadAloudButton
              textToSpeak={`You have ${formatPounds(wallet.balancePence)} saved in your pocket money wallet! You are ${sessionProg.minutesDone} minutes into your next ${rewardSettings.minutesPerReward}-minute ${formatPounds(rewardSettings.rewardPence)} reward.`}
              label="Read Balance"
              variant="primary"
            />
            <button
              type="button"
              onClick={() => {
                playSquishPop(muted);
                onStartLearning();
              }}
              className="squishy-press min-h-[56px] px-6 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-base sm:text-lg shadow-[0_4px_0_#1A543D] cursor-pointer"
            >
              Earn Next {formatPounds(rewardSettings.rewardPence)}
            </button>
          </div>
        </div>

        {/* 3 Clear Stats + Next £1 Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[#FFFDF9]/90 border-2 border-[#8AD9B8] p-4 space-y-1">
            <div className="text-sm font-bold text-[#24664B] flex items-center gap-1.5">
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>Next {formatPounds(rewardSettings.rewardPence)} Progress</span>
            </div>
            <div className="text-xl font-bold text-[#1D543D] tabular-nums">
              {sessionProg.timeDisplay} / {rewardSettings.minutesPerReward}m 00s
            </div>
            <div className="w-full h-3 rounded-full bg-[#E5EFE9] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2E8B67] transition-all duration-300"
                style={{ width: `${sessionProg.percent}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFFDF9]/90 border-2 border-[#8AD9B8] p-4 space-y-1">
            <div className="text-sm font-bold text-[#24664B]">Total Earned All-Time</div>
            <div className="text-2xl font-bold text-[#1D543D] tabular-nums">
              {formatPounds(wallet.totalEarnedPence)}
            </div>
            <div className="text-sm text-[#5F5B74]">
              {completedTenMinSessions} completed {rewardSettings.minutesPerReward}-min{' '}
              {completedTenMinSessions === 1 ? 'session' : 'sessions'}
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFFDF9]/90 border-2 border-[#8AD9B8] p-4 space-y-1">
            <div className="text-sm font-bold text-[#24664B]">Spent with Daddy</div>
            <div className="text-2xl font-bold text-[#1D543D] tabular-nums">
              {formatPounds(wallet.totalWithdrawnPence)}
            </div>
            <div className="text-sm text-[#5F5B74]">Withdrawn for treats &amp; outings</div>
          </div>
        </div>
      </section>

      {/* Savings Wish Tracker */}
      <section className="bg-[#FFF9E8] border-2 border-[#E5B85C] rounded-[2rem] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <PiggyBank className="w-6 h-6 text-[#A67408]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[#5C410A]">
              Saving Up For: {wallet.savingsGoalName} ({formatPounds(wallet.savingsGoalPence)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playSquishPop(muted);
              setEditingGoal((prev) => !prev);
            }}
            className="squishy-press min-h-[44px] px-4 rounded-xl bg-[#FFFDF9] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-sm cursor-pointer"
          >
            {editingGoal ? 'Cancel' : 'Change Wish'}
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="w-full h-4 rounded-full bg-[#F2E7CA] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#D99B16] transition-all duration-300"
              style={{ width: `${goalPct}%` }}
            />
          </div>
          <p className="text-base font-semibold text-[#6B4E12]">
            {wallet.balancePence >= wallet.savingsGoalPence
              ? `You reached your ${formatPounds(wallet.savingsGoalPence)} goal! Ready to spend with Daddy whenever you choose!`
              : `${formatPounds(wallet.balancePence)} saved of ${formatPounds(wallet.savingsGoalPence)} (${goalPct}%)`}
          </p>
        </div>

        {editingGoal && (
          <form onSubmit={handleSaveGoal} className="flex flex-col sm:flex-row gap-3 pt-2">
            <input
              type="text"
              value={draftGoalName}
              onChange={(e) => setDraftGoalName(e.target.value)}
              placeholder="e.g. Art set, bookshop trip, craft kit"
              maxLength={45}
              className="flex-1 min-h-[52px] px-4 rounded-2xl bg-[#FFFDF9] border-2 border-[#E5B85C] text-base font-medium text-[#2D2A3E]"
            />
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg text-[#5C410A]">£</span>
              <input
                type="number"
                min={1}
                max={200}
                step={1}
                value={draftGoalPounds}
                onChange={(e) => setDraftGoalPounds(e.target.value)}
                aria-label="Target pounds"
                className="w-24 min-h-[52px] px-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#E5B85C] text-base font-bold text-[#2D2A3E]"
              />
            </div>
            <button
              type="submit"
              className="squishy-press min-h-[52px] px-6 rounded-2xl bg-[#D99B16] hover:bg-[#BE850E] text-white font-bold text-base cursor-pointer"
            >
              Save Wish
            </button>
          </form>
        )}
      </section>

      {/* Withdraw to Spend with Daddy */}
      <section className="bg-[#FFFDF9] border-3 border-[#E5DDD0] rounded-[2rem] p-6 sm:p-8 shadow-[0_8px_0_#E5DDD0] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-6 h-6 text-[#1D4E75]" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-[#2D2A3E]">Withdraw to Spend with Daddy</h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#5F5B74] bg-[#F5EFE6] px-3.5 py-1.5 rounded-full">
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span>Daddy confirms with PIN</span>
          </span>
        </div>

        {withdrawReceipt && (
          <div className="flex items-center gap-2.5 bg-[#D9F7EA] border-2 border-[#6AC79F] text-[#1D543D] rounded-2xl px-5 py-4 font-bold text-lg animate-squish-pop">
            <Check className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>{withdrawReceipt}</span>
          </div>
        )}

        {wallet.balancePence === 0 ? (
          <div className="bg-[#EDF6FF] border-2 border-[#96C7F2] rounded-2xl p-5 text-lg text-[#1D4E75]">
            Complete {rewardSettings.minutesPerReward} minutes of reading, spelling, or writing to earn your first{' '}
            <strong>{formatPounds(rewardSettings.rewardPence)}</strong>! You can save it up or withdraw it anytime to spend with Daddy.
          </div>
        ) : !awaitingPin ? (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="text-base font-bold text-[#2D2A3E]">1. Choose how much to withdraw:</div>
              <div className="flex flex-wrap gap-3">
                {QUICK_AMOUNTS_PENCE.map((amt) => {
                  const disabled = amt > wallet.balancePence;
                  const active = !customPoundsText && selectedPence === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        playSquishPop(muted);
                        setSelectedPence(amt);
                        setCustomPoundsText('');
                        setFormError(null);
                      }}
                      className={`squishy-press min-h-[56px] px-6 rounded-2xl border-2 font-bold text-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        active
                          ? 'bg-[#C7E8FF] border-[#5EAEEB] text-[#1D4E75] shadow-[0_4px_0_#5EAEEB]'
                          : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
                      }`}
                    >
                      {formatPounds(amt)}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    playSquishPop(muted);
                    setSelectedPence(wallet.balancePence);
                    setCustomPoundsText('');
                    setFormError(null);
                  }}
                  className={`squishy-press min-h-[56px] px-6 rounded-2xl border-2 font-bold text-lg cursor-pointer ${
                    !customPoundsText && selectedPence === wallet.balancePence
                      ? 'bg-[#C7E8FF] border-[#5EAEEB] text-[#1D4E75] shadow-[0_4px_0_#5EAEEB]'
                      : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
                  }`}
                >
                  All ({formatPounds(wallet.balancePence)})
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="custom-withdraw-gbp" className="block text-base font-bold text-[#2D2A3E] mb-1.5">
                  Or type another amount (£)
                </label>
                <input
                  id="custom-withdraw-gbp"
                  type="number"
                  step="0.50"
                  min="0.50"
                  max={(wallet.balancePence / 100).toFixed(2)}
                  value={customPoundsText}
                  onChange={(e) => {
                    setCustomPoundsText(e.target.value);
                    setFormError(null);
                  }}
                  placeholder={`e.g. ${(Math.min(wallet.balancePence, 300) / 100).toFixed(2)}`}
                  className="w-full min-h-[56px] px-4 rounded-2xl bg-[#FDF8F0] border-2 border-[#DFD6C7] text-lg font-semibold text-[#2D2A3E]"
                />
              </div>

              <div>
                <label htmlFor="spend-note" className="block text-base font-bold text-[#2D2A3E] mb-1.5">
                  2. What are you spending it on with Daddy?
                </label>
                <input
                  id="spend-note"
                  type="text"
                  value={spendNote}
                  onChange={(e) => setSpendNote(e.target.value)}
                  placeholder="e.g. Craft kit, book, ice cream, toy..."
                  maxLength={60}
                  className="w-full min-h-[56px] px-4 rounded-2xl bg-[#FDF8F0] border-2 border-[#DFD6C7] text-lg font-medium text-[#2D2A3E]"
                />
              </div>
            </div>

            {formError && (
              <p className="bg-[#FFF4DC] border border-[#E5B85C] rounded-2xl px-4 py-3 text-base font-medium text-[#6B4E12]">
                {formError}
              </p>
            )}

            <button
              type="button"
              onClick={handleRequestWithdraw}
              className="squishy-press inline-flex items-center gap-2.5 min-h-[60px] px-7 py-3.5 rounded-2xl bg-[#1D4E75] hover:bg-[#163C5A] text-white font-bold text-lg shadow-[0_5px_0_#0F2B42] cursor-pointer"
            >
              <Heart className="w-5 h-5" aria-hidden="true" />
              <span>
                Ask Daddy to Withdraw {formatPounds(Math.max(0, effectiveWithdrawPence || 0))}
              </span>
            </button>
          </div>
        ) : (
          /* Inline Daddy PIN Confirmation Pad */
          <div className="bg-[#EDF6FF] border-2 border-[#86C7F7] rounded-3xl p-6 flex flex-col items-center gap-4 text-center">
            <h3 className="text-xl font-bold text-[#1D4E75]">
              Daddy&rsquo;s Confirmation — Withdraw {formatPounds(effectiveWithdrawPence)}
            </h3>
            <p className="text-base text-[#245C8A]">
              Note: &ldquo;{spendNote.trim() || 'Spent with Daddy'}&rdquo; · Enter 4-digit Parent PIN (default 1234)
            </p>

            <div className={`flex items-center gap-3 py-1 ${pinWobble ? 'animate-gentle-wobble' : ''}`}>
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`w-12 h-14 rounded-2xl border-3 flex items-center justify-center text-2xl font-bold ${
                    pinInput[idx]
                      ? 'bg-[#C7E8FF] border-[#5EAEEB] text-[#1D4E75]'
                      : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#B5AEC4]'
                  }`}
                >
                  {pinInput[idx] ? '●' : ''}
                </div>
              ))}
            </div>

            {pinError && (
              <p className="text-base font-medium text-[#6B4E12] bg-[#FFF4DC] border border-[#E5B85C] px-4 py-2 rounded-xl">
                {pinError}
              </p>
            )}

            <div className="grid grid-cols-3 gap-2.5 w-full max-w-xs">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handlePinDigit(d)}
                  className="squishy-press min-h-[54px] rounded-2xl bg-[#FFFDF9] hover:bg-[#F5EFE6] border-2 border-[#DFD6C7] text-2xl font-bold text-[#2D2A3E] shadow-[0_3px_0_#DFD6C7] cursor-pointer"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  playSquishPop(muted);
                  setAwaitingPin(false);
                  setPinInput('');
                }}
                className="squishy-press min-h-[54px] rounded-2xl bg-[#F5EFE6] border-2 border-[#DFD6C7] text-sm font-bold text-[#5F5B74] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handlePinDigit('0')}
                className="squishy-press min-h-[54px] rounded-2xl bg-[#FFFDF9] hover:bg-[#F5EFE6] border-2 border-[#DFD6C7] text-2xl font-bold text-[#2D2A3E] shadow-[0_3px_0_#DFD6C7] cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => {
                  playSquishPop(muted);
                  setPinInput((p) => p.slice(0, -1));
                }}
                aria-label="Delete last digit"
                className="squishy-press min-h-[54px] rounded-2xl bg-[#FFE4D6] border-2 border-[#F5B08D] text-[#7A351D] flex items-center justify-center cursor-pointer"
              >
                <Delete className="w-6 h-6" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Pocket Money Ledger */}
      <section className="bg-[#FFFDF9] border-2 border-[#E5DDD0] rounded-[2rem] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-6 h-6 text-[#2E8B67]" aria-hidden="true" />
          <h2 className="text-xl font-bold text-[#2D2A3E]">
            Pocket Money History ({wallet.transactions.length})
          </h2>
        </div>

        {wallet.transactions.length === 0 ? (
          <p className="text-base text-[#5F5B74] bg-[#FDF8F0] rounded-2xl p-4">
            Your earned £1 rewards and withdrawals with Daddy will appear right here!
          </p>
        ) : (
          <ul className="space-y-2.5">
            {wallet.transactions.map((tx) => {
              const isOut = tx.type === 'withdrawn';
              return (
                <li
                  key={tx.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 ${
                    isOut
                      ? 'bg-[#EDF6FF] border-[#96C7F2]'
                      : 'bg-[#ECF9F2] border-[#8AD9B8]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {isOut ? (
                      <ArrowUpCircle className="w-6 h-6 text-[#1D4E75] shrink-0" aria-hidden="true" />
                    ) : (
                      <ArrowDownCircle className="w-6 h-6 text-[#2E8B67] shrink-0" aria-hidden="true" />
                    )}
                    <div>
                      <div className="font-bold text-base text-[#2D2A3E]">{tx.note}</div>
                      <div className="text-sm text-[#5F5B74]">{tx.dateLabel}</div>
                    </div>
                  </div>
                  <div
                    className={`text-xl font-bold tabular-nums ${
                      isOut ? 'text-[#1D4E75]' : 'text-[#1D543D]'
                    }`}
                  >
                    {isOut ? '-' : '+'}
                    {formatPounds(tx.amountPence)}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
