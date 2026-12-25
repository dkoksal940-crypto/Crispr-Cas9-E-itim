import type { AppView, ThemeId, TopicCategory, UserProgress } from '../types/crispr';

const STORAGE_KEY = 'crispr_cas9_platform_progress_v1';
const THEME_KEY = 'crispr_cas9_theme_v1';

export function loadTheme(): ThemeId {
  try {
    const val = localStorage.getItem(THEME_KEY);
    if (val === 'vision' || val === 'lab-light' || val === 'genomic-navy' || val === 'amber-warm') {
      return val;
    }
  } catch {
    // ignore
  }
  return 'vision';
}

export function saveTheme(theme: ThemeId): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export const CATEGORY_LABELS: Record<TopicCategory, string> = {
  'dna-gen-kromozom': 'DNA, Gen ve Kromozom',
  mutasyon: 'Genetik Mutasyon',
  'crispr-cas9': 'CRISPR ve Cas9 Sistemi',
  'grna-pam': 'Rehber RNA ve PAM',
  onarim: 'DNA Onarım Mekanizmaları',
  'uygulama-etik': 'Kullanım Alanları ve Etik',
};

export function createInitialProgress(): UserProgress {
  return {
    totalScore: 0,
    correctCount: 0,
    answeredCount: 0,
    completedSections: [],
    completedTopicIds: [],
    animationMaxStage: 0,
    animationQuizDone: false,
    animationQuizBest: 0,
    solvedQuestionIds: [],
    categoryStats: {
      'dna-gen-kromozom': { correct: 0, total: 0 },
      mutasyon: { correct: 0, total: 0 },
      'crispr-cas9': { correct: 0, total: 0 },
      'grna-pam': { correct: 0, total: 0 },
      onarim: { correct: 0, total: 0 },
      'uygulama-etik': { correct: 0, total: 0 },
    },
    games: {
      findGene: { played: 0, completed: 0, bestScore: 0 },
      baseMatch: { played: 0, completed: 0, bestScore: 0 },
      crisprLab: { played: 0, completed: 0, bestScore: 0 },
      quizArena: { played: 0, completed: 0, bestScore: 0 },
      ethicsGame: { played: 0, completed: 0, bestScore: 0 },
      memoryMatch: { played: 0, completed: 0, bestScore: 0 },
      dnaPuzzle: { played: 0, completed: 0, bestScore: 0 },
      mouseMission: { played: 0, completed: 0, bestScore: 0 },
      speedScience: { played: 0, completed: 0, bestScore: 0 },
    },
    dailyQuests: {
      date: new Date().toISOString().slice(0, 10),
      claimedIds: [],
      bonusClaimed: false,
      streakDays: 0,
      lastFullDate: null,
    },
    timelineVisited: false,
    earnedBadges: [],
    soundEnabled: true,
    narrationEnabled: false,
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const base = createInitialProgress();
    return {
      ...base,
      ...parsed,
      categoryStats: {
        ...base.categoryStats,
        ...(parsed.categoryStats || {}),
      },
      games: {
        findGene: { ...base.games.findGene, ...(parsed.games?.findGene || {}) },
        baseMatch: { ...base.games.baseMatch, ...(parsed.games?.baseMatch || {}) },
        crisprLab: { ...base.games.crisprLab, ...(parsed.games?.crisprLab || {}) },
        quizArena: { ...base.games.quizArena, ...(parsed.games?.quizArena || {}) },
        ethicsGame: { ...base.games.ethicsGame, ...(parsed.games?.ethicsGame || {}) },
        memoryMatch: { ...base.games.memoryMatch, ...(parsed.games?.memoryMatch || {}) },
        dnaPuzzle: { ...base.games.dnaPuzzle, ...(parsed.games?.dnaPuzzle || {}) },
        mouseMission: { ...base.games.mouseMission, ...(parsed.games?.mouseMission || {}) },
        speedScience: { ...base.games.speedScience, ...(parsed.games?.speedScience || {}) },
      },
      dailyQuests: {
        ...base.dailyQuests,
        ...(parsed.dailyQuests || {}),
        claimedIds: Array.isArray(parsed.dailyQuests?.claimedIds)
          ? parsed.dailyQuests.claimedIds
          : [],
      },
      timelineVisited: Boolean(parsed.timelineVisited),
      completedSections: Array.isArray(parsed.completedSections) ? parsed.completedSections : [],
      completedTopicIds: Array.isArray(parsed.completedTopicIds) ? parsed.completedTopicIds : [],
      solvedQuestionIds: Array.isArray(parsed.solvedQuestionIds) ? parsed.solvedQuestionIds : [],
      earnedBadges: Array.isArray(parsed.earnedBadges) ? parsed.earnedBadges : [],
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

export function resetStoredProgress(): UserProgress {
  const initial = createInitialProgress();
  saveProgress(initial);
  return initial;
}

export function computeEarnedBadges(progress: UserProgress): string[] {
  const earned = new Set<string>(progress.earnedBadges);

  // Genetik Araştırmacısı: Complete at least 3 topics OR visit/complete first section
  if (progress.completedTopicIds.length >= 3 || progress.totalScore >= 50) {
    earned.add('genetik-arastirmacisi');
  }

  // DNA Uzmanı: Complete Base Match game OR answer >= 6 dna/mutation questions accurately
  if (
    progress.games.baseMatch.completed >= 1 ||
    progress.categoryStats['dna-gen-kromozom'].correct + progress.categoryStats.mutasyon.correct >= 6
  ) {
    earned.add('dna-uzmani');
  }

  // CRISPR Kaşifi: Complete the 7-stage animation & mini quiz OR complete 6 topics
  if (
    (progress.animationMaxStage >= 6 && progress.animationQuizDone) ||
    progress.completedTopicIds.length >= 6
  ) {
    earned.add('crispr-kasifi');
  }

  // Cas9 Ustası: Complete CRISPR Lab game AND Find Gene game (or high quiz arena score)
  if (
    (progress.games.crisprLab.completed >= 1 && progress.games.findGene.completed >= 1) ||
    progress.games.quizArena.bestScore >= 80
  ) {
    earned.add('cas9-ustasi');
  }

  // Gen Düzenleme Uzmanı: Total score >= 350 and at least 3 games completed
  const gamesCompletedCount = Object.values(progress.games).filter((g) => g.completed >= 1).length;

  if (progress.totalScore >= 350 && gamesCompletedCount >= 3) {
    earned.add('gen-duzenleme-uzmani');
  }

  return Array.from(earned);
}

export function getOverallCompletionPercent(progress: UserProgress): number {
  const coreSections: AppView[] = ['what-is', 'animation', 'how-it-works', 'mouse-story', 'quiz', 'games'];
  const doneSections = coreSections.filter((s) => progress.completedSections.includes(s)).length;
  const topicRatio = Math.min(1, progress.completedTopicIds.length / 14);
  const gameCount = [
    progress.games.findGene.completed,
    progress.games.baseMatch.completed,
    progress.games.crisprLab.completed,
    progress.games.quizArena.completed,
  ].filter((v) => v > 0).length;
  const gameRatio = gameCount / 4;
  const animRatio = progress.animationQuizDone ? 1 : Math.min(0.8, progress.animationMaxStage / 6);
  const weighted = (doneSections / coreSections.length) * 0.35 + topicRatio * 0.25 + gameRatio * 0.25 + animRatio * 0.15;
  return Math.min(100, Math.round(weighted * 100));
}
