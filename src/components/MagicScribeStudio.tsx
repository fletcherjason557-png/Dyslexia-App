import React, { useEffect, useRef, useState } from 'react';
import { BookmarkCheck, Check, Mic, MicOff, Sparkles } from 'lucide-react';
import { SavedWritingPiece, WRITING_PROMPTS } from '../utils/stories';
import { ReadAloudButton } from './ReadAloudButton';
import { ConfettiBurst } from './ConfettiBurst';
import { playSparkleChime, playSquishPop } from '../utils/sound';

interface WritingStudioProps {
  savedWritings: SavedWritingPiece[];
  muted: boolean;
  onSaveWriting: (piece: SavedWritingPiece) => void;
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

export const MagicScribeStudio: React.FC<WritingStudioProps> = ({
  savedWritings,
  muted,
  onSaveWriting,
}) => {
  const [prompt, setPrompt] = useState<string>(WRITING_PROMPTS[0]);
  const [title, setTitle] = useState<string>('');
  const [bodyText, setBodyText] = useState<string>('');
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
        'Voice dictation is not available in this browser — you can type freely below or tap "Add Sentence Starter"!'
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
          setBodyText((prev) => (prev ? `${prev.trim()} ${finalAdd.trim()}` : finalAdd.trim()));
        }
        setInterimText(interim);
      };

      rec.onerror = () => {
        setListening(false);
        setInterimText('');
        setSpeechNotice('Microphone paused — tap Speak Aloud again or type below anytime.');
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
      setSpeechNotice('Could not start the microphone right now — you can type your writing below.');
      setListening(false);
    }
  };

  const handleAddStarter = () => {
    playSquishPop(muted);
    const starter = `Last weekend, I imagined ${prompt.toLowerCase()} because `;
    setBodyText((prev) => (prev.trim() ? `${prev.trim()} ${starter}` : starter));
  };

  const handleSave = () => {
    const cleanText = bodyText.trim();
    if (!cleanText) {
      setSpeechNotice('Speak or type at least one sentence before saving to your notebook.');
      return;
    }
    playSparkleChime(muted);
    const newPiece: SavedWritingPiece = {
      id: `writing-${Date.now()}`,
      title: title.trim() || prompt,
      prompt,
      text: cleanText,
      createdAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    };
    onSaveWriting(newPiece);
    setSavedConfirm(true);
    setTitle('');
    setBodyText('');
    window.setTimeout(() => setSavedConfirm(false), 4000);
  };

  return (
    <div className="relative py-4 flex flex-col items-center gap-6">
      <ConfettiBurst active={savedConfirm} />

      {/* Clear Instruction Banner */}
      <div className="w-full max-w-3xl bg-[#FFFDF9] border-2 border-[#E5DDD0] rounded-3xl px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
        <div className="flex items-start gap-3">
          <Mic className="w-6 h-6 text-[#5F489E] mt-1 shrink-0" aria-hidden="true" />
          <p className="text-lg font-semibold text-[#2D2A3E] leading-relaxed">
            Pick a writing idea below, then speak out loud or type your story — hear it read back anytime!
          </p>
        </div>
        <ReadAloudButton
          textToSpeak="Pick a writing idea, then tap Speak Aloud or type your own sentences without worrying about handwriting. Every minute here counts toward your £1 pocket money!"
          label="Read Step"
          variant="soft"
        />
      </div>

      {/* Topic Picker */}
      <section className="w-full max-w-3xl bg-[#FFFDF9] border-2 border-[#E5DDD0] rounded-[2rem] p-6 space-y-3 text-left">
        <h2 className="text-xl font-bold text-[#2D2A3E]">1. Choose a Writing Idea</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {WRITING_PROMPTS.map((item) => {
            const active = prompt === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  playSquishPop(muted);
                  setPrompt(item);
                }}
                aria-pressed={active}
                className={`squishy-press text-left min-h-[56px] px-4 py-3 rounded-2xl border-2 font-semibold text-base cursor-pointer ${
                  active
                    ? 'bg-[#EAE1FD] border-[#7E63C9] text-[#3E2C73]'
                    : 'bg-[#FFFDF9] border-[#DFD6C7] text-[#2D2A3E]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </section>

      {/* Dictation & Writing Canvas */}
      <section className="w-full max-w-3xl bg-[#FFFDF9] border-3 border-[#E8DFD1] rounded-[2rem] p-6 space-y-5 text-left shadow-[0_8px_0_#E8DFD1]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleToggleMic}
            className={`squishy-press inline-flex items-center gap-3 min-h-[60px] px-6 py-3 rounded-2xl border-3 font-bold text-lg cursor-pointer ${
              listening
                ? 'bg-[#FFD8E6] border-[#E57399] text-[#802344] animate-pulse'
                : 'bg-[#C7E8FF] hover:bg-[#B2DEFC] border-[#6AB7F0] text-[#1D4E75] shadow-[0_4px_0_#6AB7F0]'
            }`}
          >
            {listening ? <MicOff className="w-6 h-6" aria-hidden="true" /> : <Mic className="w-6 h-6" aria-hidden="true" />}
            <span>{listening ? 'Listening... Tap to Stop' : 'Speak Aloud'}</span>
          </button>

          <button
            type="button"
            onClick={handleAddStarter}
            className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-5 rounded-2xl bg-[#FFF0B3] hover:bg-[#FFE794] border-2 border-[#E5B85C] text-[#6B4E12] font-bold text-base cursor-pointer"
          >
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            <span>Add Sentence Starter</span>
          </button>
        </div>

        {speechNotice && (
          <p className="bg-[#FFF4DC] border border-[#E5B85C] rounded-2xl px-4 py-3 text-base text-[#6B4E12]">
            {speechNotice}
          </p>
        )}

        <div>
          <label htmlFor="writing-title" className="block text-base font-bold text-[#5F5B74] mb-1.5">
            Title (Optional)
          </label>
          <input
            id="writing-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={prompt}
            className="w-full min-h-[56px] px-4 rounded-2xl bg-[#FDF8F0] border-2 border-[#DFD6C7] text-lg font-semibold text-[#2D2A3E] focus:border-[#2E8B67] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="writing-body" className="block text-base font-bold text-[#5F5B74] mb-1.5">
            Your Writing
          </label>
          <textarea
            id="writing-body"
            rows={5}
            value={interimText ? `${bodyText} ${interimText}`.trim() : bodyText}
            onChange={(e) => setBodyText(e.target.value)}
            placeholder="Your spoken or typed sentences will appear here in big clear print..."
            className="w-full p-5 rounded-2xl bg-[#FDF8F0] border-2 border-[#DFD6C7] text-xl sm:text-2xl leading-[1.8] tracking-[0.04em] text-[#2D2A3E] focus:border-[#2E8B67] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <ReadAloudButton
            textToSpeak={bodyText || 'Speak or type a sentence first, then I will read it back to you!'}
            label="Read Back to Me"
            variant="primary"
          />

          <button
            type="button"
            onClick={handleSave}
            className="squishy-press inline-flex items-center gap-2 min-h-[56px] px-7 py-3 rounded-2xl bg-[#2E8B67] hover:bg-[#247354] text-white font-bold text-lg shadow-[0_5px_0_#1A543D] cursor-pointer"
          >
            <BookmarkCheck className="w-6 h-6" aria-hidden="true" />
            <span>Save to My Notebook</span>
          </button>
        </div>

        {savedConfirm && (
          <div className="flex items-center gap-2.5 bg-[#D9F7EA] border-2 border-[#8AD9B8] text-[#1D543D] rounded-2xl px-5 py-3.5 font-bold text-lg animate-squish-pop">
            <Check className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>Saved to your Writing Notebook! Great creative thinking!</span>
          </div>
        )}
      </section>

      {/* Saved Notebook */}
      <section className="w-full max-w-3xl space-y-4 text-left pb-8">
        <h2 className="text-2xl font-bold text-[#2D2A3E]">
          My Writing Notebook ({savedWritings.length})
        </h2>
        <div className="space-y-4">
          {savedWritings.map((item) => (
            <article
              key={item.id}
              className="bg-[#FFFDF9] border-2 border-[#E5DDD0] rounded-3xl p-6 space-y-3 shadow-[0_5px_0_#E5DDD0]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold text-[#2D2A3E]">{item.title}</h3>
                  <p className="text-sm text-[#5F5B74]">
                    {item.prompt} · {item.createdAt}
                  </p>
                </div>
                <ReadAloudButton
                  textToSpeak={`${item.title}. ${item.text}`}
                  label="Read Entry"
                  variant="soft"
                />
              </div>
              <p className="text-xl leading-[1.8] text-[#2D2A3E]">{item.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
