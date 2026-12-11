import React from 'react';
import { CheckCircle2, Wallet } from 'lucide-react';
import { formatPounds } from '../utils/wallet';
import { ReadAloudButton } from './ReadAloudButton';
import { ConfettiBurst } from './ConfettiBurst';

interface RewardEarnedModalProps {
  visible: boolean;
  minutesCompleted: number;
  rewardPence: number;
  newBalancePence: number;
  onOpenWallet: () => void;
  onContinueLearning: () => void;
}

export const RewardEarnedModal: React.FC<RewardEarnedModalProps> = ({
  visible,
  minutesCompleted,
  rewardPence,
  newBalancePence,
  onOpenWallet,
  onContinueLearning,
}) => {
  if (!visible) return null;

  const message = `Well done! You completed ${minutesCompleted} minutes of focused learning, so ${formatPounds(rewardPence)} has been added to your Pocket Money! Your new balance is ${formatPounds(newBalancePence)}.`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pocket Money Reward Earned"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D2A3E]/45 p-4"
    >
      <div className="relative w-full max-w-lg bg-[#FDF8F0] border-4 border-[#6AC79F] rounded-[2.25rem] p-7 sm:p-9 shadow-2xl space-y-6 text-left animate-squish-pop overflow-hidden">
        <ConfettiBurst active={true} />

        <div className="flex items-center gap-3 text-[#1D543D]">
          <CheckCircle2 className="w-9 h-9 text-[#2E8B67] shrink-0" aria-hidden="true" />
          <h2 className="text-2xl sm:text-3xl font-bold">
            You Earned {formatPounds(rewardPence)}!
          </h2>
        </div>

        <p className="text-xl leading-relaxed text-[#2D2A3E]">{message}</p>

        <div className="rounded-3xl bg-[#D9F7EA] border-2 border-[#6AC79F] p-5 flex items-center justify-between gap-4">
          <div className="text-base font-bold text-[#1D543D]">Your Pocket Money Balance</div>
          <div className="text-3xl font-bold text-[#154230] tabular-nums">
            {formatPounds(newBalancePence)}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <ReadAloudButton textToSpeak={message} label="Read Aloud" variant="soft" />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenWallet}
              className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 py-3 rounded-2xl bg-[#FFF4DC] hover:bg-[#FFEBB8] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-base shadow-[0_4px_0_#E5B85C] cursor-pointer"
            >
              <Wallet className="w-5 h-5" aria-hidden="true" />
              <span>View Wallet</span>
            </button>

            <button
              type="button"
              onClick={onContinueLearning}
              className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-6 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-base shadow-[0_4px_0_#1A543D] cursor-pointer"
            >
              <span>Keep Learning</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
