import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ClipboardCheck, X } from 'lucide-react';
import {
  BUILTIN_PHONICS_SETS,
  PLACEMENT_ITEMS,
  evaluatePlacementResults,
  shuffleArray,
} from '../utils/phonics';
import { playSparkleChime, playSquishPop } from '../utils/sound';
import { speakAloud } from '../utils/speech';
import { ReadAloudButton } from './ReadAloudButton';
import { SquishyChecklist } from './SquishyChecklist';

interface PlacementCheckModalProps {
  visible: boolean;
  muted: boolean;
  onComplete: (plan: {
    startingSetId: string;
    recommendedSetIds: string[];
    solidSetIds: string[];
  }) => void;
  onClose: () => void;
}

export const PlacementCheckModal: React.FC<PlacementCheckModalProps> = ({
  visible,
  muted,
  onComplete,
  onClose,
}) => {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Array<{ setId: string; correct: boolean }>>([]);
  const [finishedPlan, setFinishedPlan] = useState<{
    startingSetId: string;
    recommendedSetIds: string[];
    solidSetIds: string[];
  } | null>(null);

  const currentItem = PLACEMENT_ITEMS[idx];
  const shuffledOptions = useMemo(
    () => (currentItem ? shuffleArray([...currentItem.options]) : []),
    [currentItem]
  );

  useEffect(() => {
    if (!visible || !currentItem || finishedPlan) return;
    speakAloud(`${currentItem.word}. ${currentItem.sentence}`, 0.78);
  }, [visible, currentItem, finishedPlan]);

  if (!visible) return null;

  const handleChoose = (opt: string) => {
    if (!currentItem) return;
    playSquishPop(muted);
    const nextAnswers = [
      ...answers,
      { setId: currentItem.setId, correct: opt === currentItem.pattern },
    ];
    setAnswers(nextAnswers);

    if (idx + 1 >= PLACEMENT_ITEMS.length) {
      playSparkleChime(muted);
      const plan = evaluatePlacementResults(nextAnswers);
      setFinishedPlan(plan);
    } else {
      setIdx((i) => i + 1);
    }
  };

  const startingSet = finishedPlan
    ? BUILTIN_PHONICS_SETS.find((s) => s.id === finishedPlan.startingSetId) ?? BUILTIN_PHONICS_SETS[0]
    : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick Skills Placement Check"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D2A3E]/45 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl bg-[var(--paper-bg)] border-3 border-[#DFD6C7] rounded-[2rem] p-6 sm:p-8 shadow-2xl my-auto space-y-6 text-left">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ClipboardCheck className="w-7 h-7 text-[#2E8B67]" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-[#2D2A3E]">
              {finishedPlan ? 'Your Personalised Learning Plan' : 'Quick Skills Check (8 Words)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playSquishPop(muted);
              onClose();
            }}
            aria-label="Close Skills Check"
            className="squishy-press inline-flex items-center justify-center min-h-[52px] min-w-[52px] rounded-2xl bg-[#FFFDF9] border-2 border-[#DFD6C7] text-[#2D2A3E] cursor-pointer"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        {!finishedPlan && currentItem ? (
          <div className="space-y-6">
            <p className="text-base sm:text-lg text-[#5F5B74]">
              This calm check helps find the best starting lesson for you — no scores, no red marks, just choose what looks right!
            </p>

            <SquishyChecklist
              total={PLACEMENT_ITEMS.length}
              completedCount={idx}
              currentIndex={idx}
              label="Skills Check Progress"
            />

            <div className="bg-[#FFFDF9] border-2 border-[#E5DDD0] rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-4xl" aria-hidden="true">
                    {currentItem.emoji}
                  </span>
                  <p className="text-lg font-medium text-[#5F5B74]">
                    &ldquo;{currentItem.sentence}&rdquo;
                  </p>
                </div>
                <ReadAloudButton
                  textToSpeak={`${currentItem.word}. ${currentItem.sentence}`}
                  label="Hear Word"
                  variant="primary"
                  rate={0.76}
                />
              </div>

              <div className="py-4 text-center dyslexia-word text-4xl sm:text-5xl font-bold text-[#2D2A3E]">
                {currentItem.before}
                <span className="inline-block min-w-[96px] px-3 py-1 mx-1 rounded-2xl bg-[#FFF4DC] border-3 border-dashed border-[#E5B85C] text-[#A1761D]">
                  ___
                </span>
                {currentItem.after}
              </div>

              <div className="grid grid-cols-3 gap-4">
                {shuffledOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleChoose(opt)}
                    className="squishy-press min-h-[82px] rounded-3xl bg-[#EDF6FF] hover:bg-[#D8ECFF] border-3 border-[#86C7F7] text-[#1D4E75] text-2xl sm:text-3xl font-bold dyslexia-word shadow-[0_5px_0_#86C7F7] cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          finishedPlan &&
          startingSet && (
            <div className="space-y-5">
              <div className="bg-[#D9F7EA] border-2 border-[#6AC79F] rounded-3xl p-6 space-y-2">
                <div className="flex items-center gap-2 text-[#1D543D] font-bold text-xl">
                  <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>Great job finishing your Skills Check!</span>
                </div>
                <p className="text-lg text-[#24664B]">
                  We have set your recommended starting target to:{' '}
                  <strong>
                    Level {startingSet.levelNumber}: {startingSet.name}
                  </strong>
                </p>
                <p className="text-base text-[#24664B]">
                  Rule focus: {startingSet.ruleTitle}
                </p>
              </div>

              <p className="text-base text-[#5F5B74]">
                Daddy can also adjust your target anytime in the Parent Zone to match your school spelling list.
              </p>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    playSparkleChime(muted);
                    onComplete(finishedPlan);
                  }}
                  className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
                >
                  <span>Start My Personalised Lesson</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};
