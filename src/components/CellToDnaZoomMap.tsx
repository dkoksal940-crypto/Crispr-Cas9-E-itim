import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  CheckCircle2,
  Crosshair,
  Volume2,
  VolumeX,
} from 'lucide-react';
import zoomMouseImg from '../assets/images/zoom_mouse_1798023277077.jpg';
import zoomTissueImg from '../assets/images/zoom_tissue_1798023277997.jpg';
import zoomCellImg from '../assets/images/zoom_cell_1798023279093.jpg';
import zoomNucleusImg from '../assets/images/zoom_nucleus_1798023278035.jpg';
import zoomChromosomeImg from '../assets/images/zoom_chromosome_1798023278710.jpg';
import zoomDnaImg from '../assets/images/zoom_dna_1798023277608.jpg';
import { MOUSE_STORY_DISCLAIMER } from '../data/storyData';
import {
  playClickSound,
  playCorrectSound,
  playCutSound,
  stopNarration,
  unlockAudio,
} from '../utils/audio';

const STORY_AUDIO_SRC = '/assets/aistudio/5_b64d3309.mp3';

// Isolated MP3 segments for each of the 7 zoom layers (Canlı .. Hatalı Gen)
const LAYER_AUDIO_SEGMENTS: Array<{ start: number; end: number }> = [
  { start: 0.0, end: 15.05 },   // 1. Canlı (Laboratuvar Faresi)
  { start: 15.20, end: 27.85 }, // 2. Doku (Hücre Topluluğu)
  { start: 28.00, end: 42.42 }, // 3. Hücre (Canlılığın Temel Birimi)
  { start: 42.58, end: 55.38 }, // 4. Çekirdek (Genetik Arşiv)
  { start: 55.56, end: 70.38 }, // 5. Kromozom ve Histonlar
  { start: 70.60, end: 85.02 }, // 6. DNA (Çift Sarmal Zincir)
  { start: 85.20, end: 104.44 }, // 7. Hatalı Gen Bölgesi
];

interface ZoomLayer {
  id: string;
  title: string;
  shortLabel: string;
  scaleLabel: string;
  scaleNm: number; // log scale reference
  focalX: number; // % where clicking zooms into the next layer
  focalY: number;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  clickPrompt: string;
  envContext: string;
  description: string;
  keyFact: string;
  analogy: string;
  accent: string;
}

