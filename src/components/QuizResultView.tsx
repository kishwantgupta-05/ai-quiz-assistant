import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  History,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { AppView, QuizHistoryItem } from '../types/quiz';
import { formatTimer } from '../utils/quizLogic';

interface QuizResultViewProps {
  result: QuizHistoryItem;
  onRetake: () => void;
  onNavigate: (view: AppView) => void;
}

export const QuizResultView: React.FC<QuizResultViewProps> = ({
  result,
  onRetake,
  onNavigate,
}) => {
  const optionLetters = ['A', 'B', 'C', 'D'];

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <History className="w-4 h-4" />
            <span>My History</span>
          </button>
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-semibold hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake Quiz</span>
          </button>
        </div>
      </div>

      {/* Score Summary Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold text-indigo-600">Quiz Completed</p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {result.topic}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{result.difficulty} Difficulty</span>
              <span aria-hidden="true">·</span>
              <span>{result.questionCount} Questions</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Time: {formatTimer(result.durationSeconds)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Final Score</p>
              <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {result.score} pts ({result.percentage}%)
              </p>
            </div>
          </div>
        </div>

        {/* Correct / Wrong Metrics */}
        <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <p className="text-xs font-medium text-emerald-800">Correct Answers</p>
              <p className="font-mono text-xl font-bold text-emerald-900 tabular-nums">
                {result.correctCount}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 flex items-center gap-3">
            <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
            <div>
              <p className="text-xs font-medium text-rose-800">Wrong / Unanswered</p>
              <p className="font-mono text-xl font-bold text-rose-900 tabular-nums">
                {result.wrongCount}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center gap-3">
            <Trophy className="w-6 h-6 text-amber-600 shrink-0" />
            <div>
              <p className="text-xs font-medium text-slate-600">Accuracy</p>
              <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                {result.percentage}%
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Review Answers */}
      <section aria-labelledby="review-answers-heading" className="space-y-4">
        <h2 id="review-answers-heading" className="font-display text-xl font-bold text-slate-900">
          Review Answers
        </h2>

        <div className="space-y-4">
          {result.questions.map((q, idx) => {
            const picked = result.userAnswers[idx];
            const isCorrect = picked === q.correctIndex;
            const unanswered = picked === undefined || picked < 0;

            return (
              <article
                key={q.id || idx}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-display font-semibold text-base text-slate-900">
                    {idx + 1}. {q.question}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold shrink-0 ${
                      isCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>{unanswered ? 'Unanswered' : 'Incorrect'}</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isRightOption = optIdx === q.correctIndex;
                    const isUserPick = optIdx === picked;

                    let style = 'border-slate-200 bg-slate-50/50 text-slate-700';
                    let labelText = '';
                    if (isRightOption) {
                      style = 'border-emerald-300 bg-emerald-50 text-emerald-950 font-semibold';
                      labelText = 'Correct Answer';
                    } else if (isUserPick && !isRightOption) {
                      style = 'border-rose-300 bg-rose-50 text-rose-950';
                      labelText = 'Your Answer';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`rounded-xl border px-3.5 py-2.5 text-sm flex items-center justify-between gap-2 ${style}`}
                      >
                        <span>
                          <strong className="mr-1.5">{optionLetters[optIdx]}.</strong>
                          {opt}
                        </span>
                        {labelText && (
                          <span className="text-[11px] font-bold shrink-0">{labelText}</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="mt-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <strong className="text-slate-800">Explanation:</strong> {q.explanation}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
};
