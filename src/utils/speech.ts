import type { SpeechSpeed, VoiceChoice } from './storage';

const clientAudioCache = new Map<string, string>();
let currentAudio: HTMLAudioElement | null = null;
let currentSpeakToken = 0;
let preferredVoice: VoiceChoice = 'Kore';
let preferredSpeed: SpeechSpeed = 'slow';

const MALE_VOICE_PATTERN =
  /\b(daniel|oliver|george|arthur|ryan|thomas|male|david|mark|alex|fred|jorge|eddy|reed|rocko|sandy|grandpa)\b/i;
const FEMALE_UK_PATTERN =
  /\b(libby|sonia|serena|kate|martha|hazel|susan|female|emma|amy|fiona|stephanie|claire|victoria|samantha)\b/i;

export function setPreferredVoice(voice: VoiceChoice): void {
  preferredVoice = voice;
}

export function setPreferredSpeed(speed: SpeechSpeed): void {
  preferredSpeed = speed;
}

export function getPreferredVoice(): VoiceChoice {
  return preferredVoice;
}

export function pickPreferredUkVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  const nonMale = voices.filter((v) => !MALE_VOICE_PATTERN.test(v.name));
  const pool = nonMale.length > 0 ? nonMale : voices;

  return (
    pool.find((v) => v.lang.toLowerCase() === 'en-gb' && FEMALE_UK_PATTERN.test(v.name)) ||
    pool.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ||
    pool.find((v) => v.lang.toLowerCase().startsWith('en') && FEMALE_UK_PATTERN.test(v.name)) ||
    pool.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    null
  );
}

function speakWithBrowserFallback(
  text: string,
  rate: number,
  onProgress?: (fraction: number) => void,
  onDone?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onDone?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const effectiveRate = preferredSpeed === 'normal' ? Math.max(rate, 0.92) : Math.min(rate, 0.74);
    utterance.rate = effectiveRate;
    utterance.pitch = 1.06;
    utterance.lang = 'en-GB';

    let fallbackTimer: number | null = null;
    const totalLen = Math.max(1, text.length);

    utterance.onboundary = (event) => {
      if (typeof event.charIndex === 'number' && onProgress) {
        onProgress(Math.min(1, event.charIndex / totalLen));
      }
    };

    utterance.onend = () => {
      if (fallbackTimer !== null) window.clearInterval(fallbackTimer);
      onProgress?.(1);
      onDone?.();
    };

    utterance.onerror = () => {
      if (fallbackTimer !== null) window.clearInterval(fallbackTimer);
      onDone?.();
    };

    const speakNow = () => {
      const voices = window.speechSynthesis.getVoices();
      const preferred = pickPreferredUkVoice(voices);
      if (preferred) {
        utterance.voice = preferred;
      }
      window.speechSynthesis.speak(utterance);

      // Gentle backup progress ticker in case browser doesn't emit onboundary
      if (onProgress) {
        const estimatedMs = Math.max(900, text.split(/\s+/).length * (preferredSpeed === 'slow' ? 520 : 380));
        const startedAt = Date.now();
        fallbackTimer = window.setInterval(() => {
          const frac = Math.min(0.95, (Date.now() - startedAt) / estimatedMs);
          onProgress(frac);
        }, 120);
      }
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.addEventListener('voiceschanged', speakNow, { once: true });
      window.setTimeout(() => {
        if (!window.speechSynthesis.speaking) speakNow();
      }, 150);
    } else {
      speakNow();
    }
  } catch {
    onDone?.();
  }
}

export function stopSpeaking(): void {
  currentSpeakToken += 1;
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // Ignore
    }
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export interface SpeakOptions {
  rate?: number;
  forceBrowserFast?: boolean;
  onProgress?: (fraction: number) => void;
  onDone?: () => void;
}

export async function speakAloud(
  text: string,
  rateOrOptions: number | SpeakOptions = 0.76
): Promise<void> {
  const opts: SpeakOptions =
    typeof rateOrOptions === 'number' ? { rate: rateOrOptions } : rateOrOptions;
  const rate = opts.rate ?? (preferredSpeed === 'normal' ? 0.94 : 0.74);
  const cleanText = text.trim();
  if (!cleanText || typeof window === 'undefined') {
    opts.onDone?.();
    return;
  }

  stopSpeaking();
  const token = ++currentSpeakToken;

  // For ultra-snappy individual letter strokes during drawing, use instant browser voice if desired
  if (opts.forceBrowserFast) {
    speakWithBrowserFallback(cleanText, rate, opts.onProgress, opts.onDone);
    return;
  }

  const pace =
    preferredSpeed === 'normal'
      ? 'normal'
      : rate <= 0.8 || cleanText.split(/\s+/).length <= 2
      ? 'slow'
      : 'gentle';
  const cacheKey = `${preferredVoice}:${pace}:${cleanText.toLowerCase()}`;

  const playUrl = (dataUrl: string) => {
    if (token !== currentSpeakToken) return;
    const audio = new Audio(dataUrl);
    currentAudio = audio;
    audio.playbackRate = preferredSpeed === 'normal' ? 1.04 : 0.92;

    let rafId: number | null = null;
    const tick = () => {
      if (token !== currentSpeakToken || !currentAudio) return;
      if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
        opts.onProgress?.(Math.min(1, audio.currentTime / audio.duration));
      }
      if (!audio.paused && !audio.ended) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    audio.onplay = () => {
      if (opts.onProgress) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    audio.onended = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (token === currentSpeakToken) {
        opts.onProgress?.(1);
        opts.onDone?.();
      }
    };

    audio.onerror = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (token === currentSpeakToken) {
        speakWithBrowserFallback(cleanText, rate, opts.onProgress, opts.onDone);
      }
    };

    audio.play().catch(() => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (token === currentSpeakToken) {
        speakWithBrowserFallback(cleanText, rate, opts.onProgress, opts.onDone);
      }
    });
  };

  const cachedUrl = clientAudioCache.get(cacheKey);
  if (cachedUrl) {
    playUrl(cachedUrl);
    return;
  }

  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: cleanText,
        voiceName: preferredVoice,
        pace: pace === 'normal' ? 'gentle' : pace,
      }),
    });

    if (token !== currentSpeakToken) return;

    if (!response.ok) {
      speakWithBrowserFallback(cleanText, rate, opts.onProgress, opts.onDone);
      return;
    }

    const data = (await response.json()) as { audioBase64?: string; mimeType?: string };
    if (!data.audioBase64) {
      speakWithBrowserFallback(cleanText, rate, opts.onProgress, opts.onDone);
      return;
    }

    const dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
    clientAudioCache.set(cacheKey, dataUrl);
    playUrl(dataUrl);
  } catch {
    if (token === currentSpeakToken) {
      speakWithBrowserFallback(cleanText, rate, opts.onProgress, opts.onDone);
    }
  }
}
