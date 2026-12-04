import { useEffect, useMemo, useState } from 'react';
import {
  BUILTIN_PHONICS_SETS,
  WordEntry,
  buildCustomWordEntry,
} from './utils/phonics';
import {
  SQUISHY_COLLECTION,
  SquishyToy,
  pickNextMysterySquishy,
} from './utils/squishies';
import {
  AppProgress,
  PaperTint,
  VoiceChoice,
  loadProgress,
  saveProgress,
} from './utils/storage';
import { setPreferredSpeed, setPreferredVoice, stopSpeaking } from './utils/speech';
import { stopAllCalmLoops } from './utils/sound';
import { SavedUserStory } from './utils/stories';
import { SuperpowerToolbar } from './components/SuperpowerToolbar';
import { ReadingRuler } from './components/ReadingRuler';
import { HomeScreen } from './components/HomeScreen';
import { PatternLab } from './components/PatternLab';
import { StoryLounge } from './components/StoryLounge';
import { MagicScribeStudio } from './components/MagicScribeStudio';
import { SquishyShelf } from './components/SquishyShelf';
import { CalmCorner } from './components/CalmCorner';
import { RewardScreen } from './components/RewardScreen';
import { ParentZoneModal } from './components/ParentZoneModal';
import { SessionCapModal } from './components/SessionCapModal';

type AppScreen =
  | 'home'
  | 'pattern_lab'
  | 'story_lounge'
  | 'magic_scribe'
  | 'shelf'
  | 'calm'
  | 'reward';

const SESSION_CAP_SECONDS = 600; // 10 minutes ("Little & Often")

