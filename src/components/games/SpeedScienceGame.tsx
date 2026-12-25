import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Flame, Play, RotateCcw, Timer, Zap } from 'lucide-react';
import { QUESTION_BANK } from '../../data/questions';
import type { BankQuestion } from '../../types/crispr';
import { playClickSound, playCorrectSound, playWrongSound } from '../../utils/audio';

const ROUND_SECONDS = 60;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface SpeedScienceGameProps {
  soundEnabled: boolean;
  onBack: () => void;
  onFinish: (score: number, correct: number, total: number) => void;
}

export function SpeedScienceGame({ soundEnabled, onBack, onFinish }: SpeedScienceGameProps) {
  const playablePool = useMemo(
    () =>
      QUESTION_BANK.filter(
        (q) =>
          (q.kind === 'mcq' || q.kind === 'visual' || q.kind === 'boolean') &&
          ((q.options && q.correctIndex !== undefined) || q.correctBoolean !== undefined)
      ),
    []
  );

  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [questions, setQuestions] = useState<BankQuestion[]>(() => shuffle(playablePool));
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'err' | null>(null);

  const scoreRef = useRef(0);
  const correctRef = useRef(0);
  const answeredRef = useRef(0);
  const endedRef = useRef(false);

  useEffect(() => {
    scoreRef.current = score;
    correctRef.current = correct;
    answeredRef.current = answered;
  }, [score, correct, answered]);

  useEffect(() => {
    if (!started || finished) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, finished]);

  useEffect(() => {
    if (started && !finished && timeLeft === 0 && !endedRef.current) {
      endedRef.current = true;
      setFinished(true);
      onFinish(scoreRef.current, correctRef.current, answeredRef.current);
    }
  }, [started, finished, timeLeft, onFinish]);

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), 260);
    return () => window.clearTimeout(t);
  }, [flash]);

  const startSprint = () => {
    playClickSound(soundEnabled);
    endedRef.current = false;
    setQuestions(shuffle(playablePool));
    setIdx(0);
    setTimeLeft(ROUND_SECONDS);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCorrect(0);
    setAnswered(0);
    setFlash(null);
    setFinished(false);
    setStarted(true);
  };

  const current = questions[idx % questions.length];
  const multiplier = streak >= 5 ? 3 : streak >= 3 ? 2 : 1;

  const submitAnswer = (isRight: boolean) => {
    if (!started || finished) return;
    setAnswered((a) => a + 1);

    if (isRight) {
      playCorrectSound(soundEnabled);
      const nextStreak = streak + 1;
      const bonusMult = nextStreak >= 5 ? 3 : nextStreak >= 3 ? 2 : 1;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setCorrect((c) => c + 1);
      setScore((s) => s + 10 * bonusMult);
      setFlash('ok');
    } else {
      playWrongSound(soundEnabled);
      setStreak(0);
      setFlash('err');
    }
    setIdx((i) => i + 1);
  };

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0b1b33] px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:border-cyan-400/60 min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Geri · Oyunlara Dön</span>
        </button>

        {started && !finished && (
          <div className="flex items-center gap-4 text-xs sm:text-sm tabular-nums">
            <span
              className={`inline-flex items-center gap-1.5 font-bold ${
                timeLeft <= 10 ? 'text-rose-400' : 'text-amber-300'
              }`}
            >
              <Timer className="w-4 h-4" />
              {timeLeft} sn
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-orange-300">
              <Flame className="w-4 h-4" />
              Seri: {streak} ({multiplier}x)
            </span>
            <span className="font-bold text-cyan-300">Puan: {score}</span>
          </div>
        )}
      </div>

      {!started ? (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-8 text-center space-y-5">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-300 mx-auto">
            <Zap className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <div className="text-xs font-semibold text-orange-300">
              Oyun 9 · Zamana Karşı Bilim · Dijital Hızlı Test (In Silico)
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">60 Saniyede Kaç Doğru Yapabilirsin?</h2>
            <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
              Bilgisayar ekranındaki 60 saniyelik hızlı değerlendirme simülasyonunda (In Silico) arka arkaya doğru cevaplar serini büyütür; 3 seride <strong>2x</strong>, 5 ve üzeri seride <strong>3x</strong> ekstra puan kazanırsın.
            </p>
          </div>
          <button
            type="button"
            onClick={startSprint}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-7 py-3.5 text-base font-bold text-[#061021] hover:bg-cyan-300 transition-colors"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Başlat (60 sn)</span>
          </button>
        </section>
      ) : !finished ? (
        <section
          className={`rounded-2xl border p-5 sm:p-7 space-y-5 transition-colors ${
            flash === 'ok'
              ? 'border-emerald-400 bg-emerald-500/10'
              : flash === 'err'
              ? 'border-rose-400 bg-rose-500/10'
              : 'border-slate-800 bg-[#0b1b33]'
          }`}
        >
          {/* Countdown progress bar */}
          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                timeLeft <= 10 ? 'bg-rose-400' : 'bg-gradient-to-r from-amber-400 to-cyan-400'
              }`}
              style={{ width: `${Math.round((timeLeft / ROUND_SECONDS) * 100)}%` }}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Soru {answered + 1}</span>
              {multiplier > 1 && (
                <span className="font-bold text-orange-300">🔥 {multiplier}x Seri Çarpanı Aktif!</span>
              )}
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
              {current.prompt}
            </h3>
            {current.visualSequence && (
              <div className="inline-block rounded-lg border border-slate-700 bg-[#050e1d] px-4 py-2 font-mono text-base font-bold text-cyan-200 tracking-widest">
                {current.visualSequence}
              </div>
            )}
          </div>

          {current.kind === 'boolean' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => submitAnswer(current.correctBoolean === true)}
                className="rounded-xl border border-slate-700 bg-[#081529] px-5 py-4 text-base font-bold text-emerald-200 hover:border-emerald-400 hover:bg-emerald-500/15"
              >
                Doğru
              </button>
              <button
                type="button"
                onClick={() => submitAnswer(current.correctBoolean === false)}
                className="rounded-xl border border-slate-700 bg-[#081529] px-5 py-4 text-base font-bold text-rose-200 hover:border-rose-400 hover:bg-rose-500/15"
              >
                Yanlış
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(current.options || []).map((opt, optIdx) => (
                <button
                  key={`${current.id}-${optIdx}`}
                  type="button"
                  onClick={() => submitAnswer(optIdx === current.correctIndex)}
                  className="rounded-xl border border-slate-700 bg-[#081529] px-4 py-3.5 text-left text-sm font-medium text-slate-100 hover:border-cyan-400 hover:bg-[#0e213d] min-h-[54px]"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-8 text-center space-y-5">
          <div className="text-xs font-medium text-orange-300">Süre Doldu!</div>
          <h2 className="text-3xl font-bold text-white tabular-nums">{score} Puan!</h2>
          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="rounded-xl border border-slate-800 bg-[#081529] p-3">
              <div className="text-[11px] text-slate-400">Doğru</div>
              <div className="text-lg font-bold text-emerald-300 tabular-nums">{correct}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#081529] p-3">
              <div className="text-[11px] text-slate-400">Toplam</div>
              <div className="text-lg font-bold text-white tabular-nums">{answered}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#081529] p-3">
              <div className="text-[11px] text-slate-400">En İyi Seri</div>
              <div className="text-lg font-bold text-orange-300 tabular-nums">{bestStreak}</div>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={startSprint}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0e213d] px-5 py-3 text-sm font-medium text-slate-100 hover:border-cyan-400/60"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Tekrar Yarış</span>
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
