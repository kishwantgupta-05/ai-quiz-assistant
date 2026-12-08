import React from 'react';
import {
  ArrowLeft,
  Bookmark,
  History,
  Medal,
  Play,
  Trash2,
  Trophy,
} from 'lucide-react';
import type {
  AppView,
  LeaderboardEntry,
  QuizHistoryItem,
  SavedQuizItem,
  UserProfile,
} from '../types/quiz';
import { getInitials } from '../utils/quizLogic';

interface HistoryViewProps {
  history: QuizHistoryItem[];
  loading: boolean;
  onReview: (item: QuizHistoryItem) => void;
  onDelete: (id: string) => Promise<void>;
  onStartNew: () => void;
  onBack: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  loading,
  onReview,
  onDelete,
  onStartNew,
  onBack,
}) => {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            My History
          </h1>
          <p className="text-sm text-slate-600">
            Review past quiz scores, dates, and question-by-question explanations.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Play className="w-4 h-4" />
          <span>New Quiz</span>
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          Loading your quiz history...
        </div>
      ) : history.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <History className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display text-lg font-bold text-slate-900">No quizzes completed yet</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Once you submit a quiz, your score, topic, and date will be saved here.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
          >
            Start a Quiz
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden shadow-sm">
          {history.map((item) => (
            <div
              key={item.id}
              className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <h2 className="font-display font-bold text-base text-slate-900 truncate">
                  {item.topic}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{item.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.questionCount} Questions</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {new Date(item.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 shrink-0">
                <div className="text-left sm:text-right">
                  <p className="font-mono font-bold text-base text-slate-900 tabular-nums">
                    {item.score} pts ({item.percentage}%)
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {item.correctCount} correct · {item.wrongCount} wrong
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onReview(item)}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    Review Answers
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete history for ${item.topic}`}
                    onClick={() => void onDelete(item.id)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

interface SavedQuizzesViewProps {
  savedQuizzes: SavedQuizItem[];
  loading: boolean;
  onLaunchSaved: (item: SavedQuizItem) => void;
  onRemoveSaved: (id: string) => Promise<void>;
  onStartNew: () => void;
  onBack: () => void;
}

export const SavedQuizzesView: React.FC<SavedQuizzesViewProps> = ({
  savedQuizzes,
  loading,
  onLaunchSaved,
  onRemoveSaved,
  onStartNew,
  onBack,
}) => {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Saved Quizzes
          </h1>
          <p className="text-sm text-slate-600">
            Revisit bookmarked question sets whenever you want to practice again.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Play className="w-4 h-4" />
          <span>Generate Quiz</span>
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          Loading saved quizzes...
        </div>
      ) : savedQuizzes.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Bookmark className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display text-lg font-bold text-slate-900">No saved quizzes yet</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Click &ldquo;Save Quiz&rdquo; during any quiz session to bookmark it for later.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
          >
            Create a Quiz
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedQuizzes.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-sm"
            >
              <div>
                <h2 className="font-display font-bold text-lg text-slate-900">{item.topic}</h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{item.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.questionCount} Questions</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Saved{' '}
                    {new Date(item.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onLaunchSaved(item)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Quiz</span>
                </button>
                <button
                  type="button"
                  aria-label={`Remove saved quiz ${item.topic}`}
                  onClick={() => void onRemoveSaved(item.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  currentUid: string;
  loading: boolean;
  onBack: () => void;
  onNavigate: (view: AppView) => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  entries,
  currentUid,
  loading,
  onBack,
  onNavigate,
}) => {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Leaderboard
          </h1>
          <p className="text-sm text-slate-600">
            Top learners ranked by cumulative quiz points across all topics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('quiz-setup')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Trophy className="w-4 h-4" />
          <span>Earn Points</span>
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          Loading leaderboard standings...
        </div>
      ) : entries.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Medal className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h2 className="font-display text-lg font-bold text-slate-900">Be the first on the board</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Complete any quiz to claim the top rank on the leaderboard.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="py-3.5 px-5">Rank</th>
                  <th className="py-3.5 px-5">Learner</th>
                  <th className="py-3.5 px-5 text-right">Quizzes</th>
                  <th className="py-3.5 px-5 text-right">Best Accuracy</th>
                  <th className="py-3.5 px-5 text-right">Total Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {entries.map((entry, idx) => {
                  const isYou = entry.uid === currentUid;
                  return (
                    <tr
                      key={entry.uid}
                      className={isYou ? 'bg-indigo-50/60 font-semibold' : 'hover:bg-slate-50/60'}
                    >
                      <td className="py-4 px-5 font-mono tabular-nums font-bold text-slate-700">
                        #{idx + 1}
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          {entry.photoUrl ? (
                            <img
                              src={entry.photoUrl}
                              alt={`${entry.displayName} avatar`}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0">
                              {getInitials(entry.displayName)}
                            </span>
                          )}
                          <span className="text-slate-900">
                            {entry.displayName} {isYou ? '(You)' : ''}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-right font-mono tabular-nums text-slate-600">
                        {entry.quizzesCompleted}
                      </td>
                      <td className="py-4 px-5 text-right font-mono tabular-nums text-slate-600">
                        {entry.bestAccuracy}%
                      </td>
                      <td className="py-4 px-5 text-right font-mono tabular-nums font-bold text-indigo-700">
                        {entry.totalScore} pts
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
};

interface LogoutConfirmViewProps {
  profile: UserProfile;
  loading: boolean;
  onConfirmLogout: () => Promise<void>;
  onCancel: () => void;
}

export const LogoutConfirmView: React.FC<LogoutConfirmViewProps> = ({
  profile,
  loading,
  onConfirmLogout,
  onCancel,
}) => {
  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
        <div className="mx-auto w-14 h-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center font-display font-bold text-lg mb-4">
          {getInitials(profile.name)}
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Are you sure you want to logout?
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Signed in as <strong className="text-slate-800">{profile.email}</strong>. Your quiz
          history and saved sets are safely stored in your account.
        </p>

        <div className="mt-7 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="py-2.5 px-4 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            No
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirmLogout}
            className="py-2.5 px-4 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? 'Logging out...' : 'Yes'}
          </button>
        </div>
      </div>
    </main>
  );
};

interface InfoPageProps {
  mode: 'about' | 'help';
  onBack: () => void;
}

export const InfoPageView: React.FC<InfoPageProps> = ({ mode, onBack }) => {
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

      {mode === 'about' ? (
        <article className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            About AI Quiz Assistant
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            AI Quiz Assistant helps students, educators, and lifelong learners test their knowledge
            on any topic with dynamically generated multiple-choice questions, timed 10-minute
            sessions, and detailed answer explanations.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h2 className="font-display font-bold text-sm text-slate-900">Scoring System</h2>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Earn 10 points per correct answer on Easy, 15 points on Medium, and 20 points on
                Hard difficulty.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h2 className="font-display font-bold text-sm text-slate-900">Cloud Sync</h2>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Your verified profile, quiz history, saved sets, and leaderboard rank persist
                automatically in Cloud Firestore.
              </p>
            </div>
          </div>
        </article>
      ) : (
        <article className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Help &amp; Frequently Asked Questions
          </h1>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h2 className="font-display font-bold text-sm text-slate-900">
                Why do I need to verify my email before logging in?
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Email verification protects your account and ensures leaderboard scores come from
                verified learners. Check your inbox (and spam folder) for the verification link,
                then click &ldquo;I&apos;ve Verified — Continue&rdquo;.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h2 className="font-display font-bold text-sm text-slate-900">
                How does the 10-minute quiz timer work?
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Once you start a quiz, a 10:00 countdown begins. You can move freely between
                questions with Next and Previous. If the timer reaches 00:00, your selected answers
                are automatically submitted and scored.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h2 className="font-display font-bold text-sm text-slate-900">
                How do I save a quiz for later?
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Click the &ldquo;Save Quiz&rdquo; button at the top of the quiz screen at any time
                during a session to store it in your Saved Quizzes library.
              </p>
            </div>
          </div>
        </article>
      )}
    </main>
  );
};
