import { useCallback, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import type {
  AppView,
  AuthScreen,
  Difficulty,
  GeneratedQuiz,
  LeaderboardEntry,
  QuestionCount,
  QuizHistoryItem,
  SavedQuizItem,
  UserProfile,
} from './types/quiz';
import { calculateQuizResult, sanitizeName } from './utils/quizLogic';
import {
  ensureUserProfile,
  fetchLeaderboard,
  fetchSavedQuizzes,
  fetchUserQuizHistory,
  recordQuizAttempt,
  removeHistoryItem,
  removeSavedQuiz,
  saveQuizForLater,
} from './services/firestoreService';
import {
  DAILY_CHALLENGE_QUIZ,
  DEMO_HISTORY,
  DEMO_LEADERBOARD,
  DEMO_SAVED_QUIZZES,
  DEMO_USER_PROFILE,
} from './data/seedQuizzes';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthViews } from './components/AuthViews';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { QuizSetupView } from './components/QuizSetupView';
import { QuizRunnerView } from './components/QuizRunnerView';
import { QuizResultView } from './components/QuizResultView';
import {
  HistoryView,
  InfoPageView,
  LeaderboardView,
  LogoutConfirmView,
  SavedQuizzesView,
} from './components/DashboardViews';
import { Footer } from './components/Footer';

function mapFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  const msg = err instanceof Error ? err.message : String(err);

  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication > Sign-in method > Email/Password). Enable it in your Firebase project or use Continue with Google below.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Please log in instead.';
  }
  if (code === 'auth/weak-password') {
    return 'Password is too weak. Please choose at least 6 characters.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a moment before trying again.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Google sign-in popup was closed before completing.';
  }
  return msg || 'Authentication failed. Please try again.';
}