function formatTodayLabel(): string {
  return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export default function App() {
  const [progress, setProgress] = useState<AppProgress>(() => loadProgress());
  const [screen, setScreen] = useState<AppScreen>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'pattern_lab';
      }
    }
    return 'home';
  });
  const [roundId, setRoundId] = useState(1);
  const [parentZoneOpen, setParentZoneOpen] = useState(false);

  // Silent background 10-minute session timer (never displayed as a countdown)
  const [activeSeconds, setActiveSeconds] = useState(0);
  const [sessionCapOpen, setSessionCapOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('sessioncap') === '1';
    }
    return false;
  });

  const [rewardState, setRewardState] = useState<{
    squishy: SquishyToy;
    isNewUnlock: boolean;
    practicedWords: string[];
    headline: string;
  } | null>(null);

  useEffect(() => {
    saveProgress(progress);
    setPreferredVoice(progress.voiceName);
    setPreferredSpeed(progress.speechSpeed);
    document.documentElement.dataset.tint = progress.paperTint;
  }, [progress]);

  useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  // Silent background timer during active literacy modes
  useEffect(() => {
    const isPracticeScreen =
      screen === 'pattern_lab' || screen === 'story_lounge' || screen === 'magic_scribe';
    if (!isPracticeScreen || sessionCapOpen || parentZoneOpen) return;

    const interval = window.setInterval(() => {
      setActiveSeconds((prev) => {
        const next = prev + 1;
        if (next >= SESSION_CAP_SECONDS) {
          setSessionCapOpen(true);
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [screen, sessionCapOpen, parentZoneOpen]);

  const activeWordConfig = useMemo<{ label: string; entries: WordEntry[] }>(() => {
    if (progress.activeSetId === 'custom' && progress.customWords.length >= 3) {
      const groupNote = progress.customGroupPattern
        ? ` (${progress.customGroupPattern} group)`
        : '';
      return {
        label: `Custom Weekly Words${groupNote}`,
        entries: progress.customWords.map((w) =>
          buildCustomWordEntry(w, progress.customGroupPattern)
        ),
      };
    }
    const found =
      BUILTIN_PHONICS_SETS.find((s) => s.id === progress.activeSetId) ?? BUILTIN_PHONICS_SETS[0];
    return {
      label: found.name,
      entries: found.words,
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

  const handleBackHome = () => {
    stopSpeaking();
    stopAllCalmLoops();
    setScreen('home');
  };

  const handleStartPatternLab = () => {
    stopSpeaking();
    stopAllCalmLoops();
    setRoundId((r) => r + 1);
    setScreen('pattern_lab');
  };

  const awardMysterySquishy = (practicedWords: string[], headline: string, logSummary: string) => {
    stopSpeaking();
    stopAllCalmLoops();
    const { squishy, isNewUnlock } = pickNextMysterySquishy(progress.unlockedSquishies);
    setProgress((prev) => ({
      ...prev,
      unlockedSquishies:
        isNewUnlock && !prev.unlockedSquishies.includes(squishy.id)
          ? [...prev.unlockedSquishies, squishy.id]
          : prev.unlockedSquishies,
      effortLog: [
        {
          id: `log-${Date.now()}`,
          dateLabel: formatTodayLabel(),
          summary: logSummary,
        },
        ...prev.effortLog,
      ].slice(0, 20),
    }));
    setRewardState({ squishy, isNewUnlock, practicedWords, headline });
    setScreen('reward');
  };

  const handlePatternLabComplete = (practicedWords: string[]) => {
    awardMysterySquishy(
      practicedWords,
      'You finished all 5 Pattern Lab words!',
      `Completed 5-word Pattern Lab (${activeWordConfig.label})`
    );
  };

  const handleStoryFinished = (storyTitle: string) => {
    awardMysterySquishy(
      activeWordConfig.entries.map((w) => w.word),
      `Awesome reading on "${storyTitle}"!`,
      `Enjoyed Story Lounge: "${storyTitle}"`
    );
  };

  const handleCollectSessionCapBox = () => {
    setSessionCapOpen(false);
    setActiveSeconds(0);
    setProgress((prev) => ({
      ...prev,
      completedSessions: prev.completedSessions + 1,
    }));
    awardMysterySquishy(
      activeWordConfig.entries.map((w) => w.word),
      'Amazing 10-minute session! Time to celebrate!',
      'Completed a calm 10-minute "Little & Often" session'
    );
  };

  const handleWordPracticed = () => {
    setProgress((prev) => ({
      ...prev,
      wordsPracticed: prev.wordsPracticed + 1,
    }));
  };

  const handleSaveMagicScribeStory = (newStory: SavedUserStory) => {
    setProgress((prev) => ({
      ...prev,
      storiesCreated: prev.storiesCreated + 1,
      savedStories: [newStory, ...prev.savedStories],
      effortLog: [
        {
          id: `log-${Date.now()}`,
          dateLabel: formatTodayLabel(),
          summary: `Created Magic Scribe story: "${newStory.title}"`,
        },
        ...prev.effortLog,
      ].slice(0, 20),
    }));
  };

  const screenTitle: Record<AppScreen, string> = {
    home: 'Squish & Spell',
    pattern_lab: 'Multisensory Pattern Lab',
    story_lounge: 'Story Lounge',
    magic_scribe: 'Magic Scribe Studio',
    shelf: 'My Squishy Shelf',
    calm: 'Calm Corner',
    reward: 'Mystery Squishy Box',
  };

  return (
    <div
      data-session-seconds={activeSeconds}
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
          onOpenParentZone={screen === 'home' ? () => setParentZoneOpen(true) : undefined}
          title={screenTitle[screen]}
        />

        <main className="flex-1">
          {screen === 'home' && (
            <HomeScreen
              activeSetLabel={activeWordConfig.label}
              wordCount={activeWordConfig.entries.length}
              unlockedCount={progress.unlockedSquishies.length}
              totalSquishies={SQUISHY_COLLECTION.length}
              storiesCount={progress.savedStories.length}
              muted={progress.muted}
              onStartPatternLab={handleStartPatternLab}
              onOpenStoryLounge={() => {
                stopSpeaking();
                setScreen('story_lounge');
              }}
              onOpenMagicScribe={() => {
                stopSpeaking();
                setScreen('magic_scribe');
              }}
              onOpenShelf={() => {
                stopSpeaking();
                setScreen('shelf');
              }}
              onOpenCalmCorner={() => {
                stopSpeaking();
                setScreen('calm');
              }}
            />
          )}

          {screen === 'pattern_lab' && (
            <PatternLab
              key={`pattern-lab-${roundId}`}
              words={activeWordConfig.entries}
              setName={activeWordConfig.label}
              muted={progress.muted}
              onWordPracticed={handleWordPracticed}
              onRoundComplete={handlePatternLabComplete}
            />
          )}

          {screen === 'story_lounge' && (
            <StoryLounge
              unlockedSquishyIds={progress.unlockedSquishies}
              muted={progress.muted}
              onStoryFinished={handleStoryFinished}
            />
          )}

          {screen === 'magic_scribe' && (
            <MagicScribeStudio
              unlockedSquishyIds={progress.unlockedSquishies}
              savedStories={progress.savedStories}
              muted={progress.muted}
              onSaveStory={handleSaveMagicScribeStory}
            />
          )}

          {screen === 'shelf' && (
            <SquishyShelf
              unlockedIds={progress.unlockedSquishies}
              muted={progress.muted}
              onOpenCalmCorner={() => {
                stopSpeaking();
                setScreen('calm');
              }}
            />
          )}

          {screen === 'calm' && (
            <CalmCorner
              unlockedIds={progress.unlockedSquishies}
              muted={progress.muted}
              onUnmuteIfNeeded={() => {
                if (progress.muted) toggleMute();
              }}
              onOpenShelf={() => {
                stopSpeaking();
                stopAllCalmLoops();
                setScreen('shelf');
              }}
            />
          )}

          {screen === 'reward' && rewardState && (
            <RewardScreen
              squishy={rewardState.squishy}
              isNewUnlock={rewardState.isNewUnlock}
              practicedWords={rewardState.practicedWords}
              headline={rewardState.headline}
              muted={progress.muted}
              onPlayAgain={handleStartPatternLab}
              onOpenShelf={() => {
                stopSpeaking();
                setScreen('shelf');
              }}
            />
          )}
        </main>
      </div>

      <SessionCapModal
        visible={sessionCapOpen}
        onCollectMysteryBox={handleCollectSessionCapBox}
      />

      {parentZoneOpen && (
        <ParentZoneModal
          activeSetId={progress.activeSetId}
          customWords={progress.customWords}
          customGroupPattern={progress.customGroupPattern}
          voiceName={progress.voiceName}
          completedSessions={progress.completedSessions}
          wordsPracticed={progress.wordsPracticed}
          storiesCreated={progress.storiesCreated}
          unlockedSquishyCount={progress.unlockedSquishies.length}
          effortLog={progress.effortLog}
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
