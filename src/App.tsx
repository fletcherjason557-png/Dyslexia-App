import { useEffect, useMemo, useState } from 'react';
import {
  BUILTIN_PHONICS_SETS,
  WordEntry,
  buildCustomWordEntry,
} from './utils/phonics';
import {
  SQUISHY_COLLECTION,
  SquishyFinish,
  SquishyToy,
  pickNextMysterySquishy,
} from './utils/squishies';
import {
  AppProgress,
  PaperTint,
  ParentMilestoneGoal,
  VoiceChoice,
  loadProgress,
  refreshDailyQuestsIfNeeded,
  saveProgress,
} from './utils/storage';
import { setPreferredSpeed, setPreferredVoice, stopSpeaking } from './utils/speech';
import { stopAllCalmLoops } from './utils/sound';
import { SavedUserStory } from './utils/stories';
import { SuperpowerToolbar } from './components/SuperpowerToolbar';
import { ReadingRuler } from './components/ReadingRuler';
import { HomeScreen } from './components/HomeScreen';
import { PatternLab } from './components/PatternLab';
import { ArcadeGameTab, WordArcade } from './components/WordArcade';
import { StoryLounge } from './components/StoryLounge';
import { MagicScribeStudio } from './components/MagicScribeStudio';
import { ShelfTab, SquishyShelf } from './components/SquishyShelf';
import { CalmCorner } from './components/CalmCorner';
import { RewardScreen } from './components/RewardScreen';
import { ParentZoneModal } from './components/ParentZoneModal';
import { SessionCapModal } from './components/SessionCapModal';

