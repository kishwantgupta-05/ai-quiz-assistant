export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type QuestionCount = 5 | 10;

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface GeneratedQuiz {
  id: string;
  topic: string;
  difficulty: Difficulty;
  questionCount: QuestionCount;
  questions: QuizQuestion[];
  isDailyChallenge?: boolean;
}

export interface QuizHistoryItem {
  id: string;
  userId: string;
  topic: string;
  difficulty: Difficulty;
  questionCount: QuestionCount;
  score: number;
  correctCount: number;
  wrongCount: number;
  percentage: number;
  durationSeconds: number;
  questions: QuizQuestion[];
  userAnswers: number[];
  createdAt: string;
}

export interface SavedQuizItem {
  id: string;
  userId: string;
  topic: string;
  difficulty: Difficulty;
  questionCount: QuestionCount;
  questions: QuizQuestion[];
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  verifiedStatus: boolean;
  photoUrl?: string;
  totalScore: number;
  quizzesCompleted: number;
  createdAt: string;
  updatedAt: string;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoUrl?: string;
  totalScore: number;
  quizzesCompleted: number;
  bestAccuracy: number;
  updatedAt: string;
}

export type AuthScreen = 'login' | 'signup' | 'verify-email' | 'forgot-password';

export type AppView =
  | 'home'
  | 'quiz-setup'
  | 'quiz-runner'
  | 'quiz-result'
  | 'history'
  | 'saved'
  | 'leaderboard'
  | 'logout-confirm'
  | 'about'
  | 'help';
