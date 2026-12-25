import { useState } from 'react';
import {
  ArrowLeft,
  Crosshair,
  Link2,
  FlaskConical,
  Timer,
  Scale,
  CheckCircle2,
  ArrowRight,
  Layers,
  Puzzle,
  Stethoscope,
  Zap,
  Trophy,
  Flame,
  Gift,
} from 'lucide-react';
import type { GameKey, UserProgress } from '../../types/crispr';
import { playCorrectSound } from '../../utils/audio';
import { FindGeneGame } from './FindGeneGame';
import { BaseMatchGame } from './BaseMatchGame';
import { CrisprLabGame } from './CrisprLabGame';
import { QuizArenaGame } from './QuizArenaGame';
import { EthicsGame } from './EthicsGame';
import { MemoryMatchGame } from './MemoryMatchGame';
import { DnaPuzzleGame } from './DnaPuzzleGame';
import { MouseMissionGame } from './MouseMissionGame';
import { SpeedScienceGame } from './SpeedScienceGame';

type ActiveGame =
  | 'hub'
  | 'find-gene'
  | 'base-match'
  | 'crispr-lab'
  | 'quiz-arena'
  | 'ethics'
  | 'memory-match'
  | 'dna-puzzle'
  | 'mouse-mission'
  | 'speed-science';

interface DailyQuestDef {
  id: string;
  label: string;
  gameTarget: ActiveGame;
  reward: number;
  checkDone: (p: UserProgress) => boolean;
}

const DAILY_QUEST_POOL: DailyQuestDef[] = [
  {
    id: 'dq-memory',
    label: 'Kavram–Tanım Eşleştirme oyununu tamamla',
    gameTarget: 'memory-match',
    reward: 30,
    checkDone: (p) => p.games.memoryMatch.completed >= 1,
  },
  {
    id: 'dq-puzzle',
    label: 'DNA Yapbozu’nu eksiksiz tamamla',
    gameTarget: 'dna-puzzle',
    reward: 30,
    checkDone: (p) => p.games.dnaPuzzle.completed >= 1,
  },
  {
    id: 'dq-mission',
    label: 'Fare Genetik Görev Senaryosu’nu bitir',
    gameTarget: 'mouse-mission',
    reward: 35,
    checkDone: (p) => p.games.mouseMission.completed >= 1,
  },
  {
    id: 'dq-speed',
    label: 'Zamana Karşı Bilim’de bir tur yarış',
    gameTarget: 'speed-science',
    reward: 30,
    checkDone: (p) => p.games.speedScience.completed >= 1,
  },
  {
    id: 'dq-lab',
    label: 'CRISPR-Cas9 Laboratuvarı’nı tamamla',
    gameTarget: 'crispr-lab',
    reward: 30,
    checkDone: (p) => p.games.crisprLab.completed >= 1,
  },
  {
    id: 'dq-find',
    label: 'Hastalıklı Geni Bul oyununu bitir',
    gameTarget: 'find-gene',
    reward: 30,
    checkDone: (p) => p.games.findGene.completed >= 1,
  },
  {
    id: 'dq-match',
    label: 'Gen Eşleştirme’de bir oyun tamamla',
    gameTarget: 'base-match',
    reward: 30,
    checkDone: (p) => p.games.baseMatch.completed >= 1,
  },
];

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDailyQuests(today: string): DailyQuestDef[] {
  let seed = 0;
  for (let i = 0; i < today.length; i++) {
    seed = (seed * 31 + today.charCodeAt(i)) % 997;
  }
  const picked: DailyQuestDef[] = [];
  const used = new Set<number>();
  let cursor = seed;
  while (picked.length < 3 && used.size < DAILY_QUEST_POOL.length) {
    const idx = cursor % DAILY_QUEST_POOL.length;
    if (!used.has(idx)) {
      used.add(idx);
      picked.push(DAILY_QUEST_POOL[idx]);
    }
    cursor = (cursor * 17 + 13) % 997;
  }
  return picked;
}

