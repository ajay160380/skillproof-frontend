/**
 * Zero-dependency Web Audio API engine for notification ringtones and gentle ambient focus music.
 * Preferences persist in localStorage under 'skillproof_audio_prefs'.
 */

export type RingtoneId = 'chime' | 'bell' | 'ping' | 'pulse';

export interface AudioPrefs {
  soundEnabled: boolean;
  ringtone: RingtoneId;
  musicEnabled: boolean;
  volume: number; // 0..1
}

export const RINGTONE_OPTIONS: Array<{ id: RingtoneId; label: string; desc: string }> = [
  { id: 'chime', label: 'Classic Chime', desc: 'Warm ascending two-note tone' },
  { id: 'bell', label: 'Soft Bell', desc: 'Gentle harmonic bell decay' },
  { id: 'ping', label: 'Modern Ping', desc: 'Crisp high minimal notification' },
  { id: 'pulse', label: 'Digital Pulse', desc: 'Subtle three-beat synth pulse' },
];

const STORAGE_KEY = 'skillproof_audio_prefs';

const DEFAULT_PREFS: AudioPrefs = {
  soundEnabled: true,
  ringtone: 'chime',
  musicEnabled: false,
  volume: 0.45,
};

export function loadAudioPrefs(): AudioPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PREFS, ...parsed };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveAudioPrefs(prefs: AudioPrefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

let audioCtx: AudioContext | null = null;
let musicGain: GainNode | null = null;
let musicOscs: OscillatorNode[] = [];

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as any).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playRingtone(id: RingtoneId, volume = 0.45) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.value = Math.max(0.05, Math.min(1, volume)) * 0.35;
  master.connect(ctx.destination);

  const playNote = (freq: number, start: number, duration: number, type: OscillatorType = 'sine') => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + start);
    g.gain.setValueAtTime(0.001, now + start);
    g.gain.exponentialRampToValueAtTime(1, now + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + start + duration);
    osc.connect(g);
    g.connect(master);
    osc.start(now + start);
    osc.stop(now + start + duration + 0.04);
  };

  if (id === 'chime') {
    playNote(523.25, 0, 0.28, 'sine');
    playNote(659.25, 0.14, 0.36, 'sine');
  } else if (id === 'bell') {
    playNote(880, 0, 0.55, 'triangle');
    playNote(1760, 0, 0.35, 'sine');
  } else if (id === 'ping') {
    playNote(1046.5, 0, 0.22, 'sine');
  } else {
    playNote(440, 0, 0.14, 'triangle');
    playNote(554.37, 0.12, 0.14, 'triangle');
    playNote(659.25, 0.24, 0.24, 'triangle');
  }
}

export function startAmbientMusic(volume = 0.45) {
  const ctx = getCtx();
  if (!ctx) return;
  stopAmbientMusic();

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.001, ctx.currentTime);
  master.gain.linearRampToValueAtTime(Math.max(0.02, Math.min(1, volume)) * 0.08, ctx.currentTime + 1.2);

  // Soft low-pass filter for warm lo-fi ambient chord pad
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 480;
  filter.connect(master);
  master.connect(ctx.destination);

  // Gentle Cmaj7 chord frequencies (warm, calming, distraction-free)
  const chord = [130.81, 164.81, 196.0, 246.94];
  musicOscs = chord.map((freq, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.value = freq;
    osc.detune.value = (idx - 1.5) * 3.5;
    osc.connect(filter);
    osc.start();
    return osc;
  });
  musicGain = master;
}

export function setAmbientVolume(volume: number) {
  if (musicGain && audioCtx) {
    musicGain.gain.linearRampToValueAtTime(
      Math.max(0.02, Math.min(1, volume)) * 0.08,
      audioCtx.currentTime + 0.15
    );
  }
}

export function stopAmbientMusic() {
  musicOscs.forEach((osc) => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // already stopped
    }
  });
  musicOscs = [];
  if (musicGain) {
    try {
      musicGain.disconnect();
    } catch {
      // ignore
    }
    musicGain = null;
  }
}
