import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, Sparkles } from 'lucide-react';
import { speakAloud } from '../utils/speech';
import { playSparkleChime, playSquishPop } from '../utils/sound';

interface RainbowTraceCanvasProps {
  word: string;
  pattern?: string;
  soundCue?: string;
  muted: boolean;
  onComplete: () => void;
}

const RAINBOW_COLORS = ['#FF8FB1', '#FFB86C', '#6AD4A6', '#74C0FC', '#B197FC'];

export const RainbowTraceCanvas: React.FC<RainbowTraceCanvasProps> = ({
  word,
  pattern,
  soundCue,
  muted,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const colorIdxRef = useRef(0);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const tracedIndicesRef = useRef<Set<number>>(new Set());

  const [tracedIndices, setTracedIndices] = useState<number[]>([]);

  const patternStartIdx = pattern ? word.toLowerCase().indexOf(pattern.toLowerCase()) : -1;
  const patternEndIdx = pattern && patternStartIdx >= 0 ? patternStartIdx + pattern.length : -1;

  const drawGuide = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Soft pastel sensory foam background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#FFF8EE');
    grad.addColorStop(0.5, '#F4F8FF');
    grad.addColorStop(1, '#F2FBF6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal writing guidelines
    ctx.strokeStyle = 'rgba(138, 131, 150, 0.18)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(28, h * 0.72);
    ctx.lineTo(w - 28, h * 0.72);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw guide word with highlighted target pattern team
    const fontSize = Math.min(
      112,
      Math.max(58, Math.floor((w - 90) / Math.max(4, word.length * 0.74)))
    );
    ctx.font = `700 ${fontSize}px Lexend, Verdana, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    const fullWidth = ctx.measureText(word).width;
    let cursorX = (w - fullWidth) / 2;

    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      const isPatternChar = patternStartIdx >= 0 && i >= patternStartIdx && i < patternEndIdx;
      const charWidth = ctx.measureText(ch).width;

      if (isPatternChar) {
        ctx.fillStyle = 'rgba(138, 217, 184, 0.24)';
        ctx.fillRect(cursorX - 2, h * 0.22, charWidth + 4, h * 0.56);
      }

      ctx.fillStyle = isPatternChar ? 'rgba(29, 84, 61, 0.22)' : 'rgba(95, 72, 158, 0.14)';
      ctx.fillText(ch, cursorX, h / 2);

      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = isPatternChar ? 'rgba(46, 139, 103, 0.55)' : 'rgba(95, 72, 158, 0.36)';
      ctx.strokeText(ch, cursorX, h / 2);
      ctx.setLineDash([]);

      cursorX += charWidth;
    }
  }, [word, patternStartIdx, patternEndIdx]);

  useEffect(() => {
    tracedIndicesRef.current = new Set();
    setTracedIndices([]);
    drawGuide();
  }, [word, drawGuide]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0, ratioX: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    return { x, y, ratioX: Math.max(0, Math.min(0.99, (e.clientX - rect.left) / rect.width)) };
  };

  const recordTracedRegion = (ratioX: number) => {
    const letters = word.split('');
    if (letters.length === 0) return;
    // Map horizontal drawing region (12%..88%) across word letters
    const normalized = Math.max(0, Math.min(0.999, (ratioX - 0.12) / 0.76));
    const idx = Math.floor(normalized * letters.length);
    if (!tracedIndicesRef.current.has(idx) && idx >= 0 && idx < letters.length) {
      tracedIndicesRef.current.add(idx);
      setTracedIndices(Array.from(tracedIndicesRef.current));
      playSquishPop(muted);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    lastPosRef.current = { x: pt.x, y: pt.y };
    recordTracedRegion(pt.ratioX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getCanvasPoint(e);
    const prev = lastPosRef.current ?? { x: pt.x, y: pt.y };

    ctx.strokeStyle = RAINBOW_COLORS[Math.floor(colorIdxRef.current / 5) % RAINBOW_COLORS.length];
    colorIdxRef.current += 1;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPosRef.current = { x: pt.x, y: pt.y };
    recordTracedRegion(pt.ratioX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawingRef.current = false;
    lastPosRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleClear = () => {
    playSquishPop(muted);
    tracedIndicesRef.current = new Set();
    setTracedIndices([]);
    drawGuide();
  };

  const handleFinish = () => {
    playSparkleChime(muted);
    speakAloud(word, 0.76);
    onComplete();
  };

  // Require tracing at least half the word so an accidental single tap doesn't skip tracing
  const requiredLetters = Math.max(2, Math.ceil(word.length * 0.5));
  const readyToContinue = tracedIndices.length >= requiredLetters;

  return (
    <div className="w-full max-w-2xl space-y-4">
      {soundCue && (
        <div className="bg-[#ECF9F2] border-2 border-[#8AD9B8] rounded-2xl px-4 py-2.5 text-left text-base font-semibold text-[#1D543D]">
          Sound Team Spotlight: {soundCue}
        </div>
      )}

      <div className="relative rounded-[2rem] border-3 border-[#B59DF0] overflow-hidden shadow-[0_8px_0_#B59DF0] bg-[#FFFDF9]">
        <canvas
          ref={canvasRef}
          width={680}
          height={250}
          data-testid="rainbow-trace-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label={`Sensory rainbow tracing pad for the word ${word}`}
          className="w-full h-[210px] sm:h-[250px] touch-none cursor-crosshair block"
        />
      </div>

      {/* Letter-by-letter trace progress (green highlight on target pattern team) */}
      <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Letters traced">
        {word.split('').map((ch, idx) => {
          const lit = tracedIndices.includes(idx);
          const isPatternChar = patternStartIdx >= 0 && idx >= patternStartIdx && idx < patternEndIdx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => speakAloud(word, 0.72)}
              aria-label={`Hear word ${word}`}
              className={`squishy-press min-w-[52px] min-h-[52px] px-3 rounded-2xl border-2 text-xl font-bold cursor-pointer ${
                lit
                  ? 'bg-[#D9F7EA] border-[#2E8B67] text-[#1D543D]'
                  : isPatternChar
                  ? 'bg-[#ECF9F2] border-[#8AD9B8] text-[#1D543D]'
                  : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#5F5B74]'
              }`}
            >
              {ch}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={handleClear}
          className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 rounded-2xl bg-[#FFFDF9] hover:bg-[#F5EFE6] border-2 border-[#DFD6C7] text-[#2D2A3E] font-semibold text-base shadow-[0_4px_0_#DFD6C7] cursor-pointer"
        >
          <Eraser className="w-5 h-5" aria-hidden="true" />
          <span>Smooth Foam</span>
        </button>

        <button
          type="button"
          onClick={handleFinish}
          disabled={!readyToContinue}
          className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] disabled:bg-[#B8D9CB] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] disabled:shadow-none cursor-pointer"
        >
          <Sparkles className="w-5 h-5" aria-hidden="true" />
          <span>
            {readyToContinue
              ? 'I Traced It! Next Step'
              : `Trace across "${word}" (${tracedIndices.length}/${requiredLetters})`}
          </span>
        </button>
      </div>
    </div>
  );
};