function QuizAssistantShell() {
  const isAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [authReady, setAuthReady] = useState(isAutostart);
  const [demoMode, setDemoMode] = useState(isAutostart);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(
    isAutostart ? DEMO_USER_PROFILE : null
  );

  const [authScreen, setAuthScreen] = useState<AuthScreen>('login');
  const [pendingEmail, setPendingEmail] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [currentView, setCurrentView] = useState<AppView>('home');
  const [setupTopic, setSetupTopic] = useState('');
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [quizGenError, setQuizGenError] = useState<string | null>(null);

  const [activeQuiz, setActiveQuiz] = useState<GeneratedQuiz | null>(null);
  const [activeResult, setActiveResult] = useState<QuizHistoryItem | null>(null);
  const [isQuizSaved, setIsQuizSaved] = useState(false);
  const [savingQuiz, setSavingQuiz] = useState(false);

  const [history, setHistory] = useState<QuizHistoryItem[]>(isAutostart ? DEMO_HISTORY : []);
  const [savedQuizzes, setSavedQuizzes] = useState<SavedQuizItem[]>(
    isAutostart ? DEMO_SAVED_QUIZZES : []
  );
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(
    isAutostart ? DEMO_LEADERBOARD : []
  );
  const [dataLoading, setDataLoading] = useState(false);
  const [appBannerError, setAppBannerError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [currentView, authScreen]);

  const loadUserCollections = useCallback(async (uid: string) => {
    setDataLoading(true);
    setAppBannerError(null);
    try {
      const [hist, saved, lb] = await Promise.all([
        fetchUserQuizHistory(uid),
        fetchSavedQuizzes(uid),
        fetchLeaderboard(),
      ]);
      setHistory(hist);
      setSavedQuizzes(saved);
      setLeaderboard(lb);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load dashboard data.';
      setAppBannerError(message);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (demoMode) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setHistory([]);
        setSavedQuizzes([]);
        setLeaderboard([]);
        setAuthReady(true);
        return;
      }

      if (!user.emailVerified) {
        setPendingEmail(user.email || '');
        setProfile(null);
        setAuthScreen('verify-email');
        setAuthReady(true);
        return;
      }

      try {
        const userProfile = await ensureUserProfile(user);
        setProfile(userProfile);
        await loadUserCollections(user.uid);
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Could not load user profile.');
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, [demoMode, loadUserCollections]);

  const handleLogin = async (email: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      await cred.user.reload();
      if (!cred.user.emailVerified) {
        setPendingEmail(cred.user.email || email);
        setAuthScreen('verify-email');
        setAuthError(
          'Your email is not verified yet. Please check your inbox and verify before logging in.'
        );
        return;
      }
      const userProfile = await ensureUserProfile(cred.user);
      setProfile(userProfile);
      setCurrentView('home');
      await loadUserCollections(cred.user.uid);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!cred.user.emailVerified) {
        await sendEmailVerification(cred.user);
        setPendingEmail(cred.user.email || '');
        setAuthScreen('verify-email');
        return;
      }
      const userProfile = await ensureUserProfile(cred.user);
      setProfile(userProfile);
      setCurrentView('home');
      await loadUserCollections(cred.user.uid);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignup = async (fullName: string, email: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const cleanedName = sanitizeName(fullName);
      await updateProfile(cred.user, { displayName: cleanedName });
      await ensureUserProfile(cred.user, cleanedName);
      await sendEmailVerification(cred.user);
      setPendingEmail(email);
      setAuthScreen('verify-email');
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleForgotPassword = async (email: string) => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      await sendPasswordResetEmail(auth, email);
      setAuthNotice(`Password reset link sent to ${email}. Check your inbox.`);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) {
      setAuthError('Please log in with your email and password first so we can resend the link.');
      return;
    }
    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      await sendEmailVerification(auth.currentUser);
      setAuthNotice('A fresh verification link has been sent to your email.');
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCheckVerification = async () => {
    if (!auth.currentUser) {
      setAuthScreen('login');
      return;
    }
    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      await auth.currentUser.reload();
      if (auth.currentUser.emailVerified) {
        const userProfile = await ensureUserProfile(auth.currentUser);
        setProfile(userProfile);
        setCurrentView('home');
        await loadUserCollections(auth.currentUser.uid);
      } else {
        setAuthError(
          'Email verification is still pending. Please open the verification link in your inbox, then click Continue.'
        );
      }
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleConfirmLogout = async () => {
    setAuthLoading(true);
    try {
      if (demoMode) {
        setDemoMode(false);
        setProfile(null);
        setHistory([]);
        setSavedQuizzes([]);
        setLeaderboard([]);
      } else {
        await signOut(auth);
      }
      setActiveQuiz(null);
      setActiveResult(null);
      setCurrentView('home');
      setAuthScreen('login');
      setAuthError(null);
      setAuthNotice(null);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGenerateQuiz = async (
    topic: string,
    questionCount: QuestionCount,
    difficulty: Difficulty
  ) => {
    setGeneratingQuiz(true);
    setQuizGenError(null);
    try {
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, questionCount, difficulty }),
      });

      const payload = (await response.json()) as GeneratedQuiz & { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || 'Failed to generate quiz.');
      }

      setActiveQuiz(payload);
      setIsQuizSaved(false);
      setCurrentView('quiz-runner');
    } catch (err) {
      setQuizGenError(
        err instanceof Error ? err.message : 'Unable to generate quiz. Please try again.'
      );
    } finally {
      setGeneratingQuiz(false);
    }
  };

  const handleStartDailyChallenge = () => {
    setActiveQuiz(DAILY_CHALLENGE_QUIZ);
    setIsQuizSaved(false);
    setCurrentView('quiz-runner');
  };

  const handleSaveQuiz = async () => {
    if (!activeQuiz || !profile || isQuizSaved) return;
    setSavingQuiz(true);
    setAppBannerError(null);
    try {
      if (demoMode) {
        const newSaved: SavedQuizItem = {
          id: `demo_saved_${Date.now()}`,
          userId: profile.uid,
          topic: activeQuiz.topic,
          difficulty: activeQuiz.difficulty,
          questionCount: activeQuiz.questionCount,
          questions: activeQuiz.questions,
          createdAt: new Date().toISOString(),
        };
        setSavedQuizzes((prev) => [newSaved, ...prev]);
        setIsQuizSaved(true);
      } else {
        const saved = await saveQuizForLater(profile.uid, activeQuiz);
        setSavedQuizzes((prev) => [saved, ...prev]);
        setIsQuizSaved(true);
      }
    } catch (err) {
      setAppBannerError(err instanceof Error ? err.message : 'Could not save quiz.');
    } finally {
      setSavingQuiz(false);
    }
  };

  const handleSubmitQuiz = useCallback(
    async (answers: number[], elapsedSeconds: number) => {
      if (!activeQuiz || !profile) return;

      const calc = calculateQuizResult(
        activeQuiz.questions,
        answers,
        elapsedSeconds,
        activeQuiz.difficulty
      );

      const previousBestAccuracy = history.reduce(
        (max, item) => Math.max(max, item.percentage),
        0
      );

      if (demoMode) {
        const demoItem: QuizHistoryItem = {
          id: `demo_hist_${Date.now()}`,
          userId: profile.uid,
          topic: activeQuiz.topic,
          difficulty: activeQuiz.difficulty,
          questionCount: activeQuiz.questionCount,
          score: calc.score,
          correctCount: calc.correctCount,
          wrongCount: calc.wrongCount,
          percentage: calc.percentage,
          durationSeconds: calc.durationSeconds,
          questions: activeQuiz.questions,
          userAnswers: answers.map((a) => (typeof a === 'number' ? a : -1)),
          createdAt: new Date().toISOString(),
        };
        const nextScore = profile.totalScore + calc.score;
        const nextCount = profile.quizzesCompleted + 1;
        setProfile({ ...profile, totalScore: nextScore, quizzesCompleted: nextCount });
        setHistory((prev) => [demoItem, ...prev]);
        setLeaderboard((prev) => {
          const updated = prev.map((entry) =>
            entry.uid === profile.uid
              ? {
                  ...entry,
                  totalScore: nextScore,
                  quizzesCompleted: nextCount,
                  bestAccuracy: Math.max(entry.bestAccuracy, calc.percentage),
                }
              : entry
          );
          return [...updated].sort((a, b) => b.totalScore - a.totalScore);
        });
        setActiveResult(demoItem);
        setCurrentView('quiz-result');
        return;
      }

      try {
        const { historyItem, updatedProfile } = await recordQuizAttempt({
          profile,
          quiz: activeQuiz,
          userAnswers: answers,
          score: calc.score,
          correctCount: calc.correctCount,
          wrongCount: calc.wrongCount,
          percentage: calc.percentage,
          durationSeconds: calc.durationSeconds,
          previousBestAccuracy,
        });
        setProfile(updatedProfile);
        setHistory((prev) => [historyItem, ...prev]);
        setActiveResult(historyItem);
        setCurrentView('quiz-result');
        const refreshedLb = await fetchLeaderboard();
        setLeaderboard(refreshedLb);
      } catch (err) {
        setAppBannerError(err instanceof Error ? err.message : 'Failed to save quiz results.');
        // Still show the computed result so user doesn't lose their feedback
        setActiveResult({
          id: `local_${Date.now()}`,
          userId: profile.uid,
          topic: activeQuiz.topic,
          difficulty: activeQuiz.difficulty,
          questionCount: activeQuiz.questionCount,
          score: calc.score,
          correctCount: calc.correctCount,
          wrongCount: calc.wrongCount,
          percentage: calc.percentage,
          durationSeconds: calc.durationSeconds,
          questions: activeQuiz.questions,
          userAnswers: answers,
          createdAt: new Date().toISOString(),
        });
        setCurrentView('quiz-result');
      }
    },
    [activeQuiz, demoMode, history, profile]
  );

  const handleDeleteHistory = async (id: string) => {
    if (demoMode) {
      setHistory((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    try {
      await removeHistoryItem(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setAppBannerError(err instanceof Error ? err.message : 'Unable to delete history entry.');
    }
  };

  const handleRemoveSaved = async (id: string) => {
    if (demoMode) {
      setSavedQuizzes((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    try {
      await removeSavedQuiz(id);
      setSavedQuizzes((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setAppBannerError(err instanceof Error ? err.message : 'Unable to remove saved quiz.');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-600">Loading AI Quiz Assistant...</p>
        </div>
      </div>
    );
  }

  const isAuthenticated = Boolean(profile) && (demoMode || Boolean(firebaseUser?.emailVerified));

  if (!isAuthenticated || !profile) {
    return (
      <AuthViews
        screen={authScreen}
        pendingEmail={pendingEmail}
        loading={authLoading}
        error={authError}
        notice={authNotice}
        onNavigate={setAuthScreen}
        onLogin={handleLogin}
        onGoogleLogin={handleGoogleLogin}
        onSignup={handleSignup}
        onForgotPassword={handleForgotPassword}
        onResendVerification={handleResendVerification}
        onCheckVerification={handleCheckVerification}
        onClearMessages={() => {
          setAuthError(null);
          setAuthNotice(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar
        profile={profile}
        currentView={currentView}
        onNavigate={(view) => {
          setAppBannerError(null);
          setQuizGenError(null);
          setCurrentView(view);
        }}
        onRequestLogout={() => setCurrentView('logout-confirm')}
      />

      {appBannerError && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-center justify-between gap-4"
          >
            <span>{appBannerError}</span>
            <button
              type="button"
              onClick={() => setAppBannerError(null)}
              className="text-xs font-semibold text-rose-700 hover:underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
        {currentView === 'home' && (
          <HomeView
            profile={profile}
            recentHistory={history}
            savedCount={savedQuizzes.length}
            onSearchTopic={(topic) => {
              setSetupTopic(topic);
              setQuizGenError(null);
              setCurrentView('quiz-setup');
            }}
            onNavigate={(view) => setCurrentView(view)}
            onSelectTopic={(topic) => {
              setSetupTopic(topic);
              setQuizGenError(null);
              setCurrentView('quiz-setup');
            }}
            onStartDailyChallenge={handleStartDailyChallenge}
            onReviewHistoryItem={(item) => {
              setActiveResult(item);
              setCurrentView('quiz-result');
            }}
          />
        )}

        {currentView === 'quiz-setup' && (
          <QuizSetupView
            initialTopic={setupTopic}
            generating={generatingQuiz}
            error={quizGenError}
            onGenerate={handleGenerateQuiz}
            onBack={() => setCurrentView('home')}
          />
        )}

        {currentView === 'quiz-runner' && activeQuiz && (
          <QuizRunnerView
            key={activeQuiz.id}
            quiz={activeQuiz}
            isSaved={isQuizSaved}
            savingQuiz={savingQuiz}
            onSaveQuiz={handleSaveQuiz}
            onSubmitQuiz={handleSubmitQuiz}
            onExit={() => setCurrentView('home')}
          />
        )}

        {currentView === 'quiz-result' && activeResult && (
          <QuizResultView
            result={activeResult}
            onRetake={() => {
              setActiveQuiz({
                id: `retake_${Date.now()}`,
                topic: activeResult.topic,
                difficulty: activeResult.difficulty,
                questionCount: activeResult.questionCount,
                questions: activeResult.questions,
              });
              setIsQuizSaved(false);
              setCurrentView('quiz-runner');
            }}
            onNavigate={(view) => setCurrentView(view)}
          />
        )}

        {currentView === 'history' && (
          <HistoryView
            history={history}
            loading={dataLoading}
            onReview={(item) => {
              setActiveResult(item);
              setCurrentView('quiz-result');
            }}
            onDelete={handleDeleteHistory}
            onStartNew={() => {
              setSetupTopic('');
              setCurrentView('quiz-setup');
            }}
            onBack={() => setCurrentView('home')}
          />
        )}

        {currentView === 'saved' && (
          <SavedQuizzesView
            savedQuizzes={savedQuizzes}
            loading={dataLoading}
            onLaunchSaved={(item) => {
              setActiveQuiz({
                id: item.id,
                topic: item.topic,
                difficulty: item.difficulty,
                questionCount: item.questionCount,
                questions: item.questions,
              });
              setIsQuizSaved(true);
              setCurrentView('quiz-runner');
            }}
            onRemoveSaved={handleRemoveSaved}
            onStartNew={() => {
              setSetupTopic('');
              setCurrentView('quiz-setup');
            }}
            onBack={() => setCurrentView('home')}
          />
        )}

        {currentView === 'leaderboard' && (
          <LeaderboardView
            entries={leaderboard}
            currentUid={profile.uid}
            loading={dataLoading}
            onBack={() => setCurrentView('home')}
            onNavigate={(view) => setCurrentView(view)}
          />
        )}

        {currentView === 'logout-confirm' && (
          <LogoutConfirmView
            profile={profile}
            loading={authLoading}
            onConfirmLogout={handleConfirmLogout}
            onCancel={() => setCurrentView('home')}
          />
        )}

        {currentView === 'about' && (
          <InfoPageView mode="about" onBack={() => setCurrentView('home')} />
        )}

        {currentView === 'help' && (
          <InfoPageView mode="help" onBack={() => setCurrentView('home')} />
        )}
      </div>

      <Footer onNavigate={(view) => setCurrentView(view)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QuizAssistantShell />
    </ErrorBoundary>
  );
}
