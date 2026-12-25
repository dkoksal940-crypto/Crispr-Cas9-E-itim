let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let compressor: DynamicsCompressorNode | null = null;

function getOutputNode(ctx: AudioContext): AudioNode {
  if (!masterGain || !compressor) {
    compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-12, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(6, ctx.currentTime);
    compressor.attack.setValueAtTime(0.003, ctx.currentTime);
    compressor.release.setValueAtTime(0.15, ctx.currentTime);

    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(1, ctx.currentTime);

    masterGain.connect(compressor);
    compressor.connect(ctx.destination);
  }
  return masterGain;
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
    masterGain = null;
    compressor = null;
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.4,
  delay = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(getOutputNode(ctx));
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClickSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(540, 0.06, 'triangle', 0.28);
}

export function playCorrectSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.14, 'sine', 0.42, 0);
  playTone(659.25, 0.16, 'sine', 0.42, 0.08);
  playTone(783.99, 0.24, 'sine', 0.4, 0.16);
}

export function playWrongSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(220, 0.16, 'triangle', 0.38, 0);
  playTone(185, 0.22, 'triangle', 0.36, 0.1);
}

export function playCutSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(880, 0.06, 'sawtooth', 0.24, 0);
  playTone(440, 0.09, 'sawtooth', 0.22, 0.05);
  playTone(1240, 0.12, 'sine', 0.34, 0.11);
}

export function playBadgeSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.15, 'sine', 0.42, 0);
  playTone(659.25, 0.15, 'sine', 0.42, 0.09);
  playTone(783.99, 0.18, 'sine', 0.44, 0.18);
  playTone(1046.5, 0.34, 'sine', 0.45, 0.27);
}

export interface SpeakOptions {
  rate?: number;
  force?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: 'unsupported' | 'error' | 'no-turkish-voice') => void;
}

let activeUtterance: SpeechSynthesisUtterance | null = null;
let speakTimer: number | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerBound = false;
let currentSpokenText = '';

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (list && list.length > 0) {
      cachedVoices = list;
    }
    if (!voicesListenerBound && typeof window.speechSynthesis.addEventListener === 'function') {
      voicesListenerBound = true;
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        try {
          const updated = window.speechSynthesis.getVoices();
          if (updated && updated.length > 0) cachedVoices = updated;
        } catch {
          // Ignore voice loading errors
        }
      });
    }
  } catch {
    // Ignore errors
  }
  return cachedVoices;
}

// Warm up voices list as soon as module loads in the browser
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
}

function pickBestTurkishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const trVoices = voices.filter((v) => {
    const lang = (v.lang || '').toLowerCase().replace('_', '-');
    const name = (v.name || '').toLowerCase();
    const uri = (v.voiceURI || '').toLowerCase();
    return (
      lang.startsWith('tr') ||
      name.includes('turkish') ||
      name.includes('türkçe') ||
      name.includes('turkce') ||
      uri.includes('tr-tr') ||
      uri.includes('tr_tr') ||
      uri.includes('turkish')
    );
  });
  if (trVoices.length === 0) return undefined;
  const isTrTr = (v: SpeechSynthesisVoice) =>
    (v.lang || '').toLowerCase().replace('_', '-') === 'tr-tr';
  return (
    trVoices.find(
      (v) =>
        isTrTr(v) &&
        /natural|online|google|microsoft|yelda|emel|tolga|ahmet|filiz|ayla/i.test(v.name)
    ) ||
    trVoices.find(isTrTr) ||
    trVoices[0]
  );
}

function waitForVoices(timeoutMs = 450): Promise<SpeechSynthesisVoice[]> {
  const current = loadVoices();
  if (current.length > 0) return Promise.resolve(current);
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve([]);
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      try {
        window.speechSynthesis.removeEventListener?.('voiceschanged', onChanged);
      } catch {
        // Ignore cleanup errors
      }
      resolve(loadVoices());
    };
    const onChanged = () => {
      const list = loadVoices();
      if (list.length > 0) finish();
    };
    const timer = window.setTimeout(finish, timeoutMs);
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', onChanged);
    } catch {
      finish();
    }
  });
}

export function unlockAudio(): void {
  const ctx = getCtx();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    loadVoices();
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {
      // Ignore errors
    }
  }
}

export function speakTurkish(
  text: string,
  enabled: boolean,
  options: SpeakOptions = {}
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onError?.('unsupported');
    return;
  }

  const clean = text.trim();
  if (!enabled || !clean) {
    stopNarration();
    return;
  }

  const synth = window.speechSynthesis;

  // Avoid cutting off the exact same utterance if it is already speaking
  if (!options.force && currentSpokenText === clean && (synth.speaking || synth.pending)) {
    return;
  }

  if (speakTimer !== null) {
    window.clearTimeout(speakTimer);
    speakTimer = null;
  }

  const runWithVoices = (voices: SpeechSynthesisVoice[]) => {
    try {
      if (synth.paused) {
        synth.resume();
      }
      const trVoice = pickBestTurkishVoice(voices);

      // If browser finished loading voices and none are Turkish, do NOT read Turkish text with an English voice
      if (voices.length > 0 && !trVoice) {
        activeUtterance = null;
        currentSpokenText = '';
        options.onError?.('no-turkish-voice');
        return;
      }

      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'tr-TR';
      utter.volume = 1;
      utter.rate = options.rate ?? 0.98;
      utter.pitch = 1;
      if (trVoice) {
        utter.voice = trVoice;
      }

      activeUtterance = utter;
      currentSpokenText = clean;

      utter.onstart = () => {
        options.onStart?.();
      };
      utter.onend = () => {
        if (activeUtterance === utter) {
          activeUtterance = null;
          currentSpokenText = '';
        }
        options.onEnd?.();
      };
      utter.onerror = (ev) => {
        if (activeUtterance === utter) {
          activeUtterance = null;
          currentSpokenText = '';
        }
        if (ev.error !== 'canceled' && ev.error !== 'interrupted') {
          options.onError?.('error');
        }
      };

      synth.speak(utter);
    } catch {
      activeUtterance = null;
      currentSpokenText = '';
      options.onError?.('error');
    }
  };

  const startUtterance = () => {
    const immediateVoices = loadVoices();
    if (immediateVoices.length > 0) {
      runWithVoices(immediateVoices);
    } else {
      // Wait briefly for Chromium's async voice list so we can lock onto the Turkish voice
      void waitForVoices(450).then((loaded) => {
        runWithVoices(loaded);
      });
    }
  };

  const wasBusy = synth.speaking || synth.pending;
  if (wasBusy) {
    try {
      synth.cancel();
    } catch {
      // Ignore cancel errors
    }
    // Small delay prevents Chrome/Edge/Safari from silently dropping speech right after cancel()
    speakTimer = window.setTimeout(() => {
      speakTimer = null;
      startUtterance();
    }, 75);
  } else {
    // Speak synchronously inside the user gesture when voices are already loaded
    startUtterance();
  }
}

export function stopNarration(): void {
  if (speakTimer !== null) {
    window.clearTimeout(speakTimer);
    speakTimer = null;
  }
  activeUtterance = null;
  currentSpokenText = '';
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore errors
  }
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function hasTurkishVoice(): boolean {
  return Boolean(pickBestTurkishVoice(loadVoices()));
}
