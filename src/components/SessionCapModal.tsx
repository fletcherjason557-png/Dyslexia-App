import React from 'react';
import { Gift, Sparkles } from 'lucide-react';
import { ReadAloudButton } from './ReadAloudButton';

interface SessionCapModalProps {
  visible: boolean;
  onCollectMysteryBox: () => void;
  onKeepPlaying?: () => void;
}

export const SessionCapModal: React.FC<SessionCapModalProps> = ({
  visible,
  onCollectMysteryBox,
}) => {
  if (!visible) return null;

  const message =
    'Amazing 10-minute rehearsal! You powered up your brain—time to open a Mystery Stage Box and finish on a high note!';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="10-Minute Session Celebration"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D2A3E]/45 p-4"
    >
      <div className="w-full max-w-lg bg-[#FDF8F0] border-4 border-[#8AD9B8] rounded-[2.25rem] p-7 sm:p-9 shadow-2xl space-y-6 text-left animate-squish-pop">
        <div className="flex items-center gap-3 text-[#1D543D]">
          <Sparkles className="w-8 h-8 shrink-0" aria-hidden="true" />
          <h2 className="text-2xl sm:text-3xl font-bold">Little &amp; Often Encore!</h2>
        </div>

        <p className="text-xl leading-relaxed text-[#2D2A3E]">{message}</p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <ReadAloudButton textToSpeak={message} label="Read Aloud" variant="soft" />

          <button
            type="button"
            onClick={onCollectMysteryBox}
            className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
          >
            <Gift className="w-6 h-6" aria-hidden="true" />
            <span>Open Mystery Stage Box</span>
          </button>
        </div>
      </div>
    </div>
  );
};
