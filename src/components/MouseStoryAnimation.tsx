import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Volume2,
  VolumeX,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ClipboardCheck,
  ArrowRight,
  FileText,
  Film,
  Layers,
  Subtitles,
} from 'lucide-react';
import {
  MOUSE_STORY_DISCLAIMER,
  MOUSE_STORY_QUIZ,
  MOUSE_STORY_STAGES,
} from '../data/storyData';
import { MouseDnaJourney } from './MouseDnaJourney';
import { CellToDnaZoomMap } from './CellToDnaZoomMap';
import {
  playClickSound,
  playCorrectSound,
  playCutSound,
  playWrongSound,
  stopNarration,
  unlockAudio,
} from '../utils/audio';

interface MouseStoryAnimationProps {
  mode: 'animation' | 'story';
  soundEnabled: boolean;
  narrationEnabled: boolean;
  onToggleNarration: () => void;
  onStageReached: (stageIndex: number) => void;
  onQuizCompleted: (correctCount: number, totalCount: number, pointsEarned: number) => void;
  onGoToGames: () => void;
}

const STAGES_AUDIO_SRC = '/assets/aistudio/3_928c5eec.mp3';

// Exact start/end timestamps (seconds) for each of the 7 stages in 3_928c5eec.mp3
const STAGE_AUDIO_SEGMENTS: Array<{ start: number; end: number }> = [
  { start: 0.0, end: 17.85 },
  { start: 18.0, end: 33.72 },
  { start: 33.82, end: 52.42 },
  { start: 52.52, end: 67.32 },
  { start: 67.42, end: 84.22 },
  { start: 84.32, end: 107.28 },
  { start: 107.38, end: 126.35 },
];

const STAGE_SUBTITLES: Array<[string, string]> = [
  [
    'Kurgusal bir laboratuvar faresinin dokusuna ve hücrelerine doğru yakınlaşıyoruz.',
    'Hücrenin çekirdeğinde kromozomlar ve yaşamın şifresini taşıyan DNA sarmalı yer alır.',
  ],
  [
    'DNA açıldığında kırmızı ile işaretlenen varsayımsal hedef gen bölgesi öne çıkar.',
    'Bu bölgedeki bir yazım hatası (mutasyon), üretilen proteinin çalışmasını etkileyebilir.',
  ],
  [
    'Turkuaz renkli rehber RNA (gRNA), hedef DNA dizisine tamamlayıcı olarak yaklaşır.',
    'Anahtar–kilit uyumu gibi baz eşleşmesi kurarak doğru adresi güvenle bulur.',
  ],
  [
    'Moleküler makas olan Cas9 proteini, rehber RNA ile birleşip tek bir kompleks oluşturur.',
    'Bu ikili kompleks DNA boyunca ilerleyerek hedef kesim bölgesine konumlanır.',
  ],
  [
    'Cas9 önce hedef genin hemen yanındaki PAM (CGG) onay dizisini kontrol eder.',
    'Doğrulama tamamlanınca DNA’nın her iki zinciri birden kesilerek çift zincir kırığı oluşur.',
  ],
  [
    'Hücrenin kendi tamir sistemi kesik DNA’yı NHEJ veya HDR yoluyla onarmaya başlar.',
    'NHEJ hızlıdır ama küçük iz bırakabilir; HDR uygun şablonla kontrollü düzeltme sağlar.',
  ],
  [
    'Düzenleme öncesi ve sonrası diziler karşılaştırıldığında hedef bölgenin değiştiği görülür.',
    'Gerçek hücrelerde gen düzenleme her zaman %100 başarılı olmaz; hedef dışı riskler izlenmelidir.',
  ],
];