type AppScreen =
  | 'home'
  | 'pattern_lab'
  | 'word_arcade'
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
  const [arcadeTab, setArcadeTab] = useState<ArcadeGameTab>('syllables');
  const [shelfInitialTab, setShelfInitialTab] = useState<ShelfTab>('collection');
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
    finishAwarded: SquishyFinish;
    isFinishUpgrade: boolean;
    starsEarned: number;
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
    window.scrollTo(0, 0);
  }, [screen]);

  // Silent background timer during active literacy modes
  useEffect(() => {
    const isPracticeScreen =
      screen === 'pattern_lab' ||
      screen === 'word_arcade' ||
      screen === 'story_lounge' ||
      screen === 'magic_scribe';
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

  const activeWordConfig = useMemo<{
    label: string;
    patternLabel: string;
    entries: WordEntry[];
  }>(() => {
    if (progress.activeSetId === 'custom' && progress.customWords.length >= 3) {
      const groupNote = progress.customGroupPattern
        ? ` (${progress.customGroupPattern} group)`
        : '';
      return {
        label: `Custom Weekly Words${groupNote}`,
        patternLabel: progress.customGroupPattern || 'custom',
        entries: progress.customWords.map((w) =>
          buildCustomWordEntry(w, progress.customGroupPattern)
        ),
      };
    }
    const found =
      BUILTIN_PHONICS_SETS.find((s) => s.id === progress.activeSetId) ?? BUILTIN_PHONICS_SETS[0];
    return {
      label: found.name,
      patternLabel: found.patternLabel,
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

  const handleToggleBuilderMode = () => {
    setProgress((prev) => ({
      ...prev,
      builderMode: prev.builderMode === 'chunks' ? 'letters' : 'chunks',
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

  const handleOpenWordArcade = (tab: ArcadeGameTab = 'syllables') => {
    stopSpeaking();
    stopAllCalmLoops();
    setArcadeTab(tab);
    setRoundId((r) => r + 1);
    setScreen('word_arcade');
  };

  const handleOpenShelf = (openBoutique: boolean = false) => {
    stopSpeaking();
    stopAllCalmLoops();
    setShelfInitialTab(openBoutique ? 'boutique' : 'collection');
    setScreen('shelf');
  };

  const awardMysterySquishy = (
    practicedWords: string[],
    headline: string,
    logSummary: string,
    bonusStars: number = 15
  ) => {
    stopSpeaking();
    stopAllCalmLoops();
    const { squishy, isNewUnlock, finishAwarded, isFinishUpgrade } = pickNextMysterySquishy(
      progress.unlockedSquishies,
      Math.random,
      progress.squishyFinishes
    );
    const totalStarsAwarded = isNewUnlock || isFinishUpgrade ? bonusStars : bonusStars + 10;

    setProgress((prev) => {
      const currentBuddyPoints = prev.buddyFriendship[prev.activeBuddyId] ?? 0;
      const existingFinish = prev.squishyFinishes[squishy.id] ?? 'classic';
      const upgradedFinish =
        isNewUnlock || isFinishUpgrade ? finishAwarded : existingFinish;

      return {
        ...prev,
        unlockedSquishies:
          isNewUnlock && !prev.unlockedSquishies.includes(squishy.id)
            ? [...prev.unlockedSquishies, squishy.id]
            : prev.unlockedSquishies,
        squishyFinishes: {
          ...prev.squishyFinishes,
          [squishy.id]: upgradedFinish,
        },
        squishyStars: prev.squishyStars + totalStarsAwarded,
        buddyFriendship: {
          ...prev.buddyFriendship,
          [prev.activeBuddyId]: currentBuddyPoints + 2,
        },
        effortLog: [
          {
            id: `log-${Date.now()}`,
            dateLabel: formatTodayLabel(),
            summary: logSummary,
          },
          ...prev.effortLog,
        ].slice(0, 20),
      };
    });

    setRewardState({
      squishy,
      isNewUnlock,
      finishAwarded,
      isFinishUpgrade,
      starsEarned: totalStarsAwarded,
      practicedWords,
      headline,
    });
    setScreen('reward');
  };

  const handlePatternLabComplete = (practicedWords: string[]) => {
    awardMysterySquishy(
      practicedWords,
      'You finished all 5 Pattern Lab words!',
      `Completed 5-word Pattern Lab (${activeWordConfig.label})`,
      15
    );
  };

  const handleStoryFinished = (storyTitle: string) => {
    setProgress((prev) => {
      const daily = refreshDailyQuestsIfNeeded(prev.dailyQuests);
      return {
        ...prev,
        dailyQuests: {
          ...daily,
          storiesDone: daily.storiesDone + 1,
        },
      };
    });
    awardMysterySquishy(
      activeWordConfig.entries.map((w) => w.word),
      `Awesome reading on "${storyTitle}"!`,
      `Enjoyed Story Lounge: "${storyTitle}"`,
      15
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
      'Completed a calm 10-minute "Little & Often" session',
      25
    );
  };

  const handleWordPracticed = (
    word: string,
    stats: { wobbles: number; hintsUsed: number }
  ) => {
    const key = word.toLowerCase();
    const isClean = stats.wobbles === 0 && stats.hintsUsed === 0;
    setProgress((prev) => {
      const daily = refreshDailyQuestsIfNeeded(prev.dailyQuests);
      const prevRec = prev.wordMastery[key] ?? {
        attempts: 0,
        cleanRuns: 0,
        hintsUsed: 0,
        wobbles: 0,
        lastPracticedAt: formatTodayLabel(),
      };
      const buddyPoints = prev.buddyFriendship[prev.activeBuddyId] ?? 0;

      return {
        ...prev,
        wordsPracticed: prev.wordsPracticed + 1,
        squishyStars: prev.squishyStars + 5,
        buddyFriendship: {
          ...prev.buddyFriendship,
          [prev.activeBuddyId]: buddyPoints + 1,
        },
        dailyQuests: {
          ...daily,
          wordsBuilt: daily.wordsBuilt + 1,
        },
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

  const handleEarnArcadeReward = ({
    stars,
    game,
    word,
  }: {
    stars: number;
    game: ArcadeGameTab;
    word: string;
  }) => {
    setProgress((prev) => {
      const daily = refreshDailyQuestsIfNeeded(prev.dailyQuests);
      const buddyPoints = prev.buddyFriendship[prev.activeBuddyId] ?? 0;
      return {
        ...prev,
        squishyStars: prev.squishyStars + stars,
        buddyFriendship: {
          ...prev.buddyFriendship,
          [prev.activeBuddyId]: buddyPoints + 1,
        },
        dailyQuests: {
          ...daily,
          arcadeDone: daily.arcadeDone + 1,
        },
        masteredHeartWords:
          game === 'hearts' && !prev.masteredHeartWords.includes(word)
            ? [...prev.masteredHeartWords, word]
            : prev.masteredHeartWords,
        masteredSyllableWords:
          game === 'syllables' && !prev.masteredSyllableWords.includes(word)
            ? [...prev.masteredSyllableWords, word]
            : prev.masteredSyllableWords,
      };
    });
  };

  const handleSaveMagicScribeStory = (newStory: SavedUserStory) => {
    setProgress((prev) => {
      const daily = refreshDailyQuestsIfNeeded(prev.dailyQuests);
      const buddyPoints = prev.buddyFriendship[prev.activeBuddyId] ?? 0;
      return {
        ...prev,
        storiesCreated: prev.storiesCreated + 1,
        squishyStars: prev.squishyStars + 15,
        buddyFriendship: {
          ...prev.buddyFriendship,
          [prev.activeBuddyId]: buddyPoints + 2,
        },
        dailyQuests: {
          ...daily,
          storiesDone: daily.storiesDone + 1,
        },
        savedStories: [newStory, ...prev.savedStories],
        effortLog: [
          {
            id: `log-${Date.now()}`,
            dateLabel: formatTodayLabel(),
            summary: `Created Lyric Studio story: "${newStory.title}"`,
          },
          ...prev.effortLog,
        ].slice(0, 20),
      };
    });
  };

  const handleClaimDailyQuest = (questId: string, rewardStars: number) => {
    setProgress((prev) => {
      const daily = refreshDailyQuestsIfNeeded(prev.dailyQuests);
      if (daily.claimedQuestIds.includes(questId)) return prev;
      return {
        ...prev,
        squishyStars: prev.squishyStars + rewardStars,
        gardenBlooms: prev.gardenBlooms + 1,
        dailyQuests: {
          ...daily,
          claimedQuestIds: [...daily.claimedQuestIds, questId],
        },
      };
    });
  };

  const screenTitle: Record<AppScreen, string> = {
    home: 'Honmoon Spell!',
    pattern_lab: 'Pattern Rehearsal Lab',
    word_arcade: 'Word Games Arcade',
    story_lounge: 'Story Lounge',
    magic_scribe: 'Zoey’s Lyric & Story Studio',
    shelf: 'Idol Crew & Stage Boutique',
    calm: 'Backstage Chill Lounge',
    reward: 'Mystery Stage Box',
  };

  const buddyAccessoryId = progress.equippedAccessories[progress.activeBuddyId] ?? null;
  const buddyFinish = progress.squishyFinishes[progress.activeBuddyId] ?? 'classic';
  const buddyFriendshipPoints = progress.buddyFriendship[progress.activeBuddyId] ?? 0;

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
          squishyStars={progress.squishyStars}
          onOpenShop={() => handleOpenShelf(true)}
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
              squishyStars={progress.squishyStars}
              activeBuddyId={progress.activeBuddyId}
              buddyFriendship={buddyFriendshipPoints}
              equippedAccessories={progress.equippedAccessories}
              squishyFinishes={progress.squishyFinishes}
              dailyQuests={refreshDailyQuestsIfNeeded(progress.dailyQuests)}
              gardenBlooms={progress.gardenBlooms}
              completedSessions={progress.completedSessions}
              parentGoal={progress.parentGoal}
              muted={progress.muted}
              onClaimDailyQuest={handleClaimDailyQuest}
              onStartPatternLab={handleStartPatternLab}
              onOpenWordArcade={handleOpenWordArcade}
              onOpenStoryLounge={() => {
                stopSpeaking();
                setScreen('story_lounge');
              }}
              onOpenMagicScribe={() => {
                stopSpeaking();
                setScreen('magic_scribe');
              }}
              onOpenShelf={handleOpenShelf}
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
              wordMastery={progress.wordMastery}
              setName={activeWordConfig.label}
              builderMode={progress.builderMode}
              onToggleBuilderMode={handleToggleBuilderMode}
              buddyId={progress.activeBuddyId}
              buddyFriendship={buddyFriendshipPoints}
              buddyAccessoryId={buddyAccessoryId}
              buddyFinish={buddyFinish}
              muted={progress.muted}
              onWordPracticed={handleWordPracticed}
              onRoundComplete={handlePatternLabComplete}
            />
          )}

          {screen === 'word_arcade' && (
            <WordArcade
              key={`word-arcade-${roundId}-${arcadeTab}`}
              initialTab={arcadeTab}
              buddyId={progress.activeBuddyId}
              buddyFriendship={buddyFriendshipPoints}
              buddyAccessoryId={buddyAccessoryId}
              buddyFinish={buddyFinish}
              masteredHeartWords={progress.masteredHeartWords}
              masteredSyllableWords={progress.masteredSyllableWords}
              muted={progress.muted}
              onEarnArcadeReward={handleEarnArcadeReward}
              onFinishArcadeRound={(practicedWords, headline, summary) =>
                awardMysterySquishy(practicedWords, headline, summary, 15)
              }
            />
          )}

          {screen === 'story_lounge' && (
            <StoryLounge
              unlockedSquishyIds={progress.unlockedSquishies}
              activePracticeWords={activeWordConfig.entries.map((w) => w.word)}
              activeSetPatternLabel={activeWordConfig.patternLabel}
              buddyId={progress.activeBuddyId}
              buddyFriendship={buddyFriendshipPoints}
              buddyAccessoryId={buddyAccessoryId}
              buddyFinish={buddyFinish}
              muted={progress.muted}
              onSparkBonus={() =>
                setProgress((prev) => ({
                  ...prev,
                  squishyStars: prev.squishyStars + 10,
                }))
              }
              onStoryFinished={handleStoryFinished}
            />
          )}

          {screen === 'magic_scribe' && (
            <MagicScribeStudio
              unlockedSquishyIds={progress.unlockedSquishies}
              equippedAccessories={progress.equippedAccessories}
              savedStories={progress.savedStories}
              muted={progress.muted}
              onSaveStory={handleSaveMagicScribeStory}
            />
          )}

          {screen === 'shelf' && (
            <SquishyShelf
              key={`shelf-${shelfInitialTab}`}
              initialTab={shelfInitialTab}
              unlockedIds={progress.unlockedSquishies}
              activeBuddyId={progress.activeBuddyId}
              buddyFriendship={progress.buddyFriendship}
              squishyFinishes={progress.squishyFinishes}
              squishyStars={progress.squishyStars}
              ownedAccessories={progress.ownedAccessories}
              equippedAccessories={progress.equippedAccessories}
              ownedShelfThemes={progress.ownedShelfThemes}
              activeShelfTheme={progress.activeShelfTheme}
              wordMastery={progress.wordMastery}
              masteredHeartWords={progress.masteredHeartWords}
              masteredSyllableWords={progress.masteredSyllableWords}
              muted={progress.muted}
              onSelectBuddy={(squishyId) =>
                setProgress((prev) => ({ ...prev, activeBuddyId: squishyId }))
              }
              onBuyAccessory={(accessoryId, cost) =>
                setProgress((prev) => {
                  if (prev.ownedAccessories.includes(accessoryId) || prev.squishyStars < cost) {
                    return prev;
                  }
                  return {
                    ...prev,
                    squishyStars: prev.squishyStars - cost,
                    ownedAccessories: [...prev.ownedAccessories, accessoryId],
                  };
                })
              }
              onEquipAccessory={(squishyId, accessoryId) =>
                setProgress((prev) => ({
                  ...prev,
                  equippedAccessories: {
                    ...prev.equippedAccessories,
                    [squishyId]: accessoryId,
                  },
                }))
              }
              onBuyTheme={(themeId, cost) =>
                setProgress((prev) => {
                  if (prev.ownedShelfThemes.includes(themeId) || prev.squishyStars < cost) {
                    return prev;
                  }
                  return {
                    ...prev,
                    squishyStars: prev.squishyStars - cost,
                    ownedShelfThemes: [...prev.ownedShelfThemes, themeId],
                  };
                })
              }
              onSelectTheme={(themeId) =>
                setProgress((prev) => ({ ...prev, activeShelfTheme: themeId }))
              }
              onOpenCalmCorner={() => {
                stopSpeaking();
                setScreen('calm');
              }}
            />
          )}

          {screen === 'calm' && (
            <CalmCorner
              unlockedIds={progress.unlockedSquishies}
              equippedAccessories={progress.equippedAccessories}
              squishyFinishes={progress.squishyFinishes}
              muted={progress.muted}
              onUnmuteIfNeeded={() => {
                if (progress.muted) toggleMute();
              }}
              onOpenShelf={() => handleOpenShelf(false)}
            />
          )}

          {screen === 'reward' && rewardState && (
            <RewardScreen
              squishy={rewardState.squishy}
              isNewUnlock={rewardState.isNewUnlock}
              finishAwarded={rewardState.finishAwarded}
              isFinishUpgrade={rewardState.isFinishUpgrade}
              starsEarned={rewardState.starsEarned}
              accessoryId={progress.equippedAccessories[rewardState.squishy.id]}
              practicedWords={rewardState.practicedWords}
              headline={rewardState.headline}
              muted={progress.muted}
              onPlayAgain={handleStartPatternLab}
              onOpenShelf={() => handleOpenShelf(false)}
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
          wordMastery={progress.wordMastery}
          masteredHeartWords={progress.masteredHeartWords}
          masteredSyllableWords={progress.masteredSyllableWords}
          parentGoal={progress.parentGoal}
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
          onSaveParentGoal={(goal: ParentMilestoneGoal) =>
            setProgress((prev) => ({ ...prev, parentGoal: goal }))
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