const ZOOM_LAYERS: ZoomLayer[] = [
  {
    id: 'organism',
    title: '1. Canlı (Laboratuvar Faresi)',
    shortLabel: 'Canlı',
    scaleLabel: '~10 cm',
    scaleNm: 100_000_000,
    focalX: 54,
    focalY: 46,
    image: zoomMouseImg,
    imageAlt: 'Kurgusal laboratuvar faresi makro fotoğrafı',
    ctaLabel: 'Dokuya Yaklaş',
    clickPrompt: 'Doku düzeyine girmek için gövdedeki parlayan hedefe tıkla',
    envContext: 'Bütün halindeki canlı deney organizması üzerinde yapılan gözlem (In Vivo)',
    description:
      'Genetik araştırmalarda canlı organizma üzerinde yapılan çalışmalar (In Vivo) tüm sistemlerin birlikte işlediği en üst katmandır. Hücrelere ve DNA’ya ulaşmak için mikroskop kamerasıyla önce canlının dokusuna doğru ineriz.',
    keyFact: 'Tek bir canlının trilyonlarca hücresinin neredeyse tamamı aynı DNA dizisini taşır.',
    analogy: 'Kocaman bir kütüphane binasının dışarıdan görünümü gibidir.',
    accent: '#38bdf8',
  },
  {
    id: 'tissue',
    title: '2. Doku (Hücre Topluluğu)',
    shortLabel: 'Doku',
    scaleLabel: '~100 µm',
    scaleNm: 100_000,
    focalX: 50,
    focalY: 55,
    image: zoomTissueImg,
    imageAlt: 'Floresan mikroskop altında yan yana dizili doku hücreleri',
    ctaLabel: 'Hücreye Gir',
    clickPrompt: 'Merkezde parlayan tek hücreye tıklayarak içine dal',
    envContext: 'Canlı organizmadan alınan doku örneğinin dış ortamda mikroskopla incelenmesi (Ex Vivo)',
    description:
      'Benzer görevi yapan hücreler yan yana gelerek dokuları oluşturur. Canlıdan alınan doku kesitinin dış ortamda floresan mikroskopla incelenmesiyle (Ex Vivo) mavi hücre zarları ve mor çekirdekler net biçimde seçilir.',
    keyFact: 'Bir doku yüzlerce ya da binlerce uzmanlaşmış hücrenin düzenli bir ağıdır.',
    analogy: 'Kütüphane binasındaki belirli bir kat ve oda sırası gibidir.',
    accent: '#22d3ee',
  },
  {
    id: 'cell',
    title: '3. Hücre (Canlılığın Temel Birimi)',
    shortLabel: 'Hücre',
    scaleLabel: '~15 µm',
    scaleNm: 15_000,
    focalX: 50,
    focalY: 50,
    image: zoomCellImg,
    imageAlt: 'Kesit alınmış gerçekçi ökaryot hayvan hücresi 3B görünümü',
    ctaLabel: 'Çekirdeğe Gir',
    clickPrompt: 'Mor çekirdek merkezine tıklayarak genetik arşive gir',
    envContext: 'Kontrollü laboratuvar kabında ve hücre kültüründe yürütülen inceleme (In Vitro)',
    description:
      'Laboratuvarda hücre kültürü ortamında (In Vitro) incelenen hücrede yarı geçirgen zarın içinde sitoplazma, mitokondriler ve endoplazmik retikulum yer alır. Genetik bilginin korunduğu ana merkez tam ortadaki çekirdektir.',
    keyFact: 'Ökaryot hücrelerde DNA, hücre zarının içindeki ayrı bir bölme olan çekirdekte saklanır.',
    analogy: 'İçinde çalışma alanları ve tam ortada kilitli arşiv odası olan bir salon gibidir.',
    accent: '#818cf8',
  },
  {
    id: 'nucleus',
    title: '4. Çekirdek (Genetik Arşiv)',
    shortLabel: 'Çekirdek',
    scaleLabel: '~5 µm',
    scaleNm: 5_000,
    focalX: 50,
    focalY: 48,
    image: zoomNucleusImg,
    imageAlt: 'Porlu çekirdek zarı ve içeride X şeklinde kromozom',
    ctaLabel: 'Kromozoma Yaklaş',
    clickPrompt: 'Ortadaki parlak X kromozomuna tıkla',
    envContext: 'Kontrollü laboratuvar koşullarında hücre çekirdeği geçirgenliği gözlemi (In Vitro)',
    description:
      'Çekirdek zarı üzerindeki sekizgen porlar (küçük geçitler) moleküllerin giriş çıkışını kontrol eder. Hücre kültürü ortamında (In Vitro) izlenen bu geçitlerden CRISPR-Cas9 kompleksi içeri ulaşır.',
    keyFact: 'CRISPR-Cas9 kompleksinin hedef DNA’ya ulaşması için çekirdek zarındaki porlardan geçmesi gerekir.',
    analogy: 'Şifreli dosyaların saklandığı korunaklı arşiv odası gibidir.',
    accent: '#a78bfa',
  },
  {
    id: 'chromosome',
    title: '5. Kromozom ve Histonlar',
    shortLabel: 'Kromozom',
    scaleLabel: '~1 µm',
    scaleNm: 1_000,
    focalX: 76,
    focalY: 52,
    image: zoomChromosomeImg,
    imageAlt: 'Kromozomun histon makaralarından açılarak DNA sarmalına dönüşümü',
    ctaLabel: 'DNA Sarmalını Aç',
    clickPrompt: 'Sağda açılan turkuaz DNA sarmalına tıkla',
    envContext: 'Canlı dokudan alınan hücre örneğinde kromozom yapısının dış ortamda görüntülenmesi (Ex Vivo)',
    description:
      'Metrelerce uzunluktaki DNA ipliği, histon adı verilen turkuaz protein makaralarına sarılarak sıkı kromozomu oluşturur. Alınan hücre örneğinin dış ortamda mikroskobik görüntülenmesiyle (Ex Vivo) sarmalın açılışı izlenir.',
    keyFact: 'Her kromozom yüzlerce hatta binlerce farklı geni düzenli bir sıra halinde taşır.',
    analogy: 'Uzun bir ipin makaralara düzenli sarılmış kalın bir cilt gibi paketlenmiş halidir.',
    accent: '#c084fc',
  },
  {
    id: 'dna',
    title: '6. DNA (Çift Sarmal Zincir)',
    shortLabel: 'DNA',
    scaleLabel: '~2 nm',
    scaleNm: 2,
    focalX: 50,
    focalY: 50,
    image: zoomDnaImg,
    imageAlt: 'Kırmızı hedef gen bölgesinin parladığı 3B çift sarmal DNA',
    ctaLabel: 'Hatalı Geni İncele',
    clickPrompt: 'Merkezde kırmızı parlayan hatalı gen bölgesine tıkla',
    envContext: 'Bilgisayar modelleriyle DNA sarmalının ve hedef gen bölgesinin haritalanması (In Silico)',
    description:
      'Karşımızda şeker–fosfat omurgaları arasında baz çiftlerinin uzandığı çift sarmal DNA var. Bilgisayar ortamında dizileme ve modelleme yardımıyla (In Silico) kırmızı renkle öne çıkarılan kurgusal hedef gen işaretlenir.',
    keyFact: 'Baz sırasındaki tek bir harf değişimi bile üretilen proteinin yapısını etkileyebilir.',
    analogy: 'İki kenarı birbirini tamamlayan harflerle yazılmış uzun bir fermuar gibidir.',
    accent: '#2dd4bf',
  },
  {
    id: 'gene',
    title: '7. Hatalı Gen Bölgesi (Cas9 Makas Onarımı)',
    shortLabel: 'Hatalı Gen',
    scaleLabel: '~0,34 nm / baz',
    scaleNm: 0.34,
    focalX: 50,
    focalY: 50,
    image: zoomDnaImg,
    imageAlt: 'Hatalı gen dizisinin baz düzeyinde yakınlaştırılmış ve Cas9 makasıyla onarılan görünümü',
    ctaLabel: 'Makasla Düzelt',
    clickPrompt: 'Yakınlaşıldığında Cas9 makası çıkarak hatalı G bazını keser ve sağlıklı C ile onarır',
    envContext: 'Deney tüpü veya kontrollü hücre kültürü içinde Cas9 kesimi ve onarım tepkimesi (In Vitro)',
    description:
      'İşte en derin katman! Kurgusal gen dizisindeki (ATGG) hatalı 3. pozisyon (G), hemen sağındaki TGG (PAM) durak işareti sayesinde tanınır. Laboratuvar tüpü ya da hücre kültürü ortamında (In Vitro) Cas9 makası hatalı bazı kesip sağlıklı C–G ile onarır.',
    keyFact: 'Kurgusal örnekte 3. pozisyondaki hatalı G harfi kesilip yerine sağlıklı C bazı yerleştirilerek dizi düzeltilir.',
    analogy: 'Bir cümledeki tek yazım hatasını yer imi yardımıyla bulup makasla çıkararak doğru harfi yapıştırmak gibidir.',
    accent: '#fb7185',
  },
];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function formatScaleFromPos(pos: number): string {
  const idx = Math.floor(Math.max(0, Math.min(ZOOM_LAYERS.length - 1, pos)));
  const frac = Math.max(0, Math.min(1, pos - idx));
  const a = ZOOM_LAYERS[idx].scaleNm;
  const b = ZOOM_LAYERS[Math.min(ZOOM_LAYERS.length - 1, idx + 1)].scaleNm;
  // Logarithmic interpolation matches real optical zoom
  const val = Math.exp(Math.log(a) * (1 - frac) + Math.log(b) * frac);
  if (val >= 10_000_000) return `~${Math.round(val / 10_000_000)} cm`;
  if (val >= 1_000_000) return `~${(val / 1_000_000).toFixed(1)} mm`;
  if (val >= 1_000) return `~${Math.round(val / 1_000)} µm`;
  if (val >= 10) return `~${Math.round(val)} nm`;
  return `~${val.toFixed(2).replace('.', ',')} nm`;
}

