import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BUILTIN_PHONICS_SETS,
  PhonicsSet,
  WordEntry,
  buildCustomWordEntry,
} from './utils/phonics';
import {
  AppProgress,
  BuilderMode,
  PaperTint,
  VoiceChoice,
  loadProgress,
  saveProgress,
} from './utils/storage';
import {
  RewardSettings,
  creditLearningReward,
  creditParentBonus,
  formatPounds,
  formatTodayLabel,
  withdrawPocketMoney,
} from './utils/wallet';
import { setPreferredSpeed, setPreferredVoice, stopSpeaking } from './utils/speech';
import { playSparkleChime } from './utils/sound';
import { SavedWritingPiece } from './utils/stories';
import { SuperpowerToolbar } from './components/SuperpowerToolbar';
import { ReadingRuler } from './components/ReadingRuler';
import { HomeScreen } from './components/HomeScreen';
import { PatternLab } from './components/PatternLab';
import { WordArcade, WordSkillTab } from './components/WordArcade';
import { StoryLounge } from './components/StoryLounge';
import { MagicScribeStudio } from './components/MagicScribeStudio';
import { PocketMoneyWallet } from './components/PocketMoneyWallet';
import { RewardEarnedModal } from './components/RewardEarnedModal';
import { PlacementCheckModal } from './components/PlacementCheckModal';
import { ParentZoneModal } from './components/ParentZoneModal';

type AppScreen =
  | 'home'
  | 'pattern_lab'
  | 'word_skills'
  | 'reading_room'
  | 'writing_studio'
  | 'wallet';