interface GamesHubProps {
  progress: UserProgress;
  soundEnabled: boolean;
  onGameComplete: (
    gameKey: GameKey,
    scoreEarned: number,
    correct?: number,
    total?: number
  ) => void;
  onClaimDailyQuest: (
    today: string,
    questId: string,
    points: number,
    allThreeDone: boolean
  ) => void;
  onExitToMenu?: () => void;
}

export function GamesHub({
  progress,
  soundEnabled,
  onGameComplete,
  onClaimDailyQuest,
  onExitToMenu,
}: GamesHubProps) {
  const [activeGame, setActiveGame] = useState<ActiveGame>('hub');

  if (activeGame === 'find-gene') {
    return (
      <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8">
        <FindGeneGame
          soundEnabled={soundEnabled}
          onBack={() => setActiveGame('hub')}
          onFinish={(score) => onGameComplete('findGene', score)}
        />
      </main>
    );
  }

  if (activeGame === 'base-match') {
    return (
      <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8">
        <BaseMatchGame
          soundEnabled={soundEnabled}
          onBack={() => setActiveGame('hub')}
          onFinish={(score) => onGameComplete('baseMatch', score)}
        />
      </main>
    );
  }

  if (activeGame === 'crispr-lab') {
    return (
      <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8">
        <CrisprLabGame
          soundEnabled={soundEnabled}
          onBack={() => setActiveGame('hub')}
          onFinish={(score) => onGameComplete('crisprLab', score)}
        />
      </main>
    );
  }

  if (activeGame === 'quiz-arena') {
    return (
      <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8">
        <QuizArenaGame
          soundEnabled={soundEnabled}
          onBack={() => setActiveGame('hub')}
          onFinish={(score, c, t) => onGameComplete('quizArena', score, c, t)}
        />
      </main>
    );
  }

  if (activeGame === 'ethics') {
    return (
      <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8">
        <EthicsGame
          soundEnabled={soundEnabled}
          onBack={() => setActiveGame('hub')}
          onFinish={(score) => onGameComplete('ethicsGame', score)}
        />
      </main>
    );
  }

  if (activeGame === 'memory-match') {
    return (
      <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8">
        <MemoryMatchGame
          soundEnabled={soundEnabled}
          onBack={() => setActiveGame('hub')}
          onFinish={(score) => onGameComplete('memoryMatch', score)}
        />
      </main>
    );
  }

  if (activeGame === 'dna-puzzle') {
    return (
      <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8">
        <DnaPuzzleGame
          soundEnabled={soundEnabled}
          onBack={() => setActiveGame('hub')}
          onFinish={(score) => onGameComplete('dnaPuzzle', score)}
        />
      </main>
    );
  }

  if (activeGame === 'mouse-mission') {
    return (
      <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8">
        <MouseMissionGame
          soundEnabled={soundEnabled}
          onBack={() => setActiveGame('hub')}
          onFinish={(score) => onGameComplete('mouseMission', score)}
        />
      </main>
    );
  }

  if (activeGame === 'speed-science') {
    return (
      <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8">
        <SpeedScienceGame
          soundEnabled={soundEnabled}
          onBack={() => setActiveGame('hub')}
          onFinish={(score, c, t) => onGameComplete('speedScience', score, c, t)}
        />
      </main>
    );
  }

  const today = getTodayKey();
  const dailyQuests = getDailyQuests(today);
  const claimedIds = progress.dailyQuests.date === today ? progress.dailyQuests.claimedIds : [];
  const dailyBonusDone = progress.dailyQuests.date === today && progress.dailyQuests.bonusClaimed;

  const cards = [
    {
      id: 'find-gene' as ActiveGame,
      title: '1. Hastalıklı Geni Bul',
      desc: 'Sarmal DNA üzerinde akan genleri bilgisayar ekranında tarayarak hedef diziyi ve PAM (NGG) bölgesini yakala (In Silico).',
      icon: Crosshair,
      color: 'bg-rose-500/15 text-rose-300',
      border: 'hover:border-rose-400/70',
      rec: progress.games.findGene,
    },
    {
      id: 'base-match' as ActiveGame,
      title: '2. Gen Eşleştirme',
      desc: 'Dijital simülasyonda bazları yerleştirip Kontrol Et ile A–T ve G–C tamamlayıcı DNA zincirini doğrula (In Silico).',
      icon: Link2,
      color: 'bg-cyan-500/15 text-cyan-300',
      border: 'hover:border-cyan-400/70',
      rec: progress.games.baseMatch,
    },
    {
      id: 'crispr-lab' as ActiveGame,
      title: '3. CRISPR-Cas9 Laboratuvarı',
      desc: 'Kontrollü laboratuvar kabındaki hücre kültürü deneyini canlandıran animasyonda hedefi seç, makasla kes ve onar (In Vitro).',
      icon: FlaskConical,
      color: 'bg-violet-500/15 text-violet-300',
      border: 'hover:border-violet-400/70',
      rec: progress.games.crisprLab,
    },
    {
      id: 'quiz-arena' as ActiveGame,
      title: '4. Bilgi Yarışması',
      desc: '20 kolay, 20 orta ve 20 zor sorunun dijital ortamda aynı testte karıştığı kapsamlı bilgi yarışması (In Silico).',
      icon: Timer,
      color: 'bg-emerald-500/15 text-emerald-300',
      border: 'hover:border-emerald-400/70',
      rec: progress.games.quizArena,
    },
    {
      id: 'ethics' as ActiveGame,
      title: '5. Örnek Vaka / Etik Karar Oyunu',
      desc: 'Canlı organizmalar (In Vivo), alınan dokular (Ex Vivo), hücre kültürleri (In Vitro) ve bilgisayar modelleri (In Silico) üzerine kurulu 10 vakada etik karar ver.',
      icon: Scale,
      color: 'bg-amber-500/15 text-amber-300',
      border: 'hover:border-amber-400/70',
      rec: progress.games.ethicsGame,
    },
    {
      id: 'memory-match' as ActiveGame,
      title: '6. Kavram–Tanım Eşleştirme',
      desc: 'Dijital öğrenme etkinliğinde CRISPR kavramlarını ve araştırma ortamlarını doğru tanımlarla çizgiyle birleştir (In Silico).',
      icon: Layers,
      color: 'bg-indigo-500/15 text-indigo-300',
      border: 'hover:border-indigo-400/70',
      rec: progress.games.memoryMatch,
    },
    {
      id: 'dna-puzzle' as ActiveGame,
      title: '7. DNA Yapbozu',
      desc: '6’dan 15 parçaya zorlaşan dijital görsel bulmacada canlı fare (In Vivo), doku (Ex Vivo) ve hücre kültürü (In Vitro) sahnelerini birleştir (In Silico).',
      icon: Puzzle,
      color: 'bg-teal-500/15 text-teal-300',
      border: 'hover:border-teal-400/70',
      rec: progress.games.dnaPuzzle,
    },
    {
      id: 'mouse-mission' as ActiveGame,
      title: '8. Fare Genetik Görev Senaryosu',
      desc: 'Canlı fare modelinde gözlenen sorunu (In Vivo), alınan doku incelemesini (Ex Vivo) ve kontrollü gen onarımını (In Vitro) yönet.',
      icon: Stethoscope,
      color: 'bg-fuchsia-500/15 text-fuchsia-300',
      border: 'hover:border-fuchsia-400/70',
      rec: progress.games.mouseMission,
    },
    {
      id: 'speed-science' as ActiveGame,
      title: '9. Zamana Karşı Bilim',
      desc: '60 saniyede bilgisayar ekranından hızlı soruları yanıtla; arka arkaya doğrularla 2x ve 3x seri puanı kazan (In Silico).',
      icon: Zap,
      color: 'bg-orange-500/15 text-orange-300',
      border: 'hover:border-orange-400/70',
      rec: progress.games.speedScience,
    },
  ];

  return (
    <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8 space-y-6 animate-fade-in-up">
      <div className="space-y-4 border-b border-slate-800 pb-5">
        {onExitToMenu && (
          <div>
            <button
              type="button"
              onClick={onExitToMenu}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0b1b33] px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-100 hover:border-cyan-400/70 hover:text-cyan-200 transition-colors min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4 text-cyan-300" />
              <span>Geri · Ana Menü</span>
            </button>
          </div>
        )}
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-medium text-teal-300">
            Oyunlaştırılmış Uygulama · 02. Bölüm
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            CRISPR-Cas9&apos;u Oyunla Öğren
          </h1>
          <p className="text-sm sm:text-base text-slate-300">
            Bilgisayar tabanlı 9 etkileşimli simülasyon ve görevle (In Silico) laboratuvar (In Vitro), doku (Ex Vivo) ve canlı organizma (In Vivo) süreçlerini uygulamalı pekiştir.
          </p>
        </div>
      </div>

      {/* Günlük Görev / Rozet Meydan Okuması Panel */}
      <section
        aria-label="Günlük Görevler"
        className="rounded-2xl border border-amber-500/35 bg-[#0b1b33] p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Günlük Görev / Rozet Meydan Okuması
              </h2>
              <p className="text-xs text-slate-300">
                Bugünün 3 görevini tamamlayarak her biri için ödül ve +50 puanlık seri bonusu kazan.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs sm:text-sm tabular-nums">
            <span className="inline-flex items-center gap-1 font-bold text-orange-300">
              <Flame className="w-4 h-4" />
              {progress.dailyQuests.streakDays} Günlük Seri
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-amber-200">
              <Gift className="w-4 h-4" />
              {dailyBonusDone ? 'Bonus Alındı ✓' : `${claimedIds.length}/3 Görev`}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {dailyQuests.map((q) => {
            const done = q.checkDone(progress);
            const claimed = claimedIds.includes(q.id);
            return (
              <div
                key={q.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                  claimed
                    ? 'border-emerald-500/45 bg-emerald-500/10'
                    : done
                    ? 'border-amber-400/70 bg-amber-500/10'
                    : 'border-slate-800 bg-[#081529]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-white leading-snug">
                    {q.label}
                  </span>
                  {claimed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                  ) : (
                    <span className="text-xs font-mono font-bold text-amber-300 shrink-0">
                      +{q.reward}p
                    </span>
                  )}
                </div>

                {claimed ? (
                  <span className="text-xs font-semibold text-emerald-300">Ödül alındı</span>
                ) : done ? (
                  <button
                    type="button"
                    onClick={() => {
                      playCorrectSound(soundEnabled);
                      const willCompleteAll = claimedIds.length + 1 >= 3;
                      onClaimDailyQuest(today, q.id, q.reward, willCompleteAll);
                    }}
                    className="w-full rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-[#1f1304] hover:bg-amber-300 transition-colors"
                  >
                    {claimedIds.length === 2
                      ? `Ödülü + 50p Bonusu Al`
                      : `+${q.reward} Puan Ödülü Al`}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveGame(q.gameTarget)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-[#0e213d] px-3 py-2 text-xs font-semibold text-cyan-200 hover:border-cyan-400/60"
                  >
                    <span>Göreve Git</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* All 9 Game Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          const done = card.rec.completed > 0;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setActiveGame(card.id)}
              className={`group rounded-2xl border border-slate-800 bg-[#0b1b33] p-6 text-left flex flex-col justify-between gap-5 transition-all hover:-translate-y-0.5 hover:bg-[#0f2342] ${card.border}`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300">
                      <CheckCircle2 className="w-4 h-4" />
                      Tamamlandı
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold text-white group-hover:text-cyan-200 transition-colors">
                    {card.title}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">{card.desc}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs text-slate-400 tabular-nums">
                <span>
                  {card.rec.bestScore > 0
                    ? `En yüksek: ${card.rec.bestScore} puan`
                    : 'Henüz oynanmadı'}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-cyan-300">
                  Oyna
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          );
        })}
      </section>
    </main>
  );
}