interface CellToDnaZoomMapProps {
  soundEnabled: boolean;
  narrationEnabled: boolean;
  onToggleNarration: () => void;
  onProgress: (layerIndex: number) => void;
  onGoToGames: () => void;
}

export function CellToDnaZoomMap({
  soundEnabled,
  onProgress,
  onGoToGames,
}: CellToDnaZoomMapProps) {
  const [targetLayer, setTargetLayer] = useState(0);
  const [cameraPos, setCameraPos] = useState(0); // continuous 0..6 for smooth video-like zoom
  const [isZooming, setIsZooming] = useState(false);
  const [visited, setVisited] = useState<Set<number>>(() => new Set([0]));
  const [repairAnim, setRepairAnim] = useState(0); // 0..1 scissor cut & fix sequence on Layer 6
  const [repairTrigger, setRepairTrigger] = useState(0);
  const [voiceOn, setVoiceOn] = useState(true);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const cameraRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const repairRafRef = useRef<number | null>(null);
  const cutPlayedRef = useRef(false);
  const fixedPlayedRef = useRef(false);

  useEffect(() => {
    cameraRef.current = cameraPos;
  }, [cameraPos]);

  const playLayerSegment = useCallback(
    (idx: number, restartSegment = true) => {
      const audio = audioRef.current;
      if (!audio) return;
      const bounds = LAYER_AUDIO_SEGMENTS[idx] ?? LAYER_AUDIO_SEGMENTS[0];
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
      audio.muted = !voiceOn || !soundEnabled;
      if (voiceOn && soundEnabled) {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => setAutoplayBlocked(false))
            .catch(() => setAutoplayBlocked(true));
        }
      } else {
        audio.pause();
      }
    },
    [voiceOn, soundEnabled]
  );

  // Start Layer 0 narration on initial open if allowed; clean up on unmount
  useEffect(() => {
    playLayerSegment(0, true);
    const audio = audioRef.current;
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (repairRafRef.current !== null) cancelAnimationFrame(repairRafRef.current);
      audio?.pause();
      stopNarration();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep mute & volume synchronized
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 1;
    audio.muted = !voiceOn || !soundEnabled;
    if (audio.muted) {
      audio.pause();
    }
  }, [voiceOn, soundEnabled]);

  // Stop playback precisely at the end of the active layer's segment so layers stay isolated
  useEffect(() => {
    let stopRaf = 0;
    const bounds = LAYER_AUDIO_SEGMENTS[targetLayer] ?? LAYER_AUDIO_SEGMENTS[0];

    const watch = () => {
      const audio = audioRef.current;
      if (audio && !audio.paused && !audio.ended && audio.currentTime >= bounds.end - 0.04) {
        audio.pause();
        audio.currentTime = bounds.end;
      }
      stopRaf = requestAnimationFrame(watch);
    };

    stopRaf = requestAnimationFrame(watch);
    return () => cancelAnimationFrame(stopRaf);
  }, [targetLayer, voiceOn, soundEnabled]);

  const handleToggleNarration = () => {
    unlockAudio();
    const willEnable = !voiceOn;
    setVoiceOn(willEnable);
    const audio = audioRef.current;
    if (audio) {
      audio.muted = !willEnable || !soundEnabled;
      if (willEnable && soundEnabled) {
        const bounds = LAYER_AUDIO_SEGMENTS[targetLayer] ?? LAYER_AUDIO_SEGMENTS[0];
        if (audio.currentTime < bounds.start || audio.currentTime >= bounds.end - 0.15) {
          if (audio.readyState >= 1) {
            audio.currentTime = bounds.start;
            pendingSeekRef.current = null;
          } else {
            pendingSeekRef.current = bounds.start;
          }
        }
        audio
          .play()
          .then(() => setAutoplayBlocked(false))
          .catch(() => setAutoplayBlocked(true));
      } else {
        audio.pause();
      }
    }
  };

  const animateCameraTo = (nextIdx: number) => {
    unlockAudio();
    const clamped = Math.max(0, Math.min(ZOOM_LAYERS.length - 1, nextIdx));
    if (clamped === targetLayer && Math.abs(cameraRef.current - clamped) < 0.01) {
      playLayerSegment(clamped, true);
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (clamped === ZOOM_LAYERS.length - 1) {
      playCorrectSound(soundEnabled);
    } else {
      playClickSound(soundEnabled);
    }

    setTargetLayer(clamped);
    setVisited((prev) => {
      const copy = new Set(prev);
      copy.add(clamped);
      return copy;
    });
    if (clamped !== ZOOM_LAYERS.length - 1) {
      if (repairRafRef.current !== null) {
        cancelAnimationFrame(repairRafRef.current);
        repairRafRef.current = null;
      }
      setRepairAnim(0);
      cutPlayedRef.current = false;
      fixedPlayedRef.current = false;
    }
    playLayerSegment(clamped, true);
    onProgress(clamped);

    const startPos = cameraRef.current;
    const distance = Math.abs(clamped - startPos);
    const duration = Math.min(1900, Math.max(700, 980 * Math.pow(distance, 0.55)));
    const startTs = performance.now();
    setIsZooming(true);

    const tick = (now: number) => {
      const raw = Math.min(1, (now - startTs) / duration);
      const eased = easeInOutCubic(raw);
      const nextPos = startPos + (clamped - startPos) * eased;
      setCameraPos(nextPos);
      if (raw < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setCameraPos(clamped);
        setIsZooming(false);
        if (clamped === ZOOM_LAYERS.length - 1) {
          cutPlayedRef.current = false;
          fixedPlayedRef.current = false;
          setRepairAnim(0);
          setRepairTrigger((n) => n + 1);
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (targetLayer !== ZOOM_LAYERS.length - 1 || isZooming || repairTrigger === 0) return;
    if (repairRafRef.current !== null) cancelAnimationFrame(repairRafRef.current);

    const duration = 2900;
    const startTs = performance.now();
    cutPlayedRef.current = false;
    fixedPlayedRef.current = false;

    const tickRepair = (now: number) => {
      const raw = Math.min(1, (now - startTs) / duration);
      setRepairAnim(raw);
      if (raw >= 0.42 && !cutPlayedRef.current) {
        cutPlayedRef.current = true;
        playCutSound(soundEnabled);
      }
      if (raw >= 0.88 && !fixedPlayedRef.current) {
        fixedPlayedRef.current = true;
        playCorrectSound(soundEnabled);
      }
      if (raw < 1) {
        repairRafRef.current = requestAnimationFrame(tickRepair);
      } else {
        repairRafRef.current = null;
      }
    };

    repairRafRef.current = requestAnimationFrame(tickRepair);
    return () => {
      if (repairRafRef.current !== null) {
        cancelAnimationFrame(repairRafRef.current);
        repairRafRef.current = null;
      }
    };
  }, [targetLayer, isZooming, repairTrigger, soundEnabled]);

  const replayScissorRepair = () => {
    playClickSound(soundEnabled);
    setRepairAnim(0);
    setRepairTrigger((n) => n + 1);
  };

  const layer = ZOOM_LAYERS[targetLayer];
  const isDeepest = targetLayer === ZOOM_LAYERS.length - 1;
  const activeScaleText = isZooming ? formatScaleFromPos(cameraPos) : layer.scaleLabel;
  const isCutStage = repairAnim >= 0.40 && repairAnim < 0.78;
  const isRepaired = repairAnim >= 0.78;
  const scissorVisible = repairAnim > 0.04 && repairAnim < 0.72;
  const scissorOpenAngle =
    repairAnim < 0.36
      ? 26 - Math.min(1, repairAnim / 0.36) * 8
      : repairAnim < 0.48
      ? 18 - ((repairAnim - 0.36) / 0.12) * 16
      : 2 + ((repairAnim - 0.48) / 0.24) * 14;
  const baseSeq = isRepaired
    ? ['C', 'A', 'T', 'C', 'G', 'T', 'G', 'G', 'A']
    : ['C', 'A', 'T', 'G', 'G', 'T', 'G', 'G', 'A'];
  const compMap: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };

  return (
    <div className="space-y-5 animate-fade-in-up">
      <audio
        ref={audioRef}
        src={STORY_AUDIO_SRC}
        preload="auto"
        onLoadedMetadata={(e) => {
          if (pendingSeekRef.current !== null) {
            e.currentTarget.currentTime = pendingSeekRef.current;
            pendingSeekRef.current = null;
          }
        }}
      />

      {/* Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs sm:text-sm text-amber-100 leading-relaxed">
        <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
        <p>{MOUSE_STORY_DISCLAIMER}</p>
      </div>

      {/* Interactive Layer Breadcrumb Trail */}
      <nav aria-label="Yakınlaştırma katmanları" className="flex flex-wrap items-center gap-1.5">
        {ZOOM_LAYERS.map((z, idx) => {
          const active = idx === targetLayer;
          const seen = visited.has(idx);
          return (
            <div key={z.id} className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => animateCameraTo(idx)}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[38px] ${
                  active
                    ? 'bg-cyan-400 text-[#061021] border-cyan-300'
                    : seen
                    ? 'bg-[#0e2646] text-cyan-200 border-cyan-500/35 hover:border-cyan-300'
                    : 'bg-[#0a1930] text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-600'
                }`}
              >
                {idx + 1}. {z.shortLabel}
              </button>
              {idx < ZOOM_LAYERS.length - 1 && (
                <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </nav>

      {/* MAIN CINEMATIC VIDEO-LIKE CLICK-TO-ZOOM VIEWPORT */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] overflow-hidden">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#030914] select-none">
          {/* Stacked photographic/3D layers driven by continuous optical cameraPos */}
          {ZOOM_LAYERS.map((item, idx) => {
            const delta = cameraPos - idx;
            // Only render layers near the camera for silky 60fps performance
            if (delta < -1.15 || delta > 1.15) return null;

            const isGeneLayer = idx === ZOOM_LAYERS.length - 1;
            const scale =
              delta >= 0
                ? (isGeneLayer ? 1.5 : 1) * Math.pow(5.6, delta)
                : (isGeneLayer ? 1.5 : 1) * Math.pow(0.28, -delta);

            let opacity = 1;
            if (delta > 0) {
              opacity = Math.max(0, 1 - Math.pow(delta, 1.35));
            } else if (delta < 0) {
              opacity = Math.max(0, Math.min(1, 1 + delta * 1.15));
            }

            const blurPx = Math.min(10, Math.abs(delta) * 9);
            const isInteractiveActive = !isZooming && idx === targetLayer && idx < ZOOM_LAYERS.length - 1;

            return (
              <div
                key={item.id}
                className="absolute inset-0 will-change-transform"
                style={{
                  transform: `scale(${scale.toFixed(4)})`,
                  transformOrigin: `${item.focalX}% ${item.focalY}%`,
                  opacity,
                  filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                  pointerEvents: isInteractiveActive ? 'auto' : 'none',
                  zIndex: 10 + idx,
                }}
              >
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover ${isGeneLayer ? 'brightness-[0.42]' : ''}`}
                />

                {/* Clickable glowing microscope dive target directly on the focal subject */}
                {isInteractiveActive && (
                  <button
                    type="button"
                    onClick={() => animateCameraTo(idx + 1)}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none cursor-pointer"
                    style={{
                      left: `${item.focalX}%`,
                      top: `${item.focalY}%`,
                    }}
                    aria-label={`${item.ctaLabel} — ${ZOOM_LAYERS[idx + 1].shortLabel} katmanına yakınlaş`}
                  >
                    <span className="relative flex h-20 w-20 sm:h-28 sm:w-28 items-center justify-center rounded-full border-2 border-dashed border-white/85 bg-cyan-400/10 shadow-[0_0_28px_rgba(34,211,238,0.45)] transition-transform duration-300 group-hover:scale-110">
                      <span
                        className="absolute inset-2 rounded-full border-2 animate-ping opacity-45"
                        style={{ borderColor: item.accent }}
                      />
                      <Crosshair className="w-7 h-7 sm:w-8 sm:h-8 text-white drop-shadow" />
                    </span>

                    <span
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/40 px-4 py-1.5 text-xs sm:text-sm font-bold text-white shadow-2xl backdrop-blur-md transition-transform group-hover:scale-105 whitespace-nowrap"
                      style={{ backgroundColor: 'rgba(6, 16, 33, 0.88)' }}
                    >
                      <ZoomIn className="w-3.5 h-3.5 text-cyan-300" />
                      <span>{item.ctaLabel}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-cyan-300" />
                    </span>
                  </button>
                )}
              </div>
            );
          })}

          {/* Layer 6 sharp interactive DNA base-pair + Cas9 scissor cut & repair overlay */}
          {cameraPos > 5.35 && (
            <div
              className="absolute inset-0 z-30 flex flex-col items-center justify-center p-3 sm:p-6 transition-opacity"
              style={{
                opacity: Math.max(0, Math.min(1, (cameraPos - 5.35) / 0.5)),
              }}
            >
              <div
                className="w-full max-w-3xl rounded-2xl border border-white/15 bg-[#050d1c] p-4 sm:p-6 backdrop-blur-md shadow-2xl space-y-3 sm:space-y-4"
                style={{ backgroundColor: 'rgba(4, 11, 24, 0.92)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs sm:text-sm font-bold text-white" style={{ color: '#ffffff' }}>
                    {isRepaired
                      ? 'Cas9 Makası Hatalı G Bazını Kesti ve Sağlıklı C–G ile Onardı ✓'
                      : isCutStage
                      ? 'Cas9 Moleküler Makası Çift Zinciri Kesiyor...'
                      : repairAnim > 0.04
                      ? 'gRNA + Cas9 Hedef Bölgeye Kilitleniyor...'
                      : 'Kurgusal Hatalı Gen Bölgesi (ATGG + TGG PAM)'}
                  </div>
                  <button
                    type="button"
                    onClick={replayScissorRepair}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/70 bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30 transition-colors"
                    style={{ color: '#cffafe' }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isRepaired ? 'Makası Tekrar Çalıştır' : 'Makasla Kes & Düzelt'}</span>
                  </button>
                </div>

                {/* Base pair ladder with animated Cas9 molecular scissors over index 3 */}
                <div className="relative overflow-x-auto py-2">
                  <div className="flex items-center justify-center gap-1.5 sm:gap-2.5 min-w-[360px]">
                    {baseSeq.map((topBase, i) => {
                      const isGene = i >= 1 && i <= 4;
                      const isMut = i === 3;
                      const isPam = i >= 5 && i <= 7;
                      const shiftRight = isCutStage && i > 3 ? 8 : 0;
                      const shiftLeft = isCutStage && i < 3 ? -8 : 0;

                      const topCls = isPam
                        ? 'bg-amber-600 border-amber-300 text-white'
                        : isMut
                        ? isRepaired
                          ? 'bg-emerald-600 border-emerald-300 text-white ring-2 ring-emerald-300/70'
                          : isCutStage
                          ? 'bg-rose-800/60 border-rose-400 border-dashed text-rose-200'
                          : 'bg-rose-600 border-yellow-300 text-white ring-2 ring-yellow-300/70'
                        : isGene
                        ? isRepaired
                          ? 'bg-emerald-800 border-emerald-400 text-white'
                          : 'bg-rose-700 border-rose-400 text-white'
                        : 'bg-slate-800 border-slate-600 text-slate-100';

                      const botCls = isPam
                        ? 'bg-amber-900 border-amber-500/60 text-amber-100'
                        : isMut && isRepaired
                        ? 'bg-emerald-900 border-emerald-400 text-emerald-100'
                        : isGene
                        ? isRepaired
                          ? 'bg-emerald-950 border-emerald-500/60 text-emerald-100'
                          : 'bg-rose-950 border-rose-500/60 text-rose-100'
                        : 'bg-slate-900 border-slate-700 text-slate-200';

                      return (
                        <div
                          key={i}
                          className="relative flex flex-col items-center gap-1 transition-transform duration-300"
                          style={{
                            transform: `translateX(${shiftRight + shiftLeft}px)`,
                          }}
                        >
                          <span className="h-4 text-[10px] font-bold" style={{ color: isRepaired ? '#6ee7b7' : '#fde047' }}>
                            {isMut ? (isRepaired ? '✓' : '▼') : ''}
                          </span>
                          <div
                            onClick={isMut ? replayScissorRepair : undefined}
                            className={`h-9 w-9 sm:h-11 sm:w-11 rounded-lg border-2 flex items-center justify-center font-mono text-base sm:text-lg font-extrabold transition-all ${topCls} ${
                              isMut ? 'cursor-pointer' : ''
                            }`}
                            style={{
                              opacity: isMut && isCutStage ? 0.28 : 1,
                              transform:
                                isMut && isCutStage
                                  ? 'translateY(-14px) scale(0.82)'
                                  : 'translateY(0) scale(1)',
                              color: '#ffffff',
                            }}
                          >
                            {isMut && isCutStage ? '✕' : topBase}
                          </div>
                          <div className="h-3 w-0.5 border-l-2 border-dashed border-slate-400/70" />
                          <div
                            className={`h-9 w-9 sm:h-11 sm:w-11 rounded-lg border flex items-center justify-center font-mono text-base sm:text-lg font-bold transition-all ${botCls}`}
                            style={{
                              opacity: isMut && isCutStage ? 0.28 : 1,
                              transform:
                                isMut && isCutStage
                                  ? 'translateY(14px) scale(0.82)'
                                  : 'translateY(0) scale(1)',
                              color: '#f8fafc',
                            }}
                          >
                            {isMut && isCutStage ? '✕' : compMap[topBase]}
                          </div>

                          {/* Animated SVG Molecular Scissors centered right over the mutated base */}
                          {isMut && scissorVisible && (
                            <svg
                              viewBox="-36 -36 72 72"
                              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 z-20 drop-shadow-[0_0_12px_rgba(244,63,94,0.85)]"
                              aria-hidden="true"
                            >
                              {repairAnim >= 0.36 && repairAnim <= 0.56 && (
                                <circle
                                  cx="0"
                                  cy="0"
                                  r={12 + (repairAnim - 0.36) * 110}
                                  fill="#fbbf24"
                                  fillOpacity={Math.max(0, 0.55 - (repairAnim - 0.36) * 2.5)}
                                />
                              )}
                              <g transform={`rotate(${-scissorOpenAngle})`}>
                                <path d="M-2 0 L28 -7 L31 -1 L-2 5 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
                                <circle cx="-13" cy="-10" r="7" fill="none" stroke="#c084fc" strokeWidth="3.5" />
                              </g>
                              <g transform={`rotate(${scissorOpenAngle})`}>
                                <path d="M-2 0 L28 7 L31 1 L-2 -5 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
                                <circle cx="-13" cy="10" r="7" fill="none" stroke="#22d3ee" strokeWidth="3.5" />
                              </g>
                              <circle cx="0" cy="0" r="3.5" fill="#f59e0b" />
                            </svg>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] sm:text-xs">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-semibold ${
                      isRepaired
                        ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                        : 'border-rose-400/50 bg-rose-500/15 text-rose-100'
                    }`}
                    style={{ color: isRepaired ? '#d1fae5' : '#ffe4e6' }}
                  >
                    {isRepaired
                      ? 'Onarılan 3. baz: C–G (Sağlıklı Dizi)'
                      : 'Hedef Gen 3. baz: G (Mutasyon → Makasla Kesiliyor)'}
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 text-amber-100 font-semibold"
                    style={{ color: '#fef3c7' }}
                  >
                    PAM Onay Dizisi: TGG
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Subtle optical microscope vignette */}
          <div
            className="pointer-events-none absolute inset-0 z-40"
            style={{
              background:
                'radial-gradient(circle at center, transparent 58%, rgba(2, 6, 18, 0.65) 100%)',
            }}
          />

          {/* Live HUD: Active Layer Badge (Top Right) */}
          <div className="pointer-events-none absolute top-3 right-3 z-50">
            <div
              className="rounded-full border border-white/25 px-3.5 py-1 text-[11px] sm:text-xs font-bold backdrop-blur-md"
              style={{ backgroundColor: 'rgba(4, 11, 24, 0.85)', color: layer.accent }}
            >
              Katman {targetLayer + 1} / {ZOOM_LAYERS.length} · {layer.shortLabel}
            </div>
          </div>

          {/* Live HUD: Continuous Optical Scale Bar (Bottom Left) */}
          <div className="pointer-events-none absolute bottom-3 left-3 z-50 flex items-center gap-2.5 rounded-lg border border-white/20 px-3 py-1.5 backdrop-blur-md" style={{ backgroundColor: 'rgba(4, 11, 24, 0.82)' }}>
            <div className="relative h-2 w-16 sm:w-24 border-b-2 border-x-2 border-white/90" />
            <span className="font-mono text-[11px] sm:text-xs font-bold text-white tabular-nums">
              {activeScaleText}
            </span>
          </div>

          {/* Continuous zoom depth progress line */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-50 h-1 bg-slate-900/80">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-violet-400 to-rose-400"
              style={{
                width: `${Math.round((cameraPos / (ZOOM_LAYERS.length - 1)) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Clean Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-[#081529] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => animateCameraTo(targetLayer - 1)}
              disabled={targetLayer === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-2 text-xs sm:text-sm font-medium text-slate-100 hover:border-cyan-400/60 disabled:opacity-40 disabled:cursor-not-allowed min-h-[42px]"
            >
              <Minimize2 className="w-4 h-4" />
              <span>Uzaklaş</span>
            </button>

            <button
              type="button"
              onClick={() => animateCameraTo(targetLayer + 1)}
              disabled={isDeepest}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-4 py-2 text-xs sm:text-sm font-bold text-[#061021] hover:bg-cyan-300 disabled:opacity-40 disabled:cursor-not-allowed min-h-[42px]"
            >
              <Maximize2 className="w-4 h-4" />
              <span>{isDeepest ? 'En Derin Katman' : layer.ctaLabel}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="hidden xl:inline">{layer.clickPrompt}</span>
            {autoplayBlocked && voiceOn && soundEnabled && (
              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  playLayerSegment(targetLayer, true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-[#1f1304] hover:bg-amber-300 min-h-[42px]"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Katman Sesini Başlat</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleNarration}
              aria-pressed={voiceOn && soundEnabled}
              title="Aktif katmanın sesli anlatımını aç / kapat"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors min-h-[42px] ${
                voiceOn && soundEnabled
                  ? 'border-violet-400 bg-violet-500/25 text-violet-100'
                  : 'border-slate-700 bg-[#0e213d] text-slate-200 hover:border-violet-400/70'
              }`}
            >
              {voiceOn && soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-violet-300" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span>{voiceOn && soundEnabled ? 'Sesli Anlatım Açık' : 'Sesli Anlatım Kapalı'}</span>
            </button>
            <button
              type="button"
              onClick={() => animateCameraTo(0)}
              disabled={targetLayer === 0 && !isZooming}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/60 disabled:opacity-40 min-h-[42px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>En Başa Dön</span>
            </button>
          </div>
        </div>

        {/* Layer Info Panel */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-white">{layer.title}</h2>
            <span className="font-mono text-xs sm:text-sm font-semibold text-cyan-300">
              Yaklaşık Ölçek: {layer.scaleLabel}
            </span>
          </div>

          <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-4xl">
            {layer.description}
          </p>

          <div className="rounded-xl border border-teal-500/35 bg-[#081529] px-4 py-3 text-xs sm:text-sm text-teal-200 leading-relaxed">
            <span className="font-semibold text-teal-300">Araştırma Ortamı: </span>
            {layer.envContext}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="rounded-xl border border-slate-800 bg-[#081529] p-4 space-y-1">
              <div className="text-xs font-semibold text-cyan-300">Kilit Bilgi</div>
              <p className="text-sm text-slate-200 leading-relaxed">{layer.keyFact}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#081529] p-4 space-y-1">
              <div className="text-xs font-semibold text-violet-300">Günlük Hayat Benzetmesi</div>
              <p className="text-sm text-slate-200 leading-relaxed">{layer.analogy}</p>
            </div>
          </div>

          {/* Step navigation footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => animateCameraTo(targetLayer - 1)}
              disabled={targetLayer === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0e213d] px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-cyan-400/60 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Önceki Katman</span>
            </button>

            {isDeepest ? (
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Tüm katmanları keşfettin!</span>
                </span>
                <button
                  type="button"
                  onClick={onGoToGames}
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-bold text-[#061021] hover:bg-cyan-300 transition-colors"
                >
                  <span>Oyunlara Geç</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => animateCameraTo(targetLayer + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-bold text-[#061021] hover:bg-cyan-300 transition-colors"
              >
                <span>{ZOOM_LAYERS[targetLayer + 1].shortLabel} Katmanına Yakınlaş</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
