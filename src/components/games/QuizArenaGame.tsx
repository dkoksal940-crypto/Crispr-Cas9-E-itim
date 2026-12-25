import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Timer,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Flag,
} from 'lucide-react';
import { QUESTION_BANK } from '../../data/questions';
import type { BankQuestion, Difficulty } from '../../types/crispr';
import { CATEGORY_LABELS } from '../../utils/storage';
import { QuestionVisual } from '../QuestionVisual';
import { playClickSound, playCorrectSound, playWrongSound } from '../../utils/audio';

interface QuizArenaGameProps {
  soundEnabled: boolean;
  onBack: () => void;
  onFinish: (score: number, correctCount: number, totalCount: number) => void;
}

const TIMER_SECONDS: Record<Difficulty, number> = {
  kolay: 22,
  orta: 24,
  zor: 26,
};

const DIFF_LABEL: Record<Difficulty, string> = {
  kolay: 'Kolay',
  orta: 'Orta',
  zor: 'Zor',
};

const DIFF_STYLE: Record<Difficulty, string> = {
  kolay: 'text-cyan-300',
  orta: 'text-violet-300',
  zor: 'text-amber-300',
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeTr(s: string): string {
  return s.trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ');
}

/**
 * Builds ONE unified 60-question deck (20 kolay + 20 orta + 20 zor)
 * while rotating topic categories and mixing difficulties so
 * consecutive questions come from different topics and levels.
 */
function buildMixed60Deck(): BankQuestion[] {
  const easy = shuffle(QUESTION_BANK.filter((q) => q.difficulty === 'kolay'));
  const med = shuffle(QUESTION_BANK.filter((q) => q.difficulty === 'orta'));
  const hard = shuffle(QUESTION_BANK.filter((q) => q.difficulty === 'zor'));

  const buckets: Record<Difficulty, BankQuestion[]> = {
    kolay: easy,
    orta: med,
    zor: hard,
  };

  const result: BankQuestion[] = [];
  const diffOrder: Difficulty[] = ['kolay', 'orta', 'zor'];
  let prevCategory = '';

  for (let step = 0; step < 60; step++) {
    // Rotate preferred difficulty first, fall back to whichever still has items
    const pref = diffOrder[step % 3];
    const candidatesOrder: Difficulty[] = [
      pref,
      ...diffOrder.filter((d) => d !== pref && buckets[d].length > 0),
    ].filter((d) => buckets[d].length > 0);

    if (candidatesOrder.length === 0) break;

    let picked: BankQuestion | null = null;
    for (const d of candidatesOrder) {
      const idxDifferentCat = buckets[d].findIndex((q) => q.category !== prevCategory);
      if (idxDifferentCat !== -1) {
        picked = buckets[d].splice(idxDifferentCat, 1)[0];
        break;
      }
    }

    if (!picked) {
      const fallbackDiff = candidatesOrder[0];
      picked = buckets[fallbackDiff].shift()!;
    }

    result.push(picked);
    prevCategory = picked.category;
  }

  return result;
}

export function QuizArenaGame({ soundEnabled, onBack, onFinish }: QuizArenaGameProps) {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [deck, setDeck] = useState<BankQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(22);
  const [answered, setAnswered] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  // Per-question interaction state
  const [chosenOpt, setChosenOpt] = useState<number | null>(null);
  const [chosenBool, setChosenBool] = useState<boolean | null>(null);
  const [fillValue, setFillValue] = useState('');
  const [matchLeft, setMatchLeft] = useState<number | null>(null);
  const [matchDone, setMatchDone] = useState<Record<number, string>>({});
  const [matchRightOptions, setMatchRightOptions] = useState<string[]>([]);

  // Totals & difficulty stats
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptedCount, setAttemptedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [diffCounts, setDiffCounts] = useState<Record<Difficulty, { ok: number; total: number }>>({
    kolay: { ok: 0, total: 0 },
    orta: { ok: 0, total: 0 },
    zor: { ok: 0, total: 0 },
  });

  const resetQuestionUI = (q: BankQuestion) => {
    setAnswered(false);
    setWasCorrect(false);
    setTimedOut(false);
    setChosenOpt(null);
    setChosenBool(null);
    setFillValue('');
    setMatchLeft(null);
    setMatchDone({});
    if (q.kind === 'matching' && q.matchingPairs) {
      setMatchRightOptions(shuffle(q.matchingPairs.map((p) => p.right)));
    } else {
      setMatchRightOptions([]);
    }
    setTimeLeft(q.kind === 'matching' ? 40 : TIMER_SECONDS[q.difficulty]);
  };

  const startGame = () => {
    playClickSound(soundEnabled);
    const mixed = buildMixed60Deck();
    setDeck(mixed);
    setIndex(0);
    setScore(0);
    setCorrectCount(0);
    setAttemptedCount(0);
    setStreak(0);
    setDiffCounts({
      kolay: { ok: 0, total: 0 },
      orta: { ok: 0, total: 0 },
      zor: { ok: 0, total: 0 },
    });
    if (mixed[0]) resetQuestionUI(mixed[0]);
    setPhase('playing');
  };

  const currentQ = deck[index];

  const finishQuestion = (q: BankQuestion, ok: boolean, isTimeout = false) => {
    setAnswered(true);
    setWasCorrect(ok);
    setTimedOut(isTimeout);
    setAttemptedCount((a) => a + 1);
    setDiffCounts((prev) => ({
      ...prev,
      [q.difficulty]: {
        ok: prev[q.difficulty].ok + (ok ? 1 : 0),
        total: prev[q.difficulty].total + 1,
      },
    }));

    if (ok) {
      playCorrectSound(soundEnabled);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setCorrectCount((c) => c + 1);
      const bonus = Math.min(10, Math.floor(timeLeft / 5) * 2) + (nextStreak >= 3 ? 5 : 0);
      setScore((s) => s + q.points + bonus);
    } else {
      playWrongSound(soundEnabled);
      setStreak(0);
    }
  };

  useEffect(() => {
    if (phase !== 'playing' || !currentQ || answered) return;
    if (timeLeft <= 0) {
      finishQuestion(currentQ, false, true);
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, answered, timeLeft, currentQ]);

  const handleNext = () => {
    playClickSound(soundEnabled);
    if (index < deck.length - 1) {
      const nextQ = deck[index + 1];
      setIndex(index + 1);
      resetQuestionUI(nextQ);
    } else {
      setPhase('summary');
      onFinish(score, correctCount, attemptedCount);
    }
  };

  const handleEndEarly = () => {
    playClickSound(soundEnabled);
    setPhase('summary');
    onFinish(score, correctCount, Math.max(1, attemptedCount));
  };

  const handleMatchRight = (val: string) => {
    if (!currentQ || !currentQ.matchingPairs || matchLeft === null || answered) return;
    if (currentQ.matchingPairs[matchLeft].right === val) {
      playCorrectSound(soundEnabled);
      const nextMap = { ...matchDone, [matchLeft]: val };
      setMatchDone(nextMap);
      setMatchLeft(null);
      if (Object.keys(nextMap).length === currentQ.matchingPairs.length) {
        finishQuestion(currentQ, true);
      }
    } else {
      playWrongSound(soundEnabled);
      setMatchLeft(null);
    }
  };

  const handleFillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQ || answered || !fillValue.trim()) return;
    const norm = normalizeTr(fillValue);
    const ok = (currentQ.acceptedAnswers || []).some((a) => normalizeTr(a) === norm);
    finishQuestion(currentQ, ok);
  };

  const maxTimer = currentQ?.kind === 'matching' ? 40 : currentQ ? TIMER_SECONDS[currentQ.difficulty] : 22;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0b1b33] px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:border-cyan-400/60 min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Geri · Oyunlara Dön</span>
        </button>

        {phase === 'playing' && (
          <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm tabular-nums">
            <span className="text-slate-300">Soru {index + 1} / {deck.length}</span>
            <span className="font-semibold text-cyan-300">{score} Puan</span>
            <button
              type="button"
              onClick={handleEndEarly}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0b1b33] px-2.5 py-1.5 text-xs text-slate-300 hover:border-amber-400/60 hover:text-amber-200"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Bitir</span>
            </button>
          </div>
        )}
      </div>

      {phase === 'setup' && (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-medium text-emerald-300">
              Oyun 4 · Karma Bilgi Yarışması · Bilgisayar Tabanlı Ölçme (In Silico)
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              60 Soruluk Tek Karma Yarışma
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              Tüm zorluk seviyeleri ve farklı konular <strong>bilgisayar ortamındaki tek karma testte</strong> (In Silico) sırayla gelir.
              Arka arkaya aynı konu sorulmaz; her soruda farklı bir CRISPR-Cas9 başlığı ve zorluk seviyesiyle karşılaşırsın.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 tabular-nums">
            <div className="rounded-xl border border-cyan-500/35 bg-[#081529] p-4 text-center space-y-1">
              <div className="text-2xl font-bold text-cyan-300">20</div>
              <div className="text-xs text-slate-300">Kolay Soru</div>
              <div className="text-[11px] text-slate-500">10 taban puan</div>
            </div>
            <div className="rounded-xl border border-violet-500/35 bg-[#081529] p-4 text-center space-y-1">
              <div className="text-2xl font-bold text-violet-300">20</div>
              <div className="text-xs text-slate-300">Orta Soru</div>
              <div className="text-[11px] text-slate-500">10 taban puan</div>
            </div>
            <div className="rounded-xl border border-amber-500/35 bg-[#081529] p-4 text-center space-y-1">
              <div className="text-2xl font-bold text-amber-300">20</div>
              <div className="text-xs text-slate-300">Zor Soru</div>
              <div className="text-[11px] text-slate-500">20 taban puan</div>
            </div>
          </div>

          <div className="text-xs text-slate-400">
            İçerik: DNA/RNA/Gen · Mutasyon · CRISPR-Cas9 · Araştırma Ortamları (In Vitro, In Silico, In Vivo, Ex Vivo) · Onarım (NHEJ/HDR) · Etik
          </div>

          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-7 py-3.5 text-base font-semibold text-[#061021] hover:bg-cyan-300 transition-colors min-h-[50px] w-full sm:w-auto"
          >
            <span>60 Soruluk Karma Yarışmayı Başlat</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </section>
      )}

      {phase === 'playing' && currentQ && (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-7 space-y-5">
          {/* Status line: difficulty + topic + timer */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-2 text-slate-300">
              <span className={`font-semibold ${DIFF_STYLE[currentQ.difficulty]}`}>
                {DIFF_LABEL[currentQ.difficulty]} ({currentQ.points} puan)
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300">{CATEGORY_LABELS[currentQ.category]}</span>
            </div>

            <div className="flex items-center gap-3 tabular-nums">
              {streak >= 2 && (
                <span className="text-xs font-semibold text-amber-300">
                  {streak} seri!
                </span>
              )}
              <span className={`inline-flex items-center gap-1 font-semibold ${timeLeft <= 5 ? 'text-rose-400' : 'text-cyan-300'}`}>
                <Timer className="w-4 h-4" />
                {timeLeft} sn
              </span>
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${timeLeft <= 5 ? 'bg-rose-500' : 'bg-cyan-400'}`}
              style={{ width: `${(timeLeft / maxTimer) * 100}%` }}
            />
          </div>

          {currentQ.visualType && (
            <QuestionVisual visualType={currentQ.visualType} sequence={currentQ.visualSequence} />
          )}

          <h3 className="text-lg sm:text-xl font-semibold text-white leading-relaxed">
            {currentQ.prompt}
          </h3>

          {/* MCQ or Visual */}
          {(currentQ.kind === 'mcq' || currentQ.kind === 'visual') && currentQ.options && (
            <div className="grid grid-cols-1 gap-3">
              {currentQ.options.map((opt, idx) => {
                const isRight = idx === currentQ.correctIndex;
                const isPick = idx === chosenOpt;
                let cls = 'border-slate-700 bg-[#081529] text-slate-100 hover:border-cyan-400/70 hover:bg-[#0d2240]';
                if (answered) {
                  if (isRight) cls = 'border-emerald-400 bg-emerald-500/15 text-emerald-100';
                  else if (isPick) cls = 'border-rose-400 bg-rose-500/15 text-rose-100';
                  else cls = 'border-slate-800 bg-[#071224] text-slate-400 opacity-70';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => {
                      setChosenOpt(idx);
                      finishQuestion(currentQ, idx === currentQ.correctIndex);
                    }}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm sm:text-base transition-colors min-h-[52px] ${cls}`}
                  >
                    <span>{opt}</span>
                    {answered && isRight && <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />}
                    {answered && isPick && !isRight && <XCircle className="w-5 h-5 text-rose-300 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* True / False */}
          {currentQ.kind === 'boolean' && (
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: true, label: 'Doğru' },
                { val: false, label: 'Yanlış' },
              ].map((b) => {
                const isRight = b.val === currentQ.correctBoolean;
                const isPick = b.val === chosenBool;
                let cls = 'border-slate-700 bg-[#081529] text-white hover:border-cyan-400/70';
                if (answered) {
                  if (isRight) cls = 'border-emerald-400 bg-emerald-500/15 text-emerald-100';
                  else if (isPick) cls = 'border-rose-400 bg-rose-500/15 text-rose-100';
                  else cls = 'border-slate-800 bg-[#071224] text-slate-500';
                }
                return (
                  <button
                    key={String(b.val)}
                    type="button"
                    disabled={answered}
                    onClick={() => {
                      setChosenBool(b.val);
                      finishQuestion(currentQ, b.val === currentQ.correctBoolean);
                    }}
                    className={`rounded-xl border px-4 py-4 text-base font-semibold transition-colors min-h-[56px] ${cls}`}
                  >
                    {b.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Fill blank */}
          {currentQ.kind === 'fill' && (
            <form onSubmit={handleFillSubmit} className="space-y-3">
              {currentQ.hint && <p className="text-xs text-slate-400">İpucu: {currentQ.hint}</p>}
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={fillValue}
                  disabled={answered}
                  onChange={(e) => setFillValue(e.target.value)}
                  placeholder="Cevabını yaz..."
                  className="flex-1 rounded-xl border border-slate-700 bg-[#081529] px-4 py-3 text-sm sm:text-base text-white min-h-[48px]"
                />
                {!answered && (
                  <button
                    type="submit"
                    className="rounded-xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-[#061021] hover:bg-cyan-300 min-h-[48px]"
                  >
                    Yanıtla
                  </button>
                )}
              </div>
              {answered && !wasCorrect && (
                <p className="text-xs text-amber-300">
                  Kabul edilen cevap: <strong>{currentQ.acceptedAnswers?.[0]}</strong>
                </p>
              )}
            </form>
          )}

          {/* Matching */}
          {currentQ.kind === 'matching' && currentQ.matchingPairs && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                {currentQ.matchingPairs.map((pair, pIdx) => {
                  const done = matchDone[pIdx] !== undefined;
                  const active = matchLeft === pIdx;
                  return (
                    <button
                      key={pair.left}
                      type="button"
                      disabled={done || answered}
                      onClick={() => setMatchLeft(pIdx)}
                      className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-medium min-h-[46px] ${
                        done
                          ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-100'
                          : active
                          ? 'border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border-slate-700 bg-[#081529] text-slate-200 hover:border-cyan-400/60'
                      }`}
                    >
                      {pair.left} {done && '✓'}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2">
                {matchRightOptions.map((rVal) => {
                  const used = Object.values(matchDone).includes(rVal);
                  return (
                    <button
                      key={rVal}
                      type="button"
                      disabled={used || answered || matchLeft === null}
                      onClick={() => handleMatchRight(rVal)}
                      className={`w-full rounded-xl border px-4 py-3 text-left text-sm min-h-[46px] ${
                        used
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 opacity-70'
                          : matchLeft !== null
                          ? 'border-violet-400/60 bg-[#0d1f3a] text-white hover:bg-[#142c50]'
                          : 'border-slate-800 bg-[#071224] text-slate-400'
                      }`}
                    >
                      {rVal}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {answered && (
            <div className="rounded-xl border border-slate-700 bg-[#071326] p-4 space-y-3">
              <div className="text-sm font-semibold text-white">
                {timedOut
                  ? 'Süre doldu!'
                  : wasCorrect
                  ? 'Harika, doğru cevap!'
                  : 'Yanlış cevap. Kısa açıklama:'}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{currentQ.explanation}</p>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#061021] hover:bg-cyan-300"
              >
                <span>{index < deck.length - 1 ? 'Sonraki Soru' : 'Sonucu Gör'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {phase === 'summary' && (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-6 sm:p-8 text-center space-y-6">
          <div className="text-xs font-medium text-emerald-300">Karma Yarışma Sonucu</div>
          <h2 className="text-3xl font-bold text-white tabular-nums">{score} Puan</h2>
          <p className="text-base text-slate-300 tabular-nums">
            Doğru: {correctCount} / {attemptedCount} (Başarı: %{Math.round((correctCount / Math.max(1, attemptedCount)) * 100)})
          </p>

          <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto text-xs tabular-nums">
            {(['kolay', 'orta', 'zor'] as Difficulty[]).map((d) => (
              <div key={d} className="rounded-xl border border-slate-800 bg-[#081529] p-3 space-y-1">
                <div className={`font-semibold ${DIFF_STYLE[d]}`}>{DIFF_LABEL[d]}</div>
                <div className="text-white font-bold text-sm">
                  {diffCounts[d].ok} / {diffCounts[d].total}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-3 text-sm font-semibold text-[#061021] hover:bg-cyan-300"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Karışık Yeni Yarışma</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg border border-slate-700 bg-[#0e213d] px-5 py-3 text-sm font-medium text-slate-100 hover:border-cyan-400/60"
            >
              Oyun Menüsü
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
