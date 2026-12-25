export type ThemeId = 'vision' | 'lab-light' | 'genomic-navy' | 'amber-warm';

export type AppView =
  | 'entry'
  | 'menu'
  | 'what-is'
  | 'animation'
  | 'how-it-works'
  | 'mouse-story'
  | 'timeline'
  | 'ethics'
  | 'quiz'
  | 'games'
  | 'progress';

export type Difficulty = 'kolay' | 'orta' | 'zor';

export type TopicCategory =
  | 'dna-gen-kromozom'
  | 'mutasyon'
  | 'crispr-cas9'
  | 'grna-pam'
  | 'onarim'
  | 'uygulama-etik';

export interface MiniQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TopicItem {
  id: string;
  order: number;
  group: 'temel' | 'mekanizma';
  category: TopicCategory;
  title: string;
  subtitle: string;
  summary: string;
  details: string[];
  analogyTitle: string;
  analogyText: string;
  keyTerms: { term: string; desc: string }[];
  diagramType:
    | 'dna'
    | 'rna'
    | 'gene'
    | 'chromosome'
    | 'mutation'
    | 'crispr'
    | 'cas9'
    | 'grna'
    | 'pam'
    | 'workflow'
    | 'repair'
    | 'applications'
    | 'pros-cons'
    | 'research-models';
  checkQuestions: MiniQuestion[];
}

export type QuestionKind = 'mcq' | 'boolean' | 'fill' | 'visual' | 'matching';

export interface MatchingPair {
  left: string;
  right: string;
}

export interface BankQuestion {
  id: string;
  difficulty: Difficulty;
  kind: QuestionKind;
  category: TopicCategory;
  points: number;
  prompt: string;
  explanation: string;
  options?: string[];
  correctIndex?: number;
  correctBoolean?: boolean;
  acceptedAnswers?: string[];
  hint?: string;
  visualType?:
    | 'base-pair'
    | 'pam-site'
    | 'cas9-cut'
    | 'grna-target'
    | 'repair-compare'
    | 'mutation-point'
    | 'chromosome-zoom'
    | 'dna-backbone'
    | 'double-helix'
    | 'off-target';
  visualSequence?: string;
  matchingPairs?: MatchingPair[];
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  requirementText: string;
  accent: 'cyan' | 'blue' | 'violet' | 'emerald' | 'amber';
}

export interface CategoryStats {
  correct: number;
  total: number;
}

export interface GameRecord {
  played: number;
  completed: number;
  bestScore: number;
}

export type GameKey =
  | 'findGene'
  | 'baseMatch'
  | 'crisprLab'
  | 'quizArena'
  | 'ethicsGame'
  | 'memoryMatch'
  | 'dnaPuzzle'
  | 'mouseMission'
  | 'speedScience';

export interface DailyQuestState {
  date: string;
  claimedIds: string[];
  bonusClaimed: boolean;
  streakDays: number;
  lastFullDate: string | null;
}

export interface UserProgress {
  totalScore: number;
  correctCount: number;
  answeredCount: number;
  completedSections: AppView[];
  completedTopicIds: string[];
  animationMaxStage: number;
  animationQuizDone: boolean;
  animationQuizBest: number;
  solvedQuestionIds: string[];
  categoryStats: Record<TopicCategory, CategoryStats>;
  games: Record<GameKey, GameRecord>;
  dailyQuests: DailyQuestState;
  timelineVisited: boolean;
  earnedBadges: string[];
  soundEnabled: boolean;
  narrationEnabled: boolean;
}
