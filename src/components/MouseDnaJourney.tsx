import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  Scissors,
  Subtitles,
  Sparkles,
  FileText,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  playCorrectSound,
  playCutSound,
  unlockAudio,
} from '../utils/audio';

const NARRATION_AUDIO_SRC = '/assets/aistudio/2_bae98da1.mp3';
const TOTAL_DURATION_SEC = 130; // 2 dk 10 sn

function formatTimeMMSS(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function subtitleAccent(p: number): {
  border: string;
  badgeBg: string;
  badgeText: string;
  textColor: string;
} {
  if (p < 0.362) {
    return { border: '#22d3ee', badgeBg: '#22d3ee', badgeText: '#041221', textColor: '#fef08a' };
  }
  if (p < 0.500) {
    return { border: '#fbbf24', badgeBg: '#fbbf24', badgeText: '#1c1208', textColor: '#ffffff' };
  }
  if (p < 0.654) {
    return { border: '#fb7185', badgeBg: '#fb7185', badgeText: '#2b0612', textColor: '#fef08a' };
  }
  if (p < 0.808) {
    return { border: '#f97316', badgeBg: '#f97316', badgeText: '#1c0f06', textColor: '#fef08a' };
  }
  return { border: '#34d399', badgeBg: '#34d399', badgeText: '#042218', textColor: '#fef08a' };
}

interface MouseDnaJourneyProps {
  soundEnabled: boolean;
  narrationEnabled: boolean;
  onToggleNarration: () => void;
  onComplete?: () => void;
}

const CHAPTERS = [
  {
    at: 0,
    label: '1. Fare & Doku',
    desc: 'Bütün halindeki canlı laboratuvar faresi üzerinde gözlem (In Vivo) ve doku kesitine geçiş (0:00).',
  },
  {
    at: 15 / TOTAL_DURATION_SEC,
    label: '2. Hücre & Organeller',
    desc: 'Canlıdan alınan doku içindeki hücre ve çekirdek porlarının dış ortamda incelenmesi (Ex Vivo) (0:15).',
  },
  {
    at: 31 / TOTAL_DURATION_SEC,
    label: '3. Kromozom & DNA',
    desc: 'Kontrollü laboratuvar koşullarında kromozomun çözülüp DNA çift sarmalına açılması (In Vitro) (0:31).',
  },
  {
    at: 47 / TOTAL_DURATION_SEC,
    label: '4. gRNA Taraması',
    desc: 'Bilgisayar simülasyonunda Cas9–gRNA kompleksinin genleri ve PAM dizisini taraması (In Silico) (0:47).',
  },
  {
    at: 65 / TOTAL_DURATION_SEC,
    label: '5. R-Loop & Eşleşme',
    desc: 'Dijital modelde PAM (CGG) doğrulaması ve rehber RNA baz eşleşmesi (In Silico) (1:05).',
  },
  {
    at: 85 / TOTAL_DURATION_SEC,
    label: '6. HNH & RuvC Kesimi',
    desc: 'Laboratuvar hücre kültürü düzeneğinde iki kesici alanın çift zinciri kesmesi (In Vitro) (1:25).',
  },
  {
    at: 105 / TOTAL_DURATION_SEC,
    label: '7. HDR Onarımı',
    desc: 'Deney ortamında DNA şablonuyla onarım (In Vitro) ve bilgisayar destekli hedef dışı tarama (In Silico) (1:45).',
  },
];

const SUBTITLES = [
  {
    start: 0,
    end: 8 / TOTAL_DURATION_SEC,
    stage: 'Aşama 1/7 · Laboratuvar Faresi',
    text: 'Eğitim amaçlı kurgusal bir laboratuvar faresi inceleniyor. Dokudaki bir hedef bölgeye odaklanıyoruz.',
  },
  {
    start: 8 / TOTAL_DURATION_SEC,
    end: 15 / TOTAL_DURATION_SEC,
    stage: 'Aşama 1/7 · Doku Hücreleri',
    text: 'Kılcal damar ve doku hücreleri arasından tek bir hücreye doğru derin yakınlaşma başlıyor.',
  },
  {
    start: 15 / TOTAL_DURATION_SEC,
    end: 24 / TOTAL_DURATION_SEC,
    stage: 'Aşama 2/7 · Hücre İçi Organeller',
    text: 'Çift katlı hücre zarından geçip mitokondri, endoplazmik retikulum ve Golgi aygıtını geride bırakıyoruz.',
  },
  {
    start: 24 / TOTAL_DURATION_SEC,
    end: 31 / TOTAL_DURATION_SEC,
    stage: 'Aşama 2/7 · Çekirdek Porları',
    text: 'Çekirdek zarındaki porlardan içeri girip genetik materyalin korunduğu çekirdeğe ulaşıyoruz.',
  },
  {
    start: 31 / TOTAL_DURATION_SEC,
    end: 38 / TOTAL_DURATION_SEC,
    stage: 'Aşama 3/7 · Kromozom & Kromatin',
    text: 'X biçimli kromozom, histon proteinlerine sarılı kromatin ipliklerine doğru çözülüyor.',
  },
  {
    start: 38 / TOTAL_DURATION_SEC,
    end: 47 / TOTAL_DURATION_SEC,
    stage: 'Aşama 3/7 · DNA Çift Sarmalı',
    text: 'Çözülen iplik, baz çiftlerinin karşılıklı dizildiği DNA çift sarmalı hâlinde karşımıza çıkıyor.',
  },
  {
    start: 47 / TOTAL_DURATION_SEC,
    end: 56 / TOTAL_DURATION_SEC,
    stage: 'Aşama 4/7 · Genlerde Gezinme',
    text: 'Cas9–gRNA kompleksi sağlıklı genler (Gen A, B, C) üzerinde kayarak hedef diziyi tarıyor.',
  },
  {
    start: 56 / TOTAL_DURATION_SEC,
    end: 65 / TOTAL_DURATION_SEC,
    stage: 'Aşama 4/7 · PAM Bölgesi Sinyali',
    text: 'Hatalı genin hemen yanındaki amber renkli PAM (CGG) dizisi algılandı; kompleks yavaşlıyor.',
  },
  {
    start: 65 / TOTAL_DURATION_SEC,
    end: 75 / TOTAL_DURATION_SEC,
    stage: 'Aşama 5/7 · DNA Açılması (R-Loop)',
    text: 'PAM doğrulandı. Cas9 çift sarmalın hidrojen bağlarını ayırarak iki zinciri birbirinden uzaklaştırıyor.',
  },
  {
    start: 75 / TOTAL_DURATION_SEC,
    end: 85 / TOTAL_DURATION_SEC,
    stage: 'Aşama 5/7 · Rehber RNA Eşleşmesi',
    text: 'Turkuaz gRNA, hedef DNA zincirine hidrojen bağlarıyla tam oturarak kırmızı mutasyonu kilitliyor.',
  },
  {
    start: 85 / TOTAL_DURATION_SEC,
    end: 96 / TOTAL_DURATION_SEC,
    stage: 'Aşama 6/7 · HNH & RuvC Makasları',
    text: 'Cas9’un HNH ve RuvC kesici alanları üst ve alt DNA zincirlerini aynı anda hassas biçimde kesiyor.',
  },
  {
    start: 96 / TOTAL_DURATION_SEC,
    end: 105 / TOTAL_DURATION_SEC,
    stage: 'Aşama 6/7 · Çift Zincir Kırığı',
    text: 'Çift zincir kırığı (DSB) oluştu; mutasyonlu kırmızı baz bölgesi zincirden ayrılarak uzaklaştırılıyor.',
  },
  {
    start: 105 / TOTAL_DURATION_SEC,
    end: 114 / TOTAL_DURATION_SEC,
    stage: 'Aşama 7/7 · HDR DNA Şablonu',
    text: 'Homoloji kolları hizalanan yeşil DNA şablonu bölgeye geliyor ve doğru bazı (C–G) taşıyor.',
  },
  {
    start: 114 / TOTAL_DURATION_SEC,
    end: 122 / TOTAL_DURATION_SEC,
    stage: 'Aşama 7/7 · Ligaz & Onarım',
    text: 'Hücrenin onarım enzimleri ve ligaz, fosfat-şeker omurgasını yeniden dikerek kırığı kapatıyor.',
  },
  {
    start: 122 / TOTAL_DURATION_SEC,
    end: 1.01,
    stage: 'Aşama 7/7 · Sağlıklı DNA',
    text: 'Onarım tamamlandı! Gerçek hücrelerde hedef dışı kesim riskine karşı tüm genom kontrol edilmelidir.',
  },
];

// Complementary base-pair definitions for zoomed-in sequence (target index 4..9, mutant at 6, PAM 10..12)
const TOP_SEQ = ['G', 'A', 'T', 'C', 'A', 'T', 'G', 'C', 'T', 'A', 'C', 'G', 'G', 'T'];
const BOT_SEQ = ['C', 'T', 'A', 'G', 'T', 'A', 'C', 'G', 'A', 'T', 'G', 'C', 'C', 'A'];
const GRNA_SEQ: Record<number, string> = { 4: 'U', 5: 'A', 6: 'C', 7: 'G', 8: 'A', 9: 'U' };
const BONDS: Record<string, number> = { A: 2, T: 2, U: 2, G: 3, C: 3 };

function baseColor(b: string): string {
  switch (b) {
    case 'A':
      return '#0284c7'; // sky/blue
    case 'T':
    case 'U':
      return '#7c3aed'; // violet
    case 'G':
      return '#059669'; // emerald
    case 'C':
      return '#d97706'; // amber
    default:
      return '#475569';
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function seg(progress: number, start: number, end: number): number {
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  return (progress - start) / (end - start);
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// Compute phospholipid bead positions along a circle perimeter
const LIPID_POINTS = Array.from({ length: 44 }).map((_, i) => {
  const angle = (i / 44) * Math.PI * 2;
  return {
    ox: 400 + Math.cos(angle) * 140,
    oy: 170 + Math.sin(angle) * 140,
    ix: 400 + Math.cos(angle) * 128,
    iy: 170 + Math.sin(angle) * 128,
  };
});

// Compute nuclear pore gap positions
const NUCLEAR_PORES = Array.from({ length: 14 }).map((_, i) => {
  const angle = (i / 14) * Math.PI * 2 + 0.12;
  return {
    x: 400 + Math.cos(angle) * 68,
    y: 170 + Math.sin(angle) * 68,
  };
});

// Compute nucleosome / histone bead positions for Scene 3 uncoiling
const HISTONES = Array.from({ length: 7 }).map((_, i) => ({
  baseX: 190 + i * 70,
  baseY: 168 + Math.sin(i * 1.1) * 26,
}));

// Long DNA helix gene markers for Scene 4 pan
const PAN_GENES = [
  { x: 60, w: 120, name: 'Gen A', sub: 'Sağlıklı', color: '#0284c7' },
  { x: 255, w: 135, name: 'Gen B', sub: 'Sağlıklı', color: '#4f46e5' },
  { x: 470, w: 130, name: 'Gen C', sub: 'Sağlıklı', color: '#0d9488' },
  { x: 685, w: 130, name: 'Gen D', sub: 'Sağlıklı', color: '#2563eb' },
  { x: 925, w: 185, name: 'HASTALIKLI GEN', sub: 'Mutasyonlu Hedef', color: '#e11d48', isBad: true },
  { x: 1122, w: 68, name: 'PAM', sub: 'CGG', color: '#d97706', isPam: true },
];

export function MouseDnaJourney({
  soundEnabled,
  onComplete,
}: MouseDnaJourneyProps) {
  const [progress, setProgress] = useState(0); // 0..1
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [voiceOn, setVoiceOn] = useState(true);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [showTranscript, setShowTranscript] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cutSoundPlayedRef = useRef(false);
  const donePlayedRef = useRef(false);
  const lastTsRef = useRef<number | null>(null);

  const audioMuted = !voiceOn || !soundEnabled;

  // Keep audio volume/mute/speed synced
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 1;
    audio.muted = audioMuted;
    audio.playbackRate = speed;
  }, [audioMuted, speed]);

  // Sync play/pause with the MP3 narration track
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      const targetTime = Math.min(TOTAL_DURATION_SEC - 0.05, Math.max(0, progress * TOTAL_DURATION_SEC));
      if (Math.abs(audio.currentTime - targetTime) > 0.35) {
        audio.currentTime = targetTime;
      }
      audio.playbackRate = speed;
      audio.muted = audioMuted;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setAutoplayBlocked(false);
          })
          .catch(() => {
            setAutoplayBlocked(true);
          });
      }
    } else {
      audio.pause();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  // Master timeline loop: locked to audio.currentTime when playing, with smooth RAF fallback
  useEffect(() => {
    if (!playing) {
      lastTsRef.current = null;
      return;
    }

    let rafId = 0;
    const step = (ts: number) => {
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min((ts - lastTsRef.current) / 1000, 0.05);
      lastTsRef.current = ts;

      const audio = audioRef.current;
      if (audio && !audio.paused && !audio.ended) {
        const dur = audio.duration && isFinite(audio.duration) ? audio.duration : TOTAL_DURATION_SEC;
        setProgress(Math.min(1, audio.currentTime / dur));
      } else {
        setProgress((prev) => Math.min(1, prev + (dt * speed) / TOTAL_DURATION_SEC));
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speed]);

  // Trigger SFX cues, completion callback, and auto-pause at end
  useEffect(() => {
    if (progress >= 0.715 && !cutSoundPlayedRef.current) {
      cutSoundPlayedRef.current = true;
      playCutSound(soundEnabled);
    }
    if (progress >= 0.942 && !donePlayedRef.current) {
      donePlayedRef.current = true;
      playCorrectSound(soundEnabled);
      onComplete?.();
    }
    if (progress >= 1 && playing) {
      setPlaying(false);
    }
  }, [progress, playing, soundEnabled, onComplete]);

  const seekAndPlay = (nextProgress: number, startPlaying = true) => {
    unlockAudio();
    const clamped = Math.max(0, Math.min(1, nextProgress));
    if (clamped < 0.71) cutSoundPlayedRef.current = false;
    if (clamped < 0.94) donePlayedRef.current = false;
    setProgress(clamped);

    const audio = audioRef.current;
    if (audio) {
      const dur = audio.duration && isFinite(audio.duration) ? audio.duration : TOTAL_DURATION_SEC;
      audio.currentTime = clamped * dur;
      audio.playbackRate = speed;
      audio.muted = audioMuted;
      if (startPlaying) {
        audio
          .play()
          .then(() => setAutoplayBlocked(false))
          .catch(() => setAutoplayBlocked(true));
      }
    }
    if (startPlaying) setPlaying(true);
  };

  const handleRestart = () => {
    seekAndPlay(0, true);
  };

  const handleScrub = (val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    if (clamped < 0.71) cutSoundPlayedRef.current = false;
    if (clamped < 0.94) donePlayedRef.current = false;
    setProgress(clamped);
    const audio = audioRef.current;
    if (audio) {
      const dur = audio.duration && isFinite(audio.duration) ? audio.duration : TOTAL_DURATION_SEC;
      audio.currentTime = clamped * dur;
    }
  };

  let currentChapter = CHAPTERS[0];
  for (const ch of CHAPTERS) {
    if (progress >= ch.at) currentChapter = ch;
  }

  const handleVoiceToggle = () => {
    unlockAudio();
    const nextVoice = !voiceOn;
    setVoiceOn(nextVoice);
    const audio = audioRef.current;
    if (audio) {
      audio.muted = !nextVoice || !soundEnabled;
      if (nextVoice && playing) {
        const dur = audio.duration && isFinite(audio.duration) ? audio.duration : TOTAL_DURATION_SEC;
        if (Math.abs(audio.currentTime - progress * dur) > 0.35) {
          audio.currentTime = progress * dur;
        }
        audio
          .play()
          .then(() => setAutoplayBlocked(false))
          .catch(() => setAutoplayBlocked(true));
      }
    }
  };

  const activeSubtitle =
    SUBTITLES.find((s) => progress >= s.start && progress < s.end) ??
    SUBTITLES[SUBTITLES.length - 1];

  // ============== SCENE OPACITIES & CAMERA TIMELINES (Synced to 130s Audio) ==============
  // Scene 1: Mouse -> Tissue (00:00 .. 00:15 -> 0.000 .. 0.135)
  const s1Opacity = progress < 0.105 ? 1 : 1 - easeInOut(seg(progress, 0.105, 0.138));
  const s1Scale = lerp(1, 3.6, easeInOut(seg(progress, 0.025, 0.135)));
  const tissueZoom = easeInOut(seg(progress, 0.055, 0.112));

  // Scene 2: Cell Organelles -> Nuclear Pore -> Chromosome (00:15 .. 00:31 -> 0.105 .. 0.260)
  const s2Opacity =
    progress < 0.105
      ? 0
      : progress < 0.228
      ? easeInOut(seg(progress, 0.105, 0.135))
      : 1 - easeInOut(seg(progress, 0.228, 0.260));
  const s2Scale = lerp(0.58, 3.5, easeInOut(seg(progress, 0.105, 0.258)));

  // Scene 3: Chromosome -> Histone/Chromatin -> Twisting Double Helix (00:31 .. 00:47 -> 0.228 .. 0.382)
  const s3Opacity =
    progress < 0.228
      ? 0
      : progress < 0.352
      ? easeInOut(seg(progress, 0.228, 0.258))
      : 1 - easeInOut(seg(progress, 0.352, 0.382));
  const uncoilT = easeInOut(seg(progress, 0.245, 0.358));

  // Scene 4: Long DNA Double Helix Horizontal Pan & PAM signal (00:47 .. 01:05 -> 0.352 .. 0.520)
  const s4Opacity =
    progress < 0.352
      ? 0
      : progress < 0.490
      ? easeInOut(seg(progress, 0.352, 0.382))
      : 1 - easeInOut(seg(progress, 0.490, 0.520));
  const dnaPanX = lerp(90, -680, easeInOut(seg(progress, 0.365, 0.488)));
  const panPhase = progress * 140;

  // Scene 5–7: Zoomed Nucleotide-Level R-loop, Cas9, HNH/RuvC Cut, HDR Repair (01:05 .. 02:10 -> 0.490 .. 1.000)
  const s5Opacity = progress < 0.490 ? 0 : easeInOut(seg(progress, 0.490, 0.520));
  const bubbleOpen = easeInOut(seg(progress, 0.515, 0.575)) * (1 - easeInOut(seg(progress, 0.905, 0.945)));
  const grnaBindT = easeInOut(seg(progress, 0.577, 0.635)) * (1 - easeInOut(seg(progress, 0.760, 0.798)));
  const pamVerified = progress >= 0.500 && progress < 0.935;
  const cas9DockT = easeInOut(seg(progress, 0.495, 0.540)) * (1 - easeInOut(seg(progress, 0.905, 0.945)));

  // Cutting (01:25 .. 01:45 -> 0.654 .. 0.795)
  const scissorOpacity =
    progress < 0.654 ? 0 : progress < 0.750 ? easeInOut(seg(progress, 0.654, 0.680)) : 1 - seg(progress, 0.750, 0.785);
  const snipPhase = seg(progress, 0.675, 0.742);
  const bladeAngle = snipPhase < 0.5 ? lerp(28, 2, snipPhase * 2) : lerp(2, 16, (snipPhase - 0.5) * 2);
  const isSevered = progress >= 0.715 && progress < 0.895;
  const breakGap = isSevered ? lerp(0, 14, easeInOut(seg(progress, 0.715, 0.755))) * (1 - easeInOut(seg(progress, 0.865, 0.895))) : 0;
  const flashT = progress >= 0.714 && progress <= 0.768 ? 1 - seg(progress, 0.714, 0.768) : 0;

  // Mutant base drifting out (01:36 .. 01:45 -> 0.742 .. 0.808)
  const badBaseDropY = lerp(0, 76, easeInOut(seg(progress, 0.742, 0.805)));
  const badBaseOpacity = progress < 0.742 ? 1 : progress < 0.808 ? 1 - seg(progress, 0.742, 0.805) : 0;

  // HDR template sliding up & Ligase sealing (01:45 .. 02:02 -> 0.808 .. 0.938)
  const hdrAppear = easeInOut(seg(progress, 0.808, 0.840));
  const hdrSlideY = lerp(74, 0, easeInOut(seg(progress, 0.812, 0.874)));
  const hdrIntegrated = progress >= 0.878;
  const ligaseSpark = progress >= 0.875 && progress <= 0.935 ? Math.sin(seg(progress, 0.875, 0.935) * Math.PI) : 0;

  // Base layout constants for zoomed view (Scene 5–7)
  const startX = 112;
  const stepX = 44;
  const cutIndex = 6; // Mutant base pair sits at index 6 (G-C -> repaired C-G)
  const cutX = startX + 7.5 * stepX;

  return (
    <div className="space-y-4 animate-fade-in-up">
      <audio ref={audioRef} src={NARRATION_AUDIO_SRC} preload="auto" />

      {/* Compact scientific disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100 leading-relaxed">
        <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
        <p>
          Bu animasyon, CRISPR-Cas9’un hücre içi aşamalarını (organeller, kromatin, PAM tanıma, HNH/RuvC çift zincir kesimi ve HDR onarımı) göstermek için hazırlanmış kurgusal bir eğitim modelidir.
        </p>
      </div>

      {/* Cinema viewport */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1b33] overflow-hidden">
        <div className="relative aspect-[16/9] sm:aspect-[21/10] w-full bg-[#050d1c] overflow-hidden">
          <svg
            viewBox="0 0 800 380"
            className="w-full h-full block"
            role="img"
            aria-label="Fareden doku hücresine, organellere, kromatine, DNA çift sarmalına ve HDR onarımına detaylı CRISPR-Cas9 animasyonu"
          >
            <defs>
              <radialGradient id="deepSpaceBg" cx="50%" cy="46%" r="68%">
                <stop offset="0%" stopColor="#122d55" />
                <stop offset="55%" stopColor="#091933" />
                <stop offset="100%" stopColor="#040a16" />
              </radialGradient>
              <linearGradient id="mouseBodyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="58%" stopColor="#dbe4f0" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>
              <linearGradient id="mouseBellyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.55" />
              </linearGradient>
              <radialGradient id="cellCytoGrad" cx="46%" cy="42%" r="58%">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.28" />
                <stop offset="70%" stopColor="#0369a1" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#0284c7" stopOpacity="0.34" />
              </radialGradient>
              <radialGradient id="nucShellGrad" cx="42%" cy="38%" r="60%">
                <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.46" />
                <stop offset="65%" stopColor="#5b21b6" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#2e1065" stopOpacity="0.72" />
              </radialGradient>
              <linearGradient id="cas9ShellGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.48" />
                <stop offset="50%" stopColor="#6366f1" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#4c1d95" stopOpacity="0.52" />
              </linearGradient>
              <linearGradient id="scanBeamGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            <rect width="800" height="380" fill="url(#deepSpaceBg)" />

            {/* Subtle depth bokeh particles */}
            {[
              [62, 58, 2.2], [148, 250, 1.5], [278, 42, 1.8], [435, 290, 2.1],
              [568, 62, 1.7], [692, 232, 2.3], [748, 86, 1.6], [220, 180, 1.4],
              [612, 146, 1.5], [344, 210, 1.2],
            ].map(([cx, cy, r], i) => (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={r}
                fill={i % 3 === 0 ? '#a78bfa' : '#7dd3fc'}
                fillOpacity="0.28"
                className="svg-pulse"
                style={{ animationDelay: `${i * 0.28}s` }}
              />
            ))}

            {/* ===================== SCENE 1: MOUSE & TISSUE ===================== */}
            {s1Opacity > 0.01 && (
              <g opacity={s1Opacity} transform={`translate(400 170) scale(${s1Scale}) translate(-400 -170)`}>
                {/* Subtle lab surface reflection */}
                <line x1="90" y1="252" x2="710" y2="252" stroke="#1e3a5f" strokeWidth="2" />
                <ellipse cx="404" cy="252" rx="158" ry="15" fill="#020617" fillOpacity="0.55" />

                {/* Detailed Laboratory Mouse */}
                <g transform="translate(264, 134)">
                  {/* Curled tail with soft highlight */}
                  <path
                    d="M42 84 C -24 88, -56 44, -24 14 C -8 -1, 10 8, 2 22"
                    stroke="#fda4af"
                    strokeOpacity="0.72"
                    strokeWidth="8"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <path
                    d="M42 82 C -24 86, -54 42, -23 13"
                    stroke="#e2e8f0"
                    strokeOpacity="0.45"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                  />
                  {/* Back paw */}
                  <ellipse cx="82" cy="112" rx="22" ry="8" fill="#cbd5e1" />
                  <ellipse cx="88" cy="114" rx="12" ry="4" fill="#fda4af" fillOpacity="0.6" />
                  {/* Main body with breathing pulse */}
                  <g className="svg-pulse">
                    <path
                      d="M36 86 C 34 38, 104 20, 162 42 C 184 50, 202 68, 198 92 C 194 114, 130 120, 74 112 C 48 108, 36 98, 36 86 Z"
                      fill="url(#mouseBodyGrad)"
                    />
                    <path
                      d="M64 102 C 92 114, 148 112, 178 96 C 154 90, 98 86, 64 102 Z"
                      fill="url(#mouseBellyGrad)"
                    />
                  </g>
                  {/* Front paw */}
                  <ellipse cx="182" cy="113" rx="17" ry="7" fill="#cbd5e1" />
                  <ellipse cx="192" cy="114" rx="8" ry="3.5" fill="#fda4af" fillOpacity="0.65" />
                  {/* Back ear */}
                  <circle cx="204" cy="28" r="19" fill="#cbd5e1" />
                  <circle cx="204" cy="28" r="12" fill="#fda4af" fillOpacity="0.7" />
                  {/* Head */}
                  <path
                    d="M174 52 C 190 30, 232 34, 256 62 C 242 84, 198 92, 176 76 Z"
                    fill="url(#mouseBodyGrad)"
                  />
                  {/* Front ear with fine vessel line */}
                  <circle cx="188" cy="34" r="21" fill="#e2e8f0" />
                  <circle cx="188" cy="34" r="13.5" fill="#fda4af" fillOpacity="0.82" />
                  <path d="M188 42 C 186 35, 191 29, 194 25" stroke="#be123c" strokeOpacity="0.35" strokeWidth="1" fill="none" />
                  {/* Eye with realistic glint */}
                  <circle cx="222" cy="54" r="5.5" fill="#0f172a" />
                  <circle cx="224" cy="52" r="2" fill="#ffffff" />
                  <circle cx="220" cy="56" r="0.9" fill="#93c5fd" />
                  {/* Nose & whiskers */}
                  <ellipse cx="255" cy="63" rx="5.5" ry="4.5" fill="#fb7185" />
                  <g stroke="#cbd5e1" strokeWidth="1.2" strokeOpacity="0.8">
                    <line x1="250" y1="67" x2="278" y2="61" />
                    <line x1="250" y1="70" x2="280" y2="71" />
                    <line x1="248" y1="73" x2="274" y2="81" />
                  </g>

                  {/* Target optical microscope zoom reticle on flank */}
                  <g transform="translate(136, 70)">
                    <circle r={lerp(22, 34, tissueZoom)} fill="#22d3ee" fillOpacity="0.14" stroke="#38bdf8" strokeWidth="2" className="svg-pulse" />
                    <line x1="-26" y1="0" x2="-12" y2="0" stroke="#67e8f9" strokeWidth="1.5" />
                    <line x1="12" y1="0" x2="26" y2="0" stroke="#67e8f9" strokeWidth="1.5" />
                    <line x1="0" y1="-26" x2="0" y2="-12" stroke="#67e8f9" strokeWidth="1.5" />
                    <line x1="0" y1="12" x2="0" y2="26" stroke="#67e8f9" strokeWidth="1.5" />

                    {/* Tissue cell cluster emerging inside reticle */}
                    <g opacity={tissueZoom}>
                      <circle r="24" fill="#0c2648" stroke="#38bdf8" strokeWidth="2" />
                      {/* Capillary line */}
                      <path d="M-20 8 Q 0 -4, 20 6" stroke="#e11d48" strokeOpacity="0.65" strokeWidth="2.5" fill="none" />
                      {[
                        [-9, -7, 7.5], [7, -9, 7], [-11, 8, 6.5], [8, 9, 7.5], [0, 0, 8],
                      ].map(([cx, cy, rr], idx) => (
                        <g key={idx}>
                          <circle cx={cx} cy={cy} r={rr} fill={idx === 4 ? '#0ea5e9' : '#0369a1'} fillOpacity="0.68" stroke="#bae6fd" strokeWidth="0.9" />
                          <circle cx={cx} cy={cy} r={rr * 0.36} fill={idx === 4 ? '#a78bfa' : '#6366f1'} />
                        </g>
                      ))}
                    </g>
                  </g>
                </g>

                {/* Crisp header label */}
                <text x="400" y="54" textAnchor="middle" fill="#e0f2fe" fontSize="18" fontWeight="700">
                  Kurgusal Laboratuvar Faresi → Doku Hücresi
                </text>
              </g>
            )}

            {/* ===================== SCENE 2: CELL ORGANELLES & NUCLEAR PORES ===================== */}
            {s2Opacity > 0.01 && (
              <g opacity={s2Opacity} transform={`translate(400 170) scale(${s2Scale}) translate(-400 -170)`}>
                {/* Cytoplasm body */}
                <circle cx="400" cy="170" r="134" fill="url(#cellCytoGrad)" />
                {/* Phospholipid bilayer dots */}
                {LIPID_POINTS.map((p, i) => (
                  <g key={i}>
                    <line x1={p.ox} y1={p.oy} x2={p.ix} y2={p.iy} stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1.2" />
                    <circle cx={p.ox} cy={p.oy} r="2.6" fill="#7dd3fc" />
                    <circle cx={p.ix} cy={p.iy} r="2.2" fill="#0284c7" />
                  </g>
                ))}

                {/* Rough Endoplasmic Reticulum folds around nucleus */}
                <path
                  d="M320 144 C 304 166, 308 198, 330 218 M311 136 C 292 164, 296 208, 326 232 M476 130 C 498 156, 496 196, 474 218"
                  stroke="#38bdf8"
                  strokeOpacity="0.55"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Tiny ribosomes on ER */}
                {[
                  [314, 150], [307, 178], [316, 208], [488, 156], [486, 188],
                ].map(([rx, ry], i) => (
                  <circle key={i} cx={rx} cy={ry} r="2.3" fill="#fde68a" />
                ))}

                {/* Mitochondria 1 (with inner cristae) */}
                <g transform="translate(306, 98) rotate(-28)">
                  <ellipse rx="24" ry="11" fill="#b45309" stroke="#fbbf24" strokeWidth="1.8" />
                  <path d="M-16 0 C -12 -6, -8 6, -4 0 C 0 -6, 4 6, 8 0 C 12 -6, 15 4, 17 0" stroke="#fef3c7" strokeWidth="1.5" fill="none" />
                </g>

                {/* Mitochondria 2 */}
                <g transform="translate(496, 232) rotate(26)">
                  <ellipse rx="22" ry="10" fill="#b45309" stroke="#fbbf24" strokeWidth="1.8" />
                  <path d="M-14 0 C -10 -5, -6 5, -2 0 C 2 -5, 6 5, 10 0 C 13 -5, 15 3, 16 0" stroke="#fef3c7" strokeWidth="1.4" fill="none" />
                </g>

                {/* Golgi apparatus stacks */}
                <g transform="translate(490, 102) rotate(24)" stroke="#2dd4bf" strokeWidth="3.5" strokeLinecap="round" fill="none">
                  <path d="M-16 -6 Q 0 -13, 16 -6" />
                  <path d="M-20 1 Q 0 -6, 20 1" />
                  <path d="M-15 8 Q 0 2, 15 8" />
                  <circle cx="22" cy="-2" r="2.8" fill="#5eead4" stroke="none" />
                </g>

                {/* Double-layered nucleus envelope with glowing nuclear pores */}
                <circle cx="400" cy="170" r="68" fill="url(#nucShellGrad)" stroke="#a78bfa" strokeWidth="4.5" />
                <circle cx="400" cy="170" r="61" fill="none" stroke="#c4b5fd" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="6 6" />
                {NUCLEAR_PORES.map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r="3.2" fill="#0f172a" stroke="#ddd6fe" strokeWidth="1.3" />
                ))}

                {/* Chromosomes inside nucleus */}
                <g transform="translate(384, 158) rotate(-18)" className="svg-bob">
                  <path d="M-12 -20 L12 20 M12 -20 L-12 20" stroke="#ddd6fe" strokeWidth="8.5" strokeLinecap="round" />
                  <circle r="4.5" fill="#f43f5e" className="svg-pulse" />
                </g>
                <g transform="translate(420, 186) rotate(24)" opacity="0.65">
                  <path d="M-9 -15 L9 15 M9 -15 L-9 15" stroke="#a78bfa" strokeWidth="6.5" strokeLinecap="round" />
                </g>

                {/* Clean callout labels */}
                <g fontSize="11.5" fontWeight="600" fill="#e0f2fe">
                  <text x="234" y="96" textAnchor="end" fill="#fde68a">Mitokondri</text>
                  <line x1="238" y1="92" x2="280" y2="96" stroke="#fbbf24" strokeOpacity="0.6" strokeWidth="1.2" />

                  <text x="562" y="96" textAnchor="start" fill="#5eead4">Golgi</text>
                  <line x1="558" y1="93" x2="516" y2="100" stroke="#2dd4bf" strokeOpacity="0.6" strokeWidth="1.2" />

                  <text x="564" y="172" textAnchor="start" fill="#bae6fd">Hücre Zarı</text>
                  <line x1="560" y1="168" x2="540" y2="168" stroke="#38bdf8" strokeOpacity="0.65" strokeWidth="1.2" />

                  <text x="238" y="220" textAnchor="end" fill="#ddd6fe">Çekirdek Poru</text>
                  <line x1="242" y1="216" x2="340" y2="196" stroke="#a78bfa" strokeOpacity="0.65" strokeWidth="1.2" />
                </g>
              </g>
            )}

            {/* ===================== SCENE 3: CHROMOSOME -> HISTONES -> DNA ===================== */}
            {s3Opacity > 0.01 && (
              <g opacity={s3Opacity}>
                {/* Step label top */}
                <text x="400" y="42" textAnchor="middle" fill="#ddd6fe" fontSize="16" fontWeight="700">
                  Kromozom → Histon / Kromatin → DNA Çift Sarmalı
                </text>

                {/* Left: condensed X chromosome shrinking slightly as thread pulls out */}
                <g transform={`translate(${lerp(240, 128, uncoilT)}, 168) scale(${lerp(1.45, 0.78, uncoilT)})`}>
                  <path d="M-24 -52 L24 52 M24 -52 L-24 52" stroke="#c4b5fd" strokeWidth="18" strokeLinecap="round" />
                  <path d="M-24 -52 L24 52 M24 -52 L-24 52" stroke="#ede9fe" strokeWidth="4" strokeOpacity="0.5" strokeLinecap="round" />
                  <circle r="9" fill="#f43f5e" className="svg-pulse" />
                </g>

                {/* Histone nucleosome beads unwinding */}
                <g opacity={1 - seg(uncoilT, 0.78, 1)}>
                  {HISTONES.map((h, i) => {
                    const spread = seg(uncoilT, i * 0.07, 0.85);
                    const cx = lerp(180 + i * 24, h.baseX, spread);
                    const cy = lerp(168, h.baseY, spread);
                    return (
                      <g key={i} opacity={spread}>
                        <circle cx={cx} cy={cy} r="14" fill="#6366f1" fillOpacity="0.55" stroke="#a78bfa" strokeWidth="2" />
                        <path
                          d={`M ${cx - 17} ${cy - 4} Q ${cx} ${cy - 18}, ${cx + 17} ${cy - 4} M ${cx - 17} ${cy + 5} Q ${cx} ${cy + 18}, ${cx + 17} ${cy + 5}`}
                          stroke="#38bdf8"
                          strokeWidth="3"
                          fill="none"
                        />
                      </g>
                    );
                  })}
                  <text x="415" y="238" textAnchor="middle" fill="#a5b4fc" fontSize="12" fontWeight="600" opacity={seg(uncoilT, 0.2, 0.7)}>
                    Histon Proteinleri (Nükleozom)
                  </text>
                </g>

                {/* Smoothly forming double helix across the screen */}
                <g opacity={seg(uncoilT, 0.35, 0.92)}>
                  {Array.from({ length: 34 }).map((_, i) => {
                    const x = 150 + i * 18;
                    const wave = Math.sin(i * 0.42 + uncoilT * 4) * 32;
                    const y1 = 168 + wave;
                    const y2 = 168 - wave;
                    const isMid = i >= 18 && i <= 22;
                    return (
                      <g key={i}>
                        <line
                          x1={x}
                          y1={y1}
                          x2={x}
                          y2={y2}
                          stroke={isMid ? '#f43f5e' : '#38bdf8'}
                          strokeOpacity="0.72"
                          strokeWidth={isMid ? 4 : 2.6}
                        />
                        <circle cx={x} cy={y1} r="4.5" fill={isMid ? '#fb7185' : '#22d3ee'} />
                        <circle cx={x} cy={y2} r="4.5" fill={isMid ? '#fda4af' : '#a78bfa'} />
                      </g>
                    );
                  })}
                </g>
              </g>
            )}

            {/* ===================== SCENE 4: LONG 3D DOUBLE HELIX PAN & gRNA SCAN ===================== */}
            {s4Opacity > 0.01 && (
              <g opacity={s4Opacity}>
                {/* Compact base legend top-right */}
                <g transform="translate(592, 22)">
                  <rect width="190" height="28" rx="9" fill="#081529" fillOpacity="0.88" stroke="#334155" />
                  {[
                    ['A', '#0284c7', 16],
                    ['T', '#7c3aed', 54],
                    ['G', '#059669', 92],
                    ['C', '#d97706', 130],
                  ].map(([lbl, col, ox]) => (
                    <g key={lbl as string} transform={`translate(${ox}, 14)`}>
                      <circle r="6" fill={col as string} />
                      <text x="12" y="4" fill="#e2e8f0" fontSize="10.5" fontWeight="700" fontFamily="monospace">
                        {lbl}
                      </text>
                    </g>
                  ))}
                  <text x="166" y="18" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontWeight="700">
                    PAM
                  </text>
                </g>

                {/* Scrolling double helix world */}
                <g transform={`translate(${dnaPanX}, 0)`}>
                  {/* Helical base rungs */}
                  {Array.from({ length: 68 }).map((_, i) => {
                    const x = -80 + i * 20;
                    const wave = Math.sin(i * 0.36 + panPhase * 0.14) * 34;
                    const y1 = 186 + wave;
                    const y2 = 186 - wave;
                    const inBad = x >= 925 && x <= 1110;
                    const inPam = x >= 1122 && x <= 1190;
                    const stroke = inPam ? '#f59e0b' : inBad ? '#f43f5e' : i % 2 === 0 ? '#0ea5e9' : '#6366f1';
                    return (
                      <g key={i}>
                        <line x1={x} y1={y1} x2={x} y2={y2} stroke={stroke} strokeOpacity={inBad || inPam ? 0.95 : 0.65} strokeWidth={inBad ? 4.2 : 2.8} />
                        <circle cx={x} cy={y1} r={inBad ? 5 : 4} fill={inPam ? '#fbbf24' : inBad ? '#fb7185' : '#22d3ee'} />
                        <circle cx={x} cy={y2} r={inBad ? 5 : 4} fill={inPam ? '#f59e0b' : inBad ? '#fda4af' : '#a78bfa'} />
                      </g>
                    );
                  })}

                  {/* Gene indicator banners above helix */}
                  {PAN_GENES.map((g) => (
                    <g key={g.name}>
                      <rect
                        x={g.x}
                        y="112"
                        width={g.w}
                        height="38"
                        rx="10"
                        fill={g.color}
                        fillOpacity={g.isBad || g.isPam ? 0.92 : 0.72}
                        stroke={g.isBad ? '#fda4af' : g.isPam ? '#fde68a' : '#bae6fd'}
                        strokeOpacity={g.isBad || g.isPam ? 0.95 : 0.4}
                        strokeWidth={g.isBad || g.isPam ? 2 : 1.2}
                        className={g.isBad ? 'svg-pulse' : ''}
                      />
                      <text x={g.x + g.w / 2} y="129" textAnchor="middle" fill="#fff" fontSize={g.isBad ? 12 : 11.5} fontWeight="700">
                        {g.name}
                      </text>
                      <text x={g.x + g.w / 2} y="143" textAnchor="middle" fill="#e0f2fe" fontSize="9.5" fontFamily="monospace">
                        {g.sub}
                      </text>
                    </g>
                  ))}
                </g>

                {/* Cas9–gRNA Ribonucleoprotein complex hovering & scanning */}
                <g transform="translate(340, 86)">
                  {/* Scanning amber beam */}
                  <polygon points="-14,18 14,18 52,148 -52,148" fill="url(#scanBeamGrad)" />
                  {/* Bi-lobed Cas9 protein */}
                  <ellipse cx="-16" cy="0" rx="46" ry="26" fill="url(#cas9ShellGrad)" stroke="#c4b5fd" strokeWidth="2" />
                  <ellipse cx="22" cy="4" rx="42" ry="22" fill="url(#cas9ShellGrad)" stroke="#a78bfa" strokeWidth="2" />
                  {/* Inner glowing gRNA ribbon */}
                  <path d="M-38 2 Q -8 -12, 22 4 T 42 -2" stroke="#5eead4" strokeWidth="4" fill="none" strokeLinecap="round" />
                  <text x="2" y="4" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="700">
                    Cas9 + gRNA
                  </text>
                </g>
              </g>
            )}

            {/* ===================== SCENE 5–7: HIGH-DETAIL NUCLEOTIDE R-LOOP, CUT & HDR ===================== */}
            {s5Opacity > 0.01 && (
              <g opacity={s5Opacity}>
                {/* Strand direction indicators & compact legend */}
                <g fontSize="11" fontWeight="700" fontFamily="monospace" fill="#94a3b8">
                  <text x="42" y="128">5&apos;</text>
                  <text x="752" y="128">3&apos;</text>
                  <text x="42" y="218">3&apos;</text>
                  <text x="752" y="218">5&apos;</text>
                </g>

                {/* Compact Base Legend top-right */}
                <g transform="translate(592, 18)">
                  <rect width="188" height="26" rx="8" fill="#081529" fillOpacity="0.88" stroke="#334155" />
                  {[
                    ['A', '#0284c7', 16],
                    ['T', '#7c3aed', 54],
                    ['G', '#059669', 92],
                    ['C', '#d97706', 130],
                  ].map(([lbl, col, ox]) => (
                    <g key={lbl as string} transform={`translate(${ox}, 13)`}>
                      <circle r="5.5" fill={col as string} />
                      <text x="11" y="3.5" fill="#e2e8f0" fontSize="10" fontWeight="700" fontFamily="monospace">
                        {lbl}
                      </text>
                    </g>
                  ))}
                  <text x="166" y="16.5" textAnchor="middle" fill="#5eead4" fontSize="9.5" fontWeight="700">
                    gRNA
                  </text>
                </g>

                {/* Translucent Cas9 Bi-lobed Complex enveloping target zone */}
                {cas9DockT > 0.01 && (
                  <g opacity={cas9DockT}>
                    <rect
                      x={startX + 3.4 * stepX}
                      y={58}
                      width={9.2 * stepX}
                      height={210}
                      rx="56"
                      fill="url(#cas9ShellGrad)"
                      stroke="#a78bfa"
                      strokeWidth="2.5"
                    />
                    <text x={startX + 8 * stepX} y={76} textAnchor="middle" fill="#ede9fe" fontSize="12" fontWeight="700">
                      Cas9 Proteini (Moleküler Makas)
                    </text>

                    {/* Catalytic domain badges during cut phase */}
                    {progress >= 0.67 && progress < 0.82 && (
                      <>
                        <g transform={`translate(${cutX}, 94)`}>
                          <rect x="-46" y="-11" width="92" height="20" rx="6" fill="#4c1d95" stroke="#c4b5fd" strokeWidth="1.2" />
                          <text y="3" textAnchor="middle" fill="#ede9fe" fontSize="9.5" fontWeight="700">
                            HNH Alanı (Üst)
                          </text>
                        </g>
                        <g transform={`translate(${cutX}, 250)`}>
                          <rect x="-48" y="-10" width="96" height="20" rx="6" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1.2" />
                          <text y="4" textAnchor="middle" fill="#dbeafe" fontSize="9.5" fontWeight="700">
                            RuvC Alanı (Alt)
                          </text>
                        </g>
                      </>
                    )}
                  </g>
                )}

                {/* PAM highlight frame */}
                <rect
                  x={startX + 10 * stepX - 18}
                  y={104}
                  width={3 * stepX - 8}
                  height={132}
                  rx="10"
                  fill="#f59e0b"
                  fillOpacity={pamVerified ? 0.22 : 0.1}
                  stroke="#fbbf24"
                  strokeWidth={pamVerified ? 2.2 : 1.2}
                />
                <text x={startX + 11 * stepX} y={96} textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">
                  {pamVerified ? 'PAM: CGG ✓' : 'PAM: CGG'}
                </text>

                {/* Sugar-phosphate backbone rails (with double-strand cut gap around cutX) */}
                {!isSevered ? (
                  <>
                    <path
                      d={`M 74 124 L ${startX + 3.2 * stepX} 124 Q ${startX + 6.8 * stepX} ${124 - bubbleOpen * 26} ${startX + 10.2 * stepX} 124 L 732 124`}
                      stroke={hdrIntegrated ? '#34d399' : '#38bdf8'}
                      strokeWidth="6.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d={`M 74 214 L ${startX + 3.2 * stepX} 214 Q ${startX + 6.8 * stepX} ${214 + bubbleOpen * 26} ${startX + 10.2 * stepX} 214 L 732 214`}
                      stroke={hdrIntegrated ? '#34d399' : '#818cf8'}
                      strokeWidth="6.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </>
                ) : (
                  <>
                    {/* Left severed halves */}
                    <line x1="74" y1="124" x2={cutX - 16 - breakGap} y2={124 - bubbleOpen * 16} stroke="#38bdf8" strokeWidth="6.5" strokeLinecap="round" />
                    <line x1="74" y1="214" x2={cutX - 16 - breakGap} y2={214 + bubbleOpen * 16} stroke="#818cf8" strokeWidth="6.5" strokeLinecap="round" />
                    {/* Right severed halves */}
                    <line x1={cutX + 16 + breakGap} y1={124 - bubbleOpen * 16} x2="732" y2="124" stroke="#38bdf8" strokeWidth="6.5" strokeLinecap="round" />
                    <line x1={cutX + 16 + breakGap} y1={214 + bubbleOpen * 16} x2="732" y2="214" stroke="#818cf8" strokeWidth="6.5" strokeLinecap="round" />
                  </>
                )}

                {/* Individual complementary nucleotides & hydrogen bonds */}
                {TOP_SEQ.map((topBase, i) => {
                  const isTarget = i >= 4 && i <= 9;
                  const isMutant = i === cutIndex;
                  const isPam = i >= 10 && i <= 12;
                  const shiftX = isSevered ? (i >= 8 ? breakGap * 0.6 : i <= 5 ? -breakGap * 0.6 : 0) : 0;
                  const x = startX + i * stepX + shiftX;

                  // Smooth bubble arch for target indices 4..9
                  const arch = isTarget ? Math.sin(((i - 3.5) / 6.5) * Math.PI) * bubbleOpen * 22 : 0;
                  const yTop = 124 - arch;
                  const yBot = 214 + arch;

                  const effectiveTop = isMutant && hdrIntegrated ? 'C' : topBase;
                  const effectiveBot = isMutant && hdrIntegrated ? 'G' : BOT_SEQ[i];
                  const showMutantPiece = isMutant && !hdrIntegrated;
                  const dropY = showMutantPiece ? badBaseDropY : 0;
                  const opacityMut = showMutantPiece ? badBaseOpacity : 1;

                  const topFill =
                    isMutant && hdrIntegrated
                      ? '#059669'
                      : isMutant
                      ? '#e11d48'
                      : isPam
                      ? '#d97706'
                      : baseColor(effectiveTop);
                  const botFill =
                    isMutant && hdrIntegrated
                      ? '#047857'
                      : isMutant
                      ? '#be123c'
                      : isPam
                      ? '#b45309'
                      : baseColor(effectiveBot);
                  const bondCount = BONDS[effectiveTop] ?? 2;

                  return (
                    <g key={i} opacity={isMutant ? opacityMut : 1} transform={isMutant && !hdrIntegrated ? `translate(0, ${dropY})` : undefined}>
                      {/* Hydrogen bonds between strands (hidden when bubble opens!) */}
                      {(!isTarget || bubbleOpen < 0.25) && !(isMutant && isSevered) && (
                        <g opacity={isTarget ? 1 - bubbleOpen * 4 : 0.72}>
                          {Array.from({ length: bondCount }).map((_, bi) => {
                            const offset = (bi - (bondCount - 1) / 2) * 5;
                            return (
                              <line
                                key={bi}
                                x1={x + offset}
                                y1={yTop + 17}
                                x2={x + offset}
                                y2={yBot - 17}
                                stroke={isMutant ? '#fda4af' : '#94a3b8'}
                                strokeWidth="1.6"
                                strokeDasharray="3 3"
                              />
                            );
                          })}
                        </g>
                      )}

                      {/* Top nucleotide block */}
                      <rect
                        x={x - 14}
                        y={yTop - 15}
                        width="28"
                        height="30"
                        rx="7"
                        fill={topFill}
                        stroke={isMutant ? (hdrIntegrated ? '#6ee7b7' : '#fda4af') : '#0f172a'}
                        strokeWidth={isMutant ? 2.4 : 1.2}
                        className={isMutant && !isSevered && !hdrIntegrated ? 'svg-pulse' : ''}
                      />
                      <text x={x} y={yTop + 5} textAnchor="middle" fill="#fff" fontSize="13" fontFamily="monospace" fontWeight="700">
                        {effectiveTop}
                      </text>

                      {/* Bottom nucleotide block */}
                      <rect
                        x={x - 14}
                        y={yBot - 15}
                        width="28"
                        height="30"
                        rx="7"
                        fill={botFill}
                        stroke={isMutant ? (hdrIntegrated ? '#6ee7b7' : '#fda4af') : '#0f172a'}
                        strokeWidth={isMutant ? 2.4 : 1.2}
                      />
                      <text x={x} y={yBot + 5} textAnchor="middle" fill="#fff" fontSize="13" fontFamily="monospace" fontWeight="700">
                        {effectiveBot}
                      </text>

                      {/* Small mutant callout arrow */}
                      {isMutant && !hdrIntegrated && progress < 0.72 && (
                        <g transform={`translate(${x}, ${yTop - 32})`}>
                          <rect x="-36" y="-12" width="72" height="19" rx="6" fill="#881337" stroke="#fb7185" strokeWidth="1.2" />
                          <text y="1.5" textAnchor="middle" fill="#ffe4e6" fontSize="9.5" fontWeight="700">
                            Mutasyon!
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* Turquoise Guide RNA (gRNA) strand binding inside the R-loop bubble */}
                {grnaBindT > 0.01 && (
                  <g opacity={grnaBindT}>
                    <line
                      x1={startX + 4 * stepX - 16}
                      y1={169}
                      x2={startX + 9 * stepX + 16}
                      y2={169}
                      stroke="#14b8a6"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    {Object.entries(GRNA_SEQ).map(([idxStr, rnaBase]) => {
                      const i = Number(idxStr);
                      const x = startX + i * stepX;
                      return (
                        <g key={i}>
                          <line x1={x} y1={142} x2={x} y2={156} stroke="#5eead4" strokeWidth="1.6" strokeDasharray="2 2" />
                          <rect x={x - 12} y={156} width="24" height="26" rx="6" fill="#0f766e" stroke="#5eead4" strokeWidth="1.6" />
                          <text x={x} y={173} textAnchor="middle" fill="#f0fdfa" fontSize="11.5" fontFamily="monospace" fontWeight="700">
                            {rnaBase}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                )}

                {/* Dual animated scissor blades cutting TOP & BOTTOM strands (HNH + RuvC) */}
                {scissorOpacity > 0.01 && (
                  <g opacity={scissorOpacity}>
                    {[124 - bubbleOpen * 16, 214 + bubbleOpen * 16].map((sy, si) => (
                      <g key={si} transform={`translate(${cutX - 24}, ${sy})`}>
                        <g transform={`rotate(${-bladeAngle})`}>
                          <path d="M0 0 L42 -6 L45 -1 L0 5 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
                          <circle cx="-13" cy="-9" r="7.5" fill="none" stroke={si === 0 ? '#a78bfa' : '#38bdf8'} strokeWidth="3.5" />
                        </g>
                        <g transform={`rotate(${bladeAngle})`}>
                          <path d="M0 0 L42 6 L45 1 L0 -5 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
                          <circle cx="-13" cy="9" r="7.5" fill="none" stroke="#22d3ee" strokeWidth="3.5" />
                        </g>
                        <circle cx="0" cy="0" r="3.2" fill="#f59e0b" />
                      </g>
                    ))}
                  </g>
                )}

                {/* Electric cut flash burst across both strands */}
                {flashT > 0.01 && (
                  <g opacity={flashT}>
                    <line x1={cutX} y1={84} x2={cutX} y2={252} stroke="#fde047" strokeWidth="4" />
                    <circle cx={cutX} cy={124} r={lerp(8, 52, 1 - flashT)} fill="#f43f5e" fillOpacity="0.32" />
                    <circle cx={cutX} cy={214} r={lerp(8, 52, 1 - flashT)} fill="#f43f5e" fillOpacity="0.32" />
                  </g>
                )}

                {/* HDR Donor DNA Template sliding up with homology arms */}
                {hdrAppear > 0.01 && !hdrIntegrated && (
                  <g opacity={hdrAppear} transform={`translate(0, ${hdrSlideY})`}>
                    <rect
                      x={startX + 4 * stepX - 18}
                      y={216}
                      width={5 * stepX + 36}
                      height="42"
                      rx="10"
                      fill="#065f46"
                      fillOpacity="0.92"
                      stroke="#34d399"
                      strokeWidth="2"
                    />
                    {/* Homology dashes */}
                    {[4, 5, 7, 8].map((hi) => (
                      <line
                        key={hi}
                        x1={startX + hi * stepX}
                        y1={194}
                        x2={startX + hi * stepX}
                        y2={216}
                        stroke="#34d399"
                        strokeWidth="1.8"
                        className="svg-dash-flow"
                      />
                    ))}
                    <text x={startX + 6.5 * stepX} y="241" textAnchor="middle" fill="#ecfdf5" fontSize="11.5" fontWeight="700">
                      HDR Şablonu · Sağlam Baz Çifti (C–G)
                    </text>
                  </g>
                )}

                {/* DNA Ligase glow sealing the cut */}
                {ligaseSpark > 0.01 && (
                  <g opacity={ligaseSpark}>
                    <circle cx={startX + cutIndex * stepX} cy={124} r="22" fill="#34d399" fillOpacity="0.4" />
                    <circle cx={startX + cutIndex * stepX} cy={214} r="22" fill="#34d399" fillOpacity="0.4" />
                    <text x={startX + cutIndex * stepX} y={76} textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="700">
                      Ligaz Onarımı...
                    </text>
                  </g>
                )}

                {/* Final healed confirmation & off-target genome check */}
                {hdrIntegrated && (
                  <g className="animate-fade-in-up" transform="translate(400, 266)">
                    <rect x="-188" y="-20" width="376" height="40" rx="12" fill="#065f46" stroke="#34d399" strokeWidth="2" />
                    <text y="4" textAnchor="middle" fill="#ecfdf5" fontSize="12.5" fontWeight="700">
                      {progress >= 0.938
                        ? 'Hedef Dışı Kesim Kontrolü Yapılıyor · Sağlıklı DNA (C–G) ✓'
                        : 'Hatalı baz çifti onarıldı · Sağlıklı DNA dizisi (C–G) ✓'}
                    </text>
                  </g>
                )}
              </g>
            )}
          </svg>

          {/* High-contrast synchronized on-screen subtitle overlay */}
          {showSubtitles && (() => {
            const acc = subtitleAccent(progress);
            return (
              <div
                aria-live="polite"
                className="pointer-events-none absolute inset-x-3 bottom-2.5 sm:inset-x-6 sm:bottom-3.5 flex justify-center"
              >
                <div
                  key={activeSubtitle.stage}
                  className="max-w-2xl rounded-xl px-4 py-2.5 sm:px-5 sm:py-3 text-center animate-fade-in-up"
                  style={{
                    backgroundColor: 'rgba(2, 6, 18, 0.96)',
                    border: `2px solid ${acc.border}`,
                    boxShadow: `0 10px 30px rgba(0, 0, 0, 0.85), 0 0 18px ${acc.border}38`,
                  }}
                >
                  <span
                    className="inline-block rounded-md px-2.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide"
                    style={{
                      backgroundColor: acc.badgeBg,
                      color: acc.badgeText,
                    }}
                  >
                    {activeSubtitle.stage}
                  </span>
                  <p
                    className="mt-1.5 text-xs sm:text-sm md:text-[15px] font-bold leading-snug"
                    style={{ color: acc.textColor }}
                  >
                    {activeSubtitle.text}
                  </p>
                </div>
              </div>
            );
          })()}

          {/* Smooth progress hairline */}
          <div className="absolute inset-x-0 bottom-0 h-1 bg-slate-800/70">
            <div
              className="h-full bg-cyan-400 transition-[width] duration-75"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
        </div>

        {/* Scrubber & playback bar */}
        <div className="border-t border-slate-800 bg-[#081529] px-4 py-4 sm:px-6 space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-slate-400 tabular-nums w-11">
              {formatTimeMMSS(progress * TOTAL_DURATION_SEC)}
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.001}
              value={progress}
              onChange={(e) => handleScrub(parseFloat(e.target.value))}
              aria-label="Animasyon ilerleme çubuğu"
              className="flex-1 accent-cyan-400 cursor-pointer h-2"
            />
            <span className="text-xs font-mono text-slate-400 tabular-nums w-11 text-right">
              {formatTimeMMSS(TOTAL_DURATION_SEC)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  if (progress >= 1) handleRestart();
                  else setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-xs sm:text-sm font-semibold text-[#061021] hover:bg-cyan-300 min-h-[42px]"
              >
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{playing ? 'Durdur' : progress >= 1 ? 'Tekrar İzle' : 'Oynat'}</span>
              </button>

              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:border-cyan-400/60 min-h-[42px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Baştan Al</span>
              </button>

              {autoplayBlocked && voiceOn && soundEnabled && (
                <button
                  type="button"
                  onClick={() => seekAndPlay(progress, true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs sm:text-sm font-bold text-[#1f1304] hover:bg-amber-300 min-h-[42px]"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Anlatım Sesini Başlat</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setShowSubtitles((v) => !v)}
                aria-pressed={showSubtitles}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold transition-colors min-h-[38px] ${
                  showSubtitles
                    ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-700 bg-[#0e213d] text-slate-300 hover:text-white'
                }`}
              >
                <Subtitles className="w-4 h-4" />
                <span>{showSubtitles ? 'Altyazı Açık' : 'Altyazı Kapalı'}</span>
              </button>

              <button
                type="button"
                onClick={handleVoiceToggle}
                aria-pressed={voiceOn && soundEnabled}
                title="Türkçe sesli anlatımı aç / kapat"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold transition-colors min-h-[38px] ${
                  voiceOn && soundEnabled
                    ? 'border-violet-400 bg-violet-500/25 text-violet-100'
                    : 'border-slate-700 bg-[#0e213d] text-slate-200 hover:border-violet-400/70'
                }`}
              >
                {voiceOn && soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-violet-300" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
                <span>{voiceOn && soundEnabled ? 'Sesli Anlatım Açık' : 'Sesli Anlatım Kapalı'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                aria-pressed={showTranscript}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold transition-colors min-h-[38px] ${
                  showTranscript
                    ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 bg-[#0e213d] text-slate-300 hover:text-white'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Transkript</span>
              </button>

              <div className="flex items-center gap-1">
                <span className="text-slate-400 mr-0.5">Hız:</span>
                {[0.5, 0.75, 1, 1.5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpeed(s)}
                    className={`rounded-md px-2 py-1.5 font-semibold tabular-nums border ${
                      speed === s
                        ? 'bg-cyan-400 text-[#061021] border-cyan-300'
                        : 'bg-[#0e213d] text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active chapter caption */}
          <div className="flex items-start gap-2.5 pt-2 border-t border-slate-800/80">
            {progress >= 0.808 ? (
              <Sparkles className="w-4 h-4 text-emerald-300 shrink-0 mt-1" />
            ) : (
              <Scissors className="w-4 h-4 text-cyan-300 shrink-0 mt-1" />
            )}
            <div>
              <div className="text-sm font-bold text-white">{currentChapter.label}</div>
              <p className="text-xs sm:text-sm text-slate-300">{currentChapter.desc}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 7 Quick chapter jump buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {CHAPTERS.map((ch) => {
          const isCurr = currentChapter.label === ch.label;
          return (
            <button
              key={ch.label}
              type="button"
              onClick={() => seekAndPlay(ch.at + 0.002, true)}
              className={`rounded-xl border px-2.5 py-2.5 text-left text-xs font-medium transition-colors min-h-[44px] ${
                isCurr
                  ? 'border-cyan-400 bg-cyan-500/20 text-white'
                  : 'border-slate-800 bg-[#0b1b33] text-slate-300 hover:border-slate-600'
              }`}
            >
              {ch.label}
            </button>
          );
        })}
      </div>

      {/* Interactive full narration transcript panel */}
      {showTranscript && (
        <section
          aria-label="Kesintisiz yolculuk anlatım transkripti"
          className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-300" />
              <h3 className="text-base font-bold text-white">Kesintisiz Yolculuk Transkripti</h3>
            </div>
            <span className="text-xs text-slate-400">
              İstediğin satıra tıklayarak animasyonda doğrudan o saniyeye gidebilirsin.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {SUBTITLES.map((item) => {
              const isActive = activeSubtitle.stage === item.stage;
              const acc = subtitleAccent(item.start + 0.005);
              const tStart = Math.round(item.start * TOTAL_DURATION_SEC);
              const tEnd = Math.min(TOTAL_DURATION_SEC, Math.round(item.end * TOTAL_DURATION_SEC));
              return (
                <button
                  key={item.stage}
                  type="button"
                  onClick={() => seekAndPlay(item.start + 0.002, true)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-colors space-y-1.5 ${
                    isActive
                      ? 'bg-[#0e2240] border-2'
                      : 'border-slate-800 bg-[#081529] hover:border-slate-600'
                  }`}
                  style={isActive ? { borderColor: acc.border } : undefined}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-bold text-white">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: acc.badgeBg }}
                      />
                      <span>{item.stage}</span>
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      {formatTimeMMSS(tStart)} – {formatTimeMMSS(tEnd)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {item.text}
                  </p>
                  {isActive && (
                    <div className="text-[10px] font-bold uppercase tracking-wide" style={{ color: acc.border }}>
                      Şu an oynatılıyor
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
