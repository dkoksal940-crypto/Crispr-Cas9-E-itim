import {
  Dna,
  GitBranch,
  PlayCircle,
  Microscope,
  Gamepad2,
  Award,
  CheckCircle2,
  ArrowRight,
  Crosshair,
  Link2,
  FlaskConical,
  Timer,
} from 'lucide-react';
import type { AppView, TopicCategory, UserProgress } from '../types/crispr';
import { BADGE_DEFINITIONS } from '../data/badges';
import { CATEGORY_LABELS } from '../utils/storage';

interface MainMenuProps {
  progress: UserProgress;
  completionPercent: number;
  onNavigate: (view: AppView) => void;
}

export function MainMenu({ progress, completionPercent, onNavigate }: MainMenuProps) {
  const accuracy =
    progress.answeredCount > 0
      ? Math.round((progress.correctCount / progress.answeredCount) * 100)
      : 0;

  const gamesCompleted = [
    progress.games.findGene.completed,
    progress.games.baseMatch.completed,
    progress.games.crisprLab.completed,
    progress.games.quizArena.completed,
    progress.games.ethicsGame.completed,
  ].filter((c) => c > 0).length;

  const temelDone = progress.completedTopicIds.filter((id) =>
    ['dna-nedir', 'rna-nedir', 'gen-nedir', 'kromozom-nedir', 'mutasyon-nedir', 'crispr-nedir', 'cas9-nedir', 'arastirma-ortamlari'].includes(id)
  ).length;
  const mechDone = progress.completedTopicIds.filter((id) =>
    ['grna-nedir', 'pam-nedir', 'nasil-calisir', 'dna-onarimi', 'kullanim-alanlari', 'avantaj-riskler'].includes(id)
  ).length;

  const understandingLevel =
    completionPercent >= 80 && accuracy >= 75
      ? 'İleri Düzey'
      : completionPercent >= 45 || progress.totalScore >= 150
      ? 'Gelişmekte / İyi'
      : 'Başlangıç Düzeyi';

  const categoryEntries = (Object.keys(CATEGORY_LABELS) as TopicCategory[]).map((cat) => {
    const stat = progress.categoryStats[cat];
    const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : null;
    return { cat, label: CATEGORY_LABELS[cat], stat, pct };
  });

  const earnedCount = progress.earnedBadges.length;

  return (
    <main className="mx-auto max-w-[1160px] px-4 py-7 sm:px-6 lg:py-10 space-y-6 animate-fade-in-up">
      {/* Compact welcoming heading */}
      <header className="space-y-1.5 border-b border-slate-800/80 pb-5">
        <p className="text-xs sm:text-sm font-medium text-cyan-300 tracking-wide">
          Genetik Keşif Platformu
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          CRISPR-Cas9 Öğrenme Merkezi
        </h1>
      </header>

      {/* =======================================================
          BÖLÜM 1: CRISPR-Cas9 (Birleştirilmiş & Gruplanmış)
          ======================================================= */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-cyan-300">01. Bölüm</span>
            <h2 className="text-xl sm:text-2xl font-bold text-white">CRISPR-Cas9</h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Temel kavramlar, çalışma mekanizması, animasyonlu anlatım ve gen düzenleme hikâyesi tek çatı altında.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('what-is')}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#061021] hover:bg-cyan-300 transition-colors self-start sm:self-auto min-h-[42px] whitespace-nowrap"
          >
            <span>Tüm Konuları Aç</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Grup A: Konu Rehberi (Nedir? + Nasıl Çalışır?) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wide">
            <span>Konu Rehberi (Gruplanmış)</span>
            <span className="tabular-nums">{temelDone + mechDone} / 14 Konu</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('what-is')}
              className="group text-left rounded-xl border border-slate-800 bg-[#081529] p-5 transition-all hover:border-cyan-400/70 hover:bg-[#0f2342] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-300">
                    <Dna className="w-5 h-5" />
                  </div>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {temelDone >= 4 && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-300 inline mr-1" />
                    )}
                    {temelDone}/8
                  </span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-base sm:text-lg font-semibold text-white group-hover:text-cyan-200">
                    CRISPR-Cas9 Nedir?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    DNA, RNA, gen, kromozom, mutasyon, Cas9 ile In Vitro · In Silico · In Vivo · Ex Vivo kavramları.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-cyan-300 font-medium pt-2 border-t border-slate-800/80">
                <span>Temel Kavramlar Grubu</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('how-it-works')}
              className="group text-left rounded-xl border border-slate-800 bg-[#081529] p-5 transition-all hover:border-sky-400/70 hover:bg-[#0f2342] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
                    <GitBranch className="w-5 h-5" />
                  </div>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {mechDone >= 4 && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-300 inline mr-1" />
                    )}
                    {mechDone}/6
                  </span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-base sm:text-lg font-semibold text-white group-hover:text-sky-200">
                    CRISPR-Cas9 Nasıl Çalışır?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Rehber RNA, PAM dizisi, kesim, NHEJ/HDR DNA onarımı ve kullanım alanları.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-sky-300 font-medium pt-2 border-t border-slate-800/80">
                <span>Çalışma Mekanizması Grubu</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          </div>
        </div>

        {/* Grup B: Animasyonlu Anlatım & Gen Düzenleme Hikâyesi */}
        <div className="space-y-3 pt-2 border-t border-slate-800/70">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
            Animasyon &amp; Hikâye
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('animation')}
              className="group text-left rounded-xl border border-violet-500/35 bg-[#081529] p-5 transition-all hover:border-violet-400 hover:bg-[#0f2342] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
                    <PlayCircle className="w-5 h-5" />
                  </div>
                  {progress.completedSections.includes('animation') && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Tamamlandı
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  <h3 className="text-base sm:text-lg font-semibold text-white group-hover:text-violet-200">
                    Animasyonlu Anlatım
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Canlı fareden (In Vivo) hücre kültürüne (In Vitro) ve bilgisayar modellemesine (In Silico) uzanan 7 aşamada DNA kesimi ve HDR onarımını izle.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-violet-300 font-medium pt-2 border-t border-slate-800/80">
                <span>Altyazılı · Transkript · Mini Test</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('mouse-story')}
              className="group text-left rounded-xl border border-slate-800 bg-[#081529] p-5 transition-all hover:border-rose-400/70 hover:bg-[#0f2342] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-rose-500/15 text-rose-300">
                    <Microscope className="w-5 h-5" />
                  </div>
                  {progress.completedSections.includes('mouse-story') && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Tamamlandı
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  <h3 className="text-base sm:text-lg font-semibold text-white group-hover:text-rose-200">
                    Gen Düzenleme Hikâyesi
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Canlı fare (In Vivo), alınan doku kesiti (Ex Vivo) ve hücre kültürü (In Vitro) katmanlarında hedef genin makasla onarımını keşfet.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-rose-300 font-medium pt-2 border-t border-slate-800/80">
                <span>Kurgusal Model · Bilimsel Uyarı</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* =======================================================
          BÖLÜM 2: CRISPR-Cas9'u Oyunla Öğren
          ======================================================= */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-teal-300">02. Bölüm</span>
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
              <Gamepad2 className="w-6 h-6 text-teal-300" />
              <span>CRISPR-Cas9&apos;u Oyunla Öğren</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Bilgisayar simülasyonları (In Silico) ve deney kabı benzetimleriyle (In Vitro) DNA eşleştirmeyi, hedef bulmayı ve bilgi yarışmasını dene.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#061021] hover:bg-cyan-300 transition-colors self-start sm:self-auto min-h-[42px] whitespace-nowrap"
          >
            <span>Oyunlara Git</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { icon: Crosshair, title: 'Hastalıklı Geni Bul', sub: 'Bilgisayar dizisi ve PAM taraması (In Silico)', color: 'text-rose-300 bg-rose-500/15', rec: progress.games.findGene },
            { icon: Link2, title: 'Gen Eşleştirme', sub: 'Dijital baz eşleşmesi tasarımı (In Silico)', color: 'text-cyan-300 bg-cyan-500/15', rec: progress.games.baseMatch },
            { icon: FlaskConical, title: 'CRISPR Laboratuvarı', sub: 'Deney tüpünde kesim ve onarım (In Vitro)', color: 'text-violet-300 bg-violet-500/15', rec: progress.games.crisprLab },
            { icon: Timer, title: 'Bilgi Yarışması', sub: '60 soruluk dijital sınav (In Silico)', color: 'text-emerald-300 bg-emerald-500/15', rec: progress.games.quizArena },
          ].map((g) => {
            const Icon = g.icon;
            return (
              <button
                key={g.title}
                type="button"
                onClick={() => onNavigate('games')}
                className="rounded-xl border border-slate-800 bg-[#081529] p-4 text-left hover:border-teal-400/60 hover:bg-[#0f2342] transition-colors space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${g.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-medium tabular-nums text-slate-400">
                    {g.rec.completed > 0 ? `En iyi: ${g.rec.bestScore}` : 'Oyna'}
                  </span>
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{g.title}</div>
                  <div className="text-xs text-slate-400">{g.sub}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* =======================================================
          BÖLÜM 3: Başarılarım ve İlerlemem (Canlı Performans Verileri)
          ======================================================= */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-amber-300">03. Bölüm</span>
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
              <Award className="w-6 h-6 text-amber-300" />
              <span>Başarılarım ve İlerlemem</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Güncel performans özetin burada; rozet detayları ve ilerlemeyi sıfırlama için tam sayfayı açabilirsin.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-400/55 bg-amber-500/15 px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors self-start sm:self-auto min-h-[42px] whitespace-nowrap"
          >
            <span>Başarılarım Sayfasını Aç</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Live KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 tabular-nums">
          <div className="rounded-xl border border-slate-800 bg-[#081529] p-4 space-y-1">
            <div className="text-xs text-slate-400">Toplam Puan</div>
            <div className="text-2xl sm:text-3xl font-bold text-cyan-300">{progress.totalScore}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#081529] p-4 space-y-1">
            <div className="text-xs text-slate-400">Doğru Cevap Oranı</div>
            <div className="text-2xl sm:text-3xl font-bold text-emerald-300">
              {progress.answeredCount > 0 ? `%${accuracy}` : '—'}
            </div>
            <div className="text-[11px] text-slate-500">
              {progress.correctCount}/{progress.answeredCount} soru
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#081529] p-4 space-y-1">
            <div className="text-xs text-slate-400">Rozetler &amp; Oyunlar</div>
            <div className="text-2xl sm:text-3xl font-bold text-violet-300">
              {earnedCount}/{BADGE_DEFINITIONS.length}
            </div>
            <div className="text-[11px] text-slate-500">{gamesCompleted}/5 oyun tamamlandı</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#081529] p-4 space-y-1">
            <div className="text-xs text-slate-400">Anlama Düzeyi</div>
            <div className="text-lg sm:text-xl font-bold text-white pt-1">{understandingLevel}</div>
            <div className="text-[11px] text-slate-500">Genel ilerleme %{completionPercent}</div>
          </div>
        </div>

        {/* Compact Topic Performance bars */}
        <div className="rounded-xl border border-slate-800 bg-[#081529] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">Konu Bazlı Performans</span>
            <span className="text-slate-400 tabular-nums">Genel İlerleme %{completionPercent}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5">
            {categoryEntries.map((item) => (
              <div key={item.cat} className="space-y-1">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-slate-300 truncate">{item.label}</span>
                  <span className="text-slate-400 shrink-0 ml-2">
                    {item.pct !== null
                      ? `%${item.pct} (${item.stat.correct}/${item.stat.total})`
                      : 'Henüz veri yok'}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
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
        </div>
      </section>

      {/* Katkı ve Teşekkür */}
      <section
        aria-label="Katkı ve Teşekkür"
        className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-cyan-300">
            Katkı ve Teşekkür
          </p>
          <p className="text-sm text-slate-200 leading-relaxed">
            Uygulamanın ilerlemesine büyük katkı sağlayan{' '}
            <strong className="font-semibold text-white">Dr. Öğr. Üyesi Ali Mertcan KÖSE’ye</strong>{' '}
            yaptığı bu katkılar için teşekkür ederiz.
          </p>
        </div>
        <a
          href="https://w3.sdu.edu.tr/personel/14658/dr-ogr-uyesi-ali-mertcan-kose"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/50 bg-[#081529] px-4 py-2.5 text-xs sm:text-sm font-semibold text-cyan-300 hover:border-cyan-400 hover:text-cyan-200 transition-colors shrink-0 self-start sm:self-auto"
        >
          <span>Detaylar İçin Akademik Profil</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      </section>
    </main>
  );
}
