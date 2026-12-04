import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, Sparkles } from 'lucide-react';
import { speakAloud } from '../utils/speech';
import { playSparkleChime, playSquishPop } from '../utils/sound';

interface RainbowTraceCanvasProps {
  word: string;
  muted: boolean;
  onComplete: () => void;
}

const RAINBOW_COLORS = ['#FF8FB1', '#FFB86C', '#6AD4A6', '#74C0FC', '#B197FC'];

export const RainbowTraceCanvas: React.FC<RainbowTraceCanvasProps> = ({
  word,
  muted,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const colorIdxRef = useRef(0);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const spokenIndexRef = useRef(-1);

  const [tracedLetterCount, setTracedLetterCount] = useState(0);
  const [strokeCount, setStrokeCount] = useState(0);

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

    // Big dotted/faint guide word
    const fontSize = Math.min(116, Math.max(64, Math.floor((w - 80) / Math.max(4, word.length * 0.72))));
    ctx.font = `700 ${fontSize}px Lexend, Verdana, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(95, 72, 158, 0.14)';
    ctx.fillText(word, w / 2, h / 2);

    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(95, 72, 158, 0.36)';
    ctx.strokeText(word, w / 2, h / 2);
    ctx.setLineDash([]);
  }, [word]);

  useEffect(() => {
    spokenIndexRef.current = -1;
    setTracedLetterCount(0);
    setStrokeCount(0);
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

  const maybeSpeakLetter = (ratioX: number) => {
    const letters = word.split('');
    if (letters.length === 0) return;
    // Map horizontal drawing region (15%..85%) across word letters
    const normalized = Math.max(0, Math.min(0.999, (ratioX - 0.14) / 0.72));
    const idx = Math.floor(normalized * letters.length);
    if (idx > spokenIndexRef.current && idx < letters.length) {
      spokenIndexRef.current = idx;
      setTracedLetterCount(idx + 1);
      speakAloud(letters[idx], { rate: 0.85, forceBrowserFast: true });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    lastPosRef.current = { x: pt.x, y: pt.y };
    setStrokeCount((s) => s + 1);
    maybeSpeakLetter(pt.ratioX);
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
    maybeSpeakLetter(pt.ratioX);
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
    spokenIndexRef.current = -1;
    setTracedLetterCount(0);
    setStrokeCount(0);
    drawGuide();
  };

  const handleFinish = () => {
    playSparkleChime(muted);
    onComplete();
  };

  const readyToContinue = strokeCount > 0;

  return (
    <div className="w-full max-w-2xl space-y-4">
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

      {/* Letter-by-letter trace indicators */}
      <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Letters traced">
        {word.split('').map((ch, idx) => {
          const lit = idx < tracedLetterCount;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => speakAloud(ch, { rate: 0.78, forceBrowserFast: true })}
              aria-label={`Hear letter ${ch}`}
              className={`squishy-press min-w-[56px] min-h-[56px] px-3 rounded-2xl border-2 text-xl font-bold cursor-pointer ${
                lit
                  ? 'bg-[#D9F7EA] border-[#8AD9B8] text-[#1D543D]'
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
          <span>{readyToContinue ? 'I Traced It! Next Step' : 'Trace the Word First'}</span>
        </button>
      </div>
    </div>
  );
};
