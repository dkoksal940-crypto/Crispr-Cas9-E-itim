import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Shuffle,
  Pause,
  Play,
} from 'lucide-react';
import { playClickSound, playCorrectSound, playWrongSound } from '../../utils/audio';

interface GeneSegment {
  id: string;
  label: string;
  seq: string;
  pam?: string;
  hasPam: boolean;
  isTarget: boolean;
  wrongReason: string;
}

interface RoundData {
  round: number;
  title: string;
  brief: string;
  targetSeq: string;
  requiresPam: boolean;
  segments: GeneSegment[];
}

const BASES = ['A', 'T', 'G', 'C'] as const;
const VALID_PAMS = ['AGG', 'TGG', 'CGG', 'GGG'] as const;
const INVALID_PAMS = ['AGA', 'GGA', 'TAA', 'ATC', 'CAA', 'GTG', 'CGC', 'TAC'] as const;
const TOTAL_ROUNDS = 5;
const FLOW_DURATION_SEC = 16;

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomSeq(len: number): string {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += pickRandom(BASES);
  }
  return out;
}

function mutateOnce(seq: string): { mutated: string; index: number; from: string; to: string } {
  const index = Math.floor(Math.random() * seq.length);
  const from = seq[index];
  const others = BASES.filter((b) => b !== from);
  const to = pickRandom(others);
  return {
    mutated: seq.slice(0, index) + to + seq.slice(index + 1),
    index,
    from,
    to,
  };
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generateRound(roundNum: number, usedTargets: Set<string>): RoundData {
  const requiresPam = roundNum >= 3;
  const seqLen = 6;
  let targetSeq = randomSeq(seqLen);
  let safety = 0;
  while (usedTargets.has(targetSeq) && safety < 40) {
    targetSeq = randomSeq(seqLen);
    safety++;
  }
  usedTargets.add(targetSeq);

  const count = roundNum <= 2 ? 4 : roundNum === 3 ? 5 : 6;
  const targetPam = pickRandom(VALID_PAMS);

  const raw: Omit<GeneSegment, 'id' | 'label'>[] = [
    {
      seq: targetSeq,
      pam: requiresPam ? targetPam : undefined,
      hasPam: true,
      isTarget: true,
      wrongReason: '',
    },
  ];

  const seenKeys = new Set<string>([`${targetSeq}|${requiresPam ? targetPam : ''}`]);

  // Add realistic decoys
  if (requiresPam) {
    // Decoy 1: exact sequence, invalid PAM
    const badPam = pickRandom(INVALID_PAMS);
    const k1 = `${targetSeq}|${badPam}`;
    seenKeys.add(k1);
    raw.push({
      seq: targetSeq,
      pam: badPam,
      hasPam: false,
      isTarget: false,
      wrongReason: `Dizi doğru fakat yanındaki "${badPam}" geçerli bir PAM (NGG) dizisi değildir; son iki baz GG olmalıdır.`,
    });

    // Decoy 2: 1-base mutation with valid PAM
    const m = mutateOnce(targetSeq);
    const validPam2 = pickRandom(VALID_PAMS);
    const k2 = `${m.mutated}|${validPam2}`;
    seenKeys.add(k2);
    raw.push({
      seq: m.mutated,
      pam: validPam2,
      hasPam: true,
      isTarget: false,
      wrongReason: `PAM (${validPam2}) geçerli ancak ${m.index + 1}. bazda "${m.from}" yerine "${m.to}" var. Hedef dışı (off-target) riski!`,
    });
  } else {
    // Single-base mismatch trap
    const m = mutateOnce(targetSeq);
    seenKeys.add(`${m.mutated}|`);
    raw.push({
      seq: m.mutated,
      hasPam: false,
      isTarget: false,
      wrongReason: `Çok yakın! ${m.index + 1}. bazda "${m.from}" yerine "${m.to}" bulunuyor.`,
    });
  }

  // Fill remaining slots with fresh distractors
  while (raw.length < count) {
    const useNearMiss = Math.random() < 0.5;
    if (useNearMiss) {
      const m = mutateOnce(targetSeq);
      const pam = requiresPam ? pickRandom(VALID_PAMS) : undefined;
      const key = `${m.mutated}|${pam ?? ''}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        raw.push({
          seq: m.mutated,
          pam,
          hasPam: Boolean(pam),
          isTarget: false,
          wrongReason: `Dikkat: ${m.index + 1}. bazda "${m.from}" yerine "${m.to}" olduğu için hedef diziyle birebir örtüşmüyor.`,
        });
        continue;
      }
    }
    const distractor = randomSeq(seqLen);
    if (distractor === targetSeq) continue;
    const pam = requiresPam
      ? Math.random() < 0.5
        ? pickRandom(VALID_PAMS)
        : pickRandom(INVALID_PAMS)
      : undefined;
    const key = `${distractor}|${pam ?? ''}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      raw.push({
        seq: distractor,
        pam,
        hasPam: pam ? VALID_PAMS.includes(pam as (typeof VALID_PAMS)[number]) : false,
        isTarget: false,
        wrongReason: `Bu bölgenin dizisi "${distractor}"; aranan hedef "${targetSeq}" dizisiyle eşleşmiyor.`,
      });
    }
  }

  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const shuffled = shuffle(raw).map((seg, idx) => ({
    ...seg,
    id: `r${roundNum}-${idx}-${seg.seq}`,
    label: `Bölge ${letters[idx]}`,
  }));

  const title = requiresPam
    ? `Tur ${roundNum} · PAM (NGG) Kontrollü Hedef Avı`
    : roundNum === 2
    ? `Tur ${roundNum} · Tek Baz Farkına Dikkat`
    : `Tur ${roundNum} · Akan Sarmalda Hedefi Yakala`;

  const brief = requiresPam
    ? `Bilgisayar ekranında sarmal boyunca akan genler arasından "${targetSeq}" dizisi ve hemen sağında geçerli PAM (NGG) bulunan doğru bölgeyi dijital olarak tara (In Silico).`
    : `Aşağıdaki DNA sarmalında akan gen dizilerinden "${targetSeq}" bölgesini bilgisayar üzerinde analiz edip tıkla (In Silico). Kaçırırsan veya yanlış seçersen animasyon baştan başlar.`;

  return { round: roundNum, title, brief, targetSeq, requiresPam, segments: shuffled };
}

interface FindGeneGameProps {
  soundEnabled: boolean;
  onBack: () => void;
  onFinish: (score: number) => void;
}

export function FindGeneGame({ soundEnabled, onBack, onFinish }: FindGeneGameProps) {
  const usedTargetsRef = useRef<Set<string>>(new Set());
  const [roundNum, setRoundNum] = useState(1);
  const [round, setRound] = useState<RoundData>(() => {
    const s = new Set<string>();
    usedTargetsRef.current = s;
    return generateRound(1, s);
  });

  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [selectedSeg, setSelectedSeg] = useState<GeneSegment | null>(null);
  const [solved, setSolved] = useState(false);
  const [finished, setFinished] = useState(false);
  const [missedNotice, setMissedNotice] = useState(false);
  const [paused, setPaused] = useState(false);

  // Flowing helix animation progress (0..1)
  const [flow, setFlow] = useState(0);
  const lastTsRef = useRef<number | null>(null);

  // Smooth continuous flow along the DNA helix
  useEffect(() => {
    if (finished || solved || paused) {
      lastTsRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (ts: number) => {
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min((ts - lastTsRef.current) / 1000, 0.05);
      lastTsRef.current = ts;
      setFlow((prev) => prev + dt / FLOW_DURATION_SEC);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finished, solved, paused]);

  // If flow reaches the end without picking the target, automatically restart from beginning
  useEffect(() => {
    if (flow >= 1 && !solved && !finished) {
      setMissedNotice(true);
      setFlow(0);
      setPaused(false);
    }
  }, [flow, solved, finished]);

  // Clear missed notice smoothly
  useEffect(() => {
    if (!missedNotice) return;
    const t = window.setTimeout(() => setMissedNotice(false), 2800);
    return () => window.clearTimeout(t);
  }, [missedNotice]);

  // Auto-advance to the next freshly generated question after correct match!
  useEffect(() => {
    if (!solved || finished) return;
    const timer = window.setTimeout(() => {
      if (roundNum < TOTAL_ROUNDS) {
        const nextNum = roundNum + 1;
        setRoundNum(nextNum);
        setRound(generateRound(nextNum, usedTargetsRef.current));
        setSelectedSeg(null);
        setSolved(false);
        setAttempts(0);
        setFlow(0);
        setMissedNotice(false);
        setPaused(false);
      } else {
        setFinished(true);
        onFinish(score);
      }
    }, 1700);
    return () => window.clearTimeout(timer);
  }, [solved, finished, roundNum, score, onFinish]);

  const handlePick = (seg: GeneSegment) => {
    if (solved || finished) return;
    setSelectedSeg(seg);
    setAttempts((a) => a + 1);
    setMissedNotice(false);

    if (seg.isTarget) {
      playCorrectSound(soundEnabled);
      const pts = Math.max(10, 25 - attempts * 5);
      setScore((s) => s + pts);
      setSolved(true);
    } else {
      playWrongSound(soundEnabled);
      // Wrong choice resets the flowing helix animation back to the beginning!
      setFlow(0);
      setPaused(false);
    }
  };

  const handleManualNext = () => {
    playClickSound(soundEnabled);
    if (roundNum < TOTAL_ROUNDS) {
      const nextNum = roundNum + 1;
      setRoundNum(nextNum);
      setRound(generateRound(nextNum, usedTargetsRef.current));
      setSelectedSeg(null);
      setSolved(false);
      setAttempts(0);
      setFlow(0);
      setMissedNotice(false);
      setPaused(false);
    } else {
      setFinished(true);
      onFinish(score);
    }
  };

  const handleRerollRound = () => {
    playClickSound(soundEnabled);
    setRound(generateRound(roundNum, usedTargetsRef.current));
    setSelectedSeg(null);
    setSolved(false);
    setAttempts(0);
    setFlow(0);
    setMissedNotice(false);
    setPaused(false);
  };

  const handleRestart = () => {
    playClickSound(soundEnabled);
    usedTargetsRef.current = new Set();
    setRoundNum(1);
    setRound(generateRound(1, usedTargetsRef.current));
    setScore(0);
    setAttempts(0);
    setSelectedSeg(null);
    setSolved(false);
    setFinished(false);
    setFlow(0);
    setMissedNotice(false);
    setPaused(false);
  };

  // Horizontal layout for flowing genes along the twisting helix
  const spacing = 225;
  const totalTrackWidth = round.segments.length * spacing;
  // Scroll from offscreen right (840) to offscreen left (-totalTrackWidth)
  const trackX = 820 - flow * (totalTrackWidth + 920);
  const phase = flow * 26;

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0b1b33] px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:border-cyan-400/60 min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Geri · Oyunlara Dön</span>
        </button>

        <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-300 tabular-nums">
          <span>
            Tur {roundNum} / {TOTAL_ROUNDS}
          </span>
          <span className="font-semibold text-cyan-300">Puan: {score}</span>
        </div>
      </div>

      {!finished ? (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-6 space-y-5">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-rose-300">
                Oyun 1 · Bilgisayar Ortamında Dizi Taraması (In Silico)
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">{round.title}</h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                {round.brief}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRerollRound}
              disabled={solved}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/60 disabled:opacity-40 self-start min-h-[38px] whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Farklı Soru</span>
            </button>
          </div>

          {/* Target Sequence Banner */}
          <div className="rounded-xl border border-rose-500/45 bg-rose-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm text-rose-200 font-semibold">
              Aranan Hedef Gen:
            </span>
            <span className="font-mono text-base sm:text-xl font-extrabold tracking-widest text-white">
              {round.requiresPam ? `${round.targetSeq} + NGG` : round.targetSeq}
            </span>
          </div>

          {/* Flowing Interactive DNA Helix Animation Stage */}
          <div className="rounded-2xl border border-slate-800 bg-[#050e1d] overflow-hidden">
            <div className="relative aspect-[16/9] sm:aspect-[22/9] w-full overflow-hidden">
              <svg
                viewBox="0 0 800 300"
                className="w-full h-full block"
                role="img"
                aria-label="Sarmal DNA üzerinde akan genler animasyonu"
              >
                <defs>
                  <radialGradient id="fgBg" cx="50%" cy="50%" r="65%">
                    <stop offset="0%" stopColor="#122d55" />
                    <stop offset="100%" stopColor="#040b18" />
                  </radialGradient>
                </defs>
                <rect width="800" height="300" fill="url(#fgBg)" />

                {/* Subtle vertical scan guide in center */}
                <line
                  x1="400"
                  y1="16"
                  x2="400"
                  y2="284"
                  stroke={solved ? '#34d399' : '#22d3ee'}
                  strokeOpacity="0.22"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                />

                {/* Continuous twisting DNA double helix background strands */}
                {Array.from({ length: 44 }).map((_, i) => {
                  const x = i * 20;
                  const wave = Math.sin(i * 0.42 + phase) * 56;
                  const y1 = 150 + wave;
                  const y2 = 150 - wave;
                  return (
                    <g key={i}>
                      <line
                        x1={x}
                        y1={y1}
                        x2={x}
                        y2={y2}
                        stroke={solved ? '#10b981' : '#1e40af'}
                        strokeOpacity="0.32"
                        strokeWidth="2.5"
                      />
                      <circle cx={x} cy={y1} r="4" fill={solved ? '#34d399' : '#22d3ee'} fillOpacity="0.72" />
                      <circle cx={x} cy={y2} r="4" fill={solved ? '#6ee7b7' : '#a78bfa'} fillOpacity="0.72" />
                    </g>
                  );
                })}

                {/* Flowing clickable gene nodes */}
                {round.segments.map((seg, idx) => {
                  const gx = trackX + idx * spacing;
                  if (gx < -200 || gx > 1000) return null;
                  const gy = 150 + Math.sin(idx * 1.15 + phase * 0.45) * 42;
                  const isPicked = selectedSeg?.id === seg.id;
                  const isCorrectPick = isPicked && seg.isTarget;
                  const isWrongPick = isPicked && !seg.isTarget;

                  const cardFill = isCorrectPick
                    ? '#065f46'
                    : isWrongPick
                    ? '#881337'
                    : '#0c2344';
                  const cardStroke = isCorrectPick
                    ? '#34d399'
                    : isWrongPick
                    ? '#fb7185'
                    : '#38bdf8';

                  return (
                    <g
                      key={seg.id}
                      transform={`translate(${gx}, ${gy})`}
                      onClick={() => handlePick(seg)}
                      style={{ cursor: solved ? 'default' : 'pointer' }}
                    >
                      {/* Helix tether node glow */}
                      <circle r="14" cx="0" cy="0" fill={cardStroke} fillOpacity="0.16" />
                      <rect
                        x="-86"
                        y="-42"
                        width="172"
                        height="84"
                        rx="16"
                        fill={cardFill}
                        fillOpacity="0.95"
                        stroke={cardStroke}
                        strokeWidth={isCorrectPick || isWrongPick ? 3.5 : 2.2}
                      />
                      <text
                        x="0"
                        y="-20"
                        textAnchor="middle"
                        fill={isCorrectPick ? '#a7f3d0' : isWrongPick ? '#fecdd3' : '#7dd3fc'}
                        fontSize="11.5"
                        fontWeight="700"
                      >
                        {seg.label}
                        {isCorrectPick ? ' ✓' : isWrongPick ? ' ✕' : ''}
                      </text>
                      <text
                        x="0"
                        y="8"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="18"
                        fontFamily="monospace"
                        fontWeight="800"
                        letterSpacing="1"
                      >
                        {seg.seq}
                      </text>
                      {round.requiresPam && seg.pam && (
                        <g transform="translate(0, 26)">
                          <rect x="-38" y="-10" width="76" height="19" rx="6" fill="#d97706" />
                          <text
                            y="3.5"
                            textAnchor="middle"
                            fill="#fff"
                            fontSize="10.5"
                            fontFamily="monospace"
                            fontWeight="800"
                          >
                            PAM: {seg.pam}
                          </text>
                        </g>
                      )}
                      {!round.requiresPam && (
                        <text x="0" y="29" textAnchor="middle" fill="#94a3b8" fontSize="10.5">
                          Seçmek için tıkla
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Celebratory in-animation overlay when target gene is found */}
              {solved && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-emerald-950/50 backdrop-blur-[2px] animate-fade-in-up">
                  <div className="rounded-2xl border-2 border-emerald-400 bg-[#042218]/95 px-6 py-4 text-center shadow-2xl space-y-1">
                    <div className="inline-flex items-center gap-2 text-emerald-300 font-bold text-lg sm:text-xl">
                      <CheckCircle2 className="w-6 h-6" />
                      <span>Doğru Gen Bulundu!</span>
                    </div>
                    <p className="text-xs sm:text-sm text-emerald-100">
                      {roundNum < TOTAL_ROUNDS
                        ? 'Yeni soru hazırlanıyor...'
                        : 'Tüm turlar tamamlandı! Sonuçlar açılıyor...'}
                    </p>
                  </div>
                </div>
              )}

              {/* Missed target restart notice */}
              {missedNotice && !solved && (
                <div className="pointer-events-none absolute inset-x-4 top-3 flex justify-center animate-fade-in-up">
                  <div className="rounded-xl border border-amber-400/80 bg-[#1f1304]/95 px-4 py-2 text-xs sm:text-sm font-semibold text-amber-200 shadow-lg">
                    İstenilen gen seçilmedi! Animasyon baştan başlatıldı.
                  </div>
                </div>
              )}

              {/* Bottom progress bar */}
              <div className="absolute inset-x-0 bottom-0 h-1.5 bg-slate-900">
                <div
                  className={`h-full transition-[width] duration-75 ${
                    solved ? 'bg-emerald-400' : 'bg-cyan-400'
                  }`}
                  style={{ width: `${Math.round(flow * 100)}%` }}
                />
              </div>
            </div>

            {/* Minimal animation control bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#081529] px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  disabled={solved}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-1.5 font-semibold text-slate-100 hover:border-cyan-400/60 disabled:opacity-40"
                >
                  {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  <span>{paused ? 'Devam Et' : 'Duraklat'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFlow(0);
                    setPaused(false);
                  }}
                  disabled={solved}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-1.5 font-medium text-slate-200 hover:border-cyan-400/60 disabled:opacity-40"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Baştan Oynat</span>
                </button>
              </div>
              <span className="text-slate-400">
                Doğrudan sarmal üzerinde akan genlerin üstüne tıkla.
              </span>
            </div>
          </div>

          {/* Feedback banner */}
          {selectedSeg && (
            <div
              className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                selectedSeg.isTarget
                  ? 'border-emerald-500/45 bg-emerald-500/10'
                  : 'border-rose-500/45 bg-rose-500/10'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {selectedSeg.isTarget ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <div className="text-sm font-semibold text-white">
                    {selectedSeg.isTarget
                      ? 'Doğru! Hedef gen kilitlendi; sıradaki soruya geçiliyor.'
                      : 'Yanlış seçim! Animasyon baştan başlatıldı.'}
                  </div>
                  {!selectedSeg.isTarget && (
                    <p className="text-xs sm:text-sm text-rose-100 leading-relaxed">
                      {selectedSeg.wrongReason}
                    </p>
                  )}
                </div>
              </div>
              {solved && (
                <button
                  type="button"
                  onClick={handleManualNext}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-4 py-2 text-xs sm:text-sm font-semibold text-[#061021] hover:bg-cyan-300"
                >
                  <span>{roundNum < TOTAL_ROUNDS ? 'Hemen Geç' : 'Sonucu Gör'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-8 text-center space-y-5">
          <div className="text-xs font-medium text-emerald-300">Oyun Tamamlandı</div>
          <h2 className="text-3xl font-bold text-white tabular-nums">Toplam {score} Puan!</h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-md mx-auto">
            Rastgele üretilen tüm DNA turlarını ve PAM (NGG) doğrulamalarını başarıyla tamamladın.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0e213d] px-5 py-3 text-sm font-medium text-slate-100 hover:border-cyan-400/60"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Yeni Sorularla Tekrar Oyna</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg bg-cyan-400 px-5 py-3 text-sm font-semibold text-[#061021] hover:bg-cyan-300"
            >
              Diğer Oyunlara Geç
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
