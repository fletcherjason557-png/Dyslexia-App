import React, { useEffect, useRef, useState } from 'react';
import { BookmarkCheck, Mic, MicOff, Sparkles, Star } from 'lucide-react';
import { SQUISHY_COLLECTION } from '../utils/squishies';
import { SILLY_SETTINGS, SavedUserStory } from '../utils/stories';
import { SquishySvg } from './SquishySvg';
import { ReadAloudButton } from './ReadAloudButton';
import { SquishyChecklist } from './SquishyChecklist';
import { ConfettiBurst } from './ConfettiBurst';
import { playSparkleChime, playSquishPop } from '../utils/sound';

interface MagicScribeStudioProps {
  unlockedSquishyIds: string[];
  equippedAccessories: Record<string, string | null>;
  savedStories: SavedUserStory[];
  muted: boolean;
  onSaveStory: (story: SavedUserStory) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}

export const MagicScribeStudio: React.FC<MagicScribeStudioProps> = ({
  unlockedSquishyIds,
  equippedAccessories,
  savedStories,
  muted,
  onSaveStory,
}) => {
  const availableSquishies = SQUISHY_COLLECTION.filter((s) => unlockedSquishyIds.includes(s.id));
  const [selectedSquishies, setSelectedSquishies] = useState<string[]>(() =>
    availableSquishies.slice(0, 2).map((s) => s.name)
  );
  const [setting, setSetting] = useState<string>(SILLY_SETTINGS[0]);
  const [title, setTitle] = useState<string>('');
  const [storyText, setStoryText] = useState<string>('');
  const [interimText, setInterimText] = useState<string>('');
  const [listening, setListening] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [savedConfirm, setSavedConfirm] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
    };
  }, []);

  const toggleSquishyPick = (name: string) => {
    playSquishPop(muted);
    setSelectedSquishies((prev) => {
      if (prev.includes(name)) {
        return prev.length > 1 ? prev.filter((n) => n !== name) : prev;
      }
      if (prev.length >= 2) {
        return [prev[1], name];
      }
      return [...prev, name];
    });
  };

  const handleToggleMic = () => {
    playSquishPop(muted);
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      setInterimText('');
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!Rec) {
      setSpeechNotice(
        'Voice dictation is not available in this browser—you can type below or tap "Add Story Starter"!'
      );
      return;
    }

    try {
      const rec = new Rec();
      rec.lang = 'en-GB';
      rec.continuous = true;
      rec.interimResults = true;

      rec.onresult = (event) => {
        let finalAdd = '';
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalAdd += `${text} `;
          } else {
            interim += text;
          }
        }
        if (finalAdd.trim()) {
          setStoryText((prev) => (prev ? `${prev.trim()} ${finalAdd.trim()}` : finalAdd.trim()));
        }
        setInterimText(interim);
      };

      rec.onerror = () => {
        setListening(false);
        setInterimText('');
        setSpeechNotice('Microphone paused—tap Speak My Story again or type below anytime!');
      };

      rec.onend = () => {
        setListening(false);
        setInterimText('');
      };

      recognitionRef.current = rec;
      rec.start();
      setSpeechNotice(null);
      setListening(true);
    } catch {
      setSpeechNotice('Could not start the microphone right now—you can type your story below!');
      setListening(false);
    }
  };

  const handleAddStarter = () => {
    playSquishPop(muted);
    const heroes = selectedSquishies.join(' and ');
    const starter = `Right before the big encore, ${heroes} arrived at ${setting} and spotted a shimmering Honmoon surprise!`;
    setStoryText((prev) => (prev.trim() ? `${prev.trim()} ${starter}` : starter));
  };

  const handleSave = () => {
    const cleanText = storyText.trim();
    if (!cleanText) {
      setSpeechNotice('Speak or write a sentence first before saving to your notebook!');
      return;
    }
    playSparkleChime(muted);
    const newStory: SavedUserStory = {
      id: `user-story-${Date.now()}`,
      title: title.trim() || `${selectedSquishies.join(' & ')} Encore`,
      squishies: selectedSquishies,
      setting,
      text: cleanText,
      createdAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    };
    onSaveStory(newStory);
    setSavedConfirm(true);
    setTitle('');
    setStoryText('');
    window.setTimeout(() => setSavedConfirm(false), 4500);
  };

  const completedSteps =
    (selectedSquishies.length >= 2 ? 1 : 0) +
    (setting ? 1 : 0) +
    (storyText.trim().length > 0 ? 1 : 0);

  return (
    <div className="relative py-4 flex flex-col items-center gap-6">
      <ConfettiBurst active={savedConfirm} />

      <div className="w-full flex flex-col items-center gap-2">
        <div className="text-base font-semibold text-[#5F5B74]">
          Zoey&rsquo;s Lyric &amp; Story Studio · Dictate Your Own Story (+15 Honmoon Stars!)
        </div>
        <SquishyChecklist total={3} completedCount={completedSteps} currentIndex={completedSteps} label="Story Steps" />
      </div>

      {/* Single clear instruction */}
      <div className="w-full max-w-3xl bg-[#FFFDF9] border-2 border-[#E5DDD0] rounded-3xl px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
        <div className="flex items-start gap-3">
          <Mic className="w-6 h-6 text-[#9E3861] mt-1 shrink-0" aria-hidden="true" />
          <p className="text-lg font-semibold text-[#2D2A3E] leading-relaxed">
            Pick 2 K-Pop Demon Hunters stars and a concert setting, then tap the mic to tell your story out loud!
          </p>
        </div>
        <ReadAloudButton
          textToSpeak="Pick 2 K-Pop Demon Hunters stars and a fun setting, then tap Speak My Story to tell your own adventure out loud without worrying about spelling! Every saved story earns 15 Honmoon Stars."
          label="Read Step"
          variant="soft"
        />
      </div>

      {/* Step 1: Pick 2 Stars */}
      <section className="w-full max-w-3xl bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] p-6 space-y-4 text-left">
        <h2 className="text-xl font-bold text-[#2D2A3E]">
          1. Pick 2 Idol Stars ({selectedSquishies.length}/2 picked)
        </h2>
        <div className="flex flex-wrap gap-3">
          {availableSquishies.map((toy) => {
            const picked = selectedSquishies.includes(toy.name);
            return (
              <button
                key={toy.id}
                type="button"
                onClick={() => toggleSquishyPick(toy.name)}
                aria-pressed={picked}
                className={`squishy-press inline-flex items-center gap-2 min-h-[56px] px-4 py-2 rounded-2xl border-2 font-bold text-base cursor-pointer ${
                  picked
                    ? 'bg-[#D9F7EA] border-[#2E8B67] text-[#1D543D]'
                    : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
                }`}
              >
                <SquishySvg
                  squishy={toy}
                  accessoryId={equippedAccessories[toy.id]}
                  className="w-10 h-10"
                />
                <span>{toy.name}</span>
              </button>
            );
          })}
        </div>

        <h2 className="text-xl font-bold text-[#2D2A3E] pt-3">2. Pick a Concert Setting</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SILLY_SETTINGS.map((place) => {
            const active = setting === place;
            return (
              <button
                key={place}
                type="button"
                onClick={() => {
                  playSquishPop(muted);
                  setSetting(place);
                }}
                aria-pressed={active}
                className={`squishy-press text-left min-h-[56px] px-4 py-3 rounded-2xl border-2 font-semibold text-base cursor-pointer ${
                  active
                    ? 'bg-[#EAE1FD] border-[#7E63C9] text-[#3E2C73]'
                    : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
                }`}
              >
                {place}
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Big Microphone Dictation & Story Canvas */}
      <section className="w-full max-w-3xl bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] p-6 space-y-5 text-left shadow-[0_8px_0_#E8DFD1]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleToggleMic}
            className={`squishy-press inline-flex items-center gap-3 min-h-[64px] px-7 py-3 rounded-2xl border-3 font-bold text-lg cursor-pointer ${
              listening
                ? 'bg-[#FFD8E6] border-[#E57399] text-[#802344] animate-pulse'
                : 'bg-[#C7E8FF] hover:bg-[#B2DEFC] border-[#6AB7F0] text-[#1D4E75] shadow-[0_5px_0_#6AB7F0]'
            }`}
          >
            {listening ? <MicOff className="w-6 h-6" aria-hidden="true" /> : <Mic className="w-6 h-6" aria-hidden="true" />}
            <span>{listening ? 'Listening... Tap to Stop' : 'Speak My Story'}</span>
          </button>

          <button
            type="button"
            onClick={handleAddStarter}
            className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 rounded-2xl bg-[#FFF0B3] hover:bg-[#FFE794] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-base cursor-pointer"
          >
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            <span>Add Story Starter</span>
          </button>
        </div>

        {speechNotice && (
          <p className="bg-[#FFF4DC] border border-[#E5B85C] rounded-2xl px-4 py-3 text-base text-[#6B4E12]">
            {speechNotice}
          </p>
        )}

        <div>
          <label htmlFor="scribe-title" className="block text-base font-bold text-[#5F5B74] mb-1.5">
            Story Title (Optional)
          </label>
          <input
            id="scribe-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`${selectedSquishies.join(' & ')} at ${setting}`}
            className="w-full min-h-[56px] px-4 rounded-2xl bg-[#FDF8F0] border-2 border-[#DFD6C7] text-lg font-semibold text-[#2D2A3E] focus:border-[#5F489E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="scribe-body" className="block text-base font-bold text-[#5F5B74] mb-1.5">
            Your Words in Print
          </label>
          <textarea
            id="scribe-body"
            rows={4}
            value={interimText ? `${storyText} ${interimText}`.trim() : storyText}
            onChange={(e) => setStoryText(e.target.value)}
            placeholder="Your spoken story will appear here in big clear letters..."
            className="w-full p-5 rounded-2xl bg-[#FDF8F0] border-2 border-[#DFD6C7] text-xl sm:text-2xl leading-[1.8] tracking-[0.05em] text-[#2D2A3E] focus:border-[#5F489E] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <ReadAloudButton
            textToSpeak={storyText || 'Speak or add a story starter first, then I will read it back to you!'}
            label="Read My Story Back to Me"
            variant="primary"
          />

          <button
            type="button"
            onClick={handleSave}
            className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
          >
            <BookmarkCheck className="w-6 h-6" aria-hidden="true" />
            <span>Save Story (+15 Stars)</span>
          </button>
        </div>

        {savedConfirm && (
          <div className="flex flex-wrap items-center gap-2.5 bg-[#D9F7EA] border-2 border-[#8AD9B8] text-[#1D543D] rounded-2xl px-5 py-3.5 font-bold text-lg animate-squish-pop">
            <Star className="w-6 h-6 fill-[#F5B82E] text-[#C98A0C] shrink-0" aria-hidden="true" />
            <span>Saved to your Lyric Notebook &amp; earned +15 Honmoon Stars! Zoey would love this story!</span>
          </div>
        )}
      </section>

      {/* My Story Shelf (Illustrated Storybook Cards) */}
      <section className="w-full max-w-3xl space-y-4 text-left pb-8">
        <h2 className="text-2xl font-bold text-[#2D2A3E]">
          My Illustrated Story Shelf ({savedStories.length})
        </h2>
        <div className="space-y-4">
          {savedStories.map((item) => {
            const castToys = item.squishies
              .map((name) => SQUISHY_COLLECTION.find((s) => s.name === name))
              .filter((t): t is (typeof SQUISHY_COLLECTION)[number] => Boolean(t));
            return (
              <article
                key={item.id}
                className="bg-[#FFFDF9] border-2 border-[#E5DDD0] rounded-3xl p-6 space-y-3 shadow-[0_5px_0_#E5DDD0]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {castToys.length > 0 && (
                      <div className="flex items-center -space-x-2 shrink-0">
                        {castToys.slice(0, 2).map((toy) => (
                          <SquishySvg
                            key={toy.id}
                            squishy={toy}
                            accessoryId={equippedAccessories[toy.id]}
                            className="w-12 h-12"
                          />
                        ))}
                      </div>
                    )}
                    <div>
                      <h3 className="text-xl font-bold text-[#2D2A3E]">{item.title}</h3>
                      <p className="text-sm text-[#5F5B74]">
                        {item.squishies.join(' & ')} · {item.setting} · {item.createdAt}
                      </p>
                    </div>
                  </div>
                  <ReadAloudButton textToSpeak={`${item.title}. ${item.text}`} label="Read Story" variant="soft" />
                </div>
                <p className="text-xl leading-[1.8] text-[#2D2A3E]">{item.text}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
