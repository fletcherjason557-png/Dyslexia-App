import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speakAloud } from '../utils/speech';

interface ReadAloudButtonProps {
  textToSpeak: string;
  label?: string;
  rate?: number;
  variant?: 'primary' | 'soft';
  className?: string;
}

export const ReadAloudButton: React.FC<ReadAloudButtonProps> = ({
  textToSpeak,
  label = 'Read Aloud',
  rate = 0.76,
  variant = 'soft',
  className = '',
}) => {
  const [loading, setLoading] = useState(false);

  const handleSpeak = async () => {
    setLoading(true);
    try {
      await speakAloud(textToSpeak, rate);
    } finally {
      setLoading(false);
    }
  };

  const styles =
    variant === 'primary'
      ? 'bg-[#C7E8FF] hover:bg-[#B2DEFC] text-[#1D4E75] border-2 border-[#8EC5F7] shadow-[0_5px_0_#8EC5F7] active:shadow-none active:translate-y-1'
      : 'bg-[#FFFDF9] hover:bg-[#F5EFE6] text-[#2D2A3E] border-2 border-[#DFD6C7] shadow-[0_4px_0_#DFD6C7] active:shadow-none active:translate-y-1';

  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-label={`${label}: ${textToSpeak}`}
      className={`squishy-press inline-flex items-center justify-center gap-2.5 min-h-[56px] px-6 py-3 rounded-2xl font-semibold text-base sm:text-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-3 focus-visible:outline-[#5F489E] ${styles} ${className}`}
    >
      <Volume2 className={`w-6 h-6 shrink-0 ${loading ? 'animate-pulse' : ''}`} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
};
