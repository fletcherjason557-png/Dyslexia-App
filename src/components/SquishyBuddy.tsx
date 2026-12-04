import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import {
  SquishyFinish,
  getFriendshipStage,
  getSquishyById,
} from '../utils/squishies';
import { SquishySvg } from './SquishySvg';
import { playUniqueSquishySound } from '../utils/sound';
import { speakAloud } from '../utils/speech';

export type BuddyMood = 'idle' | 'cheer' | 'encourage';

interface SquishyBuddyProps {
  buddyId: string;
  friendshipPoints: number;
  accessoryId?: string | null;
  finish?: SquishyFinish;
  mood: BuddyMood;
  message: string;
  muted: boolean;
}

export const SquishyBuddy: React.FC<SquishyBuddyProps> = ({
  buddyId,
  friendshipPoints,
  accessoryId,
  finish = 'classic',
  mood,
  message,
  muted,
}) => {
  const buddy = getSquishyById(buddyId);
  const stage = getFriendshipStage(friendshipPoints);
  const [tapped, setTapped] = useState(false);

  const handleTapBuddy = () => {
    playUniqueSquishySound(buddy.id, muted);
    setTapped(true);
    speakAloud(message, 0.8);
    window.setTimeout(() => setTapped(false), 450);
  };

  const bubbleBg =
    mood === 'cheer'
      ? 'bg-[#D9F7EA] border-[#8AD9B8] text-[#1D543D]'
      : mood === 'encourage'
      ? 'bg-[#FFF4DC] border-[#E5B85C] text-[#6B4E12]'
      : 'bg-[#FFFDF9] border-[#E5DDD0] text-[#2D2A3E]';

  return (
    <div className="w-full max-w-2xl flex items-center gap-4 text-left">
      <button
        type="button"
        onClick={handleTapBuddy}
        aria-label={`Tap your squishy buddy ${buddy.name} to hear encouragement`}
        className={`squishy-press shrink-0 flex flex-col items-center justify-center p-2.5 rounded-3xl bg-[#FFFDF9] border-2 border-[#E5DDD0] shadow-[0_4px_0_#E5DDD0] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${
          tapped || mood === 'cheer' ? 'animate-squish-pop' : ''
        }`}
      >
        <SquishySvg
          squishy={buddy}
          accessoryId={accessoryId}
          finish={finish}
          className="w-16 h-16 sm:w-20 sm:h-20"
        />
        <span className="inline-flex items-center gap-0.5 mt-0.5" aria-label={`Friendship level: ${stage.label}`}>
          {Array.from({ length: 4 }).map((_, idx) => (
            <Heart
              key={idx}
              className={`w-3.5 h-3.5 ${
                idx < stage.hearts
                  ? 'fill-[#FF7FA3] text-[#D15E85]'
                  : 'text-[#DFD6C7]'
              }`}
              aria-hidden="true"
            />
          ))}
        </span>
      </button>

      <div className={`flex-1 rounded-3xl border-2 px-5 py-3.5 transition-colors ${bubbleBg}`}>
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-80 mb-0.5">
          <span>{buddy.name}</span>
          <span>·</span>
          <span>{stage.label}</span>
        </div>
        <p className="text-base sm:text-lg font-semibold leading-snug">{message}</p>
      </div>
    </div>
  );
};
