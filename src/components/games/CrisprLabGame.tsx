import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  HelpCircle,
  X,
  Play,
} from 'lucide-react';
import {
  playClickSound,
  playCorrectSound,
  playCutSound,
  playWrongSound,
} from '../../utils/audio';

interface CrisprLabGameProps {
  soundEnabled: boolean;
  onBack: () => void;
  onFinish: (score: number) => void;
}

const STEP_LABELS = [
  '1. Hedefi Seç',
  '2. Rehberi Seç',
  '3. PAM Kontrol',
  '4. Kes',
  '5. Onar',
];

const DNA_BASES = ['A', 'T', 'G', 'C'] as const;
const RNA_BASES = ['A', 'U', 'G', 'C'] as const;
const VALID_PAMS = ['TGG', 'AGG', 'CGG', 'GGG'] as const;
const INVALID_PAMS = ['AAA', 'CGT', 'ATA', 'CAG', 'TTC', 'AGA', 'GCA'] as const;

const DNA_TO_RNA: Record<string, string> = {
  A: 'U',
  T: 'A',
  G: 'C',
  C: 'G',
};

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface LabChallenge {
  targetDna: string;
  correctGrna: string;
  grnaOptions: { id: string; label: string; seq: string; isCorrect: boolean }[];
  correctPam: string;
  pamOptions: { id: string; label: string; seq: string; isCorrect: boolean }[];
  leftFlank: string;
  rightFlank: string;
}

function generateSeq(len: number, pool: readonly string[]): string {
  let out = '';
  for (let i = 0; i < len; i++) out += pick(pool);
  return out;
}

function createLabChallenge(): LabChallenge {
  const targetDna = generateSeq(4, DNA_BASES);
  const correctGrna = targetDna
    .split('')
    .map((b) => DNA_TO_RNA[b])
    .join('');

  const decoySet = new Set<string>([correctGrna]);
  let guard = 0;
  while (decoySet.size < 4 && guard < 60) {
    guard++;
    // Mix close 1-base mutations and random decoys so choices require real reading
    if (Math.random() < 0.65) {
      const idx = Math.floor(Math.random() * 4);
      const others = RNA_BASES.filter((b) => b !== correctGrna[idx]);
      const mut =
        correctGrna.slice(0, idx) + pick(others) + correctGrna.slice(idx + 1);
      decoySet.add(mut);
    } else {
      decoySet.add(generateSeq(4, RNA_BASES));
    }
  }

  const grnaRaw = shuffle(Array.from(decoySet));
  const grnaOptions = grnaRaw.map((seq, i) => ({
    id: `g-${i}-${seq}`,
    label: `Anahtar ${i + 1}`,
    seq,
    isCorrect: seq === correctGrna,
  }));

  const correctPam = pick(VALID_PAMS);
  const badPams = shuffle([...INVALID_PAMS]).slice(0, 3);
  const pamLetters = ['A', 'B', 'C', 'D'];
  const pamOptions = shuffle([correctPam, ...badPams]).map((seq, i) => ({
    id: `p-${i}-${seq}`,
    label: `İşaret ${pamLetters[i]}`,
    seq,
    isCorrect: seq === correctPam,
  }));

  let leftFlank = generateSeq(4, DNA_BASES);
  while (leftFlank === targetDna) leftFlank = generateSeq(4, DNA_BASES);
  let rightFlank = generateSeq(4, DNA_BASES);
  while (rightFlank === targetDna) rightFlank = generateSeq(4, DNA_BASES);

  return {
    targetDna,
    correctGrna,
    grnaOptions,
    correctPam,
    pamOptions,
    leftFlank,
    rightFlank,
  };
}

const HELP_STEPS = [
  {
    title: '1. Hatalı geni seç',
    text: 'DNA zinciri üzerinde kırmızı renkle işaretli hatalı gen kutusuna doğrudan tıkla.',
  },
  {
    title: '2. 4 anahtardan doğru olanı bul',
    text: 'A–U, T–A, G–C, C–G kuralına uyan rehber RNA anahtarını animasyonun altından seç.',
  },
  {
    title: '3. Geçerli PAM işaretini onayla',
    text: 'Sonu iki G harfi (NGG) ile biten durak işaretine doğrudan sahne üzerinde tıkla.',
  },
  {
    title: '4. Cas9 makasını çalıştır',
    text: 'DNA’nın üzerinde beliren Cas9 makasına tıkla ve zincirin kesilişini izle.',
  },
  {
    title: '5. Kesilen DNA’yı onar',
    text: 'Açılan boşluğun altında beliren NHEJ veya HDR onarım yoluna tıklayarak deneyi bitir.',
  },
];

