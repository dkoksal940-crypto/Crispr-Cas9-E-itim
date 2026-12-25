import { useCallback, useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import type { AppView, BankQuestion, GameKey, ThemeId, TopicItem, UserProgress } from './types/crispr';
import {
  computeEarnedBadges,
  getOverallCompletionPercent,
  loadProgress,
  loadTheme,
  resetStoredProgress,
  saveProgress,
  saveTheme,
} from './utils/storage';
import { BADGE_DEFINITIONS } from './data/badges';
import { playBadgeSound, playClickSound, stopNarration } from './utils/audio';
import { EntryScreen } from './components/EntryScreen';
import { AppHeader } from './components/AppHeader';
import { MainMenu } from './components/MainMenu';
import { TopicExplorer } from './components/TopicExplorer';
import { MouseStoryAnimation } from './components/MouseStoryAnimation';
import { TimelineView } from './components/TimelineView';
import { EthicsGame } from './components/games/EthicsGame';
import { GamesHub } from './components/games/GamesHub';
import { QuizCenter } from './components/QuizCenter';
import { ProgressView } from './components/ProgressView';

export default function App() {
  const [view, setView] = useState<AppView>('entry');
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [theme, setTheme] = useState<ThemeId>(() => loadTheme());
  const [badgeToast, setBadgeToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    if (!badgeToast) return;
    const t = window.setTimeout(() => setBadgeToast(null), 4200);
    return () => window.clearTimeout(t);
  }, [badgeToast]);

  const [seenBadgeIds, setSeenBadgeIds] = useState<string[]>(() => progress.earnedBadges);

  useEffect(() => {
    const newlyUnlocked = progress.earnedBadges.find((id) => !seenBadgeIds.includes(id));
    if (newlyUnlocked) {
      const def = BADGE_DEFINITIONS.find((b) => b.id === newlyUnlocked);
      if (def) {
        setBadgeToast(def.title);
        playBadgeSound(progress.soundEnabled);
      }
      setSeenBadgeIds(progress.earnedBadges);
    } else if (progress.earnedBadges.length < seenBadgeIds.length) {
      setSeenBadgeIds(progress.earnedBadges);
    }
  }, [progress.earnedBadges, progress.soundEnabled, seenBadgeIds]);

  const applyProgressUpdate = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      const updatedBadges = computeEarnedBadges(next);
      return { ...next, earnedBadges: updatedBadges };
    });
  }, []);

  const navigateTo = useCallback(
    (nextView: AppView) => {
      stopNarration();
      playClickSound(progress.soundEnabled);
      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progress.soundEnabled]
  );

  const toggleSound = () => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const toggleNarration = () => {
    setProgress((prev) => ({ ...prev, narrationEnabled: !prev.narrationEnabled }));
  };

  const handleTopicCheckAnswer = (topic: TopicItem, isCorrect: boolean) => {
    applyProgressUpdate((prev) => {
      const prevStat = prev.categoryStats[topic.category];
      return {
        ...prev,
        totalScore: prev.totalScore + (isCorrect ? 10 : 0),
        correctCount: prev.correctCount + (isCorrect ? 1 : 0),
        answeredCount: prev.answeredCount + 1,
        categoryStats: {
          ...prev.categoryStats,
          [topic.category]: {
            correct: prevStat.correct + (isCorrect ? 1 : 0),
            total: prevStat.total + 1,
          },
        },
      };
    });
  };

  const handleTopicComplete = (topicId: string) => {
    applyProgressUpdate((prev) => {
      const completedTopicIds = prev.completedTopicIds.includes(topicId)
        ? prev.completedTopicIds
        : [...prev.completedTopicIds, topicId];

      const completedSections = new Set(prev.completedSections);
      const temelDone = completedTopicIds.filter((id) =>
        ['dna-nedir', 'rna-nedir', 'gen-nedir', 'kromozom-nedir', 'mutasyon-nedir', 'crispr-nedir', 'cas9-nedir', 'arastirma-ortamlari'].includes(id)
      ).length;
      const mechDone = completedTopicIds.filter((id) =>
        ['grna-nedir', 'pam-nedir', 'nasil-calisir', 'dna-onarimi', 'kullanim-alanlari', 'avantaj-riskler'].includes(id)
      ).length;
      if (temelDone >= 4) completedSections.add('what-is');
      if (mechDone >= 4) completedSections.add('how-it-works');

      return {
        ...prev,
        completedTopicIds,
        completedSections: Array.from(completedSections),
      };
    });
  };

  const handleAnimationStageReached = useCallback(
    (stageIndex: number) => {
      applyProgressUpdate((prev) => {
        const nextMax = Math.max(prev.animationMaxStage, stageIndex);
        const sections = new Set(prev.completedSections);
        if (nextMax >= 6) {
          sections.add('mouse-story');
          sections.add('animation');
        }
        return {
          ...prev,
          animationMaxStage: nextMax,
          completedSections: Array.from(sections),
        };
      });
    },
    [applyProgressUpdate]
  );

  const handleAnimationQuizCompleted = (
    correctCount: number,
    totalCount: number,
    pointsEarned: number
  ) => {
    applyProgressUpdate((prev) => {
      const sections = new Set(prev.completedSections);
      sections.add('animation');
      sections.add('mouse-story');
      return {
        ...prev,
        totalScore: prev.totalScore + pointsEarned,
        correctCount: prev.correctCount + correctCount,
        answeredCount: prev.answeredCount + totalCount,
        animationQuizDone: true,
        animationQuizBest: Math.max(prev.animationQuizBest, correctCount),
        completedSections: Array.from(sections),
      };
    });
  };

  const handleQuestionResult = (question: BankQuestion, isCorrect: boolean) => {
    applyProgressUpdate((prev) => {
      const prevStat = prev.categoryStats[question.category];
      const alreadySolved = prev.solvedQuestionIds.includes(question.id);
      const solvedQuestionIds =
        isCorrect && !alreadySolved
          ? [...prev.solvedQuestionIds, question.id]
          : prev.solvedQuestionIds;
      return {
        ...prev,
        totalScore: prev.totalScore + (isCorrect ? question.points : 0),
        correctCount: prev.correctCount + (isCorrect ? 1 : 0),
        answeredCount: prev.answeredCount + 1,
        solvedQuestionIds,
        categoryStats: {
          ...prev.categoryStats,
          [question.category]: {
            correct: prevStat.correct + (isCorrect ? 1 : 0),
            total: prevStat.total + 1,
          },
        },
      };
    });
  };

  const handleQuizSessionDone = () => {
    applyProgressUpdate((prev) => ({
      ...prev,
      completedSections: prev.completedSections.includes('quiz')
        ? prev.completedSections
        : [...prev.completedSections, 'quiz'],
    }));
  };

  const handleTimelineComplete = useCallback(() => {
    applyProgressUpdate((prev) => {
      if (prev.timelineVisited) return prev;
      const sections = new Set(prev.completedSections);
      sections.add('timeline');
      return {
        ...prev,
        totalScore: prev.totalScore + 30,
        timelineVisited: true,
        completedSections: Array.from(sections),
      };
    });
  }, [applyProgressUpdate]);

  const handleGameComplete = (
    gameKey: GameKey,
    scoreEarned: number,
    correct?: number,
    total?: number
  ) => {
    applyProgressUpdate((prev) => {
      const prevRec = prev.games[gameKey];
      const nextGames = {
        ...prev.games,
        [gameKey]: {
          played: prevRec.played + 1,
          completed: prevRec.completed + 1,
          bestScore: Math.max(prevRec.bestScore, scoreEarned),
        },
      };
      const allPlayed = Object.values(nextGames).filter((g) => g.completed > 0).length;
      const sections = new Set(prev.completedSections);
      if (allPlayed >= 2) sections.add('games');
      if (gameKey === 'ethicsGame') sections.add('ethics');

      return {
        ...prev,
        totalScore: prev.totalScore + scoreEarned,
        correctCount: prev.correctCount + (correct || 0),
        answeredCount: prev.answeredCount + (total || 0),
        games: nextGames,
        completedSections: Array.from(sections),
      };
    });
  };

  const handleClaimDailyQuest = (today: string, questId: string, points: number, allThreeDone: boolean) => {
    applyProgressUpdate((prev) => {
      const isSameDay = prev.dailyQuests.date === today;
      const claimedIds = isSameDay ? prev.dailyQuests.claimedIds : [];
      if (claimedIds.includes(questId)) return prev;
      const nextClaimed = [...claimedIds, questId];
      const prevBonus = isSameDay ? prev.dailyQuests.bonusClaimed : false;
      const grantBonus = allThreeDone && !prevBonus;
      const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
      const nextStreak = grantBonus
        ? prev.dailyQuests.lastFullDate === yesterday
          ? prev.dailyQuests.streakDays + 1
          : prev.dailyQuests.lastFullDate === today
          ? prev.dailyQuests.streakDays
          : 1
        : prev.dailyQuests.streakDays;

      return {
        ...prev,
        totalScore: prev.totalScore + points + (grantBonus ? 50 : 0),
        dailyQuests: {
          date: today,
          claimedIds: nextClaimed,
          bonusClaimed: prevBonus || grantBonus,
          streakDays: nextStreak,
          lastFullDate: grantBonus ? today : prev.dailyQuests.lastFullDate,
        },
      };
    });
  };

  const handleResetProgress = () => {
    const clean = resetStoredProgress();
    setProgress(clean);
  };

  const completionPercent = getOverallCompletionPercent(progress);

  if (view === 'entry') {
    return (
      <EntryScreen
        onEnterMenu={() => navigateTo('menu')}
        onStartAnimation={() => navigateTo('animation')}
        totalScore={progress.totalScore}
        completionPercent={completionPercent}
        soundEnabled={progress.soundEnabled}
        onToggleSound={toggleSound}
        theme={theme}
        onChangeTheme={setTheme}
      />
    );
  }

  return (
    <div className="app-shell min-h-screen flex flex-col">
      <AppHeader
        currentView={view}
        onNavigate={navigateTo}
        totalScore={progress.totalScore}
        completionPercent={completionPercent}
        soundEnabled={progress.soundEnabled}
        onToggleSound={toggleSound}
        theme={theme}
        onChangeTheme={setTheme}
      />

      <div className="flex-1">
        {view === 'menu' && (
          <MainMenu
            progress={progress}
            completionPercent={completionPercent}
            onNavigate={navigateTo}
          />
        )}

        {view === 'what-is' && (
          <TopicExplorer
            group="temel"
            completedTopicIds={progress.completedTopicIds}
            soundEnabled={progress.soundEnabled}
            onTopicCheckAnswer={handleTopicCheckAnswer}
            onTopicComplete={handleTopicComplete}
            onNavigateNextSection={() => navigateTo('animation')}
          />
        )}

        {view === 'how-it-works' && (
          <TopicExplorer
            group="mekanizma"
            completedTopicIds={progress.completedTopicIds}
            soundEnabled={progress.soundEnabled}
            onTopicCheckAnswer={handleTopicCheckAnswer}
            onTopicComplete={handleTopicComplete}
            onNavigateNextSection={() => navigateTo('games')}
          />
        )}

        {(view === 'animation' || view === 'mouse-story') && (
          <MouseStoryAnimation
            mode={view === 'mouse-story' ? 'story' : 'animation'}
            soundEnabled={progress.soundEnabled}
            narrationEnabled={progress.narrationEnabled}
            onToggleNarration={toggleNarration}
            onStageReached={handleAnimationStageReached}
            onQuizCompleted={handleAnimationQuizCompleted}
            onGoToGames={() => navigateTo('games')}
          />
        )}

        {view === 'timeline' && (
          <TimelineView
            soundEnabled={progress.soundEnabled}
            alreadyVisited={progress.timelineVisited}
            onComplete={handleTimelineComplete}
            onGoToEthics={() => navigateTo('ethics')}
          />
        )}

        {view === 'ethics' && (
          <main className="mx-auto max-w-[1040px] px-4 py-6 sm:px-6 lg:py-8">
            <EthicsGame
              soundEnabled={progress.soundEnabled}
              onFinish={(score) => handleGameComplete('ethicsGame', score)}
            />
          </main>
        )}

        {view === 'quiz' && (
          <QuizCenter
            solvedQuestionIds={progress.solvedQuestionIds}
            soundEnabled={progress.soundEnabled}
            onQuestionResult={handleQuestionResult}
            onQuizSessionDone={handleQuizSessionDone}
          />
        )}

        {view === 'games' && (
          <GamesHub
            progress={progress}
            soundEnabled={progress.soundEnabled}
            onGameComplete={handleGameComplete}
            onClaimDailyQuest={handleClaimDailyQuest}
            onExitToMenu={() => navigateTo('menu')}
          />
        )}

        {view === 'progress' && (
          <ProgressView
            progress={progress}
            completionPercent={completionPercent}
            onResetProgress={handleResetProgress}
            onNavigate={navigateTo}
          />
        )}
      </div>

      {/* Achievement unlock toast */}
      {badgeToast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-amber-400/70 bg-[#12233f] px-4 py-3 shadow-xl animate-fade-in-up"
        >
          <Award className="w-6 h-6 text-amber-300 shrink-0" />
          <div>
            <div className="text-xs text-amber-200 font-medium">Yeni Rozet Kazanıldı!</div>
            <div className="text-sm font-bold text-white">{badgeToast}</div>
          </div>
        </div>
      )}

      {/* Subtle clean footer */}
      <footer className="border-t border-slate-900 px-4 py-5 text-center text-xs text-slate-400 space-y-1.5">
        <div>CRISPR-Cas9 Genetik Keşif Platformu · Eğitim Amaçlı Çevrimdışı Uygulama</div>
        <div>
          Uygulamanın ilerlemesine büyük katkı sağlayan{' '}
          <strong className="font-semibold text-slate-200">Dr. Öğr. Üyesi Ali Mertcan KÖSE’ye</strong>{' '}
          yaptığı bu katkılar için teşekkür ederiz. Detaylar için:{' '}
          <a
            href="https://w3.sdu.edu.tr/personel/14658/dr-ogr-uyesi-ali-mertcan-kose"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-300 underline underline-offset-2 hover:text-cyan-200 break-all"
          >
            https://w3.sdu.edu.tr/personel/14658/dr-ogr-uyesi-ali-mertcan-kose
          </a>
        </div>
      </footer>
    </div>
  );
}
