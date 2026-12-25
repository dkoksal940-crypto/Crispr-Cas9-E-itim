import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  X,
  RotateCcw,
  ArrowRight,
  ClipboardCheck,
  Eraser,
} from 'lucide-react';
import { playClickSound, playCorrectSound, playWrongSound } from '../../utils/audio';

type Base = 'A' | 'T' | 'G' | 'C';
const BASES: Base[] = ['A', 'T', 'G', 'C'];

const COMPLEMENT: Record<Base, Base> = {
  A: 'T',
  T: 'A',
  G: 'C',
  C: 'G',
};

const BASE_COLORS: Record<Base, string> = {
  A: 'bg-cyan-600 border-cyan-400 text-white',
  T: 'bg-blue-600 border-blue-400 text-white',
  G: 'bg-violet-600 border-violet-400 text-white',
  C: 'bg-slate-200 border-white text-slate-900',
};

const BASE_LABELS: Record<Base, string> = {
  A: 'Adenin',
  T: 'Timin',
  G: 'Guanin',
  C: 'Sitozin',
};

const ROUND_LENGTHS = [4, 5, 6, 7];

function generateStrand(length: number): Base[] {
  const out: Base[] = [];
  for (let i = 0; i < length; i++) {
    out.push(BASES[Math.floor(Math.random() * BASES.length)]);
  }
  return out;
}

interface BaseMatchGameProps {
  soundEnabled: boolean;
  onBack: () => void;
  onFinish: (score: number) => void;
}

