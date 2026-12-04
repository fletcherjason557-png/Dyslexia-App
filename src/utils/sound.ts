let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSquishPop(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.16);
}

export function playSoftBoing(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(210, now);
  osc.frequency.exponentialRampToValueAtTime(165, now + 0.12);
  osc.frequency.exponentialRampToValueAtTime(225, now + 0.24);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.27);
}

export function playSparkleChime(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5];
  const now = ctx.currentTime;

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.07;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.3);
  });
}

export function playGigglePop(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const pitches = [360, 480, 620];
  const now = ctx.currentTime;
  pitches.forEach((freq, idx) => {
    const start = now + idx * 0.065;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.35, start + 0.05);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.13, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.12);
  });
}

export function playBoxOpenFanfare(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
  const now = ctx.currentTime;
  notes.forEach((freq, idx) => {
    const start = now + idx * 0.09;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.38);
  });
}

interface SquishSoundProfile {
  squishStart: number;
  squishDip: number;
  popPeak: number;
  wave: OscillatorType;
  pops: number;
  crunch?: boolean;
}

const SQUISHY_SOUND_PROFILES: Record<string, SquishSoundProfile> = {
  zoey: { squishStart: 360, squishDip: 290, popPeak: 820, wave: 'sine', pops: 2 },
  'derpy-tiger': { squishStart: 180, squishDip: 135, popPeak: 480, wave: 'triangle', pops: 1 },
  rumi: { squishStart: 330, squishDip: 265, popPeak: 780, wave: 'sine', pops: 3 },
  mira: { squishStart: 270, squishDip: 205, popPeak: 690, wave: 'triangle', pops: 2 },
  'sussie-magpie': { squishStart: 420, squishDip: 350, popPeak: 940, wave: 'sine', pops: 2 },
  bobby: { squishStart: 240, squishDip: 190, popPeak: 580, wave: 'triangle', pops: 2 },
  jinu: { squishStart: 260, squishDip: 200, popPeak: 660, wave: 'sine', pops: 2 },
  'honmoon-spark': { squishStart: 392, squishDip: 330, popPeak: 920, wave: 'sine', pops: 3 },
  'baby-saja': { squishStart: 340, squishDip: 270, popPeak: 760, wave: 'sine', pops: 2 },
  'mystery-saja': { squishStart: 290, squishDip: 225, popPeak: 710, wave: 'triangle', pops: 2 },
  'star-lightstick': { squishStart: 380, squishDip: 310, popPeak: 880, wave: 'sine', pops: 3 },
  'ramyeon-cup': { squishStart: 230, squishDip: 175, popPeak: 550, wave: 'sine', pops: 1, crunch: true },
};

export function playUniqueSquishySound(squishyId: string, muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const profile = SQUISHY_SOUND_PROFILES[squishyId] ?? SQUISHY_SOUND_PROFILES.zoey;
  const now = ctx.currentTime;

  // Soft squish phase (gentle downward bend then bounce up)
  const squishOsc = ctx.createOscillator();
  const squishGain = ctx.createGain();
  squishOsc.type = profile.wave;
  squishOsc.frequency.setValueAtTime(profile.squishStart, now);
  squishOsc.frequency.exponentialRampToValueAtTime(profile.squishDip, now + 0.08);
  squishOsc.frequency.exponentialRampToValueAtTime(profile.squishStart * 1.15, now + 0.16);

  squishGain.gain.setValueAtTime(0.001, now);
  squishGain.gain.linearRampToValueAtTime(0.15, now + 0.025);
  squishGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

  squishOsc.connect(squishGain);
  squishGain.connect(ctx.destination);
  squishOsc.start(now);
  squishOsc.stop(now + 0.18);

  // Bubble pop(s) right after squish rebound
  for (let i = 0; i < profile.pops; i++) {
    const start = now + 0.11 + i * 0.075;
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'sine';
    const startFreq = profile.popPeak * (0.72 + i * 0.12);
    popOsc.frequency.setValueAtTime(startFreq * 0.65, start);
    popOsc.frequency.exponentialRampToValueAtTime(startFreq, start + 0.045);

    popGain.gain.setValueAtTime(0.001, start);
    popGain.gain.linearRampToValueAtTime(0.14, start + 0.01);
    popGain.gain.exponentialRampToValueAtTime(0.001, start + 0.09);

    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(start);
    popOsc.stop(start + 0.1);
  }

  // Optional gentle crinkle sound for Snowball Crunch
  if (profile.crunch) {
    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (i % 90 < 18 ? 0.8 : 0.15);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }
}

// --- Ambient Calm Corner Audio Loops ---
let ambientInterval: number | null = null;
let ambientStep = 0;
const AMBIENT_NOTES = [261.63, 329.63, 392.0, 493.88, 523.25, 392.0, 329.63, 293.66];

function playAmbientPadNote(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const freq = AMBIENT_NOTES[ambientStep % AMBIENT_NOTES.length];
  ambientStep += 1;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const subOsc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  subOsc.type = 'triangle';
  subOsc.frequency.setValueAtTime(freq * 0.5, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(620, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.9);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.9);

  osc.connect(filter);
  subOsc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  subOsc.start(now);
  osc.stop(now + 3.0);
  subOsc.stop(now + 3.0);
}

export function startAmbientMusic(): void {
  if (typeof window === 'undefined') return;
  if (ambientInterval !== null) return;
  playAmbientPadNote();
  ambientInterval = window.setInterval(playAmbientPadNote, 2200);
}

export function stopAmbientMusic(): void {
  if (ambientInterval !== null) {
    window.clearInterval(ambientInterval);
    ambientInterval = null;
  }
}

let rainSource: AudioBufferSourceNode | null = null;
let rainGain: GainNode | null = null;

export function startRainSounds(): void {
  const ctx = getAudioContext();
  if (!ctx || rainSource) return;

  const length = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const output = buffer.getChannelData(0);

  // Smooth pink-ish filtered noise for gentle rain patter
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(950, ctx.currentTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 0.6);

  source.connect(lowpass);
  lowpass.connect(gain);
  gain.connect(ctx.destination);
  source.start();

  rainSource = source;
  rainGain = gain;
}

export function stopRainSounds(): void {
  if (rainSource) {
    try {
      rainSource.stop();
      rainSource.disconnect();
    } catch {
      // Ignore if already stopped
    }
    rainSource = null;
  }
  if (rainGain) {
    rainGain.disconnect();
    rainGain = null;
  }
}

export function stopAllCalmLoops(): void {
  stopAmbientMusic();
  stopRainSounds();
}