function LabHelpOverlay({ onClose }: { onClose: () => void }) {
  const [animIdx, setAnimIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setAnimIdx((prev) => (prev + 1) % HELP_STEPS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  const current = HELP_STEPS[animIdx];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 animate-fade-in-up"
      role="dialog"
      aria-modal="true"
      aria-label="Cas9 Laboratuvarı nasıl oynanır?"
    >
      <div className="w-full max-w-xl rounded-2xl border border-slate-700 bg-[#0b1b33] p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-cyan-300">Cas9 Laboratuvarı · Kısa Rehber</div>
            <h3 className="text-xl font-bold text-white mt-0.5">Nasıl Yapılır?</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yardımı kapat"
            className="rounded-lg border border-slate-700 bg-[#0e213d] p-2 text-slate-300 hover:text-white hover:border-cyan-400/60"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live animated mini-demo preview */}
        <div className="rounded-xl border border-slate-800 bg-[#050e1d] p-3 overflow-hidden">
          <svg
            viewBox="0 0 460 155"
            className="w-full h-36 sm:h-40"
            aria-label="Oynanış önizleme animasyonu"
          >
            {/* DNA Rails */}
            {animIdx < 3 ? (
              <>
                <line x1="25" y1="62" x2="435" y2="62" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
                <line x1="25" y1="86" x2="435" y2="86" stroke="#818cf8" strokeWidth="5" strokeLinecap="round" />
              </>
            ) : (
              <>
                <line x1="25" y1="62" x2={animIdx === 4 ? 226 : 210} y2="62" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
                <line x1="25" y1="86" x2={animIdx === 4 ? 226 : 210} y2="86" stroke="#818cf8" strokeWidth="5" strokeLinecap="round" />
                <line x1={animIdx === 4 ? 234 : 250} y1="62" x2="435" y2="62" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
                <line x1={animIdx === 4 ? 234 : 250} y1="86" x2="435" y2="86" stroke="#818cf8" strokeWidth="5" strokeLinecap="round" />
              </>
            )}

            {/* Target gene box */}
            <rect
              x="145"
              y="44"
              width="120"
              height="60"
              rx="10"
              fill={animIdx === 4 ? '#059669' : '#e11d48'}
              fillOpacity="0.9"
              stroke={animIdx === 0 ? '#fde047' : 'none'}
              strokeWidth={animIdx === 0 ? 3 : 0}
            />
            <text x="205" y="79" textAnchor="middle" fill="#fff" fontSize="14" fontFamily="monospace" fontWeight="700">
              {animIdx === 4 ? 'ONARILDI' : 'HATALI GEN'}
            </text>

            {/* Step 0: Pulsing pointer ring on target */}
            {animIdx === 0 && (
              <circle cx="205" cy="74" r="38" fill="none" stroke="#fde047" strokeWidth="2.5" strokeDasharray="6 5" className="svg-pulse" />
            )}

            {/* Step 1: 4 neutral gRNA keys sliding up */}
            {animIdx === 1 && (
              <g className="animate-fade-in-up">
                {[0, 1, 2, 3].map((k) => {
                  const x = 66 + k * 84;
                  const hi = k === 2;
                  return (
                    <g key={k}>
                      <rect
                        x={x}
                        y={hi ? 112 : 118}
                        width="72"
                        height="28"
                        rx="7"
                        fill={hi ? '#0d9488' : '#1e293b'}
                        stroke={hi ? '#5eead4' : '#475569'}
                        strokeWidth={hi ? 2.5 : 1.5}
                      />
                      <text x={x + 36} y={hi ? 130 : 136} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">
                        Anahtar {k + 1}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* Step 2: PAM highlight */}
            <rect
              x="280"
              y="44"
              width="72"
              height="60"
              rx="10"
              fill={animIdx === 2 ? '#d97706' : '#334155'}
              fillOpacity={animIdx === 2 ? 0.95 : 0.45}
              stroke={animIdx === 2 ? '#fde047' : '#64748b'}
              strokeWidth={animIdx === 2 ? 3 : 1.5}
            />
            <text x="316" y="70" textAnchor="middle" fill="#fef3c7" fontSize="10" fontWeight="700">
              PAM
            </text>
            <text x="316" y="88" textAnchor="middle" fill="#fff" fontSize="13" fontFamily="monospace" fontWeight="700">
              {animIdx >= 2 ? 'NGG' : '???'}
            </text>

            {/* Step 3: Scissor blades closing over DNA */}
            {animIdx === 3 && (
              <g transform="translate(230, 34)">
                <line x1="-18" y1="-22" x2="10" y2="28" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" />
                <line x1="18" y1="-22" x2="-10" y2="28" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
                <circle cx="0" cy="6" r="5" fill="#fbbf24" />
                <circle cx="0" cy="40" r="16" fill="#22d3ee" fillOpacity="0.25" stroke="#22d3ee" strokeWidth="2" className="svg-pulse" />
              </g>
            )}

            {/* Step 4: Repair patch */}
            {animIdx === 4 && (
              <g className="animate-fade-in-up">
                <rect x="220" y="54" width="20" height="40" rx="5" fill="#10b981" />
                <rect x="130" y="116" width="90" height="28" rx="7" fill="#334155" stroke="#fbbf24" strokeWidth="1.5" />
                <text x="175" y="134" textAnchor="middle" fill="#fde68a" fontSize="10.5" fontWeight="700">NHEJ</text>
                <rect x="240" y="116" width="90" height="28" rx="7" fill="#065f46" stroke="#34d399" strokeWidth="2" />
                <text x="285" y="134" textAnchor="middle" fill="#d1fae5" fontSize="10.5" fontWeight="700">HDR</text>
              </g>
            )}
          </svg>
        </div>

        {/* Active step caption */}
        <div className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-4 py-3 space-y-1">
          <div className="text-sm font-bold text-cyan-200">{current.title}</div>
          <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">{current.text}</p>
        </div>

        {/* Step dots selector */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {HELP_STEPS.map((s, i) => (
              <button
                key={s.title}
                type="button"
                onClick={() => setAnimIdx(i)}
                aria-label={`${i + 1}. adımı göster`}
                className={`h-2.5 rounded-full transition-all ${
                  i === animIdx ? 'w-7 bg-cyan-400' : 'w-2.5 bg-slate-600 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-bold text-[#061021] hover:bg-cyan-300 transition-colors"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Laboratuvara Başla</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function CrisprLabGame({ soundEnabled, onBack, onFinish }: CrisprLabGameProps) {
  const [challenge, setChallenge] = useState<LabChallenge>(() => createLabChallenge());
  const [step, setStep] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [showHelp, setShowHelp] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<string>(
    'Animasyon üzerindeki kırmızı hatalı gen bölgesine doğrudan tıklayarak başla.'
  );
  const [wrongKeyId, setWrongKeyId] = useState<string | null>(null);
  const [wrongPamId, setWrongPamId] = useState<string | null>(null);
  const [cutPhase, setCutPhase] = useState<'idle' | 'swoop' | 'snip' | 'split'>('idle');
  const [repairChoice, setRepairChoice] = useState<'nhej' | 'hdr' | null>(null);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const hasCut = cutPhase === 'split';
  const isCutting = cutPhase === 'swoop' || cutPhase === 'snip';

  const handleSelectNormalDna = () => {
    if (step !== 1) return;
    playWrongSound(soundEnabled);
    setFeedback('Burası normal DNA bölgesi. Kırmızı renkli hatalı gen kutusuna tıkla.');
  };

  const handleSelectTarget = () => {
    if (step !== 1) return;
    playCorrectSound(soundEnabled);
    setScore((s) => s + 20);
    setStep(2);
    setFeedback(
      `Harika! Hatalı gen (${challenge.targetDna}) kilitlendi. Şimdi aşağıdaki 4 anahtardan doğru eşleşen rehber RNA’yı seç.`
    );
  };

  const handlePickGrna = (opt: LabChallenge['grnaOptions'][number]) => {
    if (step !== 2) return;
    if (opt.isCorrect) {
      playCorrectSound(soundEnabled);
      setWrongKeyId(null);
      setScore((s) => s + 25);
      setStep(3);
      setFeedback(
        `Doğru eşleşme! ${opt.seq} dizisi ${challenge.targetDna} ile bağlandı. Şimdi geçerli PAM işaretini sahne üzerinden seç.`
      );
    } else {
      playWrongSound(soundEnabled);
      setWrongKeyId(opt.id);
      setFeedback(
        `Bu anahtar (${opt.seq}) tam uyuşmadı. İpucu: DNA’daki A→U, T→A, G→C, C→G eşleşmesine dikkat et.`
      );
    }
  };

  const handlePickPam = (opt: LabChallenge['pamOptions'][number]) => {
    if (step !== 3) return;
    if (opt.isCorrect) {
      playCorrectSound(soundEnabled);
      setWrongPamId(null);
      setScore((s) => s + 25);
      setStep(4);
      setFeedback(
        `Doğru! ${opt.seq} sonu “GG” ile bittiği için geçerli PAM (NGG) işaretidir. Şimdi kesim için Cas9 makasına tıkla!`
      );
    } else {
      playWrongSound(soundEnabled);
      setWrongPamId(opt.id);
      setFeedback(
        `${opt.seq} geçerli bir PAM işareti değil. Son iki harfi “GG” olan seçeneği bul.`
      );
    }
  };

  const handleTriggerCut = () => {
    if (step !== 4 || isCutting || hasCut) return;
    clearTimers();
    setCutPhase('swoop');
    setFeedback('Cas9 makası kesim noktasına iniyor...');

    const t1 = window.setTimeout(() => {
      playCutSound(soundEnabled);
      setCutPhase('snip');
      setFeedback('Şak! Çift zincir kesiliyor...');
    }, 360);

    const t2 = window.setTimeout(() => {
      setCutPhase('split');
      setScore((s) => s + 30);
      setStep(5);
      setFeedback(
        'Kesim tamamlandı! Şimdi DNA’nın altında açılan NHEJ veya HDR onarım yoluna tıkla.'
      );
    }, 920);

    timersRef.current = [t1, t2];
  };

  const handleRepair = (mode: 'nhej' | 'hdr') => {
    if (step !== 5 || repairChoice) return;
    playCorrectSound(soundEnabled);
    setRepairChoice(mode);
    const total = score + 20;
    setScore(total);
    setStep(6);
    setFeedback(
      mode === 'hdr'
        ? 'Tamamlandı! Hücre, sağlam şablonu kullanarak DNA’yı hatasız şekilde onardı.'
        : 'Tamamlandı! Hücre kesik uçları hızla birleştirdi; bu yöntem hızlıdır ama küçük bir eksiklik bırakabilir.'
    );
    onFinish(total);
  };

  const handleReset = () => {
    clearTimers();
    playClickSound(soundEnabled);
    setChallenge(createLabChallenge());
    setStep(1);
    setScore(0);
    setWrongKeyId(null);
    setWrongPamId(null);
    setCutPhase('idle');
    setRepairChoice(null);
    setFeedback('Animasyon üzerindeki kırmızı hatalı gen bölgesine doğrudan tıklayarak başla.');
  };

  const simpleTitle =
    step === 1
      ? '1. Adım: Hatalı geni animasyon üzerinde seç'
      : step === 2
      ? '2. Adım: 4 anahtardan uygun rehber RNA’yı seç'
      : step === 3
      ? '3. Adım: Geçerli durak işaretini (PAM) seç'
      : step === 4
      ? '4. Adım: Cas9 makasına tıkla ve DNA’yı kes'
      : step === 5
      ? '5. Adım: Onarım yolunu animasyon üzerinden seç'
      : 'Harika iş çıkardın!';

  const scissorY = cutPhase === 'idle' ? 38 : cutPhase === 'swoop' ? 92 : 98;
  const bladeAngle = cutPhase === 'snip' ? 8 : cutPhase === 'split' ? 34 : 28;
  const dnaGap = hasCut ? (repairChoice ? 8 : 26) : 0;

  return (
    <div className="space-y-5 animate-fade-in-up">
      {showHelp && <LabHelpOverlay onClose={() => setShowHelp(false)} />}

      {/* Top toolbar with persistent Yardım button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0b1b33] px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:border-cyan-400/60 min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Geri · Oyunlara Dön</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm tabular-nums">
          <span className="text-slate-300 font-medium">Puan: {score}</span>
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setShowHelp(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 min-h-[36px]"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Yardım</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0b1b33] px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-400 min-h-[36px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Yeniden</span>
          </button>
        </div>
      </div>

      {/* Simple disclaimer */}
      <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">
        <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
        <span>
          Bu ekran, hedef dizi seçiminin bilgisayarda tasarlandığı (In Silico) ve Cas9 kesim-onarımının kontrollü laboratuvar kabındaki hücre kültüründe uygulandığı (In Vitro) bir deney benzetimidir.
        </span>
      </div>

      <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-4 sm:p-6 space-y-5">
        {/* Clean 5-step progress rail */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {STEP_LABELS.map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <div
                key={label}
                className={`rounded-lg border px-1.5 py-2 text-center text-[10px] sm:text-xs font-semibold truncate ${
                  done
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                    : active
                    ? 'border-cyan-400 bg-cyan-400 text-[#061021]'
                    : 'border-slate-800 bg-[#081529] text-slate-500'
                }`}
              >
                {done ? '✓ ' : ''}
                {label}
              </div>
            );
          })}
        </div>

        {/* Title + Live feedback */}
        <div className="space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-bold text-white">{simpleTitle}</h2>
          <p className="text-xs sm:text-sm text-cyan-100 leading-relaxed">{feedback}</p>
        </div>

        {/* FULLY INTERACTIVE SVG STAGE (No bottom choice buttons!) */}
        <div className="rounded-2xl border border-slate-800 bg-[#050e1d] p-2 sm:p-4 overflow-hidden">
          <svg
            viewBox="0 0 720 330"
            className="w-full h-auto block select-none"
            role="img"
            aria-label="İnteraktif Cas9 Laboratuvarı animasyon sahnesi"
          >
            <defs>
              <radialGradient id="labStageBg" cx="50%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#122b52" />
                <stop offset="100%" stopColor="#040b18" />
              </radialGradient>
            </defs>
            <rect width="720" height="330" rx="16" fill="url(#labStageBg)" />

            {/* Subtle DNA cut guide line during step 4 */}
            {step === 4 && (
              <line
                x1="330"
                y1="72"
                x2="330"
                y2="180"
                stroke="#22d3ee"
                strokeOpacity="0.4"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
            )}

            {/* Left & Right DNA backbones (physically split when cut!) */}
            <line
              x1="24"
              y1="108"
              x2={330 - dnaGap}
              y2="108"
              stroke="#38bdf8"
              strokeWidth="8"
              strokeLinecap="round"
              style={{ transition: 'all 0.35s ease' }}
            />
            <line
              x1="24"
              y1="144"
              x2={330 - dnaGap}
              y2="144"
              stroke="#818cf8"
              strokeWidth="8"
              strokeLinecap="round"
              style={{ transition: 'all 0.35s ease' }}
            />
            <line
              x1={330 + dnaGap}
              y1="108"
              x2="696"
              y2="108"
              stroke="#38bdf8"
              strokeWidth="8"
              strokeLinecap="round"
              style={{ transition: 'all 0.35s ease' }}
            />
            <line
              x1={330 + dnaGap}
              y1="144"
              x2="696"
              y2="144"
              stroke="#818cf8"
              strokeWidth="8"
              strokeLinecap="round"
              style={{ transition: 'all 0.35s ease' }}
            />

            {/* Left Normal DNA Segment (clickable decoy in step 1) */}
            <g
              onClick={handleSelectNormalDna}
              style={{ cursor: step === 1 ? 'pointer' : 'default' }}
            >
              <rect
                x="44"
                y="88"
                width="126"
                height="76"
                rx="14"
                fill="#0c264a"
                stroke="#38bdf8"
                strokeWidth={step === 1 ? 2.5 : 1.5}
              />
              <text x="107" y="116" textAnchor="middle" fill="#93c5fd" fontSize="11" fontWeight="700">
                NORMAL DNA
              </text>
              <text x="107" y="142" textAnchor="middle" fill="#e0f2fe" fontSize="17" fontFamily="monospace" fontWeight="700">
                {challenge.leftFlank}
              </text>
            </g>

            {/* Target Mutant Gene Block (clickable in step 1) */}
            <g
              onClick={handleSelectTarget}
              style={{ cursor: step === 1 ? 'pointer' : 'default' }}
              className={step === 1 ? 'svg-pulse' : ''}
            >
              <rect
                x="194"
                y="84"
                width={hasCut ? Math.max(100, 212 - dnaGap) : 212}
                height="84"
                rx="16"
                fill={
                  repairChoice === 'hdr'
                    ? '#059669'
                    : repairChoice === 'nhej'
                    ? '#b45309'
                    : '#e11d48'
                }
                fillOpacity="0.92"
                stroke={step === 1 ? '#fde047' : step >= 2 ? '#fda4af' : '#fb7185'}
                strokeWidth={step === 1 ? 3.5 : 2}
              />
              <text x="300" y="114" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">
                {repairChoice === 'hdr'
                  ? 'DÜZELDİ ✓'
                  : repairChoice === 'nhej'
                  ? 'BANTLANDI'
                  : 'HATALI GEN'}
              </text>
              <text
                x="300"
                y="144"
                textAnchor="middle"
                fill="#ffe4e6"
                fontSize="22"
                fontFamily="monospace"
                fontWeight="800"
                letterSpacing="3"
              >
                {challenge.targetDna}
              </text>
              {step === 1 && (
                <text x="300" y="186" textAnchor="middle" fill="#fde047" fontSize="12" fontWeight="700">
                  ▲ Seçmek için buraya tıkla
                </text>
              )}
            </g>

            {/* PAM Slot on DNA Strand */}
            <g>
              <rect
                x="424"
                y="86"
                width="108"
                height="80"
                rx="14"
                fill={step >= 4 ? '#d97706' : '#334155'}
                fillOpacity={step >= 4 ? 0.95 : 0.65}
                stroke={step === 3 ? '#fde047' : '#fbbf24'}
                strokeWidth={step === 3 ? 3 : 2}
              />
              <text x="478" y="114" textAnchor="middle" fill="#fef3c7" fontSize="11.5" fontWeight="700">
                PAM
              </text>
              <text
                x="478"
                y="143"
                textAnchor="middle"
                fill="#fff"
                fontSize="20"
                fontFamily="monospace"
                fontWeight="800"
              >
                {step >= 4 ? `${challenge.correctPam} ✓` : '???'}
              </text>
            </g>

            {/* Right Normal DNA Segment (clickable decoy in step 1) */}
            <g
              onClick={handleSelectNormalDna}
              style={{ cursor: step === 1 ? 'pointer' : 'default' }}
            >
              <rect
                x="550"
                y="88"
                width="126"
                height="76"
                rx="14"
                fill="#0c264a"
                stroke="#38bdf8"
                strokeWidth={step === 1 ? 2.5 : 1.5}
              />
              <text x="613" y="116" textAnchor="middle" fill="#93c5fd" fontSize="11" fontWeight="700">
                NORMAL DNA
              </text>
              <text x="613" y="142" textAnchor="middle" fill="#e0f2fe" fontSize="17" fontFamily="monospace" fontWeight="700">
                {challenge.rightFlank}
              </text>
            </g>

            {/* Docked correct gRNA after step 2 */}
            {step >= 3 && (
              <g className="animate-fade-in-up">
                <rect x="206" y="176" width="188" height="32" rx="9" fill="#0d9488" stroke="#5eead4" strokeWidth="2" />
                <text x="300" y="197" textAnchor="middle" fill="#fff" fontSize="14" fontFamily="monospace" fontWeight="800">
                  gRNA: {challenge.correctGrna}
                </text>
              </g>
            )}

            {/* STEP 2: 4 NEUTRAL INTERACTIVE gRNA KEYS DIRECTLY ON THE CANVAS */}
            {step === 2 && (
              <g className="animate-fade-in-up">
                <text x="360" y="218" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
                  {challenge.targetDna} dizisine uygun anahtara tıkla (A–U · T–A · G–C · C–G)
                </text>
                {challenge.grnaOptions.map((opt, idx) => {
                  const x = 62 + idx * 154;
                  const isWrong = wrongKeyId === opt.id;
                  return (
                    <g
                      key={opt.id}
                      transform={`translate(${x}, 234)`}
                      onClick={() => handlePickGrna(opt)}
                      style={{ cursor: 'pointer' }}
                    >
                      <rect
                        width="138"
                        height="70"
                        rx="14"
                        fill={isWrong ? '#4c0519' : '#0f2544'}
                        stroke={isWrong ? '#fb7185' : '#64748b'}
                        strokeWidth={isWrong ? 3 : 2}
                      />
                      <text
                        x="69"
                        y="25"
                        textAnchor="middle"
                        fill={isWrong ? '#fecdd3' : '#94a3b8'}
                        fontSize="11.5"
                        fontWeight="700"
                      >
                        {opt.label}
                      </text>
                      <text
                        x="69"
                        y="52"
                        textAnchor="middle"
                        fill="#fff"
                        fontSize="20"
                        fontFamily="monospace"
                        fontWeight="800"
                        letterSpacing="2"
                      >
                        {opt.seq}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* STEP 3: 4 NEUTRAL INTERACTIVE PAM CHIPS DIRECTLY ON THE CANVAS */}
            {step === 3 && (
              <g className="animate-fade-in-up">
                <text x="360" y="226" textAnchor="middle" fill="#fde68a" fontSize="13" fontWeight="700">
                  Sonu “GG” (NGG) olan geçerli PAM işaretine tıkla
                </text>
                {challenge.pamOptions.map((opt, idx) => {
                  const x = 62 + idx * 154;
                  const isWrong = wrongPamId === opt.id;
                  return (
                    <g
                      key={opt.id}
                      transform={`translate(${x}, 240)`}
                      onClick={() => handlePickPam(opt)}
                      style={{ cursor: 'pointer' }}
                    >
                      <rect
                        width="138"
                        height="66"
                        rx="14"
                        fill={isWrong ? '#4c0519' : '#0f2544'}
                        stroke={isWrong ? '#fb7185' : '#64748b'}
                        strokeWidth={isWrong ? 3 : 2}
                      />
                      <text
                        x="69"
                        y="24"
                        textAnchor="middle"
                        fill={isWrong ? '#fecdd3' : '#94a3b8'}
                        fontSize="11.5"
                        fontWeight="700"
                      >
                        {opt.label}
                      </text>
                      <text
                        x="69"
                        y="50"
                        textAnchor="middle"
                        fill="#fff"
                        fontSize="20"
                        fontFamily="monospace"
                        fontWeight="800"
                        letterSpacing="2"
                      >
                        {opt.seq}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* STEP 4 & CUT ANIMATION: REAL INTERACTIVE CAS9 SCISSORS */}
            {(step === 4 || (step === 5 && cutPhase === 'split')) && (
              <g
                transform={`translate(330, ${scissorY})`}
                onClick={handleTriggerCut}
                style={{
                  cursor: step === 4 && !isCutting ? 'pointer' : 'default',
                  transition: 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {/* Glow hit area in step 4 */}
                {step === 4 && !isCutting && (
                  <circle
                    r="40"
                    fill="#8b5cf6"
                    fillOpacity="0.18"
                    stroke="#a78bfa"
                    strokeWidth="2.5"
                    strokeDasharray="6 5"
                    className="svg-pulse"
                  />
                )}

                {/* Scissor blade 1 */}
                <g
                  transform={`rotate(${-bladeAngle})`}
                  style={{ transition: 'transform 0.18s ease-in-out' }}
                >
                  <line x1="0" y1="0" x2="0" y2="42" stroke="#e2e8f0" strokeWidth="7" strokeLinecap="round" />
                  <circle cx="0" cy="-22" r="11" fill="none" stroke="#a78bfa" strokeWidth="5.5" />
                </g>

                {/* Scissor blade 2 */}
                <g
                  transform={`rotate(${bladeAngle})`}
                  style={{ transition: 'transform 0.18s ease-in-out' }}
                >
                  <line x1="0" y1="0" x2="0" y2="42" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" />
                  <circle cx="0" cy="-22" r="11" fill="none" stroke="#22d3ee" strokeWidth="5.5" />
                </g>

                {/* Pivot rivet */}
                <circle r="6.5" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />

                {/* Spark burst on snip */}
                {cutPhase === 'snip' && (
                  <g>
                    <circle cx="0" cy="28" r="24" fill="#22d3ee" fillOpacity="0.35" stroke="#fef08a" strokeWidth="3" />
                    <line x1="-26" y1="12" x2="-12" y2="22" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
                    <line x1="26" y1="12" x2="12" y2="22" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
                    <line x1="-24" y1="42" x2="-10" y2="34" stroke="#22d3ee" strokeWidth="3" strokeLinecap="round" />
                    <line x1="24" y1="42" x2="10" y2="34" stroke="#22d3ee" strokeWidth="3" strokeLinecap="round" />
                  </g>
                )}
              </g>
            )}

            {/* Clean clickable callout pill below DNA during step 4 */}
            {step === 4 && !isCutting && (
              <g
                transform="translate(360, 260)"
                onClick={handleTriggerCut}
                style={{ cursor: 'pointer' }}
                className="animate-fade-in-up"
              >
                <rect x="-126" y="-22" width="252" height="44" rx="22" fill="#7c3aed" stroke="#c4b5fd" strokeWidth="2" />
                <text x="0" y="5" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800">
                  ▲ Kesmek için makasa tıkla!
                </text>
              </g>
            )}

            {/* STEP 5: INTERACTIVE REPAIR PATHWAYS DIRECTLY ON CANVAS */}
            {step === 5 && (
              <g className="animate-fade-in-up">
                <text x="360" y="230" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
                  Açılan boşluğu nasıl onarmak istiyorsun? Birine tıkla:
                </text>

                {/* NHEJ */}
                <g
                  transform="translate(95, 244)"
                  onClick={() => handleRepair('nhej')}
                  style={{ cursor: 'pointer' }}
                >
                  <rect width="248" height="68" rx="14" fill="#451a03" stroke="#fbbf24" strokeWidth="2.2" />
                  <text x="124" y="27" textAnchor="middle" fill="#fde68a" fontSize="14" fontWeight="800">
                    NHEJ · Hızlıca Bantla
                  </text>
                  <text x="124" y="49" textAnchor="middle" fill="#fef3c7" fontSize="11.5">
                    Uçları hızlı birleştirir, küçük fark kalabilir
                  </text>
                </g>

                {/* HDR */}
                <g
                  transform="translate(377, 244)"
                  onClick={() => handleRepair('hdr')}
                  style={{ cursor: 'pointer' }}
                >
                  <rect width="248" height="68" rx="14" fill="#064e3b" stroke="#34d399" strokeWidth="2.2" />
                  <text x="124" y="27" textAnchor="middle" fill="#a7f3d0" fontSize="14" fontWeight="800">
                    HDR · Şablonla Düzgün Onar
                  </text>
                  <text x="124" y="49" textAnchor="middle" fill="#d1fae5" fontSize="11.5">
                    Sağlam kopyaya bakarak hatasız tamir eder
                  </text>
                </g>
              </g>
            )}

            {/* Animated repair patch sealed into gap */}
            {repairChoice && (
              <g className="animate-fade-in-up">
                <rect
                  x="316"
                  y="96"
                  width="28"
                  height="60"
                  rx="7"
                  fill={repairChoice === 'hdr' ? '#10b981' : '#f59e0b'}
                  stroke="#fff"
                  strokeWidth="2"
                />
                <text x="360" y="254" textAnchor="middle" fill={repairChoice === 'hdr' ? '#6ee7b7' : '#fcd34d'} fontSize="15" fontWeight="800">
                  {repairChoice === 'hdr'
                    ? '✓ DNA sağlam şablonla hatasız onarıldı!'
                    : '✓ DNA uçları hızlıca birleştirildi!'}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Completion summary bar */}
        {step === 6 && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-5 animate-fade-in-up">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-7 h-7 text-emerald-300 shrink-0" />
              <div>
                <div className="text-base font-bold text-white">Tebrikler, laboratuvar tamam!</div>
                <div className="text-sm text-emerald-100 tabular-nums">Kazanılan Puan: {score}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-slate-600 bg-[#0d1f3a] px-4 py-2.5 text-sm font-medium text-white hover:border-cyan-400"
              >
                Yeni Gen ile Tekrar Yap
              </button>
              <button
                type="button"
                onClick={onBack}
                className="rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-[#061021] hover:bg-cyan-300"
              >
                Oyun Menüsü
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
