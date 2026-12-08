import React, { useState } from 'react';
import {
  ArrowRight,
  Atom,
  Bookmark,
  Calculator,
  Clock,
  Cpu,
  History,
  Landmark,
  Play,
  Search,
  Trophy,
} from 'lucide-react';
import type { AppView, QuizHistoryItem, UserProfile } from '../types/quiz';
import { getDailyChallengeConfig } from '../utils/quizLogic';

interface HomeViewProps {
  profile: UserProfile;
  recentHistory: QuizHistoryItem[];
  savedCount: number;
  onSearchTopic: (topic: string) => void;
  onNavigate: (view: AppView) => void;
  onSelectTopic: (topic: string) => void;
  onStartDailyChallenge: () => void;
  onReviewHistoryItem: (item: QuizHistoryItem) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  profile,
  recentHistory,
  savedCount,
  onSearchTopic,
  onNavigate,
  onSelectTopic,
  onStartDailyChallenge,
  onReviewHistoryItem,
}) => {
  const [topicInput, setTopicInput] = useState('');
  const dailyChallenge = getDailyChallengeConfig();

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchTopic(topicInput.trim());
  };

  const quickCards: Array<{
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accentBg: string;
    accentText: string;
    onClick: () => void;
  }> = [
    {
      title: 'Start Quiz',
      subtitle: 'Pick any topic, count & difficulty',
      icon: <Play className="w-5 h-5" />,
      accentBg: 'bg-indigo-50',
      accentText: 'text-indigo-600',
      onClick: () => onNavigate('quiz-setup'),
    },
    {
      title: 'My History',
      subtitle: `${recentHistory.length} completed ${recentHistory.length === 1 ? 'quiz' : 'quizzes'}`,
      icon: <History className="w-5 h-5" />,
      accentBg: 'bg-sky-50',
      accentText: 'text-sky-600',
      onClick: () => onNavigate('history'),
    },
    {
      title: 'Saved Quizzes',
      subtitle: `${savedCount} bookmarked ${savedCount === 1 ? 'set' : 'sets'}`,
      icon: <Bookmark className="w-5 h-5" />,
      accentBg: 'bg-emerald-50',
      accentText: 'text-emerald-600',
      onClick: () => onNavigate('saved'),
    },
    {
      title: 'Leaderboard',
      subtitle: `${profile.totalScore} total points earned`,
      icon: <Trophy className="w-5 h-5" />,
      accentBg: 'bg-amber-50',
      accentText: 'text-amber-600',
      onClick: () => onNavigate('leaderboard'),
    },
  ];

  const popularTopics: Array<{
    name: string;
    description: string;
    icon: React.ReactNode;
    badgeBg: string;
    badgeText: string;
    imageUrl?: string;
  }> = [
    {
      name: 'Science',
      description: 'Physics, chemistry, biology, and modern astronomy.',
      icon: <Atom className="w-5 h-5" />,
      badgeBg: 'bg-sky-50',
      badgeText: 'text-sky-600',
      imageUrl: '/src/assets/images/topic_science_card_1796759913431.jpg',
    },
    {
      name: 'Maths',
      description: 'Algebra, calculus, geometry, and probability puzzles.',
      icon: <Calculator className="w-5 h-5" />,
      badgeBg: 'bg-emerald-50',
      badgeText: 'text-emerald-600',
    },
    {
      name: 'History',
      description: 'World civilizations, revolutions, and turning points.',
      icon: <Landmark className="w-5 h-5" />,
      badgeBg: 'bg-amber-50',
      badgeText: 'text-amber-600',
    },
    {
      name: 'Computer',
      description: 'Algorithms, programming, networking, and systems.',
      icon: <Cpu className="w-5 h-5" />,
      badgeBg: 'bg-violet-50',
      badgeText: 'text-violet-600',
    },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Hero Section */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            <p className="text-sm font-semibold text-indigo-600">
              AI-Powered Learning Studio
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              Hello, {profile.name}
            </h1>
            <p className="mt-3 text-base text-slate-600 max-w-xl leading-relaxed">
              Enter any subject below to generate a custom timed quiz, or jump into a quick practice
              track to sharpen your mastery.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="mt-6 flex flex-col sm:flex-row gap-3 max-w-xl"
            >
              <div className="relative flex-1">
                <label htmlFor="hero-topic-search" className="sr-only">
                  Enter quiz topic
                </label>
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="hero-topic-search"
                  type="text"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  placeholder="Enter a topic (e.g., Quantum Physics, Python, World War II)..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Create Quiz</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>5 or 10 Questions</span>
              <span aria-hidden="true">·</span>
              <span>Easy, Medium &amp; Hard</span>
              <span aria-hidden="true">·</span>
              <span>10-Minute Timed Sessions</span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-100 min-h-[220px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-slate-200">
            <img
              src="/src/assets/images/hero_quiz_studio_1796759912460.jpg"
              alt="Geometric educational artwork showing books, science instruments, and formulas"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 4 Quick Action Cards */}
      <section aria-labelledby="quick-actions-heading">
        <h2 id="quick-actions-heading" className="sr-only">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickCards.map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={card.onClick}
              className="group text-left bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-sm transition-all flex items-start gap-4"
            >
              <span
                className={`w-11 h-11 rounded-xl ${card.accentBg} ${card.accentText} flex items-center justify-center shrink-0`}
              >
                {card.icon}
              </span>
              <div className="min-w-0">
                <h3 className="font-display font-bold text-base text-slate-900 group-hover:text-indigo-700 transition-colors">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{card.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Popular Topics */}
      <section aria-labelledby="popular-topics-heading">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2
              id="popular-topics-heading"
              className="font-display text-xl font-bold text-slate-900"
            >
              Popular Topics
            </h2>
            <p className="text-sm text-slate-600">
              Jump directly into a curated subject to configure your quiz.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('quiz-setup')}
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
          >
            Custom Topic
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularTopics.map((topic) => (
            <button
              key={topic.name}
              type="button"
              onClick={() => onSelectTopic(topic.name)}
              className="group text-left bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-indigo-300 hover:shadow-sm transition-all flex flex-col"
            >
              {topic.imageUrl ? (
                <div className="h-32 w-full bg-slate-100 border-b border-slate-100 overflow-hidden">
                  <img
                    src={topic.imageUrl}
                    alt={`${topic.name} educational illustration`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                </div>
              ) : (
                <div
                  className={`h-32 w-full ${topic.badgeBg} border-b border-slate-100 p-5 flex items-center justify-center relative overflow-hidden`}
                >
                  <div
                    aria-hidden="true"
                    className="w-16 h-16 rounded-2xl bg-white/90 border border-white shadow-xs flex items-center justify-center"
                  >
                    <span className={topic.badgeText}>{topic.icon}</span>
                  </div>
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-lg text-slate-900 group-hover:text-indigo-700 transition-colors">
                      {topic.name}
                    </h3>
                    <span
                      className={`w-8 h-8 rounded-lg ${topic.badgeBg} ${topic.badgeText} flex items-center justify-center shrink-0`}
                    >
                      {topic.icon}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {topic.description}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recent Quizzes & Daily Challenge */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Recent Quizzes */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">Recent Quizzes</h2>
                <p className="text-sm text-slate-600">
                  Your latest completed sessions and scores.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
              >
                View All
              </button>
            </div>

            {recentHistory.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50 px-4">
                <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2.5" />
                <p className="text-sm font-semibold text-slate-800">No quiz attempts yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Generate your first quiz above to see your score history here.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('quiz-setup')}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Start First Quiz
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentHistory.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <h3 className="font-display font-semibold text-sm text-slate-900 truncate">
                        {item.topic}
                      </h3>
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
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <p className="font-mono font-bold text-sm text-slate-900 tabular-nums">
                          {item.score} pts ({item.percentage}%)
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {item.correctCount}/{item.questionCount} correct
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onReviewHistoryItem(item)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                      >
                        Review
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Daily Challenge Card */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between">
          <div>
            <div className="h-44 bg-amber-50 border-b border-slate-200 overflow-hidden">
              <img
                src="/src/assets/images/daily_challenge_trophy_1796759913072.jpg"
                alt="Golden geometric trophy cup with puzzle pieces and compass"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-700">
                <span>Daily Challenge</span>
                <span aria-hidden="true">·</span>
                <span>{dailyChallenge.dateLabel}</span>
              </div>
              <h2 className="mt-1.5 font-display text-xl font-bold text-slate-900">
                {dailyChallenge.topic}
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {dailyChallenge.description}
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <span>5 Questions</span>
                <span aria-hidden="true">·</span>
                <span>{dailyChallenge.difficulty} Difficulty</span>
                <span aria-hidden="true">·</span>
                <span>10 Min Limit</span>
              </div>
            </div>
          </div>

          <div className="px-6 pb-6">
            <button
              type="button"
              onClick={onStartDailyChallenge}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Trophy className="w-4 h-4" />
              <span>Start Daily Challenge</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
