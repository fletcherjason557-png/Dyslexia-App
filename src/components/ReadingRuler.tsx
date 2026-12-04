import React, { useState } from 'react';
import { ChevronDown, ChevronUp, GripHorizontal, X } from 'lucide-react';

interface ReadingRulerProps {
  visible: boolean;
  onClose: () => void;
}

export const ReadingRuler: React.FC<ReadingRulerProps> = ({ visible, onClose }) => {
  const [topPx, setTopPx] = useState(260);
  const [dragging, setDragging] = useState(false);

  if (!visible) return null;

  const clampTop = (val: number) => {
    const max = typeof window !== 'undefined' ? Math.max(120, window.innerHeight - 100) : 760;
    return Math.min(max, Math.max(70, val));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setTopPx(clampTop(e.clientY - 32));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div
      role="region"
      aria-label="Draggable Reading Ruler"
      style={{ top: `${topPx}px` }}
      className="fixed inset-x-0 z-40 pointer-events-none select-none"
    >
      {/* Translucent tinted reading band (clicks pass through to story words!) */}
      <div className="mx-auto max-w-5xl h-16 bg-[#A5E3FF]/30 border-y-3 border-[#5EAEEB]/70 shadow-sm relative">
        {/* Right-side drag & nudge bar */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="pointer-events-auto absolute -top-14 right-4 flex items-center gap-1.5 bg-[#FFFDF9] border-2 border-[#86C7F7] rounded-2xl px-2.5 py-1 shadow-md cursor-grab active:cursor-grabbing touch-none"
        >
          <GripHorizontal className="w-5 h-5 text-[#246A9E]" aria-hidden="true" />
          <span className="text-xs font-bold text-[#1D4E75] hidden sm:inline">Drag Ruler</span>
          <button
            type="button"
            onClick={() => setTopPx((y) => clampTop(y - 36))}
            aria-label="Move reading ruler up"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#EDF6FF] text-[#1D4E75] cursor-pointer"
          >
            <ChevronUp className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setTopPx((y) => clampTop(y + 36))}
            aria-label="Move reading ruler down"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#EDF6FF] text-[#1D4E75] cursor-pointer"
          >
            <ChevronDown className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Hide reading ruler"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#FFE4D6] text-[#5F5B74] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
