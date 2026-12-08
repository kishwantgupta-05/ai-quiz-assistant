import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  MailCheck,
  RefreshCw,
  User as UserIcon,
} from 'lucide-react';
import type { AuthScreen } from '../types/quiz';
import { validateLoginForm, validateSignupForm, validateEmailFormat } from '../utils/quizLogic';

interface AuthViewsProps {
  screen: AuthScreen;
  pendingEmail: string;
  loading: boolean;
  error: string | null;
  notice: string | null;
  onNavigate: (screen: AuthScreen) => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onGoogleLogin: () => Promise<void>;
  onSignup: (fullName: string, email: string, password: string) => Promise<void>;
  onForgotPassword: (email: string) => Promise<void>;
  onResendVerification: () => Promise<void>;
  onCheckVerification: () => Promise<void>;
  onClearMessages: () => void;
}

export const AuthViews: React.FC<AuthViewsProps> = ({
  screen,
  pendingEmail,
  loading,
  error,
  notice,
  onNavigate,
  onLogin,
  onGoogleLogin,
  onSignup,
  onForgotPassword,
  onResendVerification,
  onCheckVerification,
  onClearMessages,
}) => {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPw, setShowSignupPw] = useState(false);

  const [resetEmail, setResetEmail] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const activeError = localError || error;

  const switchScreen = (next: AuthScreen) => {
    setLocalError(null);
    onClearMessages();
    onNavigate(next);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const check = validateLoginForm(loginEmail, loginPassword);
    if (!check.valid) {
      setLocalError(check.error || 'Please check your credentials.');
      return;
    }
    await onLogin(loginEmail.trim(), loginPassword);
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const check = validateSignupForm(fullName, signupEmail, signupPassword, confirmPassword);
    if (!check.valid) {
      setLocalError(check.error || 'Please review your signup details.');
      return;
    }
    await onSignup(fullName.trim(), signupEmail.trim(), signupPassword);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!validateEmailFormat(resetEmail)) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    await onForgotPassword(resetEmail.trim());
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Showcase Panel */}
      <div className="lg:w-1/2 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-2.5 text-slate-900 font-display font-bold text-xl tracking-tight">
            <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </span>
            <span>AI Quiz Assistant</span>
          </div>

          <div className="mt-10 lg:mt-16 max-w-lg">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
              Master any subject with tailored AI quizzes and instant review.
            </h1>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Generate 5 or 10 targeted questions across Easy, Medium, or Hard levels, track your
              10-minute timed sessions, save study sets, and climb the global leaderboard.
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
          <img
            src="/src/assets/images/hero_quiz_studio_1796759912460.jpg"
            alt="Editorial geometric illustration of books, science microscope, and mathematical formulas"
            referrerPolicy="no-referrer"
            className="w-full h-56 sm:h-72 object-cover"
          />
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          {activeError && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              {activeError}
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              {notice}
            </div>
          )}

          {screen === 'login' && (
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">Welcome back</h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Sign in with your verified account to continue learning.
              </p>

              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => switchScreen('forgot-password')}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline whitespace-nowrap shrink-0"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showLoginPw ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                      onClick={() => setShowLoginPw((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                    >
                      {showLoginPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{loading ? 'Signing in...' : 'Login'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs text-slate-500">or</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={onGoogleLogin}
                className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <p className="mt-6 text-center text-sm text-slate-600">
                New to AI Quiz Assistant?{' '}
                <button
                  type="button"
                  onClick={() => switchScreen('signup')}
                  className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline whitespace-nowrap"
                >
                  Create New Account
                </button>
              </p>
            </div>
          )}

          {screen === 'signup' && (
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">Create your account</h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Sign up and verify your email to unlock personalized quizzes and rankings.
              </p>

              <form onSubmit={handleSignupSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <label htmlFor="signup-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="signup-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="signup-email"
                      type="email"
                      autoComplete="email"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="signup-password"
                      type={showSignupPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      aria-label={showSignupPw ? 'Hide password' : 'Show password'}
                      onClick={() => setShowSignupPw((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                    >
                      {showSignupPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-confirm" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="signup-confirm"
                      type={showSignupPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-600">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchScreen('login')}
                  className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline whitespace-nowrap"
                >
                  Back to Login
                </button>
              </p>
            </div>
          )}

          {screen === 'verify-email' && (
            <div className="text-center">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5">
                <MailCheck className="w-7 h-7" />
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">Verify your email</h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                We have sent a verification link to your email, please check your inbox and verify.
              </p>
              {pendingEmail && (
                <p className="mt-2 text-sm font-semibold text-slate-900 break-all">
                  {pendingEmail}
                </p>
              )}

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={onCheckVerification}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{loading ? 'Checking...' : "I've Verified — Continue"}</span>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={onResendVerification}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Resend Verification Link</span>
                </button>

                <button
                  type="button"
                  onClick={() => switchScreen('login')}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Login</span>
                </button>
              </div>
            </div>
          )}

          {screen === 'forgot-password' && (
            <div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                <KeyRound className="w-6 h-6" />
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">Reset password</h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Enter your account email and we will send you a password reset link.
              </p>

              <form onSubmit={handleForgotSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <label htmlFor="reset-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{loading ? 'Sending...' : 'Send Reset Link'}</span>
                </button>
              </form>

              <button
                type="button"
                onClick={() => switchScreen('login')}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Login</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
