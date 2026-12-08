import React, { useState, useEffect } from 'react';
import { ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import type { Difficulty, QuestionCount } from '../types/quiz';
import { validateQuizConfig } from '../utils/quizLogic';

interface QuizSetupViewProps {
  initialTopic: string;
  generating: boolean;
  error: string | null;
  onGenerate: (topic: string, questionCount: QuestionCount, difficulty: Difficulty) => Promise<void>;
  onBack: () => void;
}

export const QuizSetupView: React.FC<QuizSetupViewProps> = ({
  initialTopic,
  generating,
  error,
  onGenerate,
  onBack,
}) => {
  const [topic, setTopic] = useState(initialTopic);
  const [questionCount, setQuestionCount] = useState<QuestionCount>(5);
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (initialTopic) {
      setTopic(initialTopic);
    }
  }, [initialTopic]);

  const activeError = localError || error;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const check = validateQuizConfig(topic, questionCount, difficulty);
    if (!check.valid) {
      setLocalError(check.error || 'Please verify your quiz settings.');
      return;
    }
    await onGenerate(topic.trim(), questionCount, difficulty);
  };

  const quickSuggestions = ['Science', 'Maths', 'History', 'Computer', 'Geography', 'Literature'];

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Create an AI Quiz
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Choose any topic, select 5 or 10 questions, and set your preferred difficulty. You will
          have 10 minutes to complete the quiz.
        </p>

        {activeError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {activeError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
          <div>
            <label htmlFor="quiz-topic-input" className="block text-sm font-semibold text-slate-800 mb-2">
              Quiz Topic
            </label>
            <input
              id="quiz-topic-input"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Organic Chemistry, World History, JavaScript Promises"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            <div className="mt-2.5 flex flex-wrap gap-2">
              {quickSuggestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTopic(item)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    topic === item
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <span className="block text-sm font-semibold text-slate-800 mb-2">
                Number of Questions
              </span>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                {([5, 10] as QuestionCount[]).map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setQuestionCount(count)}
                    className={`py-2.5 px-4 rounded-lg text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                      questionCount === count
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {count} Questions
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-slate-800 mb-2">
                Difficulty Level
              </span>
              <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-xl">
                {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`py-2.5 px-3 rounded-lg text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                      difficulty === level
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
            <div className="text-xs text-slate-500">
              Scoring: {difficulty === 'Hard' ? '20' : difficulty === 'Medium' ? '15' : '10'} pts per
              correct answer · 10:00 timer
            </div>

            <button
              type="submit"
              disabled={generating}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Quiz...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Quiz</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};