export function MouseStoryAnimation({
  mode,
  soundEnabled,
  narrationEnabled,
  onToggleNarration,
  onStageReached,
  onQuizCompleted,
  onGoToGames,
}: MouseStoryAnimationProps) {
  const [stage, setStage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [repairMode, setRepairMode] = useState<'nhej' | 'hdr'>('hdr');
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [showTranscript, setShowTranscript] = useState(true);
  const [viewTab, setViewTab] = useState<'journey' | 'stages'>('journey');
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [stageProgress, setStageProgress] = useState(0); // 0..1 within active stage
  const [stageVoiceOn, setStageVoiceOn] = useState(true);
  const [stageAutoplayBlocked, setStageAutoplayBlocked] = useState(false);
  const stageAudioRef = useRef<HTMLAudioElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);

  const currentStage = MOUSE_STORY_STAGES[stage];

  const subtitleCues = STAGE_SUBTITLES[stage] ?? [currentStage.subtitle, currentStage.keyTakeaway];
  const activeCueIndex = stageProgress >= 0.45 ? 1 : 0;
  const activeSubtitleText = subtitleCues[activeCueIndex];

  const handleJourneyComplete = useCallback(() => {
    onStageReached(6);
  }, [onStageReached]);

  const playStageSegment = useCallback(
    (stageIdx: number, restartSegment = true) => {
      const audio = stageAudioRef.current;
      if (!audio) return;
      const bounds = STAGE_AUDIO_SEGMENTS[stageIdx] ?? STAGE_AUDIO_SEGMENTS[0];
      const needSeek =
        restartSegment || audio.currentTime < bounds.start || audio.currentTime >= bounds.end - 0.15;
      if (needSeek) {
        if (audio.readyState >= 1) {
          audio.currentTime = bounds.start;
          pendingSeekRef.current = null;
        } else {
          pendingSeekRef.current = bounds.start;
        }
      }
      audio.volume = 1;
      audio.muted = !stageVoiceOn || !soundEnabled;
      if (stageVoiceOn && soundEnabled) {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => setStageAutoplayBlocked(false))
            .catch(() => setStageAutoplayBlocked(true));
        }
      } else {
        audio.pause();
      }
    },
    [stageVoiceOn, soundEnabled]
  );

  const switchViewTab = (next: 'journey' | 'stages') => {
    unlockAudio();
    playClickSound(soundEnabled);
    setShowQuiz(false);
    if (next === 'journey') {
      setIsPlaying(false);
      setStageProgress(0);
      stageAudioRef.current?.pause();
      stopNarration();
    } else {
      setStageProgress(0);
      playStageSegment(stage, true);
    }
    setViewTab(next);
  };

  // Track max reached stage & SFX cue on cut stage
  useEffect(() => {
    if (mode !== 'animation' || viewTab !== 'stages') return;
    onStageReached(stage);
    if (stage === 4 && !showQuiz) {
      playCutSound(soundEnabled);
    }
  }, [mode, stage, showQuiz, viewTab, onStageReached, soundEnabled]);

  // Keep audio volume & mute synced; pause immediately if leaving stages tab or opening quiz
  useEffect(() => {
    const audio = stageAudioRef.current;
    if (!audio) return;
    audio.volume = 1;
    audio.muted = !stageVoiceOn || !soundEnabled;
    if (audio.muted || mode !== 'animation' || viewTab !== 'stages' || showQuiz) {
      audio.pause();
    }
  }, [stageVoiceOn, soundEnabled, mode, viewTab, showQuiz]);

  useEffect(() => {
    const audio = stageAudioRef.current;
    return () => {
      audio?.pause();
      stopNarration();
    };
  }, []);

  const handleStageNarrationToggle = () => {
    unlockAudio();
    const willEnable = !stageVoiceOn;
    setStageVoiceOn(willEnable);
    const audio = stageAudioRef.current;
    if (audio) {
      audio.muted = !willEnable || !soundEnabled;
      if (willEnable && soundEnabled) {
        const bounds = STAGE_AUDIO_SEGMENTS[stage] ?? STAGE_AUDIO_SEGMENTS[0];
        if (audio.currentTime < bounds.start || audio.currentTime >= bounds.end - 0.15) {
          audio.currentTime = bounds.start;
        }
        audio
          .play()
          .then(() => setStageAutoplayBlocked(false))
          .catch(() => setStageAutoplayBlocked(true));
      } else {
        audio.pause();
      }
    }
  };

  // Synchronized timeline loop for both autoplay (all 7 stages) and single-stage audio listening
  useEffect(() => {
    if (mode !== 'animation' || showQuiz || viewTab !== 'stages') return;

    let rafId = 0;
    const bounds = STAGE_AUDIO_SEGMENTS[stage] ?? STAGE_AUDIO_SEGMENTS[0];
    const segDurMs = Math.max(1000, (bounds.end - bounds.start) * 1000);
    const startMs = performance.now() - (isPlaying ? stageProgress * segDurMs : 0);

    const tick = (now: number) => {
      const audio = stageAudioRef.current;
      const audioActive = Boolean(audio && !audio.paused && !audio.ended);

      if (isPlaying) {
        if (audioActive && audio) {
          const pct = Math.max(0, Math.min(1, (audio.currentTime - bounds.start) / (bounds.end - bounds.start)));
          setStageProgress(pct);
          if (audio.currentTime >= bounds.end - 0.05) {
            if (stage < MOUSE_STORY_STAGES.length - 1) {
              const nextIdx = stage + 1;
              audio.currentTime = STAGE_AUDIO_SEGMENTS[nextIdx].start;
              setStageProgress(0);
              setStage(nextIdx);
            } else {
              audio.pause();
              setIsPlaying(false);
              setStageProgress(1);
            }
            return;
          }
        } else {
          const pct = Math.min(1, (now - startMs) / segDurMs);
          setStageProgress(pct);
          if (pct >= 1) {
            if (stage < MOUSE_STORY_STAGES.length - 1) {
              const nextIdx = stage + 1;
              if (audio) audio.currentTime = STAGE_AUDIO_SEGMENTS[nextIdx].start;
              setStageProgress(0);
              setStage(nextIdx);
            } else {
              setIsPlaying(false);
              setStageProgress(1);
            }
            return;
          }
        }
      } else if (audioActive && audio) {
        const pct = Math.max(0, Math.min(1, (audio.currentTime - bounds.start) / (bounds.end - bounds.start)));
        setStageProgress(pct);
        if (audio.currentTime >= bounds.end - 0.05) {
          audio.pause();
          audio.currentTime = bounds.end;
          setStageProgress(1);
          return;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, stage, showQuiz, viewTab, mode, stageVoiceOn, soundEnabled]);

  const goStage = (idx: number) => {
    unlockAudio();
    playClickSound(soundEnabled);
    const nextIdx = Math.max(0, Math.min(MOUSE_STORY_STAGES.length - 1, idx));
    setShowQuiz(false);
    setViewTab('stages');
    setStageProgress(0);
    setStage(nextIdx);
    playStageSegment(nextIdx, true);
  };

  const handleTogglePlay = () => {
    unlockAudio();
    playClickSound(soundEnabled);
    if (showQuiz) {
      setShowQuiz(false);
      setStage(0);
      setStageProgress(0);
      setIsPlaying(true);
      playStageSegment(0, true);
      return;
    }
    if (isPlaying) {
      setIsPlaying(false);
      stageAudioRef.current?.pause();
      return;
    }
    if (stage === MOUSE_STORY_STAGES.length - 1 && stageProgress >= 0.98) {
      setStage(0);
      setStageProgress(0);
      setIsPlaying(true);
      playStageSegment(0, true);
      return;
    }
    const shouldRestartSeg = stageProgress >= 0.98;
    if (shouldRestartSeg) setStageProgress(0);
    setIsPlaying(true);
    playStageSegment(stage, shouldRestartSeg);
  };

  const handleReplay = () => {
    unlockAudio();
    playClickSound(soundEnabled);
    setShowQuiz(false);
    setStage(0);
    setStageProgress(0);
    setIsPlaying(true);
    playStageSegment(0, true);
  };

  const startMiniQuiz = () => {
    playClickSound(soundEnabled);
    setIsPlaying(false);
    stageAudioRef.current?.pause();
    stopNarration();
    setShowQuiz(true);
    setQuizIndex(0);
    setSelectedOpt(null);
    setQuizCorrect(0);
    setQuizFinished(false);
  };

  const handleAnswerMiniQuiz = (idx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    const q = MOUSE_STORY_QUIZ[quizIndex];
    if (idx === q.correctIndex) {
      playCorrectSound(soundEnabled);
      setQuizCorrect((c) => c + 1);
    } else {
      playWrongSound(soundEnabled);
    }
  };

  const handleNextQuizQuestion = () => {
    playClickSound(soundEnabled);
    if (quizIndex < MOUSE_STORY_QUIZ.length - 1) {
      setQuizIndex((i) => i + 1);
      setSelectedOpt(null);
    } else {
      setQuizFinished(true);
      const pts = quizCorrect * 10;
      onQuizCompleted(quizCorrect, MOUSE_STORY_QUIZ.length, pts);
    }
  };

  const renderStageVisual = () => {
    // Stage 0: Lab mouse -> tissue & cell organelles -> nucleus pores -> chromosome -> DNA
    if (stage === 0) {
      return (
        <svg
          viewBox="0 0 800 380"
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full block overflow-hidden"
          role="img"
          aria-label="Fare hücresi, organeller, çekirdek ve DNA yakınlaşma"
        >
          <defs>
            <linearGradient id="labBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#07152b" />
              <stop offset="100%" stopColor="#0f2544" />
            </linearGradient>
            <radialGradient id="cellGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.30" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.06" />
            </radialGradient>
            <linearGradient id="mouseFur" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>
          <rect width="800" height="380" rx="16" fill="url(#labBg)" />

          {/* Left panel: Lab mouse */}
          <rect x="28" y="26" width="236" height="252" rx="18" fill="#0b1f3b" stroke="#334155" strokeWidth="1.5" />
          <text x="146" y="54" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontWeight="700">
            Kurgusal Laboratuvar Faresi
          </text>
          <line x1="48" y1="242" x2="244" y2="242" stroke="#1e3a5f" strokeWidth="2" />

          {/* Outer transform separated from inner CSS animation class */}
          <g transform="translate(80, 120)">
            <g className="animate-float-gentle">
              {/* Tail */}
              <path d="M18 68 C -16 66, -24 34, -4 16" stroke="#fda4af" strokeWidth="4.5" fill="none" strokeLinecap="round" />
              {/* Body */}
              <ellipse cx="64" cy="58" rx="46" ry="26" fill="url(#mouseFur)" />
              {/* Head */}
              <ellipse cx="108" cy="52" rx="22" ry="16" fill="#f1f5f9" />
              {/* Ears */}
              <circle cx="95" cy="34" r="10.5" fill="#cbd5e1" />
              <circle cx="95" cy="34" r="6.5" fill="#fda4af" />
              <circle cx="110" cy="35" r="9" fill="#cbd5e1" />
              <circle cx="110" cy="35" r="5.5" fill="#fda4af" />
              {/* Eye, Nose & Whiskers */}
              <circle cx="118" cy="48" r="2.8" fill="#0f172a" />
              <circle cx="119" cy="47" r="1" fill="#ffffff" />
              <circle cx="130" cy="54" r="3" fill="#fb7185" />
              <line x1="128" y1="56" x2="144" y2="52" stroke="#cbd5e1" strokeWidth="1" />
              <line x1="128" y1="58" x2="145" y2="60" stroke="#cbd5e1" strokeWidth="1" />
              {/* Paws */}
              <ellipse cx="44" cy="82" rx="9" ry="4" fill="#cbd5e1" />
              <ellipse cx="86" cy="82" rx="9" ry="4" fill="#cbd5e1" />
              {/* Highlighted zoom target on flank */}
              <circle cx="64" cy="56" r="14" fill="#f43f5e" fillOpacity="0.22" stroke="#fb7185" strokeWidth="2" className="svg-pulse" />
              <circle cx="64" cy="56" r="4" fill="#ffffff" />
            </g>
          </g>
          <text x="146" y="264" textAnchor="middle" fill="#94a3b8" fontSize="11">
            Doku örneği · Ölçek ~10 cm
          </text>

          {/* Zoom connector arrow 1 */}
          <path d="M266 154 C 294 154, 294 154, 320 154" stroke="#22d3ee" strokeWidth="2.5" fill="none" className="svg-dash-flow" />

          {/* Center: Eukaryotic Cell + Mitochondria + Golgi + Nucleus + Chromosome */}
          <g transform="translate(416, 154)">
            <circle r="90" fill="url(#cellGlow)" stroke="#38bdf8" strokeWidth="2.5" className="svg-pulse" />
            <text y="-68" textAnchor="middle" fill="#bae6fd" fontSize="12.5" fontWeight="700">Ökaryot Hücre</text>

            {/* Mitochondrion */}
            <g transform="translate(-52, -32) rotate(-25)">
              <ellipse rx="15" ry="7" fill="#b45309" stroke="#fbbf24" strokeWidth="1.4" />
              <path d="M-10 0 L-5 -3 L0 3 L5 -3 L10 0" stroke="#fef3c7" strokeWidth="1.2" fill="none" />
            </g>
            {/* Golgi stacks */}
            <g transform="translate(52, 34) rotate(20)" stroke="#2dd4bf" strokeWidth="2.4" strokeLinecap="round" fill="none">
              <path d="M-10 -4 Q0 -8, 10 -4" />
              <path d="M-12 1 Q0 -3, 12 1" />
              <path d="M-9 6 Q0 2, 9 6" />
            </g>

            {/* Nucleus with pores */}
            <circle r="44" fill="#1e1b4b" fillOpacity="0.9" stroke="#a78bfa" strokeWidth="2.4" />
            <circle r="39" fill="none" stroke="#c4b5fd" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="5 5" />
            <text y="-23" textAnchor="middle" fill="#ddd6fe" fontSize="10.5" fontWeight="700">Çekirdek</text>

            {/* X-shaped chromosome inside nucleus (transform separated from svg-bob) */}
            <g transform="translate(0, 8)">
              <g className="svg-bob">
                <path d="M-11 -16 L11 16 M11 -16 L-11 16" stroke="#c4b5fd" strokeWidth="6.5" strokeLinecap="round" />
                <circle cx="0" cy="0" r="4" fill="#f43f5e" className="svg-pulse" />
              </g>
            </g>
            <text y="110" textAnchor="middle" fill="#94a3b8" fontSize="11">
              Organeller ve Çekirdek Porları
            </text>
          </g>

          {/* Zoom connector arrow 2 */}
          <path d="M510 154 L552 154" stroke="#a78bfa" strokeWidth="2.5" fill="none" className="svg-dash-flow" />

          {/* Right panel: Magnified DNA Helix */}
          <g transform="translate(664, 152)">
            <rect x="-106" y="-124" width="212" height="248" rx="16" fill="#0b1f3b" stroke="#334155" strokeWidth="1.5" />
            <text y="-96" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="700">DNA Çift Sarmalı</text>
            <g transform="translate(0, -68)">
              {Array.from({ length: 10 }).map((_, i) => {
                const y = i * 15;
                const x1 = Math.sin(i * 0.65) * 34;
                const x2 = -x1;
                const isTarget = i >= 4 && i <= 6;
                return (
                  <g key={i} className="svg-pulse" style={{ animationDelay: `${i * 0.16}s` }}>
                    <line
                      x1={x1}
                      y1={y}
                      x2={x2}
                      y2={y}
                      stroke={isTarget ? '#f43f5e' : '#38bdf8'}
                      strokeWidth={isTarget ? 5 : 3}
                      strokeLinecap="round"
                    />
                    <circle cx={x1} cy={y} r="4.5" fill="#22d3ee" />
                    <circle cx={x2} cy={y} r="4.5" fill="#a78bfa" />
                  </g>
                );
              })}
            </g>
            <rect x="-86" y="84" width="172" height="24" rx="7" fill="#881337" fillOpacity="0.65" stroke="#fb7185" strokeWidth="1" />
            <text y="100" textAnchor="middle" fill="#ffe4e6" fontSize="11" fontWeight="700">
              Kırmızı: Hedef Gen Bölgesi
            </text>
          </g>
        </svg>
      );
    }

    // Shared DNA Sequence array for Stages 1-6
    const topBases = ['G', 'C', 'T', 'A', 'T', 'G', 'G', 'C', 'T', 'A', 'C', 'G', 'G', 'A', 'T', 'C'];
    const botBases = ['C', 'G', 'A', 'T', 'A', 'C', 'C', 'G', 'A', 'T', 'G', 'C', 'C', 'T', 'A', 'G'];
    // Target gene indices: 4..9, PAM indices: 10..12 (CGG)
    const startX = 112;
    const stepX = 38;

    if (stage === 6) {
      const afterTop =
        repairMode === 'hdr'
          ? ['G', 'C', 'T', 'A', 'T', 'G', 'C', 'C', 'T', 'A', 'C', 'G', 'G', 'A', 'T', 'C']
          : ['G', 'C', 'T', 'A', 'T', '—', '—', 'C', 'T', 'A', 'C', 'G', 'G', 'A', 'T', 'C'];

      return (
        <svg
          viewBox="0 0 800 380"
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full block overflow-hidden"
          role="img"
          aria-label="Düzenleme öncesi ve sonrası DNA karşılaştırması"
        >
          <rect width="800" height="380" rx="16" fill="#08162b" />

          {/* Before box */}
          <rect x="44" y="18" width="712" height="108" rx="14" fill="#0e2240" stroke="#f43f5e" strokeOpacity="0.65" strokeWidth="1.5" />
          <text x="68" y="42" fill="#fda4af" fontSize="13" fontWeight="700">
            ÖNCE: Kurgusal Hastalıklı Gen Bölgesi (Kırmızı)
          </text>
          <text x="734" y="42" textAnchor="end" fill="#fcd34d" fontSize="11.5" fontWeight="700">
            PAM: CGG
          </text>
          {topBases.map((b, i) => {
            const x = 76 + i * 41;
            const isTarget = i >= 4 && i <= 9;
            const isPam = i >= 10 && i <= 12;
            return (
              <g key={`pre-${i}`} className={isTarget ? 'svg-pulse' : ''} style={isTarget ? { animationDelay: `${i * 0.1}s` } : undefined}>
                <rect
                  x={x - 14}
                  y="54"
                  width="28"
                  height="28"
                  rx="6"
                  fill={isTarget ? '#e11d48' : isPam ? '#d97706' : '#1e3a5f'}
                />
                <text x={x} y="73" textAnchor="middle" fill="#fff" fontSize="12.5" fontFamily="monospace" fontWeight="700">
                  {b}
                </text>
                <text x={x} y="102" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                  {botBases[i]}
                </text>
              </g>
            );
          })}

          {/* Animated flow arrow + mini scissor badge */}
          <line x1="120" y1="146" x2="680" y2="146" stroke="#22d3ee" strokeWidth="1.8" strokeOpacity="0.45" className="svg-dash-flow" />
          <rect x="172" y="132" width="456" height="28" rx="10" fill="#08162b" stroke="#22d3ee" strokeOpacity="0.55" />
          <text x="400" y="150" textAnchor="middle" fill="#22d3ee" fontSize="12" fontWeight="700">
            ✂ Cas9 Kesimi + {repairMode === 'hdr' ? 'HDR (Şablonlu Düzeltme)' : 'NHEJ (Hızlı Uç Birleştirme)'}
          </text>

          {/* After box */}
          <rect x="44" y="170" width="712" height="108" rx="14" fill="#0e2240" stroke="#10b981" strokeOpacity="0.7" strokeWidth="1.5" />
          <text x="68" y="194" fill="#6ee7b7" fontSize="13" fontWeight="700">
            SONRA: Düzenlenmiş Varsayımsal DNA Dizisi
          </text>
          <text x="734" y="194" textAnchor="end" fill="#5eead4" fontSize="11.5" fontWeight="700">
            Hedef Dışı Tarama ✓
          </text>
          {afterTop.map((b, i) => {
            const x = 76 + i * 41;
            const isEdited = i === 6 && repairMode === 'hdr';
            const isIndel = (i === 5 || i === 6) && repairMode === 'nhej';
            const isPam = i >= 10 && i <= 12;
            return (
              <g key={`post-${i}`} className={isEdited || isIndel ? 'svg-snip' : ''}>
                <rect
                  x={x - 14}
                  y="206"
                  width="28"
                  height="28"
                  rx="6"
                  fill={isEdited ? '#059669' : isIndel ? '#d97706' : isPam ? '#92400e' : '#1e3a5f'}
                  stroke={isEdited ? '#6ee7b7' : isIndel ? '#fde68a' : 'none'}
                  strokeWidth={isEdited || isIndel ? 2 : 0}
                />
                <text x={x} y="225" textAnchor="middle" fill="#fff" fontSize="12.5" fontFamily="monospace" fontWeight="700">
                  {b}
                </text>
                <text x={x} y="254" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                  {isIndel ? '—' : isEdited ? 'G' : botBases[i]}
                </text>
              </g>
            );
          })}

          {!showSubtitles && (
            <text x="400" y="330" textAnchor="middle" fill="#fcd34d" fontSize="12.5" fontWeight="600">
              Bilimsel Uyarı: Gerçek hücrelerde hedef dışı kesim ve istenmeyen değişiklik riski bulunur.
            </text>
          )}
        </svg>
      );
    }

    const showGrna = stage >= 2;
    const showCas9 = stage >= 3;
    const isCut = stage >= 4;
    const isRepair = stage === 5;
    const cutX = startX + 8.5 * stepX;

    return (
      <svg
        viewBox="0 0 800 380"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full block overflow-hidden"
        role="img"
        aria-label={currentStage.title}
      >
        <defs>
          <linearGradient id="stageBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#07152b" />
            <stop offset="100%" stopColor="#0b1f3b" />
          </linearGradient>
          <linearGradient id="cas9Grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#4c1d95" stopOpacity="0.92" />
          </linearGradient>
        </defs>
        <rect width="800" height="380" rx="16" fill="url(#stageBg)" />

        {/* Soft lab grid lines */}
        {[82, 174, 266].map((y) => (
          <line key={y} x1="40" y1={y} x2="760" y2={y} stroke="#142947" strokeWidth="1" />
        ))}

        {/* Strand 5' / 3' labels */}
        <g fontSize="11" fontWeight="700" fontFamily="monospace" fill="#94a3b8">
          <text x="54" y="144">5&apos;</text>
          <text x="734" y="144">3&apos;</text>
          <text x="54" y="206">3&apos;</text>
          <text x="734" y="206">5&apos;</text>
        </g>

        {/* Top-right compact nucleotide legend */}
        <g transform="translate(598, 16)">
          <rect width="176" height="24" rx="7" fill="#081529" fillOpacity="0.9" stroke="#334155" />
          {[
            ['A', '#0284c7', 16],
            ['T', '#7c3aed', 52],
            ['G', '#059669', 88],
            ['C', '#d97706', 124],
            ['U', '#0d9488', 158],
          ].map(([lbl, col, ox]) => (
            <g key={lbl as string} transform={`translate(${ox}, 12)`}>
              <circle r="4.5" fill={col as string} />
              <text x="9" y="3.5" fill="#e2e8f0" fontSize="9.5" fontWeight="700" fontFamily="monospace">
                {lbl}
              </text>
            </g>
          ))}
        </g>

        {/* Target highlight bracket */}
        <rect
          x={startX + 4 * stepX - 20}
          y={104}
          width={6 * stepX + 2}
          height={124}
          rx="12"
          fill="#f43f5e"
          fillOpacity={isRepair ? '0.07' : '0.13'}
          stroke="#f43f5e"
          strokeWidth="1.6"
          strokeDasharray="6 4"
          className={stage === 1 ? 'svg-pulse' : ''}
        />
        <text
          x={startX + 6.5 * stepX}
          y={94}
          textAnchor="middle"
          fill="#fda4af"
          fontSize="12"
          fontWeight="700"
        >
          Hedef Gen (Hatalı Dizi)
        </text>

        {/* Stage 1 animated scanning sweep (separated from coordinates via outer translate) */}
        {stage === 1 && (
          <g transform={`translate(${startX + 6.5 * stepX}, 166)`}>
            <g className="svg-scan">
              <rect
                x="-24"
                y="-68"
                width="48"
                height="138"
                rx="10"
                fill="#22d3ee"
                fillOpacity="0.16"
                stroke="#67e8f9"
                strokeOpacity="0.75"
                strokeWidth="1.5"
              />
            </g>
          </g>
        )}

        {/* PAM highlight */}
        <rect
          x={startX + 10 * stepX - 18}
          y={104}
          width={3 * stepX}
          height={124}
          rx="10"
          fill="#f59e0b"
          fillOpacity={stage >= 3 ? '0.24' : '0.11'}
          stroke="#fbbf24"
          strokeWidth={stage >= 3 ? '2.2' : '1.2'}
          className={stage === 3 || stage === 4 ? 'svg-pulse' : ''}
        />
        <text
          x={startX + 11 * stepX}
          y={94}
          textAnchor="middle"
          fill="#fcd34d"
          fontSize="12"
          fontWeight="700"
        >
          {stage >= 4 ? 'PAM: CGG ✓' : 'PAM (CGG)'}
        </text>

        {/* Cas9 Protein enveloping target (bi-lobed with HNH & RuvC pockets) */}
        {showCas9 && (
          <g className={stage === 3 ? 'svg-bob' : ''}>
            <ellipse
              cx={startX + 7.6 * stepX}
              cy={168}
              rx={172}
              ry={92}
              fill="url(#cas9Grad)"
              fillOpacity={isRepair ? 0.22 : 0.45}
              stroke="#a78bfa"
              strokeWidth="2.5"
              className={stage === 3 ? 'svg-pulse' : ''}
            />
            <text
              x={startX + 7.6 * stepX}
              y={54}
              textAnchor="middle"
              fill="#ddd6fe"
              fontSize="13.5"
              fontWeight="700"
            >
              Cas9 Kompleksi (HNH + RuvC Moleküler Makası)
            </text>
            {/* Catalytic domain pocket badges */}
            {!isRepair && (
              <>
                <g transform={`translate(${cutX}, 84)`}>
                  <rect x="-46" y="-10" width="92" height="19" rx="6" fill="#4c1d95" stroke="#c4b5fd" strokeWidth="1.2" />
                  <text y="3" textAnchor="middle" fill="#ede9fe" fontSize="9.5" fontWeight="700">
                    HNH Kesici (Üst)
                  </text>
                </g>
                <g transform={`translate(${cutX}, 244)`}>
                  <rect x="-48" y="-10" width="96" height="19" rx="6" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1.2" />
                  <text y="3" textAnchor="middle" fill="#dbeafe" fontSize="9.5" fontWeight="700">
                    RuvC Kesici (Alt)
                  </text>
                </g>
              </>
            )}
          </g>
        )}

        {/* DNA backbone top and bottom strands */}
        {!isCut ? (
          <>
            <line x1={82} y1={138} x2={716} y2={138} stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
            <line x1={82} y1={198} x2={716} y2={198} stroke="#818cf8" strokeWidth="6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <line
              x1={82}
              y1={138}
              x2={cutX - (isRepair ? 6 : 16)}
              y2={138}
              stroke={isRepair && repairMode === 'hdr' ? '#34d399' : '#38bdf8'}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <line
              x1={82}
              y1={198}
              x2={cutX - (isRepair ? 6 : 16)}
              y2={198}
              stroke={isRepair && repairMode === 'hdr' ? '#34d399' : '#818cf8'}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <line
              x1={cutX + (isRepair ? 6 : 16)}
              y1={138}
              x2={716}
              y2={138}
              stroke={isRepair && repairMode === 'hdr' ? '#34d399' : '#38bdf8'}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <line
              x1={cutX + (isRepair ? 6 : 16)}
              y1={198}
              x2={716}
              y2={198}
              stroke={isRepair && repairMode === 'hdr' ? '#34d399' : '#818cf8'}
              strokeWidth="6"
              strokeLinecap="round"
            />
          </>
        )}

        {/* DNA bases with hydrogen bonds */}
        {topBases.map((base, i) => {
          const gapShift = isCut && !isRepair ? (i >= 9 ? 10 : -10) : 0;
          const x = startX + i * stepX + gapShift;
          const isTarget = i >= 4 && i <= 9;
          const isPam = i >= 10 && i <= 12;
          const isFixed = isRepair && repairMode === 'hdr' && i === 6;
          const displayTop = isFixed ? 'C' : base;
          const displayBot = isFixed ? 'G' : botBases[i];
          const fillTop = isFixed ? '#059669' : isPam ? '#d97706' : isTarget ? '#e11d48' : '#0284c7';
          const fillBot = isFixed ? '#047857' : isPam ? '#b45309' : isTarget ? '#be123c' : '#4f46e5';

          return (
            <g
              key={i}
              className={stage === 1 && isTarget ? 'svg-pulse' : ''}
              style={stage === 1 && isTarget ? { animationDelay: `${i * 0.12}s` } : undefined}
            >
              <line x1={x - 2.5} y1={154} x2={x - 2.5} y2={182} stroke="#475569" strokeWidth="1.6" strokeDasharray="2 3" />
              <line x1={x + 2.5} y1={154} x2={x + 2.5} y2={182} stroke="#475569" strokeWidth="1.6" strokeDasharray="2 3" />
              <rect x={x - 13} y={124} width="26" height="28" rx="6" fill={fillTop} stroke={isFixed ? '#6ee7b7' : 'none'} strokeWidth={isFixed ? 2 : 0} />
              <text x={x} y={143} textAnchor="middle" fill="#fff" fontSize="12.5" fontFamily="monospace" fontWeight="700">
                {displayTop}
              </text>
              <rect x={x - 13} y={184} width="26" height="28" rx="6" fill={fillBot} stroke={isFixed ? '#6ee7b7' : 'none'} strokeWidth={isFixed ? 2 : 0} />
              <text x={x} y={203} textAnchor="middle" fill="#fff" fontSize="12.5" fontFamily="monospace" fontWeight="700">
                {displayBot}
              </text>
            </g>
          );
        })}

        {/* Guide RNA (gRNA) turquoise complementary bar */}
        {showGrna && !isRepair && (
          <g className={stage === 2 ? 'svg-repair-up' : 'animate-fade-in-up'}>
            {[4, 5, 6, 7, 8, 9].map((idx) => (
              <line
                key={`bond-${idx}`}
                x1={startX + idx * stepX}
                y1={212}
                x2={startX + idx * stepX}
                y2={232}
                stroke="#5eead4"
                strokeWidth="2"
                className="svg-dash-flow"
              />
            ))}
            <rect
              x={startX + 4 * stepX - 16}
              y={232}
              width={6 * stepX - 4}
              height={32}
              rx="10"
              fill="#0d9488"
              stroke="#5eead4"
              strokeWidth="2"
            />
            <text
              x={startX + 6.5 * stepX}
              y={252}
              textAnchor="middle"
              fill="#f0fdfa"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
            >
              gRNA: UACCGU
            </text>
            {!showSubtitles && (
              <text
                x={startX + 6.5 * stepX}
                y={290}
                textAnchor="middle"
                fill="#5eead4"
                fontSize="12"
                fontWeight="600"
              >
                Rehber RNA (Tamamlayıcı Eşleşme)
              </text>
            )}
          </g>
        )}

        {/* Dual Animated Molecular Scissors cutting BOTH top (HNH) and bottom (RuvC) strands on stage 4 */}
        {stage === 4 && (
          <g>
            <line
              x1={cutX}
              y1={104}
              x2={cutX}
              y2={232}
              stroke="#f43f5e"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
            <circle cx={cutX} cy={138} r="20" fill="#fbbf24" fillOpacity="0.28" className="animate-cut-flash" />
            <circle cx={cutX} cy={198} r="20" fill="#f43f5e" fillOpacity="0.28" className="animate-cut-flash" />

            {[138, 198].map((sy, si) => {
              const bladeDeg = isPlaying
                ? Math.abs(Math.sin(stageProgress * Math.PI * 3.5)) * 22 + 3
                : 15;
              return (
                <g key={si} transform={`translate(${cutX - 24}, ${sy})`}>
                  <g className="svg-snip">
                    <g transform={`rotate(${-bladeDeg})`}>
                      <path d="M0 0 L42 -6 L45 -1 L0 5 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
                      <circle cx="-13" cy="-9" r="7.5" fill="none" stroke={si === 0 ? '#a78bfa' : '#38bdf8'} strokeWidth="3.5" />
                    </g>
                    <g transform={`rotate(${bladeDeg})`}>
                      <path d="M0 0 L42 6 L45 1 L0 -5 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
                      <circle cx="-13" cy="9" r="7.5" fill="none" stroke="#22d3ee" strokeWidth="3.5" />
                    </g>
                    <circle cx="0" cy="0" r="3.5" fill="#f59e0b" />
                  </g>
                </g>
              );
            })}

            {!showSubtitles && (
              <>
                <rect x={cutX - 76} y={292} width="152" height="30" rx="8" fill="#881337" stroke="#fb7185" strokeWidth="1.5" />
                <text x={cutX} y={311} textAnchor="middle" fill="#ffe4e6" fontSize="11.5" fontWeight="700">
                  Çift Zincir Kırığı (DSB)
                </text>
              </>
            )}
          </g>
        )}

        {/* Repair visualization (Stage 5) */}
        {isRepair && (
          <g className="animate-fade-in-up">
            {repairMode === 'hdr' ? (
              <>
                <circle cx={cutX} cy={138} r="18" fill="#34d399" fillOpacity="0.32" className="svg-pulse" />
                <circle cx={cutX} cy={198} r="18" fill="#34d399" fillOpacity="0.32" className="svg-pulse" />
                {[4, 5, 6, 7, 8, 9].map((idx) => (
                  <line
                    key={`hdr-${idx}`}
                    x1={startX + idx * stepX}
                    y1={212}
                    x2={startX + idx * stepX}
                    y2={236}
                    stroke="#34d399"
                    strokeWidth="2"
                    className="svg-dash-flow"
                  />
                ))}
                <g className="svg-repair-up">
                  <rect
                    x={startX + 4 * stepX - 14}
                    y={236}
                    width={6 * stepX - 8}
                    height={36}
                    rx="10"
                    fill="#065f46"
                    stroke="#34d399"
                    strokeWidth="2"
                  />
                  <text
                    x={startX + 6.5 * stepX}
                    y={259}
                    textAnchor="middle"
                    fill="#ecfdf5"
                    fontSize="12"
                    fontWeight="700"
                  >
                    HDR Şablonu + Ligaz: C–G Onarıldı ✓
                  </text>
                </g>
                {!showSubtitles && (
                  <text x="400" y="320" textAnchor="middle" fill="#6ee7b7" fontSize="12.5" fontWeight="600">
                    Şablon DNA kullanılarak hedef bölge hassas şekilde onarılır.
                  </text>
                )}
              </>
            ) : (
              <>
                <g className="svg-snip">
                  <rect
                    x={cutX - 126}
                    y={238}
                    width="252"
                    height="34"
                    rx="10"
                    fill="#78350f"
                    stroke="#fbbf24"
                    strokeWidth="2"
                  />
                  <text x={cutX} y={260} textAnchor="middle" fill="#fef3c7" fontSize="12" fontWeight="700">
                    NHEJ: Hızlı Uç Birleştirme (İndel)
                  </text>
                </g>
                {!showSubtitles && (
                  <text x="400" y="320" textAnchor="middle" fill="#fcd34d" fontSize="12.5" fontWeight="600">
                    Şablonsuz hızlı tamir küçük baz ekleme veya silmelerine yol açabilir.
                  </text>
                )}
              </>
            )}
          </g>
        )}

        {/* Stage 1 subtle note */}
        {stage === 1 && !showSubtitles && (
          <text x="400" y="294" textAnchor="middle" fill="#fda4af" fontSize="12.5" fontWeight="600">
            Kırmızı bölgedeki varsayımsal mutasyon protein yapısını etkileyebilir.
          </text>
        )}
      </svg>
    );
  };

  if (mode === 'story') {
    return (
      <main className="mx-auto max-w-[1080px] px-4 py-6 sm:px-6 lg:py-8 space-y-6 animate-fade-in-up">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-medium text-cyan-300">
            İnteraktif Kesit · Yakınlaştırma Haritası
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Gen Düzenleme Hikâyesi
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Tek bir şema üzerinde katman katman tıklayarak canlı organizma gözleminden (In Vivo) alınan doku incelemesine (Ex Vivo), hücre kültürüne (In Vitro) ve bilgisayar dizi analizine (In Silico) kadar içeri gir.
          </p>
        </div>

        <CellToDnaZoomMap
          soundEnabled={soundEnabled}
          narrationEnabled={narrationEnabled}
          onToggleNarration={onToggleNarration}
          onProgress={onStageReached}
          onGoToGames={onGoToGames}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:py-8 space-y-6 animate-fade-in-up">
      <audio
        ref={stageAudioRef}
        src={STAGES_AUDIO_SRC}
        preload="auto"
        onLoadedMetadata={(e) => {
          if (pendingSeekRef.current !== null) {
            e.currentTarget.currentTime = pendingSeekRef.current;
            pendingSeekRef.current = null;
          }
        }}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-medium text-violet-300">
            İnteraktif Animasyon · Dijital Simülasyon (In Silico)
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            CRISPR-Cas9 Animasyonlu Anlatım
          </h1>
        </div>

        <button
          type="button"
          onClick={startMiniQuiz}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-4 py-2.5 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/25 transition-colors whitespace-nowrap min-h-[44px]"
        >
          <ClipboardCheck className="w-4 h-4" />
          <span>5 Soruluk Mini Test</span>
        </button>
      </div>

      {/* Segmented view toggle */}
      {!showQuiz && (
        <div
          role="tablist"
          aria-label="Anlatım görünümü"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#081529] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'journey'}
            onClick={() => switchViewTab('journey')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors min-h-[40px] ${
              viewTab === 'journey'
                ? 'bg-cyan-400 text-[#061021]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Film className="w-4 h-4" />
            <span>Kesintisiz Yolculuk (Fareden DNA&apos;ya)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'stages'}
            onClick={() => switchViewTab('stages')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors min-h-[40px] ${
              viewTab === 'stages'
                ? 'bg-cyan-400 text-[#061021]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>7 Aşamada CRISPR-Cas9</span>
          </button>
        </div>
      )}

      {/* Required Scientific Disclaimer Banner (hidden on journey tab since it has its own note) */}
      {(viewTab === 'stages' || showQuiz) && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs sm:text-sm text-amber-100 leading-relaxed">
          <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <p>{MOUSE_STORY_DISCLAIMER}</p>
        </div>
      )}

      {!showQuiz ? (
        viewTab === 'journey' ? (
          <div className="space-y-4">
            <MouseDnaJourney
              soundEnabled={soundEnabled}
              narrationEnabled={narrationEnabled}
              onToggleNarration={onToggleNarration}
              onComplete={handleJourneyComplete}
            />
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0b1b33] p-4 sm:p-5">
              <p className="text-xs sm:text-sm text-slate-300">
                Her adımı durdurup incelemek ve sesli anlatımı aşama aşama dinlemek için{' '}
                <strong className="text-cyan-300">7 Aşamada CRISPR-Cas9</strong> sekmesine geçebilirsin.
              </p>
              <button
                type="button"
                onClick={() => switchViewTab('stages')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0e213d] px-4 py-2 text-xs sm:text-sm font-medium text-slate-100 hover:border-cyan-400/60 transition-colors min-h-[42px]"
              >
                <span>7 Aşamada CRISPR-Cas9&apos;u Aç</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
        <>
          {/* Stage stepper navigation */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {MOUSE_STORY_STAGES.map((s, idx) => {
              const active = idx === stage;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goStage(idx)}
                  className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px] border ${
                    active
                      ? 'bg-cyan-400 text-[#061021] border-cyan-300 font-semibold'
                      : idx < stage
                      ? 'bg-[#0e2646] text-cyan-200 border-cyan-500/30 hover:border-cyan-400/60'
                      : 'bg-[#0a1930] text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {idx + 1}. {s.shortTitle}
                </button>
              );
            })}
          </div>

          {/* Interactive Stage Frame */}
          <div className="rounded-2xl border border-slate-800 bg-[#0b1b33] overflow-hidden">
            <div className="relative aspect-[16/9] sm:aspect-[21/10] w-full bg-[#07152b] overflow-hidden">
              {renderStageVisual()}

              {/* Synchronized on-screen subtitle overlay */}
              {showSubtitles && (
                <div
                  aria-live="polite"
                  className="pointer-events-none absolute inset-x-3 bottom-3 sm:inset-x-6 sm:bottom-4 flex justify-center"
                >
                  <div
                    key={`${stage}-${activeCueIndex}`}
                    className="max-w-2xl rounded-xl border border-slate-300/20 bg-[#040c1a]/84 px-3.5 py-2 sm:px-5 sm:py-2.5 text-center backdrop-blur-md shadow-lg animate-fade-in-up"
                  >
                    <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wide text-cyan-300">
                      Aşama {stage + 1}/{MOUSE_STORY_STAGES.length} · {currentStage.shortTitle}
                    </div>
                    <p className="mt-0.5 text-xs sm:text-sm md:text-[15px] font-medium leading-snug text-white">
                      {activeSubtitleText}
                    </p>
                  </div>
                </div>
              )}

              {/* Smooth stage progress line along the bottom edge */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-slate-800/70">
                <div
                  className="h-full bg-cyan-400 transition-[width] duration-75"
                  style={{
                    width: `${Math.round(((stage + stageProgress) / MOUSE_STORY_STAGES.length) * 100)}%`,
                  }}
                />
              </div>
            </div>

            {/* Playback Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-[#081529] px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goStage(stage - 1)}
                  disabled={stage === 0}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-2 text-xs sm:text-sm font-medium text-slate-100 hover:border-cyan-400/60 disabled:opacity-40 disabled:cursor-not-allowed min-h-[42px]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Geri</span>
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-xs sm:text-sm font-semibold text-[#061021] hover:bg-cyan-300 transition-colors min-h-[42px]"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? 'Durdur' : stage === 6 ? 'Baştan Oynat' : 'Oynat'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => goStage(stage + 1)}
                  disabled={stage === MOUSE_STORY_STAGES.length - 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-2 text-xs sm:text-sm font-medium text-slate-100 hover:border-cyan-400/60 disabled:opacity-40 disabled:cursor-not-allowed min-h-[42px]"
                >
                  <span className="hidden sm:inline">İleri</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:border-violet-400/60 min-h-[42px]"
                  title="Baştan oynat"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span className="hidden md:inline">Tekrar</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {(stage === 5 || stage === 6) && (
                  <div className="flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0d1f3a] p-1">
                    <button
                      type="button"
                      onClick={() => setRepairMode('nhej')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        repairMode === 'nhej'
                          ? 'bg-amber-500/25 text-amber-200'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      NHEJ
                    </button>
                    <button
                      type="button"
                      onClick={() => setRepairMode('hdr')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        repairMode === 'hdr'
                          ? 'bg-emerald-500/25 text-emerald-200'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      HDR
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowSubtitles((v) => !v)}
                  aria-pressed={showSubtitles}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors min-h-[42px] ${
                    showSubtitles
                      ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700 bg-[#0e213d] text-slate-300 hover:text-white'
                  }`}
                >
                  <Subtitles className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    {showSubtitles ? 'Altyazı Açık' : 'Altyazı Kapalı'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowTranscript((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors min-h-[42px] ${
                    showTranscript
                      ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700 bg-[#0e213d] text-slate-300 hover:text-white'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">Transkript</span>
                </button>

                <button
                  type="button"
                  onClick={handleStageNarrationToggle}
                  aria-pressed={stageVoiceOn && soundEnabled}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors min-h-[42px] ${
                    stageVoiceOn && soundEnabled
                      ? 'border-violet-400/70 bg-violet-500/20 text-violet-200'
                      : 'border-slate-700 bg-[#0e213d] text-slate-300 hover:text-white'
                  }`}
                  title="Aşama sesli anlatımını aç / kapat"
                >
                  {stageVoiceOn && soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span className="hidden sm:inline">
                    {stageVoiceOn && soundEnabled ? 'Sesli Anlatım Açık' : 'Sesli Anlatım Kapalı'}
                  </span>
                </button>

                {stageAutoplayBlocked && stageVoiceOn && soundEnabled && (
                  <button
                    type="button"
                    onClick={() => {
                      unlockAudio();
                      playStageSegment(stage, true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-[#1f1304] hover:bg-amber-300 min-h-[42px]"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Aşama Sesini Başlat</span>
                  </button>
                )}
              </div>
            </div>

            {/* Stage explanation text */}
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-white">{currentStage.title}</h2>
                <span className="text-xs text-slate-400 tabular-nums">
                  Aşama {stage + 1} / {MOUSE_STORY_STAGES.length} · {currentStage.badgeLabel}
                </span>
              </div>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-4xl">
                {currentStage.description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl border border-slate-800 bg-[#081529] p-4 space-y-1">
                  <div className="text-xs font-semibold text-cyan-300">Kilit Bilgi</div>
                  <p className="text-sm text-slate-200 leading-relaxed">{currentStage.keyTakeaway}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#081529] p-4 space-y-1">
                  <div className="text-xs font-semibold text-violet-300">Günlük Hayat Benzetmesi</div>
                  <p className="text-sm text-slate-200 leading-relaxed">{currentStage.analogy}</p>
                </div>
              </div>

              {stage === MOUSE_STORY_STAGES.length - 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
                  <p className="text-sm text-emerald-300 font-medium">
                    Harika! Tüm aşamaları tamamladın. Şimdi 5 soruluk mini test ile bilgini pekiştir.
                  </p>
                  <button
                    type="button"
                    onClick={startMiniQuiz}
                    className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#061021] hover:bg-cyan-300 transition-colors min-h-[44px]"
                  >
                    <span>Mini Teste Başla</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Full narration transcript panel */}
          {showTranscript && (
            <section
              aria-label="7 Aşamada CRISPR-Cas9 anlatım transkripti"
              className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-300" />
                  <h3 className="text-base font-bold text-white">7 Aşamada CRISPR-Cas9 Transkripti</h3>
                </div>
                <span className="text-xs text-slate-400">
                  Herhangi bir aşamaya tıklayarak animasyonda o bölüme gidebilirsin.
                </span>
              </div>

              <div className="space-y-2.5">
                {MOUSE_STORY_STAGES.map((s, idx) => {
                  const isActive = idx === stage;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goStage(idx)}
                      className={`w-full text-left rounded-xl border p-4 transition-colors space-y-1 ${
                        isActive
                          ? 'border-cyan-400/70 bg-cyan-500/10'
                          : 'border-slate-800 bg-[#081529] hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={isActive ? 'font-bold text-cyan-300' : 'font-semibold text-slate-300'}>
                          {s.title}
                        </span>
                        {isActive && (
                          <span className="text-[11px] font-medium text-cyan-200">Şu an oynatılıyor</span>
                        )}
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed">{s.narrationText}</p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </>
        )
      ) : (
        /* 5-question mini quiz view */
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-8 space-y-6 animate-fade-in-up">
          {!quizFinished ? (
            <>
              <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-white">Animasyon Mini Testi</h2>
                  <p className="text-xs text-slate-400 tabular-nums mt-0.5">
                    Soru {quizIndex + 1} / {MOUSE_STORY_QUIZ.length} · Doğru: {quizCorrect}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuiz(false)}
                  className="rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/60"
                >
                  Animasyona Dön
                </button>
              </div>

              <p className="text-base sm:text-lg font-medium text-white leading-relaxed">
                {MOUSE_STORY_QUIZ[quizIndex].question}
              </p>

              <div className="grid grid-cols-1 gap-3">
                {MOUSE_STORY_QUIZ[quizIndex].options.map((opt, idx) => {
                  const isCorrect = idx === MOUSE_STORY_QUIZ[quizIndex].correctIndex;
                  const isSelected = selectedOpt === idx;
                  let btnStyle =
                    'border-slate-700/90 bg-[#081529] text-slate-100 hover:border-cyan-400/70 hover:bg-[#0d2240]';
                  if (selectedOpt !== null) {
                    if (isCorrect) {
                      btnStyle = 'border-emerald-400 bg-emerald-500/15 text-emerald-100';
                    } else if (isSelected) {
                      btnStyle = 'border-rose-400 bg-rose-500/15 text-rose-100';
                    } else {
                      btnStyle = 'border-slate-800 bg-[#071224] text-slate-400 opacity-70';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAnswerMiniQuiz(idx)}
                      disabled={selectedOpt !== null}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm sm:text-base transition-colors min-h-[50px] ${btnStyle}`}
                    >
                      <span>{opt}</span>
                      {selectedOpt !== null && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                      )}
                      {selectedOpt !== null && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-300 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="rounded-xl border border-slate-700 bg-[#071326] p-4 space-y-3">
                  <div className="text-sm font-semibold text-white">
                    {selectedOpt === MOUSE_STORY_QUIZ[quizIndex].correctIndex
                      ? 'Doğru cevap! (+10 puan)'
                      : 'Bu kez olmadı, açıklamasını inceleyelim:'}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {MOUSE_STORY_QUIZ[quizIndex].explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuizQuestion}
                    className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#061021] hover:bg-cyan-300 transition-colors"
                  >
                    <span>
                      {quizIndex < MOUSE_STORY_QUIZ.length - 1 ? 'Sonraki Soru' : 'Sonucu Gör'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center space-y-5 py-6">
              <div className="text-xs font-medium text-cyan-300">Mini Test Tamamlandı</div>
              <h2 className="text-3xl font-bold text-white tabular-nums">
                {quizCorrect} / {MOUSE_STORY_QUIZ.length} Doğru
              </h2>
              <p className="text-base text-slate-300 max-w-md mx-auto">
                Kazanılan puan: <strong className="text-amber-300">{quizCorrect * 10}</strong>.{' '}
                {quizCorrect >= 4
                  ? 'Harika bir anlayış sergiledin! Oyunlara geçerek pratik yapabilirsin.'
                  : 'İstersen animasyonu tekrar izleyerek eksik kalan aşamaları pekiştirebilirsin.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowQuiz(false);
                    setStage(0);
                  }}
                  className="rounded-lg border border-slate-700 bg-[#0e213d] px-5 py-3 text-sm font-medium text-slate-100 hover:border-cyan-400/60 min-h-[46px]"
                >
                  Animasyonu Tekrar İzle
                </button>
                <button
                  type="button"
                  onClick={onGoToGames}
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-3 text-sm font-semibold text-[#061021] hover:bg-cyan-300 min-h-[46px]"
                >
                  <span>CRISPR Oyunlarına Geç</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
