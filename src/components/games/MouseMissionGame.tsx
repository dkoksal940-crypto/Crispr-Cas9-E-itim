import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import {
  playClickSound,
  playCorrectSound,
  playCutSound,
  playWrongSound,
} from '../../utils/audio';

interface MissionOption {
  label: string;
  isCorrect: boolean;
  feedback: string;
}

interface MissionCase {
  id: string;
  title: string;
  subtitle: string;
  problemSummary: string;
  healthySeq: string;
  mutantSeq: string;
  mutantIndex: number;
  grnaSeq: string;
  pam: string;
  repairGoal: 'hdr' | 'nhej';
  afterSeq: string;
  afterStatus: 'clean' | 'indel' | 'knockout';
  afterNote: string;
  step1Options: MissionOption[];
  step2Options: MissionOption[];
  step3Options: MissionOption[];
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

const RAW_MISSIONS: MissionCase[] = [
  {
    id: 'coat',
    title: 'Görev 1 · Kürk Pigment Geni Onarımı',
    subtitle: 'Kurgusal Fare Modeli A · Canlı Gözlem (In Vivo) ve Dijital Analiz (In Silico)',
    problemSummary:
      'Bütün halindeki canlı bir fare modelinde gözlenen kürk pigmenti farkının (In Vivo) ardından bilgisayar ekranındaki sekans taramasında 4. bazda tek harflik mutasyon saptandı (In Silico). Sorunu tanı, kontrollü onarımı uygula ve değerlendir.',
    healthySeq: 'CTAGGC',
    mutantSeq: 'CTAAGC',
    mutantIndex: 3,
    grnaSeq: 'GAUUCG',
    pam: 'TGG',
    repairGoal: 'hdr',
    afterSeq: 'CTAGGC',
    afterStatus: 'clean',
    afterNote: 'Sekans sağlıklı CTAGGC dizisine döndü · Hedef dışı tarama: Temiz (0 eşleşme)',
    step1Options: [
      {
        label: '4. bazda G yerine A mutasyonu var (PAM: TGG uygun)',
        isCorrect: true,
        feedback: 'Doğru teşhis! Kırmızı işaretlenen 4. baz ve TGG onay işareti kilitlendi.',
      },
      {
        label: '1. bazda C yerine T silinmesi var',
        isCorrect: false,
        feedback: 'İki dizinin 1. harfi de C. Animasyondaki 4. baza dikkat et.',
      },
      {
        label: 'PAM işareti eksik olduğu için kesim yapılamaz',
        isCorrect: false,
        feedback: 'TGG sonu GG ile bittiği için geçerli bir PAM işaretidir.',
      },
      {
        label: '6. bazda C yerine G dönüşümü görülüyor',
        isCorrect: false,
        feedback: 'Her iki dizinin son bazı da C’dir; fark 4. sıradadır.',
      },
    ],
    step2Options: [
      {
        label: 'gRNA (GAUUCG) + Cas9 + HDR sağlam DNA şablonu',
        isCorrect: true,
        feedback: 'Harika! Rehber RNA bağlanıyor, Cas9 makası kesiyor ve HDR şablonu DNA’yı onarıyor...',
      },
      {
        label: 'Şablonsuz NHEJ ile rastgele kesip kapat',
        isCorrect: false,
        feedback: 'NHEJ küçük bir eksiklik bırakabilir; tek harf düzeltmesinde HDR tercih edilir.',
      },
      {
        label: 'gRNA (UUUUUU) + Cas9',
        isCorrect: false,
        feedback: 'Bu rehber RNA hedef diziyle (CTAAGC) hiç eşleşmiyor.',
      },
      {
        label: 'Yalnızca mRNA ekleyip DNA’yı kendiliğinden değiştir',
        isCorrect: false,
        feedback: 'mRNA kalıcı DNA kesimi ve onarımı başlatamaz; Cas9 ve gRNA gerekir.',
      },
    ],
    step3Options: [
      {
        label: 'Dizi sağlıklı CTAGGC ile eşleşti; doğrulama temiz, onarım başarılı.',
        isCorrect: true,
        feedback: 'Bilimsel değerlendirmen kusursuz! Hem hedef dizi düzeldi hem güvenlik doğrulandı.',
      },
      {
        label: 'Gen tamamen silindiği için işlem başarısız sayılır.',
        isCorrect: false,
        feedback: 'Hayır, dizide eksik baz yok; sağlıklı CTAGGC dizisine tam olarak döndü.',
      },
      {
        label: 'Hücrede DNA kesimi hiç gerçekleşmemiştir.',
        isCorrect: false,
        feedback: 'Aksine kesim yapılıp HDR şablonuyla sağlıklı dizilim tamamlanmıştır.',
      },
      {
        label: 'Tüm hücrelerde %100 hedef dışı hasar oluştuğu kanıtlandı.',
        isCorrect: false,
        feedback: 'Doğrulama taraması 0 hedef dışı eşleşme göstererek temiz çıkmıştır.',
      },
    ],
  },
  {
    id: 'eye',
    title: 'Görev 2 · Göz Merceği Proteini',
    subtitle: 'Kurgusal Fare Modeli B · Alınan Doku İncelemesi (Ex Vivo) ve Dizi Taraması (In Silico)',
    problemSummary:
      'Canlıdan alınan göz merceği dokusunun laboratuvarda dış ortamda incelenmesi (Ex Vivo) ve bilgisayar üzerindeki DNA sekans kontrolü (In Silico) sonucunda saydamlık proteininde yazım hatası görüldü. Sorunu bul, Cas9 işlemini yürüt ve raporu yorumla.',
    healthySeq: 'ATGCAT',
    mutantSeq: 'ATGGAT',
    mutantIndex: 3,
    grnaSeq: 'UACCUA',
    pam: 'CGG',
    repairGoal: 'hdr',
    afterSeq: 'ATG-AT',
    afterStatus: 'indel',
    afterNote: '1 baz silinmesi (indel) saptandı · Beklenen tam onarım henüz sağlanamadı',
    step1Options: [
      {
        label: '4. bazda C yerine G mutasyonu var (PAM: CGG geçerli)',
        isCorrect: true,
        feedback: 'Tam isabet! ATGCAT → ATGGAT değişimini ve CGG onay dizisini yakaladın.',
      },
      {
        label: '6. bazda T yerine A değişmiş',
        isCorrect: false,
        feedback: 'Son baz iki dizide de T. Animasyondaki 4. harfe odaklan.',
      },
      {
        label: 'İki dizi tamamen aynıdır, mutasyon yoktur',
        isCorrect: false,
        feedback: 'Dikkatli bakarsan 4. sıradaki harf C’den G’ye değişmiştir.',
      },
      {
        label: 'PAM (CGG) geçersiz olduğu için Cas9 duramaz',
        isCorrect: false,
        feedback: 'CGG, NGG kuralına uyduğu için geçerli bir PAM dizisidir.',
      },
    ],
    step2Options: [
      {
        label: 'gRNA (UACCUA) + Cas9 + HDR onarım şablonu',
        isCorrect: true,
        feedback: 'Doğru eşleşme! gRNA kilitleniyor, Cas9 makası kesiyor ve onarım başlıyor...',
      },
      {
        label: 'gRNA (UAGGUA) + Cas9 + NHEJ',
        isCorrect: false,
        feedback: 'Rehber RNA yanlış eşleşiyor ve NHEJ harf düzeltmesi garantilemez.',
      },
      {
        label: 'Cas9 olmadan sadece mRNA ekle',
        isCorrect: false,
        feedback: 'mRNA kalıcı DNA kesimi yapmaz; Cas9 + gRNA kompleksi gerekir.',
      },
      {
        label: 'Yalnızca tRNA ile çekirdeği onar',
        isCorrect: false,
        feedback: 'tRNA protein sentezinde amino asit taşır, DNA kesimi yapmaz.',
      },
    ],
    step3Options: [
      {
        label: 'Bölgede 1 baz eksilmesi (indel) kaldı; tekrar gözden geçirilmeli.',
        isCorrect: true,
        feedback: 'Çok dikkatli bir gözlem! Bilimde sonucu tarayıp eksik onarımı fark etmek kritik önem taşır.',
      },
      {
        label: 'Sorun yok, eksik baz protein üretimini hiç etkilemez.',
        isCorrect: false,
        feedback: '1 bazlık silinme çerçeve kaymasına yol açabilir ve protein yapısını bozabilir.',
      },
      {
        label: 'HDR onarımı %100 kusursuz tamamlandı.',
        isCorrect: false,
        feedback: 'Doğrulama sonucunda ATG-AT dizisi görüldüğü için 1 bazlık eksik kalmıştır.',
      },
      {
        label: 'PAM dizisi tamamen yok olduğu için deney durdurulmalıdır.',
        isCorrect: false,
        feedback: 'CGG PAM bölgesi hâlâ yerindedir; sorun 4. pozisyondaki baz silinmesidir.',
      },
    ],
  },
  {
    id: 'muscle',
    title: 'Görev 3 · Kas Enerji Düzenleyici Gen',
    subtitle: 'Kurgusal Fare Modeli C · Hücre Kültürü Testi (In Vitro) ve Canlı İzlemi (In Vivo)',
    problemSummary:
      'Önce laboratuvar kabındaki hücre kültüründe test edilen (In Vitro) ve ardından canlı organizma modelinde izlenen (In Vivo) süreçte aşırı çalışan bir geni kontrollü şekilde devre dışı bırakmak (knock-out) gerekiyor. Hedefi doğrula, NHEJ işlemini çalıştır ve sonucu yorumla.',
    healthySeq: 'GTTACC',
    mutantSeq: 'GTTACC',
    mutantIndex: 2,
    grnaSeq: 'CAAUGG',
    pam: 'AGG',
    repairGoal: 'nhej',
    afterSeq: 'GTT-CC',
    afterStatus: 'knockout',
    afterNote: 'Planlı küçük silinme (knock-out) oluştu · Hedef dışı risk: Düşük',
    step1Options: [
      {
        label: 'Aşırı aktif hedef GTTACC ve yanında geçerli PAM (AGG) bulunuyor.',
        isCorrect: true,
        feedback: 'Doğru! Bu görevde hedefimiz bir geni kontrollü şekilde susturmak (knock-out).',
      },
      {
        label: 'Bu görevde hiçbir gene dokunulmamalı.',
        isCorrect: false,
        feedback: 'Senaryo, aşırı aktif olan GTTACC geninin kontrollü durdurulmasını istiyor.',
      },
      {
        label: 'AGG dizisi geçerli bir PAM değildir.',
        isCorrect: false,
        feedback: 'AGG, NGG (A-G-G) kalıbına uyduğu için geçerli bir PAM dizisidir.',
      },
      {
        label: 'Hücre çekirdeğinde DNA yerine sadece lipid bulunur.',
        isCorrect: false,
        feedback: 'Hedef gen çekirdekteki kromozomal DNA üzerinde yer alır.',
      },
    ],
    step2Options: [
      {
        label: 'gRNA (CAAUGG) + Cas9 + NHEJ (hızlı uç birleştirme)',
        isCorrect: true,
        feedback: 'Süper! Rehber RNA bağlanıyor, Cas9 makası kesiyor ve NHEJ uçları birleştiriyor...',
      },
      {
        label: 'gRNA (GGGGGG) + Cas9',
        isCorrect: false,
        feedback: 'GGGGGG dizisi GTTACC ile tamamlayıcı eşleşmez.',
      },
      {
        label: 'Yalnızca HDR şablonu (Cas9 olmadan)',
        isCorrect: false,
        feedback: 'Cas9 olmadan DNA çift zincir kesimi oluşmaz.',
      },
      {
        label: 'gRNA (UUUUAA) + ribozom enzimi',
        isCorrect: false,
        feedback: 'Ribozom protein sentezler; DNA üzerinde kesim ve susturma yapmaz.',
      },
    ],
    step3Options: [
      {
        label: 'NHEJ kaynaklı küçük silinme geni başarıyla durdurdu; ek takip yapılmalı.',
        isCorrect: true,
        feedback: 'Harika bilimsel karar! Amaç geni devre dışı bırakmak olduğu için sonuç beklenenle uyumlu.',
      },
      {
        label: 'Sonuç tamamen rastgele ve hiçbir kontrol gerekmez.',
        isCorrect: false,
        feedback: 'Başarılı bir kesim sonrasında bile hedef dışı etkiler için izlem gereklidir.',
      },
      {
        label: 'Küçük silinme (GTT-CC) geni daha da fazla çalıştırmıştır.',
        isCorrect: false,
        feedback: 'Aksine planlı çerçeve kayması geni devre dışı bırakmayı (knock-out) amaçlar.',
      },
      {
        label: 'Hedef DNA hiç kesilmeden aynı kalmıştır.',
        isCorrect: false,
        feedback: 'Doğrulama dizisinde GTT-CC silinmesi oluştuğu açıkça görülüyor.',
      },
    ],
  },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Shuffles options for every step across all missions and guarantees
 * correct answers are varied across A/B/C/D (never all index 0).
 */
function buildShuffledMissions(): MissionCase[] {
  let lastCorrectIdx = -1;

  const shuffleAvoidingRepeat = (opts: MissionOption[]): MissionOption[] => {
    let mixed = shuffle(opts);
    let attempts = 0;
    while (mixed.findIndex((o) => o.isCorrect) === lastCorrectIdx && attempts < 10) {
      mixed = shuffle(opts);
      attempts++;
    }
    lastCorrectIdx = mixed.findIndex((o) => o.isCorrect);
    return mixed;
  };

  return RAW_MISSIONS.map((m) => ({
    ...m,
    step1Options: shuffleAvoidingRepeat(m.step1Options),
    step2Options: shuffleAvoidingRepeat(m.step2Options),
    step3Options: shuffleAvoidingRepeat(m.step3Options),
  }));
}

const DNA_COMP: Record<string, string> = {
  A: 'T',
  T: 'A',
  G: 'C',
  C: 'G',
  '-': '-',
};

type AnimPhase = 'scan' | 'dock' | 'snip' | 'repair' | 'verify';

interface MouseMissionGameProps {
  soundEnabled: boolean;
  onBack: () => void;
  onFinish: (score: number) => void;
}

export function MouseMissionGame({ soundEnabled, onBack, onFinish }: MouseMissionGameProps) {
  const [missions, setMissions] = useState<MissionCase[]>(() => buildShuffledMissions());
  const [missionIdx, setMissionIdx] = useState(0);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [score, setScore] = useState(0);
  const [wrongLabels, setWrongLabels] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [stepPassed, setStepPassed] = useState(false);
  const [finished, setFinished] = useState(false);
  const [animPhase, setAnimPhase] = useState<AnimPhase>('scan');
  const [animBusy, setAnimBusy] = useState(false);

  const timersRef = useRef<number[]>([]);
  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const mission = missions[missionIdx];
  const options =
    step === 1 ? mission.step1Options : step === 2 ? mission.step2Options : mission.step3Options;

  const runCutAndRepairSequence = () => {
    clearTimers();
    setAnimBusy(true);
    setAnimPhase('dock');

    const t1 = window.setTimeout(() => {
      playCutSound(soundEnabled);
      setAnimPhase('snip');
    }, 650);

    const t2 = window.setTimeout(() => {
      setAnimPhase('repair');
    }, 1350);

    const t3 = window.setTimeout(() => {
      setAnimBusy(false);
      setStepPassed(true);
      setFeedback({
        ok: true,
        text: 'Kesim ve onarım animasyonu tamamlandı! Şimdi sonucu değerlendirmek için ilerle.',
      });
    }, 2250);

    timersRef.current = [t1, t2, t3];
  };

  const handleChoose = (opt: MissionOption) => {
    if (stepPassed || animBusy || wrongLabels.includes(opt.label)) return;
    if (opt.isCorrect) {
      playCorrectSound(soundEnabled);
      setScore((s) => s + 25);
      setFeedback({ ok: true, text: opt.feedback });
      if (step === 2) {
        runCutAndRepairSequence();
      } else {
        setStepPassed(true);
      }
    } else {
      playWrongSound(soundEnabled);
      setWrongLabels((prev) => [...prev, opt.label]);
      setFeedback({ ok: false, text: opt.feedback });
    }
  };

  const handleContinue = () => {
    clearTimers();
    playClickSound(soundEnabled);
    setFeedback(null);
    setWrongLabels([]);
    setStepPassed(false);
    setAnimBusy(false);
    if (step === 1) {
      setStep(2);
      setAnimPhase('scan');
    } else if (step === 2) {
      setStep(3);
      setAnimPhase('verify');
    } else if (missionIdx < missions.length - 1) {
      setMissionIdx((m) => m + 1);
      setStep(1);
      setAnimPhase('scan');
    } else {
      setFinished(true);
      onFinish(score);
    }
  };

  const handleRestart = () => {
    clearTimers();
    playClickSound(soundEnabled);
    setMissions(buildShuffledMissions());
    setMissionIdx(0);
    setStep(1);
    setScore(0);
    setWrongLabels([]);
    setFeedback(null);
    setStepPassed(false);
    setFinished(false);
    setAnimPhase('scan');
    setAnimBusy(false);
  };

  const shownSeq = animPhase === 'verify' || animPhase === 'repair' ? mission.afterSeq : mission.mutantSeq;
  const bases = shownSeq.split('');
  const cutGap = animPhase === 'snip' ? 22 : 0;
  const scissorAngle = animPhase === 'snip' ? 8 : 28;
  const showScissor = animPhase === 'dock' || animPhase === 'snip';
  const showGrna = animPhase === 'dock' || animPhase === 'snip';
  const showRepairPatch = animPhase === 'repair';

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0b1b33] px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-100 hover:border-cyan-400/60 min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-300" />
          <span>Geri · Oyunlara Dön</span>
        </button>

        <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-300 tabular-nums">
          <span>
            Görev {missionIdx + 1} / {missions.length}
          </span>
          <span className="font-semibold text-cyan-300">Puan: {score}</span>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0b1b33] px-2.5 py-1.5 text-xs text-slate-200 hover:border-cyan-400"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Yeniden</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">
        <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
        <span>
          Bu görevler, canlı organizma gözlemi (In Vivo), alınan doku incelemesi (Ex Vivo), kültür testi (In Vitro) ve bilgisayar sekans analizini (In Silico) kurgusal fare senaryolarıyla anlatan eğitim simülasyonudur.
        </span>
      </div>

