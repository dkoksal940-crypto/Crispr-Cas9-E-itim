import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { QUESTION_BANK, QUESTION_STATS } from '../data/questions';
import type { BankQuestion, Difficulty, QuestionKind, TopicCategory } from '../types/crispr';
import { CATEGORY_LABELS } from '../utils/storage';
import { QuestionVisual } from './QuestionVisual';
import { playClickSound, playCorrectSound, playWrongSound } from '../utils/audio';

const KIND_LABELS: Record<QuestionKind, string> = {
  mcq: 'Çoktan Seçmeli',
  boolean: 'Doğru / Yanlış',
  fill: 'Boşluk Doldurma',
  visual: 'Görsel Soru',
  matching: 'Eşleştirme',
};

const DIFF_LABELS: Record<Difficulty, string> = {
  kolay: 'Kolay',
  orta: 'Orta',
  zor: 'Zor',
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
  return s
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/\s+/g, ' ');
}

interface QuizCenterProps {
  solvedQuestionIds: string[];
  soundEnabled: boolean;
  onQuestionResult: (question: BankQuestion, isCorrect: boolean) => void;
  onQuizSessionDone: () => void;
}

export function QuizCenter({
  solvedQuestionIds,
  soundEnabled,
  onQuestionResult,
  onQuizSessionDone,
}: QuizCenterProps) {
  const [diffFilter, setDiffFilter] = useState<'all' | Difficulty>('all');
  const [kindFilter, setKindFilter] = useState<'all' | QuestionKind>('all');
  const [catFilter, setCatFilter] = useState<'all' | TopicCategory>('all');
  const [sessionSize, setSessionSize] = useState<number>(10);

  const [phase, setPhase] = useState<'setup' | 'active' | 'summary'>('setup');
  const [deck, setDeck] = useState<BankQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionPoints, setSessionPoints] = useState(0);

  // Per-question answer states
  const [answered, setAnswered] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [chosenOpt, setChosenOpt] = useState<number | null>(null);
  const [chosenBool, setChosenBool] = useState<boolean | null>(null);
  const [fillValue, setFillValue] = useState('');
  const [matchSelectedLeft, setMatchSelectedLeft] = useState<number | null>(null);
  const [matchPairsDone, setMatchPairsDone] = useState<Record<number, string>>({});
  const [matchShuffledRight, setMatchShuffledRight] = useState<string[]>([]);

  const matchingPool = useMemo(() => {
    return QUESTION_BANK.filter((q) => {
      if (diffFilter !== 'all' && q.difficulty !== diffFilter) return false;
      if (kindFilter !== 'all' && q.kind !== kindFilter) return false;
      if (catFilter !== 'all' && q.category !== catFilter) return false;
      return true;
    });
  }, [diffFilter, kindFilter, catFilter]);

  const resetQuestionUI = (q?: BankQuestion) => {
    setAnswered(false);
    setWasCorrect(false);
    setChosenOpt(null);
    setChosenBool(null);
    setFillValue('');
    setMatchSelectedLeft(null);
    setMatchPairsDone({});
    if (q?.kind === 'matching' && q.matchingPairs) {
      setMatchShuffledRight(shuffle(q.matchingPairs.map((p) => p.right)));
    } else {
      setMatchShuffledRight([]);
    }
  };

  const startSession = () => {
    if (matchingPool.length === 0) return;
    playClickSound(soundEnabled);
    const selected = shuffle(matchingPool).slice(0, Math.min(sessionSize, matchingPool.length));
    setDeck(selected);
    setIdx(0);
    setSessionCorrect(0);
    setSessionPoints(0);
    resetQuestionUI(selected[0]);
    setPhase('active');
  };

  const finalizeQuestion = (q: BankQuestion, ok: boolean) => {
    setAnswered(true);
    setWasCorrect(ok);
    if (ok) {
      playCorrectSound(soundEnabled);
      setSessionCorrect((c) => c + 1);
      setSessionPoints((p) => p + q.points);
    } else {
      playWrongSound(soundEnabled);
    }
    onQuestionResult(q, ok);
  };

  const currentQ = deck[idx];

  const handleNext = () => {
    playClickSound(soundEnabled);
    if (idx < deck.length - 1) {
      const nextQ = deck[idx + 1];
      setIdx(idx + 1);
      resetQuestionUI(nextQ);
    } else {
      setPhase('summary');
      onQuizSessionDone();
    }
  };

  const handleMatchRightPick = (rightVal: string) => {
    if (!currentQ || currentQ.kind !== 'matching' || !currentQ.matchingPairs || answered) return;
    if (matchSelectedLeft === null) return;
    const expected = currentQ.matchingPairs[matchSelectedLeft].right;
    if (rightVal === expected) {
      playCorrectSound(soundEnabled);
      const nextMap = { ...matchPairsDone, [matchSelectedLeft]: rightVal };
      setMatchPairsDone(nextMap);
      setMatchSelectedLeft(null);
      if (Object.keys(nextMap).length === currentQ.matchingPairs.length) {
        finalizeQuestion(currentQ, true);
      }
    } else {
      playWrongSound(soundEnabled);
      setMatchSelectedLeft(null);
    }
  };

  const handleFillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQ || answered || !fillValue.trim()) return;
    const norm = normalizeTr(fillValue);
    const ok = (currentQ.acceptedAnswers || []).some((a) => normalizeTr(a) === norm);
    finalizeQuestion(currentQ, ok);
  };

  return (
    <main className="mx-auto max-w-[1040px] px-4 py-6 sm:px-6 lg:py-8 space-y-6 animate-fade-in-up">
      <div className="space-y-1 border-b border-slate-800 pb-5">
        <p className="text-xs sm:text-sm font-medium text-emerald-300">
          Soru Bankası ve Test Sistemi · Bilgisayar Ortamında Ölçme Etkinliği (In Silico)
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Bilgini Test Et
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 tabular-nums">
          Toplam {QUESTION_STATS.total} soru ({QUESTION_STATS.easy} kolay · {QUESTION_STATS.medium} orta ·{' '}
          {QUESTION_STATS.hard} zor) · Doğru çözülen: {solvedQuestionIds.length} / {QUESTION_STATS.total}
        </p>
      </div>

      {phase === 'setup' && (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-7 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Difficulty filter */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Zorluk Seviyesi</label>
              <div className="grid grid-cols-2 gap-2">
                {(['all', 'kolay', 'orta', 'zor'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDiffFilter(d)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors min-h-[40px] ${
                      diffFilter === d
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                        : 'border-slate-700 bg-[#081529] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {d === 'all' ? 'Tümü' : DIFF_LABELS[d]}
                  </button>
                ))}
              </div>
            </div>

            {/* Question kind filter */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Soru Türü</label>
              <select
                value={kindFilter}
                onChange={(e) => setKindFilter(e.target.value as 'all' | QuestionKind)}
                className="w-full rounded-lg border border-slate-700 bg-[#081529] px-3 py-2.5 text-sm text-slate-100 min-h-[44px]"
              >
                <option value="all">Tüm Türler (Karışık)</option>
                <option value="mcq">Çoktan Seçmeli</option>
                <option value="boolean">Doğru / Yanlış</option>
                <option value="fill">Boşluk Doldurma</option>
                <option value="visual">Görsel Üzerinden Soru</option>
                <option value="matching">Eşleştirme</option>
              </select>
            </div>

            {/* Category filter */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Konu Başlığı</label>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value as 'all' | TopicCategory)}
                className="w-full rounded-lg border border-slate-700 bg-[#081529] px-3 py-2.5 text-sm text-slate-100 min-h-[44px]"
              >
                <option value="all">Tüm Konular</option>
                {(Object.keys(CATEGORY_LABELS) as TopicCategory[]).map((k) => (
                  <option key={k} value={k}>
                    {CATEGORY_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <span>Test uzunluğu:</span>
              {[5, 10, 20].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSessionSize(n)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold tabular-nums border ${
                    sessionSize === n
                      ? 'border-cyan-400 bg-cyan-400 text-[#061021]'
                      : 'border-slate-700 bg-[#081529] text-slate-300'
                  }`}
                >
                  {n}
                </button>
              ))}
              <span className="text-xs text-slate-400 tabular-nums ml-2">
                (Eşleşen: {matchingPool.length} soru)
              </span>
            </div>

            <button
              type="button"
              onClick={startSession}
              disabled={matchingPool.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-400 px-6 py-3 text-sm font-semibold text-[#061021] hover:bg-cyan-300 disabled:opacity-40 transition-colors min-h-[48px]"
            >
              <Shuffle className="w-4 h-4" />
              <span>Rastgele Testi Başlat</span>
            </button>
          </div>
        </section>
      )}

      {phase === 'active' && currentQ && (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4 text-xs text-slate-400 tabular-nums">
            <span>
              Soru {idx + 1} / {deck.length} · {KIND_LABELS[currentQ.kind]} · {DIFF_LABELS[currentQ.difficulty]} ({currentQ.points} puan)
            </span>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="text-cyan-300 hover:text-cyan-200 font-medium"
            >
              Filtreleri Değiştir
            </button>
          </div>

          {currentQ.visualType && (
            <QuestionVisual visualType={currentQ.visualType} sequence={currentQ.visualSequence} />
          )}

          <h2 className="text-lg sm:text-xl font-semibold text-white leading-relaxed">
            {currentQ.prompt}
          </h2>

          {/* MCQ or Visual Question */}
          {(currentQ.kind === 'mcq' || currentQ.kind === 'visual') && currentQ.options && (
            <div className="grid grid-cols-1 gap-3">
              {currentQ.options.map((opt, oIdx) => {
                const isRight = oIdx === currentQ.correctIndex;
                const isPick = oIdx === chosenOpt;
                let cls = 'border-slate-700 bg-[#081529] text-slate-100 hover:border-cyan-400/70';
                if (answered) {
                  if (isRight) cls = 'border-emerald-400 bg-emerald-500/15 text-emerald-100';
                  else if (isPick) cls = 'border-rose-400 bg-rose-500/15 text-rose-100';
                  else cls = 'border-slate-800 bg-[#071224] text-slate-400 opacity-70';
                }
                return (
                  <button
                    key={oIdx}
                    type="button"
                    disabled={answered}
                    onClick={() => {
                      setChosenOpt(oIdx);
                      finalizeQuestion(currentQ, oIdx === currentQ.correctIndex);
                    }}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm sm:text-base transition-colors min-h-[50px] ${cls}`}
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
              ].map((btn) => {
                const isRight = btn.val === currentQ.correctBoolean;
                const isPick = btn.val === chosenBool;
                let cls = 'border-slate-700 bg-[#081529] text-white hover:border-cyan-400/70';
                if (answered) {
                  if (isRight) cls = 'border-emerald-400 bg-emerald-500/15 text-emerald-100';
                  else if (isPick) cls = 'border-rose-400 bg-rose-500/15 text-rose-100';
                  else cls = 'border-slate-800 bg-[#071224] text-slate-500';
                }
                return (
                  <button
                    key={String(btn.val)}
                    type="button"
                    disabled={answered}
                    onClick={() => {
                      setChosenBool(btn.val);
                      finalizeQuestion(currentQ, btn.val === currentQ.correctBoolean);
                    }}
                    className={`rounded-xl border px-4 py-4 text-base font-semibold transition-colors min-h-[58px] ${cls}`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Fill in the blank */}
          {currentQ.kind === 'fill' && (
            <form onSubmit={handleFillSubmit} className="space-y-3">
              {currentQ.hint && (
                <p className="text-xs text-slate-400">İpucu: {currentQ.hint}</p>
              )}
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={fillValue}
                  disabled={answered}
                  onChange={(e) => setFillValue(e.target.value)}
                  placeholder="Cevabını buraya yaz..."
                  className="flex-1 rounded-xl border border-slate-700 bg-[#081529] px-4 py-3 text-sm sm:text-base text-white placeholder:text-slate-500 min-h-[48px]"
                />
                {!answered && (
                  <button
                    type="submit"
                    className="rounded-xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-[#061021] hover:bg-cyan-300 min-h-[48px]"
                  >
                    Kontrol Et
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
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                Önce soldan bir kavram seç, sonra sağdan karşılık gelen ifadeye tıkla.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  {currentQ.matchingPairs.map((pair, pIdx) => {
                    const done = matchPairsDone[pIdx] !== undefined;
                    const active = matchSelectedLeft === pIdx;
                    return (
                      <button
                        key={pair.left}
                        type="button"
                        disabled={done || answered}
                        onClick={() => setMatchSelectedLeft(pIdx)}
                        className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors min-h-[48px] ${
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
                  {matchShuffledRight.map((rightVal) => {
                    const used = Object.values(matchPairsDone).includes(rightVal);
                    return (
                      <button
                        key={rightVal}
                        type="button"
                        disabled={used || answered || matchSelectedLeft === null}
                        onClick={() => handleMatchRightPick(rightVal)}
                        className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition-colors min-h-[48px] ${
                          used
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 opacity-70'
                            : matchSelectedLeft !== null
                            ? 'border-violet-400/60 bg-[#0d1f3a] text-white hover:bg-[#142c50]'
                            : 'border-slate-800 bg-[#071224] text-slate-400'
                        }`}
                      >
                        {rightVal}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Answer Feedback & Explanation */}
          {answered && (
            <div
              className={`rounded-xl border p-4 space-y-3 ${
                wasCorrect
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-rose-500/40 bg-rose-500/10'
              }`}
            >
              <div className="text-sm font-semibold text-white">
                {wasCorrect
                  ? `Doğru! +${currentQ.points} puan kazandın.`
                  : 'Yanlış cevap, ancak harika bir öğrenme fırsatı!'}
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{currentQ.explanation}</p>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#061021] hover:bg-cyan-300"
              >
                <span>{idx < deck.length - 1 ? 'Sonraki Soru' : 'Test Sonucunu Gör'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {phase === 'summary' && (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-8 text-center space-y-5">
          <div className="text-xs font-medium text-emerald-300">Test Tamamlandı</div>
          <h2 className="text-3xl font-bold text-white tabular-nums">
            {sessionCorrect} / {deck.length} Doğru
          </h2>
          <p className="text-base text-slate-300 tabular-nums">
            Başarı Oranı: %{Math.round((sessionCorrect / Math.max(1, deck.length)) * 100)} · Kazanılan Puan:{' '}
            <strong className="text-amber-300">{sessionPoints}</strong>
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={startSession}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-3 text-sm font-semibold text-[#061021] hover:bg-cyan-300"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Yeni Rastgele Test</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="rounded-lg border border-slate-700 bg-[#0e213d] px-5 py-3 text-sm font-medium text-slate-100 hover:border-cyan-400/60"
            >
              Ayarlara Dön
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