export default function App() {
  const [progress, setProgress] = useState<AppProgress>(() => loadProgress());
  const [screen, setScreen] = useState<AppScreen>('home');
  const [roundId, setRoundId] = useState(1);
  const [wordSkillTab, setWordSkillTab] = useState<WordSkillTab>('syllables');
  const [parentZoneOpen, setParentZoneOpen] = useState(false);
  const [placementOpen, setPlacementOpen] = useState(false);

  const [rewardModalData, setRewardModalData] = useState<{
    minutesCompleted: number;
    rewardPence: number;
    newBalancePence: number;
  } | null>(null);

  const prevCompletedSessionsRef = useRef(progress.completedTenMinSessions);

  useEffect(() => {
    saveProgress(progress);
    setPreferredVoice(progress.voiceName);
    setPreferredSpeed(progress.speechSpeed);
    document.documentElement.dataset.tint = progress.paperTint;
  }, [progress]);

  useEffect(() => {
    document.body.dataset.state = screen;
    window.scrollTo(0, 0);
  }, [screen]);

  // Trigger celebratory modal strictly once whenever a 10-min reward session completes
  useEffect(() => {
    if (progress.completedTenMinSessions > prevCompletedSessionsRef.current) {
      prevCompletedSessionsRef.current = progress.completedTenMinSessions;
      playSparkleChime(progress.muted);
      setRewardModalData({
        minutesCompleted: progress.rewardSettings.minutesPerReward,
        rewardPence: progress.rewardSettings.rewardPence,
        newBalancePence: progress.wallet.balancePence,
      });
    } else {
      prevCompletedSessionsRef.current = progress.completedTenMinSessions;
    }
  }, [
    progress.completedTenMinSessions,
    progress.muted,
    progress.rewardSettings.minutesPerReward,
    progress.rewardSettings.rewardPence,
    progress.wallet.balancePence,
  ]);

  const isLearningMode =
    screen === 'pattern_lab' ||
    screen === 'word_skills' ||
    screen === 'reading_room' ||
    screen === 'writing_studio' ||
    placementOpen;

  const isTimerRunning = isLearningMode && !parentZoneOpen && !rewardModalData;

  // Persistent active learning timer — counts only genuine time on literacy activities
  useEffect(() => {
    if (!isTimerRunning) return;

    const interval = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;

      setProgress((prev) => {
        const targetSeconds = Math.max(60, prev.rewardSettings.minutesPerReward * 60);
        const nextActive = prev.activeSessionSeconds + 1;
        const nextTotal = prev.totalActiveSeconds + 1;

        if (nextActive >= targetSeconds) {
          const updatedWallet = creditLearningReward(
            prev.wallet,
            prev.rewardSettings.rewardPence,
            `Earned for ${prev.rewardSettings.minutesPerReward} minutes of focused reading & spelling`
          );
          return {
            ...prev,
            activeSessionSeconds: 0,
            totalActiveSeconds: nextTotal,
            completedTenMinSessions: prev.completedTenMinSessions + 1,
            wallet: updatedWallet,
            effortLog: [
              {
                id: `log-reward-${Date.now()}`,
                dateLabel: formatTodayLabel(),
                summary: `Earned ${formatPounds(prev.rewardSettings.rewardPence)} for ${prev.rewardSettings.minutesPerReward} minutes of learning`,
              },
              ...prev.effortLog,
            ].slice(0, 25),
          };
        }

        return {
          ...prev,
          activeSessionSeconds: nextActive,
          totalActiveSeconds: nextTotal,
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isTimerRunning]);

  const activeWordConfig = useMemo<{
    label: string;
    patternLabel: string;
    entries: WordEntry[];
    setObj?: PhonicsSet;
  }>(() => {
    if (progress.activeSetId === 'custom' && progress.customWords.length >= 3) {
      const groupNote = progress.customGroupPattern
        ? ` (${progress.customGroupPattern} group)`
        : '';
      return {
        label: `Weekly School Words${groupNote}`,
        patternLabel: progress.customGroupPattern || 'custom',
        entries: progress.customWords.map((w) =>
          buildCustomWordEntry(w, progress.customGroupPattern)
        ),
        setObj: undefined,
      };
    }
    const found =
      BUILTIN_PHONICS_SETS.find((s) => s.id === progress.activeSetId) ?? BUILTIN_PHONICS_SETS[0];
    return {
      label: found.name,
      patternLabel: found.patternLabel,
      entries: found.words,
      setObj: found,
    };
  }, [progress.activeSetId, progress.customWords, progress.customGroupPattern]);

  const toggleMute = () => {
    setProgress((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const handleChangeTint = (tint: PaperTint) => {
    setProgress((prev) => ({ ...prev, paperTint: tint }));
  };

  const handleToggleRuler = () => {
    setProgress((prev) => ({ ...prev, readingRulerOn: !prev.readingRulerOn }));
  };

  const handleToggleSpeed = () => {
    setProgress((prev) => ({
      ...prev,
      speechSpeed: prev.speechSpeed === 'slow' ? 'normal' : 'slow',
    }));
  };

  const handleChangeBuilderMode = (mode: BuilderMode) => {
    setProgress((prev) => ({ ...prev, builderMode: mode }));
  };

  const handleBackHome = () => {
    stopSpeaking();
    setScreen('home');
  };

  const handleStartPatternLab = () => {
    stopSpeaking();
    setRoundId((r) => r + 1);
    setScreen('pattern_lab');
  };

  const handleSelectSetAndStart = (setId: string) => {
    stopSpeaking();
    setProgress((prev) => ({ ...prev, activeSetId: setId }));
    setRoundId((r) => r + 1);
    setScreen('pattern_lab');
  };

  const handleOpenWordSkills = (tab: WordSkillTab = 'syllables') => {
    stopSpeaking();
    setWordSkillTab(tab);
    setRoundId((r) => r + 1);
    setScreen('word_skills');
  };

  const handleOpenReadingRoom = () => {
    stopSpeaking();
    setScreen('reading_room');
  };

  const handleOpenWritingStudio = () => {
    stopSpeaking();
    setScreen('writing_studio');
  };

  const handleOpenWallet = () => {
    stopSpeaking();
    setScreen('wallet');
  };

  const handleWordPracticed = (word: string, stats: { wobbles: number; hintsUsed: number }) => {
    const key = word.toLowerCase();
    const isClean = stats.wobbles === 0 && stats.hintsUsed === 0;
    setProgress((prev) => {
      const prevRec = prev.wordMastery[key] ?? {
        attempts: 0,
        cleanRuns: 0,
        hintsUsed: 0,
        wobbles: 0,
        lastPracticedAt: formatTodayLabel(),
      };
      return {
        ...prev,
        wordsPracticed: prev.wordsPracticed + 1,
        wordMastery: {
          ...prev.wordMastery,
          [key]: {
            attempts: prevRec.attempts + 1,
            cleanRuns: prevRec.cleanRuns + (isClean ? 1 : 0),
            hintsUsed: prevRec.hintsUsed + stats.hintsUsed,
            wobbles: prevRec.wobbles + stats.wobbles,
            lastPracticedAt: formatTodayLabel(),
          },
        },
      };
    });
  };

  const handleLessonComplete = (practicedWords: string[]) => {
    setProgress((prev) => {
      const nextCompleted =
        prev.activeSetId !== 'custom' && !prev.completedSetIds.includes(prev.activeSetId)
          ? [...prev.completedSetIds, prev.activeSetId]
          : prev.completedSetIds;

      return {
        ...prev,
        completedSetIds: nextCompleted,
        effortLog: [
          {
            id: `log-lesson-${Date.now()}`,
            dateLabel: formatTodayLabel(),
            summary: `Completed spelling lesson (${activeWordConfig.label}: ${practicedWords.join(', ')})`,
          },
          ...prev.effortLog,
        ].slice(0, 25),
      };
    });
  };

  const handleRecordSkillWin = ({ game, item }: { game: WordSkillTab; item: string }) => {
    setProgress((prev) => ({
      ...prev,
      masteredHeartWords:
        game === 'hearts' && !prev.masteredHeartWords.includes(item)
          ? [...prev.masteredHeartWords, item]
          : prev.masteredHeartWords,
      masteredSyllableWords:
        game === 'syllables' && !prev.masteredSyllableWords.includes(item)
          ? [...prev.masteredSyllableWords, item]
          : prev.masteredSyllableWords,
      completedSentences:
        game === 'sentences' && !prev.completedSentences.includes(item)
          ? [...prev.completedSentences, item]
          : prev.completedSentences,
    }));
  };

  const handlePassageCompleted = (title: string) => {
    setProgress((prev) => ({
      ...prev,
      storiesRead: prev.storiesRead + 1,
      effortLog: [
        {
          id: `log-read-${Date.now()}`,
          dateLabel: formatTodayLabel(),
          summary: `Read decodable passage: "${title}"`,
        },
        ...prev.effortLog,
      ].slice(0, 25),
    }));
  };

  const handleSaveWriting = (piece: SavedWritingPiece) => {
    setProgress((prev) => ({
      ...prev,
      writingsCreated: prev.writingsCreated + 1,
      savedWritings: [piece, ...prev.savedWritings],
      effortLog: [
        {
          id: `log-write-${Date.now()}`,
          dateLabel: formatTodayLabel(),
          summary: `Wrote piece: "${piece.title}"`,
        },
        ...prev.effortLog,
      ].slice(0, 25),
    }));
  };

  const handleWithdraw = (amountPence: number, note: string) => {
    setProgress((prev) => {
      const result = withdrawPocketMoney(prev.wallet, amountPence, note);
      if (!result.ok) return prev;
      return {
        ...prev,
        wallet: result.wallet,
        effortLog: [
          {
            id: `log-withdraw-${Date.now()}`,
            dateLabel: formatTodayLabel(),
            summary: `Withdrew ${formatPounds(amountPence)} to spend with Daddy (${note})`,
          },
          ...prev.effortLog,
        ].slice(0, 25),
      };
    });
  };

  const handleUpdateSavingsGoal = (name: string, goalPence: number) => {
    setProgress((prev) => ({
      ...prev,
      wallet: {
        ...prev.wallet,
        savingsGoalName: name,
        savingsGoalPence: Math.max(100, Math.round(goalPence)),
      },
    }));
  };

  const handleAddBonus = (amountPence: number, note: string) => {
    setProgress((prev) => ({
      ...prev,
      wallet: creditParentBonus(prev.wallet, amountPence, note),
      effortLog: [
        {
          id: `log-bonus-${Date.now()}`,
          dateLabel: formatTodayLabel(),
          summary: `Daddy added ${formatPounds(amountPence)} bonus (${note})`,
        },
        ...prev.effortLog,
      ].slice(0, 25),
    }));
  };

  const handlePlacementComplete = (plan: {
    startingSetId: string;
    recommendedSetIds: string[];
    solidSetIds: string[];
  }) => {
    setPlacementOpen(false);
    setProgress((prev) => ({
      ...prev,
      placementCompleted: true,
      activeSetId: plan.startingSetId,
      recommendedSetIds: plan.recommendedSetIds,
      effortLog: [
        {
          id: `log-placement-${Date.now()}`,
          dateLabel: formatTodayLabel(),
          summary: `Completed Skills Placement Check (starting at ${plan.startingSetId})`,
        },
        ...prev.effortLog,
      ].slice(0, 25),
    }));
    setRoundId((r) => r + 1);
    setScreen('pattern_lab');
  };

  const screenTitle: Record<AppScreen, string> = {
    home: 'BrightPath Literacy',
    pattern_lab: 'Structured Spelling Lesson',
    word_skills: 'Word Skills & Grammar Lab',
    reading_room: 'Decodable Reading Room',
    writing_studio: 'Writing & Dictation Studio',
    wallet: 'My Pocket Money Wallet',
  };

  return (
    <div
      data-session-seconds={progress.activeSessionSeconds}
      className="min-h-screen bg-[var(--paper-bg)] text-[#2D2A3E] flex flex-col transition-colors duration-200"
    >
      <ReadingRuler
        visible={progress.readingRulerOn}
        onClose={() => setProgress((prev) => ({ ...prev, readingRulerOn: false }))}
      />

      <div className="w-full max-w-6xl mx-auto px-4 py-5 sm:px-8 sm:py-7 flex-1 flex flex-col">
        <SuperpowerToolbar
          showBackHome={screen !== 'home'}
          onBackHome={handleBackHome}
          paperTint={progress.paperTint}
          onChangeTint={handleChangeTint}
          readingRulerOn={progress.readingRulerOn}
          onToggleRuler={handleToggleRuler}
          speechSpeed={progress.speechSpeed}
          onToggleSpeed={handleToggleSpeed}
          muted={progress.muted}
          onToggleMute={toggleMute}
          balancePence={progress.wallet.balancePence}
          activeSessionSeconds={progress.activeSessionSeconds}
          minutesPerReward={progress.rewardSettings.minutesPerReward}
          rewardPence={progress.rewardSettings.rewardPence}
          isTimerRunning={isTimerRunning}
          onOpenWallet={handleOpenWallet}
          onOpenParentZone={() => setParentZoneOpen(true)}
          title={screenTitle[screen]}
        />

        <main className="flex-1">
          {screen === 'home' && (
            <HomeScreen
              activeSetLabel={activeWordConfig.label}
              activeSetObj={activeWordConfig.setObj}
              wordCount={activeWordConfig.entries.length}
              placementCompleted={progress.placementCompleted}
              completedSetIds={progress.completedSetIds}
              storiesRead={progress.storiesRead}
              writingsCount={progress.savedWritings.length}
              activeSessionSeconds={progress.activeSessionSeconds}
              wallet={progress.wallet}
              rewardSettings={progress.rewardSettings}
              muted={progress.muted}
              onOpenPlacementCheck={() => {
                stopSpeaking();
                setPlacementOpen(true);
              }}
              onStartPatternLab={handleStartPatternLab}
              onSelectSetAndStart={handleSelectSetAndStart}
              onOpenWordSkills={handleOpenWordSkills}
              onOpenReadingRoom={handleOpenReadingRoom}
              onOpenWritingStudio={handleOpenWritingStudio}
              onOpenWallet={handleOpenWallet}
            />
          )}

          {screen === 'pattern_lab' && (
            <PatternLab
              key={`pattern-lab-${progress.activeSetId}-${roundId}`}
              words={activeWordConfig.entries}
              wordMastery={progress.wordMastery}
              setName={activeWordConfig.label}
              activeSetObj={activeWordConfig.setObj}
              builderMode={progress.builderMode}
              onChangeBuilderMode={handleChangeBuilderMode}
              muted={progress.muted}
              onWordPracticed={handleWordPracticed}
              onLessonComplete={handleLessonComplete}
              onGoToReading={handleOpenReadingRoom}
              onPlayNextRound={handleStartPatternLab}
            />
          )}

          {screen === 'word_skills' && (
            <WordArcade
              key={`word-skills-${roundId}-${wordSkillTab}`}
              initialTab={wordSkillTab}
              masteredHeartWords={progress.masteredHeartWords}
              masteredSyllableWords={progress.masteredSyllableWords}
              completedSentences={progress.completedSentences}
              muted={progress.muted}
              onRecordSkillWin={handleRecordSkillWin}
            />
          )}

          {screen === 'reading_room' && (
            <StoryLounge
              activePracticeWords={activeWordConfig.entries.map((w) => w.word)}
              activeSetPatternLabel={activeWordConfig.patternLabel}
              muted={progress.muted}
              onPassageCompleted={handlePassageCompleted}
            />
          )}

          {screen === 'writing_studio' && (
            <MagicScribeStudio
              savedWritings={progress.savedWritings}
              muted={progress.muted}
              onSaveWriting={handleSaveWriting}
            />
          )}

          {screen === 'wallet' && (
            <PocketMoneyWallet
              wallet={progress.wallet}
              rewardSettings={progress.rewardSettings}
              activeSessionSeconds={progress.activeSessionSeconds}
              completedTenMinSessions={progress.completedTenMinSessions}
              muted={progress.muted}
              onWithdraw={handleWithdraw}
              onUpdateSavingsGoal={handleUpdateSavingsGoal}
              onStartLearning={handleStartPatternLab}
            />
          )}
        </main>
      </div>

      <RewardEarnedModal
        visible={Boolean(rewardModalData)}
        minutesCompleted={
          rewardModalData?.minutesCompleted ?? progress.rewardSettings.minutesPerReward
        }
        rewardPence={rewardModalData?.rewardPence ?? progress.rewardSettings.rewardPence}
        newBalancePence={rewardModalData?.newBalancePence ?? progress.wallet.balancePence}
        onOpenWallet={() => {
          setRewardModalData(null);
          handleOpenWallet();
        }}
        onContinueLearning={() => {
          setRewardModalData(null);
        }}
      />

      <PlacementCheckModal
        visible={placementOpen}
        muted={progress.muted}
        onComplete={handlePlacementComplete}
        onClose={() => setPlacementOpen(false)}
      />

      {parentZoneOpen && (
        <ParentZoneModal
          activeSetId={progress.activeSetId}
          placementCompleted={progress.placementCompleted}
          recommendedSetIds={progress.recommendedSetIds}
          completedSetIds={progress.completedSetIds}
          customWords={progress.customWords}
          customGroupPattern={progress.customGroupPattern}
          voiceName={progress.voiceName}
          totalActiveSeconds={progress.totalActiveSeconds}
          completedTenMinSessions={progress.completedTenMinSessions}
          wordsPracticed={progress.wordsPracticed}
          storiesRead={progress.storiesRead}
          writingsCreated={progress.writingsCreated}
          effortLog={progress.effortLog}
          wordMastery={progress.wordMastery}
          masteredHeartWords={progress.masteredHeartWords}
          masteredSyllableWords={progress.masteredSyllableWords}
          completedSentences={progress.completedSentences}
          wallet={progress.wallet}
          rewardSettings={progress.rewardSettings}
          muted={progress.muted}
          onSelectBuiltinSet={(setId) =>
            setProgress((prev) => ({ ...prev, activeSetId: setId }))
          }
          onSaveCustomWords={(words, groupPattern) =>
            setProgress((prev) => ({
              ...prev,
              activeSetId: 'custom',
              customWords: words,
              customGroupPattern: groupPattern,
            }))
          }
          onUpdateRewardSettings={(settings: RewardSettings) =>
            setProgress((prev) => ({ ...prev, rewardSettings: settings }))
          }
          onAddBonus={handleAddBonus}
          onSelectVoice={(voice: VoiceChoice) => {
            setPreferredVoice(voice);
            setProgress((prev) => ({ ...prev, voiceName: voice }));
          }}
          onClose={() => setParentZoneOpen(false)}
        />
      )}
    </div>
  );
}
