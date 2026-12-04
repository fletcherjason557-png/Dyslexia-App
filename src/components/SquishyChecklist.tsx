import React from 'react';
import { Check } from 'lucide-react';

interface SquishyChecklistProps {
  total: number;
  completedCount: number;
  currentIndex: number;
  label?: string;
}

export const SquishyChecklist: React.FC<SquishyChecklistProps> = ({
  total,
  completedCount,
  currentIndex,
  label = 'Squishy Bubbles',
}) => {
  return (
    <div
      className="flex flex-wrap items-center justify-center gap-3"
      aria-label={`${label}: ${completedCount} of ${total} popped`}
    >
      {Array.from({ length: total }).map((_, idx) => {
        const isPopped = idx < completedCount;
        const isCurrent = idx === currentIndex && !isPopped;

        return (
          <div
            key={idx}
            className={`w-12 h-12 rounded-full border-3 flex items-center justify-center font-bold text-base transition-all ${
              isPopped
                ? 'bg-[#B8F0D8] border-[#2E8B67] text-[#1D543D] animate-squish-pop'
                : isCurrent
                ? 'bg-[#C7E8FF] border-[#5EAEEB] text-[#1D4E75] scale-110'
                : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#8E87A3]'
            }`}
          >
            {isPopped ? (
              <Check className="w-6 h-6 stroke-[3]" aria-hidden="true" />
            ) : (
              <span>{idx + 1}</span>
            )}
          </div>
        );
      })}
    </div>
  );
};
