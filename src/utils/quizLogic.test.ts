import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateQuizResult,
  formatTimer,
  getDailyChallengeConfig,
  getInitials,
  sanitizeId,
  sanitizeTopic,
  validateLoginForm,
  validateQuizConfig,
  validateSignupForm,
} from './quizLogic';
import type { QuizQuestion } from '../types/quiz';

const sampleQuestions: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'What is 2 + 2?',
    options: ['3', '4', '5', '6'],
    correctIndex: 1,
    explanation: '2 + 2 equals 4.',
  },
  {
    id: 'q2',
    question: 'What is the chemical symbol for Water?',
    options: ['O2', 'CO2', 'H2O', 'NaCl'],
    correctIndex: 2,
    explanation: 'Water consists of two hydrogen atoms and one oxygen atom.',
  },
  {
    id: 'q3',
    question: 'Which planet is closest to the Sun?',
    options: ['Mercury', 'Venus', 'Earth', 'Mars'],
    correctIndex: 0,
    explanation: 'Mercury is the innermost planet.',
  },
  {
    id: 'q4',
    question: 'Binary 1010 equals what in decimal?',
    options: ['8', '10', '12', '14'],
    correctIndex: 1,
    explanation: '8 + 2 = 10.',
  },
  {
    id: 'q5',
    question: 'Who wrote Principia Mathematica?',
    options: ['Galileo', 'Newton', 'Kepler', 'Faraday'],
    correctIndex: 1,
    explanation: 'Isaac Newton published Principia in 1687.',
  },
];

test('validateLoginForm rejects invalid or empty inputs', () => {
  assert.equal(validateLoginForm('', 'secret123').valid, false);
  assert.equal(validateLoginForm('not-an-email', 'secret123').valid, false);
  assert.equal(validateLoginForm('alex@example.com', '').valid, false);
  assert.equal(validateLoginForm('alex@example.com', 'secret123').valid, true);
});

test('validateSignupForm enforces name, email, password length, and match', () => {
  assert.equal(validateSignupForm('A', 'a@b.com', '123456', '123456').valid, false);
  assert.equal(validateSignupForm('Alex', 'bad-email', '123456', '123456').valid, false);
  assert.equal(validateSignupForm('Alex', 'a@b.com', '12345', '12345').valid, false);
  assert.equal(validateSignupForm('Alex', 'a@b.com', '123456', '654321').valid, false);
  assert.equal(validateSignupForm('Alex Morgan', 'alex@example.com', 'secret123', 'secret123').valid, true);
});

test('validateQuizConfig enforces topic length, 5 or 10 count, and difficulty', () => {
  assert.equal(validateQuizConfig(' ', 5, 'Easy').valid, false);
  assert.equal(validateQuizConfig('Biology', 7, 'Easy').valid, false);
  assert.equal(validateQuizConfig('Biology', 5, 'Extreme').valid, false);
  assert.equal(validateQuizConfig('Biology', 5, 'Easy').valid, true);
  assert.equal(validateQuizConfig('Quantum Physics', 10, 'Hard').valid, true);
});

test('calculateQuizResult computes score, counts, percentage, and clamps duration', () => {
  const answers = [1, 2, 3, -1, 1]; // q1 correct, q2 correct, q3 wrong, q4 unanswered, q5 correct => 3/5
  const result = calculateQuizResult(sampleQuestions, answers, 145, 'Medium');
  assert.equal(result.correctCount, 3);
  assert.equal(result.wrongCount, 2);
  assert.equal(result.unansweredCount, 1);
  assert.equal(result.percentage, 60);
  assert.equal(result.score, 45); // 3 * 15 for Medium
  assert.equal(result.durationSeconds, 145);

  const hardResult = calculateQuizResult(sampleQuestions, [1, 2, 0, 1, 1], 999, 'Hard');
  assert.equal(hardResult.score, 100); // 5 * 20 for Hard
  assert.equal(hardResult.durationSeconds, 600);
});

test('formatTimer formats MM:SS cleanly', () => {
  assert.equal(formatTimer(600), '10:00');
  assert.equal(formatTimer(65), '01:05');
  assert.equal(formatTimer(0), '00:00');
  assert.equal(formatTimer(-5), '00:00');
});

test('sanitizeId and sanitizeTopic adhere to blueprint boundaries', () => {
  assert.equal(sanitizeTopic('   Space   Exploration  ').length <= 120, true);
  assert.equal(sanitizeTopic('   Space   Exploration  '), 'Space Exploration');
  assert.match(sanitizeId('quiz:123/abc!'), /^[a-zA-Z0-9_-]+$/);
});

test('getInitials and getDailyChallengeConfig produce consistent outputs', () => {
  assert.equal(getInitials('Alex Morgan'), 'AM');
  assert.equal(getInitials('Single'), 'SI');
  const challenge = getDailyChallengeConfig(new Date(2026, 5, 15));
  assert.equal(challenge.questionCount, 5);
  assert.ok(challenge.topic.length > 0);
});
