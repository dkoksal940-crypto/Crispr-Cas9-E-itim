import { useState } from 'react';
import { Award, CheckCircle2, Lock, RotateCcw, ArrowRight } from 'lucide-react';
import { BADGE_DEFINITIONS } from '../data/badges';
import type { AppView, TopicCategory, UserProgress } from '../types/crispr';
import { CATEGORY_LABELS } from '../utils/storage';

interface ProgressViewProps {
  progress: UserProgress;
  completionPercent: number;
  onResetProgress: () => void;
  onNavigate: (view: AppView) => void;
}

const ACCENT_MAP = {
  cyan: 'border-cyan-400/60 bg-cyan-500/10 text-cyan-300',
  blue: 'border-blue-400/60 bg-blue-500/10 text-blue-300',
  violet: 'border-violet-400/60 bg-violet-500/10 text-violet-300',
  emerald: 'border-emerald-400/60 bg-emerald-500/10 text-emerald-300',
  amber: 'border-amber-400/60 bg-amber-500/10 text-amber-300',
};

export function ProgressView({
  progress,
  completionPercent,
  onResetProgress,
  onNavigate,
}: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const accuracy =
    progress.answeredCount > 0
      ? Math.round((progress.correctCount / progress.answeredCount) * 100)
      : 0;

  const gameRows = [
    { label: 'Hastalıklı Geni Bul', rec: progress.games.findGene },
    { label: 'Gen Eşleştirme', rec: progress.games.baseMatch },
    { label: 'CRISPR-Cas9 Laboratuvarı', rec: progress.games.crisprLab },
    { label: 'Bilgi Yarışması (60 Soru)', rec: progress.games.quizArena },
    { label: 'Örnek Vaka / Etik Karar Oyunu', rec: progress.games.ethicsGame },
    { label: 'Kavram–Tanım Eşleştirme', rec: progress.games.memoryMatch },
    { label: 'DNA Yapbozu', rec: progress.games.dnaPuzzle },
    { label: 'Fare Genetik Görev Senaryosu', rec: progress.games.mouseMission },
    { label: 'Zamana Karşı Bilim', rec: progress.games.speedScience },
  ];

  const completedGamesCount = gameRows.filter((g) => g.rec.completed > 0).length;

  const categoryEntries = (Object.keys(CATEGORY_LABELS) as TopicCategory[]).map((cat) => {
    const stat = progress.categoryStats[cat];
    const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : null;
    return { cat, label: CATEGORY_LABELS[cat], stat, pct };
  });

  const strengths = categoryEntries.filter((c) => c.pct !== null && c.pct >= 70);
  const toReview = categoryEntries.filter((c) => c.pct !== null && c.pct < 70);

  const understandingLevel =
    completionPercent >= 80 && accuracy >= 75
      ? 'İleri Düzey'
      : completionPercent >= 45 || progress.totalScore >= 150
      ? 'Gelişmekte / İyi'
      : 'Başlangıç Düzeyi';

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:py-8 space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-medium text-amber-300">
            Sonuç ve Değerlendirme · 03. Bölüm
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Başarılarım ve İlerlemem
          </h1>
          <p className="text-sm text-slate-400">
            Tüm veriler tarayıcının yerel depolama alanında (localStorage) tutulur.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0b1b33] px-4 py-2 text-xs sm:text-sm font-medium text-slate-300 hover:border-rose-400/60 hover:text-rose-200 self-start sm:self-auto min-h-[40px]"
        >
          <RotateCcw className="w-4 h-4" />
          <span>İlerlemeyi Sıfırla</span>
        </button>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 space-y-1">
          <div className="text-xs text-slate-400">Toplam Puan</div>
          <div className="text-3xl font-bold text-cyan-300">{progress.totalScore}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 space-y-1">
          <div className="text-xs text-slate-400">Doğru Cevap Oranı</div>
          <div className="text-3xl font-bold text-emerald-300">
            {progress.answeredCount > 0 ? `%${accuracy}` : '—'}
          </div>
          <div className="text-[11px] text-slate-500">
            {progress.correctCount}/{progress.answeredCount} soru
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 space-y-1">
          <div className="text-xs text-slate-400">Tamamlanan Oyunlar</div>
          <div className="text-3xl font-bold text-violet-300">{completedGamesCount}/5</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 space-y-1">
          <div className="text-xs text-slate-400">Anlama Düzeyi</div>
          <div className="text-xl sm:text-2xl font-bold text-white pt-1">{understandingLevel}</div>
        </div>
      </section>

      {/* Badges */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white">Başarı Rozetleri</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = progress.earnedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-5 space-y-3 transition-colors ${
                  unlocked
                    ? ACCENT_MAP[badge.accent]
                    : 'border-slate-800 bg-[#0b1b33]/70 text-slate-400'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <Award className={`w-7 h-7 ${unlocked ? '' : 'text-slate-600'}`} />
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="w-4 h-4" />
                      Kazanıldı
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Lock className="w-3.5 h-3.5" />
                      Kilitli
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  <h3 className={`text-base font-bold ${unlocked ? 'text-white' : 'text-slate-300'}`}>
                    {badge.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{badge.description}</p>
                </div>
                <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-700/60">
                  {badge.requirementText}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Topic Performance & Games Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Konu Bazlı Performans</h2>
          <div className="space-y-3">
            {categoryEntries.map((item) => (
              <div key={item.cat} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm tabular-nums">
                  <span className="text-slate-200">{item.label}</span>
                  <span className="text-slate-400">
                    {item.pct !== null
                      ? `%${item.pct} (${item.stat.correct}/${item.stat.total})`
                      : 'Henüz veri yok'}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      item.pct === null
                        ? 'bg-slate-700'
                        : item.pct >= 70
                        ? 'bg-emerald-400'
                        : 'bg-amber-400'
                    }`}
                    style={{ width: `${item.pct ?? 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-800 text-xs">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-1">
              <div className="font-semibold text-emerald-300">Güçlü Konular</div>
              <p className="text-slate-200">
                {strengths.length > 0
                  ? strengths.map((s) => s.label).join(', ')
                  : 'Test çözdükçe güçlü konuların burada listelenecek.'}
              </p>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 space-y-1">
              <div className="font-semibold text-amber-300">Tekrar Çalışılması Önerilen</div>
              <p className="text-slate-200">
                {toReview.length > 0
                  ? toReview.map((s) => s.label).join(', ')
                  : 'Şu an tekrar gerektiren bir konu görünmüyor.'}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Oyun İlerleme Özeti</h2>
          <div className="space-y-3">
            {gameRows.map((g) => (
              <div
                key={g.label}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#081529] px-4 py-3 text-sm tabular-nums"
              >
                <span className="text-slate-200 font-medium">{g.label}</span>
                <span className={g.rec.completed > 0 ? 'text-emerald-300 font-semibold' : 'text-slate-500'}>
                  {g.rec.completed > 0 ? `En iyi: ${g.rec.bestScore}` : 'Oynanmadı'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final evaluation message (Exact required text from section 10) */}
      <section className="rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-[#0b2342] via-[#101f44] to-[#191b42] p-6 sm:p-8 text-center space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug max-w-3xl mx-auto">
          &ldquo;DNA&apos;nın dilini öğren, genetik biliminin geleceğini keşfet! CRISPR-Cas9 ile gen düzenlemenin nasıl çalıştığını artık sen de biliyorsun.&rdquo;
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-3 text-sm font-semibold text-[#061021] hover:bg-cyan-300"
          >
            <span>Oyunları Tekrar Oyna</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="rounded-lg border border-slate-600 bg-[#0d1f3a] px-5 py-3 text-sm font-medium text-white hover:border-cyan-400"
          >
            Yeni Test Çöz
          </button>
        </div>
      </section>

      {/* In-page reset confirmation modal (no window.confirm) */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0b1b33] p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">İlerlemeyi sıfırlamak istiyor musun?</h3>
            <p className="text-sm text-slate-300">
              Bu işlem puanlarını, kazandığın rozetleri ve tamamlanan bölüm kayıtlarını sıfırlar.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-700 bg-[#0e213d] px-4 py-2 text-sm text-slate-200 hover:border-slate-500"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-400"
              >
                Evet, Sıfırla
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