export function BaseMatchGame({ soundEnabled, onBack, onFinish }: BaseMatchGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [strand, setStrand] = useState<Base[]>(() => generateStrand(ROUND_LENGTHS[0]));
  const [placed, setPlaced] = useState<(Base | null)[]>(() =>
    Array.from({ length: ROUND_LENGTHS[0] }, () => null)
  );
  const [selectedBase, setSelectedBase] = useState<Base | null>(null);
  const [checked, setChecked] = useState(false);
  const [roundScored, setRoundScored] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'warn' | 'err'; text: string } | null>(
    null
  );
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const allFilled = placed.every((b) => b !== null);
  const wrongCount = checked
    ? placed.filter((b, i) => b !== null && b !== COMPLEMENT[strand[i]]).length
    : 0;
  const isRoundCorrect = checked && placed.every((b, i) => b === COMPLEMENT[strand[i]]);

  const placeAtSlot = (slotIdx: number, base: Base) => {
    if (isRoundCorrect) return;
    playClickSound(soundEnabled);
    const next = [...placed];
    next[slotIdx] = base;
    setPlaced(next);
    // Placing or editing a base resets the previous check mark so user can re-check clearly
    if (checked) {
      setChecked(false);
      setFeedback(null);
    }
  };

  const handleSlotClick = (slotIdx: number) => {
    if (isRoundCorrect) return;
    if (selectedBase) {
      placeAtSlot(slotIdx, selectedBase);
    } else if (placed[slotIdx] !== null) {
      playClickSound(soundEnabled);
      const next = [...placed];
      next[slotIdx] = null;
      setPlaced(next);
      if (checked) {
        setChecked(false);
        setFeedback(null);
      }
    }
  };

  const handleCheck = () => {
    if (!allFilled) {
      playWrongSound(soundEnabled);
      setChecked(true);
      setFeedback({
        type: 'warn',
        text: 'Lütfen önce tüm boş kutucukları doldurup tekrar "Kontrol Et" düğmesine bas.',
      });
      return;
    }

    setChecked(true);
    const wrongs = placed.filter((b, i) => b !== COMPLEMENT[strand[i]]).length;
    if (wrongs === 0) {
      playCorrectSound(soundEnabled);
      if (!roundScored) {
        setScore((s) => s + strand.length * 10);
        setRoundScored(true);
      }
      setFeedback({
        type: 'ok',
        text: 'Tebrikler! Tüm baz eşleşmeleri doğru (A–T ve G–C).',
      });
    } else {
      playWrongSound(soundEnabled);
      setFeedback({
        type: 'err',
        text: `${wrongs} eşleşme yanlış! Arasında kırmızı çarpı (✕) olan kutuları düzeltip tekrar kontrol et.`,
      });
    }
  };

  const handleClearSlots = () => {
    if (isRoundCorrect) return;
    playClickSound(soundEnabled);
    setPlaced(strand.map(() => null));
    setChecked(false);
    setFeedback(null);
  };

  const handleNextRound = () => {
    playClickSound(soundEnabled);
    if (roundIdx < ROUND_LENGTHS.length - 1) {
      const nextIdx = roundIdx + 1;
      const nextStrand = generateStrand(ROUND_LENGTHS[nextIdx]);
      setRoundIdx(nextIdx);
      setStrand(nextStrand);
      setPlaced(nextStrand.map(() => null));
      setChecked(false);
      setRoundScored(false);
      setFeedback(null);
      setSelectedBase(null);
    } else {
      setFinished(true);
      onFinish(score + 20);
    }
  };

  const handleRestart = () => {
    playClickSound(soundEnabled);
    const first = generateStrand(ROUND_LENGTHS[0]);
    setRoundIdx(0);
    setStrand(first);
    setPlaced(first.map(() => null));
    setSelectedBase(null);
    setChecked(false);
    setRoundScored(false);
    setFeedback(null);
    setScore(0);
    setFinished(false);
  };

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

        <div className="flex items-center gap-4 text-xs sm:text-sm text-slate-300 tabular-nums">
          <span>
            Tur {roundIdx + 1} / {ROUND_LENGTHS.length}
          </span>
          <span className="font-semibold text-cyan-300">Puan: {score}</span>
        </div>
      </div>

      {!finished ? (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-7 space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-medium text-cyan-300">
              Oyun 2 · Gen Eşleştirme · Bilgisayar Ortamında Dizi Tasarımı (In Silico)
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Tamamlayıcı DNA Zincirini Oluştur
            </h2>
            <p className="text-sm text-slate-300">
              Dijital dizi tasarım simülasyonunda bazları kutucuklara <strong>sürükleyip bırak</strong> veya seçip dokun (In Silico).
              Ardından <strong>Kontrol Et</strong> düğmesine basarak doğru ve yanlışlarını gör.
            </p>
          </div>

          {/* DNA Strand pairing board */}
          <div className="rounded-xl border border-slate-800 bg-[#07152b] p-4 sm:p-6 overflow-x-auto">
            <div className="min-w-[300px] flex items-center justify-center gap-2 sm:gap-3">
              {strand.map((topBase, idx) => {
                const chosen = placed[idx];
                const isCorrect = checked && chosen !== null && chosen === COMPLEMENT[topBase];
                const isWrong = checked && chosen !== null && chosen !== COMPLEMENT[topBase];
                const isMissing = checked && chosen === null;

                return (
                  <div key={`${roundIdx}-${idx}`} className="flex flex-col items-center gap-1.5">
                    {/* Top template base */}
                    <div
                      className={`h-12 w-12 sm:h-14 sm:w-14 rounded-xl border-2 flex items-center justify-center font-mono text-lg font-bold ${BASE_COLORS[topBase]}`}
                    >
                      {topBase}
                    </div>

                    {/* Middle bond connector OR prominent RED X between wrong pairs */}
                    <div className="h-7 flex items-center justify-center" aria-hidden="true">
                      {isWrong ? (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white shadow-md ring-2 ring-rose-300/60">
                          <X className="w-4 h-4 stroke-[3]" />
                        </span>
                      ) : isCorrect ? (
                        <span className="h-6 w-1 rounded-full bg-emerald-400" />
                      ) : (
                        <span className="h-5 w-0.5 bg-slate-600" />
                      )}
                    </div>

                    {/* Editable bottom complement slot (accepts right OR wrong bases!) */}
                    <button
                      type="button"
                      onClick={() => handleSlotClick(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const b = e.dataTransfer.getData('text/plain') as Base;
                        if (b === 'A' || b === 'T' || b === 'G' || b === 'C') {
                          placeAtSlot(idx, b);
                        }
                      }}
                      aria-label={`${idx + 1}. pozisyon ${topBase} karşısı${
                        isWrong ? ' (yanlış eşleşme)' : isCorrect ? ' (doğru)' : ''
                      }`}
                      className={`h-12 w-12 sm:h-14 sm:w-14 rounded-xl border-2 flex items-center justify-center font-mono text-lg font-bold transition-all ${
                        chosen
                          ? `${BASE_COLORS[chosen]} ${
                              isWrong
                                ? 'border-rose-500 ring-2 ring-rose-500/70'
                                : isCorrect
                                ? 'border-emerald-400 ring-2 ring-emerald-400/50'
                                : 'border-white/70'
                            }`
                          : isMissing
                          ? 'border-dashed border-amber-400 bg-amber-500/10 text-amber-200'
                          : 'border-dashed border-cyan-400/50 bg-[#0d1f3a] text-cyan-200 hover:border-cyan-300 hover:bg-[#132c52]'
                      }`}
                    >
                      {chosen || '?'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Draggable / Tappable Base Palette */}
          <div className="space-y-2">
            <div className="text-xs text-slate-400 text-center">
              Baz Havuzu (Sürükle veya Seç · Dolu kutuya tıklayarak değiştirebilirsin)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
              {BASES.map((b) => {
                const isSelected = selectedBase === b;
                return (
                  <button
                    key={b}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', b);
                      setSelectedBase(b);
                    }}
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setSelectedBase(isSelected ? null : b);
                    }}
                    className={`rounded-xl border-2 px-4 py-3 flex items-center justify-center gap-2 font-semibold transition-transform active:scale-95 min-h-[52px] ${
                      BASE_COLORS[b]
                    } ${
                      isSelected
                        ? 'ring-2 ring-amber-300 ring-offset-2 ring-offset-[#0b1b33] scale-[1.03]'
                        : ''
                    }`}
                  >
                    <span className="font-mono text-xl">{b}</span>
                    <span className="text-xs opacity-90">{BASE_LABELS[b]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action bar: Kontrol Et + Temizle */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleCheck}
              disabled={isRoundCorrect}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-bold text-[#061021] hover:bg-cyan-300 disabled:opacity-45 transition-colors min-h-[46px]"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Kontrol Et</span>
            </button>
            <button
              type="button"
              onClick={handleClearSlots}
              disabled={isRoundCorrect}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0e213d] px-4 py-3 text-sm font-medium text-slate-200 hover:border-slate-500 disabled:opacity-45 min-h-[46px]"
            >
              <Eraser className="w-4 h-4" />
              <span>Temizle</span>
            </button>
          </div>

          {feedback && (
            <div
              className={`rounded-xl border px-4 py-3 text-sm text-center font-medium ${
                feedback.type === 'ok'
                  ? 'border-emerald-500/45 bg-emerald-500/10 text-emerald-100'
                  : feedback.type === 'err'
                  ? 'border-rose-500/45 bg-rose-500/10 text-rose-100'
                  : 'border-amber-500/45 bg-amber-500/10 text-amber-100'
              }`}
            >
              {feedback.text}
              {wrongCount > 0 && (
                <span className="ml-2 inline-flex items-center gap-1 text-rose-300 font-bold">
                  ({wrongCount} kırmızı çarpı)
                </span>
              )}
            </div>
          )}

          {isRoundCorrect && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
              <div className="flex items-center gap-2 text-emerald-200 font-semibold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>Harika! Tamamlayıcı zincir hatasız oluşturuldu.</span>
              </div>
              <button
                type="button"
                onClick={handleNextRound}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#061021] hover:bg-cyan-300 transition-colors"
              >
                <span>{roundIdx < ROUND_LENGTHS.length - 1 ? 'Sonraki Tur' : 'Oyunu Tamamla'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-8 text-center space-y-5">
          <div className="text-xs font-medium text-emerald-300">Oyun Tamamlandı</div>
          <h2 className="text-3xl font-bold text-white tabular-nums">Toplam {score + 20} Puan!</h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-md mx-auto">
            Adenin–Timin ve Guanin–Sitozin baz eşleşme kurallarını tüm turlarda eksiksiz uyguladın.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0e213d] px-5 py-3 text-sm font-medium text-slate-100 hover:border-cyan-400/60"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Yeni Zincirlerle Tekrar Oyna</span>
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