      {!finished ? (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-4 sm:p-6 space-y-5">
          {/* 3-step indicator */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { n: 1, label: '1. Sorunlu Geni Tanı' },
              { n: 2, label: '2. Kes & Onar' },
              { n: 3, label: '3. Sonucu Değerlendir' },
            ].map((item) => (
              <div
                key={item.n}
                className={`rounded-lg border px-2 py-2 text-center text-[11px] sm:text-xs font-semibold truncate ${
                  step > item.n
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                    : step === item.n
                    ? 'border-cyan-400 bg-cyan-400 text-[#061021]'
                    : 'border-slate-800 bg-[#081529] text-slate-500'
                }`}
              >
                {step > item.n ? '✓ ' : ''}
                {item.label}
              </div>
            ))}
          </div>

          <div className="space-y-1">
            <div className="text-xs font-medium text-fuchsia-300">{mission.subtitle}</div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">{mission.title}</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {mission.problemSummary}
            </p>
          </div>

          {/* RICH ANIMATED LABORATORY STAGE */}
          <div className="rounded-2xl border border-slate-800 bg-[#050e1d] p-2 sm:p-4 overflow-hidden">
            <svg
              viewBox="0 0 740 310"
              className="w-full h-auto block select-none overflow-hidden"
              role="img"
              aria-label="Animasyonlu fare genetik laboratuvarı sahnesi"
            >
              <defs>
                <radialGradient id="mmBg" cx="55%" cy="45%" r="72%">
                  <stop offset="0%" stopColor="#142d57" />
                  <stop offset="100%" stopColor="#040b18" />
                </radialGradient>
                <linearGradient id="mmScanGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
                  <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
                </linearGradient>
              </defs>
              <rect width="740" height="310" rx="16" fill="url(#mmBg)" />

              {/* Left Panel: Stylized Mouse Model + Tissue Link */}
              <g transform="translate(18, 22)">
                <rect width="166" height="266" rx="16" fill="#091a33" stroke="#1e3a5f" strokeWidth="1.5" />
                <text x="83" y="26" textAnchor="middle" fill="#e879f9" fontSize="11" fontWeight="700">
                  {mission.subtitle}
                </text>

                <g transform="translate(18, 66)" className="animate-float-gentle">
                  <path d="M18 68 C -10 64, -14 34, 2 20" stroke="#cbd5e1" strokeWidth="4.5" fill="none" strokeLinecap="round" />
                  <ellipse cx="64" cy="56" rx="44" ry="26" fill="#e2e8f0" />
                  <ellipse cx="106" cy="48" rx="22" ry="16" fill="#f1f5f9" />
                  <circle cx="94" cy="30" r="10" fill="#cbd5e1" />
                  <circle cx="94" cy="30" r="5.5" fill="#fda4af" />
                  <circle cx="114" cy="44" r="2.8" fill="#0f172a" />
                  <circle cx="127" cy="50" r="3" fill="#fb7185" />
                  <circle cx="64" cy="56" r="15" fill="#e879f9" fillOpacity="0.22" stroke="#f0abfc" strokeWidth="2" className="svg-pulse" />
                  <circle cx="64" cy="56" r="4" fill="#fff" />
                </g>

                <rect x="14" y="182" width="138" height="68" rx="10" fill="#051121" stroke="#334155" strokeWidth="1.2" />
                <text x="83" y="201" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">
                  SAĞLIKLI REFERANS
                </text>
                <text x="83" y="224" textAnchor="middle" fill="#d1fae5" fontSize="15.5" fontFamily="monospace" fontWeight="800" letterSpacing="2">
                  {mission.healthySeq}
                </text>
                <text x="83" y="241" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
                  Hedef PAM: {mission.pam}
                </text>
              </g>

              <path
                d="M184 150 L218 150"
                stroke="#38bdf8"
                strokeWidth="3"
                className="svg-dash-flow"
              />

              {/* Right Main Lab Chamber */}
              <g transform="translate(218, 22)">
                <rect width="504" height="266" rx="16" fill="#07152b" stroke="#1e3a5f" strokeWidth="1.5" />

                <text x="252" y="28" textAnchor="middle" fill="#a5f3fc" fontSize="12.5" fontWeight="700">
                  {animPhase === 'scan' && 'Canlı DNA Taraması · Mutasyon ve PAM Aranıyor'}
                  {animPhase === 'dock' && `Rehber RNA (${mission.grnaSeq}) ve Cas9 Hedefe Kilitlendi`}
                  {animPhase === 'snip' && 'Şak! Cas9 Makası Çift Zincir Kırığı Açtı'}
                  {animPhase === 'repair' &&
                    (mission.repairGoal === 'hdr'
                      ? 'HDR Şablonu DNA’yı Onarıyor...'
                      : 'NHEJ Kesik Uçları Hızla Birleştiriyor...')}
                  {animPhase === 'verify' && `Doğrulama Taraması · Sonuç: ${mission.afterSeq}`}
                </text>

                <line x1="20" y1="112" x2={212 - cutGap} y2="112" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" style={{ transition: 'all 0.35s ease' }} />
                <line x1="20" y1="162" x2={212 - cutGap} y2="162" stroke="#818cf8" strokeWidth="7" strokeLinecap="round" style={{ transition: 'all 0.35s ease' }} />
                <line x1={212 + cutGap} y1="112" x2="484" y2="112" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" style={{ transition: 'all 0.35s ease' }} />
                <line x1={212 + cutGap} y1="162" x2="484" y2="162" stroke="#818cf8" strokeWidth="7" strokeLinecap="round" style={{ transition: 'all 0.35s ease' }} />

                {bases.map((b, i) => {
                  const shift = i >= 3 ? cutGap : -cutGap;
                  const bx = 56 + i * 48 + shift;
                  const isMut = i === mission.mutantIndex && animPhase !== 'verify' && animPhase !== 'repair';
                  const isEdited = i === mission.mutantIndex && (animPhase === 'verify' || animPhase === 'repair');
                  const isGap = b === '-';
                  const fillTop = isGap
                    ? '#475569'
                    : isEdited
                    ? mission.afterStatus === 'clean'
                      ? '#059669'
                      : '#d97706'
                    : isMut
                    ? '#e11d48'
                    : '#0284c7';

                  return (
                    <g key={i} className={isMut && animPhase === 'scan' ? 'svg-pulse' : ''}>
                      <line x1={bx} y1="126" x2={bx} y2="148" stroke="#475569" strokeWidth="2.5" strokeDasharray="3 3" />
                      <rect
                        x={bx - 18}
                        y="90"
                        width="36"
                        height="38"
                        rx="8"
                        fill={fillTop}
                        stroke={isMut ? '#fde047' : isEdited ? '#6ee7b7' : '#38bdf8'}
                        strokeWidth={isMut || isEdited ? 2.8 : 1.2}
                      />
                      <text x={bx} y="115" textAnchor="middle" fill="#fff" fontSize="17" fontFamily="monospace" fontWeight="800">
                        {b}
                      </text>

                      <rect
                        x={bx - 18}
                        y="146"
                        width="36"
                        height="38"
                        rx="8"
                        fill={isGap ? '#334155' : '#312e81'}
                        stroke="#6366f1"
                        strokeWidth="1.2"
                      />
                      <text x={bx} y="171" textAnchor="middle" fill="#e0e7ff" fontSize="16" fontFamily="monospace" fontWeight="700">
                        {DNA_COMP[b] || b}
                      </text>
                    </g>
                  );
                })}

                <g transform={`translate(${360 + cutGap}, 88)`}>
                  <rect width="114" height="98" rx="14" fill="#d97706" fillOpacity={animPhase === 'scan' ? 0.35 : 0.85} stroke="#fbbf24" strokeWidth="2.5" className={animPhase === 'scan' ? 'svg-pulse' : ''} />
                  <text x="57" y="34" textAnchor="middle" fill="#fef3c7" fontSize="11" fontWeight="700">
                    PAM
                  </text>
                  <text x="57" y="64" textAnchor="middle" fill="#fff" fontSize="22" fontFamily="monospace" fontWeight="900">
                    {mission.pam}
                  </text>
                </g>

                {(animPhase === 'scan' || animPhase === 'verify') && (
                  <g className="svg-scan">
                    <rect x="190" y="66" width="54" height="146" rx="8" fill="url(#mmScanGrad)" />
                    <line x1="217" y1="64" x2="217" y2="214" stroke={animPhase === 'verify' ? '#34d399' : '#22d3ee'} strokeWidth="2.5" />
                  </g>
                )}

                {showGrna && (
                  <g className="animate-fade-in-up">
                    <rect x="44" y="200" width="276" height="34" rx="10" fill="#0d9488" stroke="#5eead4" strokeWidth="2" />
                    <text x="182" y="222" textAnchor="middle" fill="#fff" fontSize="13.5" fontFamily="monospace" fontWeight="800" letterSpacing="2">
                      gRNA: {mission.grnaSeq}
                    </text>
                  </g>
                )}

                {showScissor && (
                  <g
                    transform={`translate(212, ${animPhase === 'dock' ? 66 : 112})`}
                    style={{ transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)' }}
                  >
                    <g transform={`rotate(${-scissorAngle})`} style={{ transition: 'transform 0.18s ease-in-out' }}>
                      <line x1="0" y1="0" x2="0" y2="42" stroke="#e2e8f0" strokeWidth="6.5" strokeLinecap="round" />
                      <circle cx="0" cy="-18" r="9.5" fill="none" stroke="#a78bfa" strokeWidth="5" />
                    </g>
                    <g transform={`rotate(${scissorAngle})`} style={{ transition: 'transform 0.18s ease-in-out' }}>
                      <line x1="0" y1="0" x2="0" y2="42" stroke="#cbd5e1" strokeWidth="6.5" strokeLinecap="round" />
                      <circle cx="0" cy="-18" r="9.5" fill="none" stroke="#22d3ee" strokeWidth="5" />
                    </g>
                    <circle r="5.5" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
                    {animPhase === 'snip' && (
                      <circle cx="0" cy="24" r="26" fill="#22d3ee" fillOpacity="0.32" stroke="#fef08a" strokeWidth="3" className="svg-pulse" />
                    )}
                  </g>
                )}

                {showRepairPatch && (
                  <g className="animate-fade-in-up">
                    <rect
                      x="182"
                      y="200"
                      width="206"
                      height="38"
                      rx="10"
                      fill={mission.repairGoal === 'hdr' ? '#065f46' : '#78350f'}
                      stroke={mission.repairGoal === 'hdr' ? '#34d399' : '#fbbf24'}
                      strokeWidth="2"
                    />
                    <text x="285" y="224" textAnchor="middle" fill="#fff" fontSize="12.5" fontWeight="700">
                      {mission.repairGoal === 'hdr'
                        ? `HDR Şablonu: ${mission.healthySeq}`
                        : 'NHEJ Hızlı Uç Birleştirme'}
                    </text>
                  </g>
                )}

                {animPhase === 'verify' && (
                  <text x="252" y="232" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700">
                    {mission.afterNote}
                  </text>
                )}
              </g>
            </svg>
          </div>

          {/* 4-option Shuffled Multiple Choice (A / B / C / D) */}
          <div className="space-y-2.5">
            {options.map((opt, idx) => {
              const letter = CHOICE_LETTERS[idx] ?? String(idx + 1);
              const isWrongPicked = wrongLabels.includes(opt.label);
              const isCorrectShown = stepPassed && opt.isCorrect;

              return (
                <button
                  key={opt.label}
                  type="button"
                  disabled={stepPassed || animBusy || isWrongPicked}
                  onClick={() => handleChoose(opt)}
                  className={`w-full rounded-xl border-2 px-4 py-3 text-left text-sm font-medium flex items-center gap-3 transition-colors min-h-[54px] ${
                    isCorrectShown
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                      : isWrongPicked
                      ? 'border-rose-400/75 bg-rose-500/15 text-rose-200'
                      : 'border-slate-700 bg-[#081529] text-slate-100 hover:border-cyan-400/70'
                  } disabled:cursor-default`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                      isCorrectShown
                        ? 'bg-emerald-500 text-[#04140d]'
                        : isWrongPicked
                        ? 'bg-rose-500 text-white'
                        : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/35'
                    }`}
                  >
                    {isCorrectShown ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : isWrongPicked ? (
                      <XCircle className="w-4 h-4" />
                    ) : (
                      letter
                    )}
                  </span>
                  <span className="flex-1 leading-snug">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {feedback && (
            <div
              className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                feedback.ok
                  ? 'border-emerald-500/45 bg-emerald-500/10 text-emerald-100'
                  : 'border-rose-500/45 bg-rose-500/10 text-rose-100'
              }`}
            >
              <div className="flex items-start gap-2.5 text-sm">
                {feedback.ok ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                )}
                <span>{feedback.text}</span>
              </div>
              {stepPassed && (
                <button
                  type="button"
                  onClick={handleContinue}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-4 py-2 text-xs sm:text-sm font-bold text-[#061021] hover:bg-cyan-300"
                >
                  <span>
                    {step < 3
                      ? 'Sonraki Adım'
                      : missionIdx < missions.length - 1
                      ? 'Sonraki Görev'
                      : 'Sonucu Gör'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-8 text-center space-y-5">
          <div className="text-xs font-medium text-emerald-300">Tüm Görevler Tamamlandı</div>
          <h2 className="text-3xl font-bold text-white tabular-nums">{score} Puan!</h2>
          <p className="text-sm text-slate-300 max-w-md mx-auto">
            Üç kurgusal fare senaryosunda sorunlu genleri tanıdın, Cas9 makasını çalıştırdın ve onarım raporlarını başarıyla değerlendirdin.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0e213d] px-5 py-3 text-sm font-medium text-slate-100 hover:border-cyan-400/60"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Görevleri Tekrar Çöz</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg bg-cyan-400 px-5 py-3 text-sm font-semibold text-[#061021] hover:bg-cyan-300"
            >
              Oyun Menüsü
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
