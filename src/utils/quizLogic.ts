import type { Difficulty, QuestionCount, QuizQuestion } from '../types/quiz';

// Blueprint-synchronized constants (matches firebase-blueprint.json)
export const BLUEPRINT_LIMITS = {
  NAME_MAX: 100,
  EMAIL_MAX: 200,
  TOPIC_MAX: 120,
  PHOTO_URL_MAX: 500,
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
} as const;

export const QUIZ_DURATION_SECONDS = 600; // 10 minutes

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, BLUEPRINT_LIMITS.ID_MAX);
  return cleaned.length > 0 ? cleaned : `id_${Date.now()}`;
}

export function sanitizeTopic(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, BLUEPRINT_LIMITS.TOPIC_MAX);
}

export function sanitizeName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, BLUEPRINT_LIMITS.NAME_MAX);
}

export function validateEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateLoginForm(email: string, password: string): ValidationResult {
  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    return { valid: false, error: 'Please enter your email address.' };
  }
  if (!validateEmailFormat(trimmedEmail)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  if (!password) {
    return { valid: false, error: 'Please enter your password.' };
  }
  return { valid: true };
}

export function validateSignupForm(
  fullName: string,
  email: string,
  password: string,
  confirmPassword: string
): ValidationResult {
  const trimmedName = sanitizeName(fullName);
  if (trimmedName.length < 2) {
    return { valid: false, error: 'Full name must be at least 2 characters.' };
  }
  const trimmedEmail = email.trim();
  if (!trimmedEmail || !validateEmailFormat(trimmedEmail)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  if (trimmedEmail.length > BLUEPRINT_LIMITS.EMAIL_MAX) {
    return { valid: false, error: 'Email address is too long.' };
  }
  if (password.length < 6) {
    return { valid: false, error: 'Password must be at least 6 characters long.' };
  }
  if (password !== confirmPassword) {
    return { valid: false, error: 'Passwords do not match.' };
  }
  return { valid: true };
}

export function validateQuizConfig(
  topic: string,
  questionCount: number,
  difficulty: string
): ValidationResult {
  const cleanedTopic = sanitizeTopic(topic);
  if (cleanedTopic.length < 2) {
    return { valid: false, error: 'Please enter a quiz topic (at least 2 characters).' };
  }
  if (questionCount !== 5 && questionCount !== 10) {
    return { valid: false, error: 'Please select either 5 or 10 questions.' };
  }
  if (difficulty !== 'Easy' && difficulty !== 'Medium' && difficulty !== 'Hard') {
    return { valid: false, error: 'Please select a valid difficulty level.' };
  }
  return { valid: true };
}

export interface QuizCalculation {
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  percentage: number;
  score: number;
  durationSeconds: number;
}

export function calculateQuizResult(
  questions: QuizQuestion[],
  userAnswers: number[],
  elapsedSeconds: number,
  difficulty: Difficulty
): QuizCalculation {
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  for (let i = 0; i < questions.length; i++) {
    const selected = userAnswers[i];
    if (selected === undefined || selected === null || selected < 0) {
      unansweredCount++;
      wrongCount++;
    } else if (selected === questions[i].correctIndex) {
      correctCount++;
    } else {
      wrongCount++;
    }
  }

  const total = questions.length > 0 ? questions.length : 1;
  const percentage = Math.round((correctCount / total) * 100);
  const difficultyMultiplier = difficulty === 'Hard' ? 20 : difficulty === 'Medium' ? 15 : 10;
  const clampedDuration = Math.max(0, Math.min(QUIZ_DURATION_SECONDS, Math.round(elapsedSeconds)));
  const score = correctCount * difficultyMultiplier;

  return {
    correctCount,
    wrongCount,
    unansweredCount,
    percentage,
    score,
    durationSeconds: clampedDuration,
  };
}

export function formatTimer(remainingSeconds: number): string {
  const safe = Math.max(0, Math.floor(remainingSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getInitials(name: string): string {
  const parts = sanitizeName(name).split(' ').filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const DAILY_TOPICS: Array<{ topic: string; difficulty: Difficulty; description: string }> = [
  {
    topic: 'Quantum Mechanics & Atomic Physics',
    difficulty: 'Medium',
    description: 'Explore wave-particle duality, atomic orbitals, and core physical constants.',
  },
  {
    topic: 'Algorithms & Data Structures',
    difficulty: 'Medium',
    description: 'Test your knowledge of Big-O complexity, trees, graphs, and sorting strategies.',
  },
  {
    topic: 'World History: Age of Exploration',
    difficulty: 'Easy',
    description: 'Journey through historic voyages, trade routes, and early scientific breakthroughs.',
  },
  {
    topic: 'Linear Algebra & Calculus',
    difficulty: 'Hard',
    description: 'Master eigenvalues, derivatives, integration techniques, and vector spaces.',
  },
  {
    topic: 'Cellular Biology & Genetics',
    difficulty: 'Medium',
    description: 'Examine DNA replication, transcription, organelles, and metabolic pathways.',
  },
  {
    topic: 'Modern Web Architecture',
    difficulty: 'Medium',
    description: 'Dive into HTTP caching, distributed systems, rendering patterns, and security.',
  },
  {
    topic: 'Astronomy & Planetary Science',
    difficulty: 'Easy',
    description: 'Discover exoplanets, stellar lifecycles, orbital mechanics, and cosmic scale.',
  },
];

export function getDailyChallengeConfig(date: Date = new Date()): {
  topic: string;
  difficulty: Difficulty;
  questionCount: QuestionCount;
  description: string;
  dateLabel: string;
} {
  const dayOfYear = Math.floor(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
      Date.UTC(date.getFullYear(), 0, 0)) /
      86_400_000
  );
  const entry = DAILY_TOPICS[dayOfYear % DAILY_TOPICS.length];
  const dateLabel = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return {
    ...entry,
    questionCount: 5,
    dateLabel,
  };
}
