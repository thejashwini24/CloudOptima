import React, { useState, useRef, useEffect } from 'react';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CloudOptimaLogo } from './CloudOptimaLogo';

const BACKDROP_IMAGE_URL = '/src/assets/images/cloudoptima_navy_backdrop_1797834519089.jpg';

type AuthView = 'login' | 'forgot' | 'reset_sent' | 'signed_in';

interface FieldErrors {
  email?: string;
  password?: string;
  form?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const PLATFORM_PILLARS = [
  {
    title: 'Multi-Account Visibility',
    description: 'Monitor EC2, EKS, RDS, and S3 spend across AWS organizations.',
  },
  {
    title: 'Automated Rightsizing',
    description: 'Surface underutilized compute and unattached storage continuously.',
  },
  {
    title: 'Commitment Coverage',
    description: 'Track Savings Plans and Reserved Instance utilization in one view.',
  },
] as const;

interface LoginPageProps {
  onLoginSuccess?: (email: string, rememberDevice: boolean) => void;
  onForgotPassword?: (currentEmail: string) => void;
  initialEmail?: string;
  noticeMessage?: string;
  onDismissNotice?: () => void;
}

export function LoginPage({
  onLoginSuccess,
  onForgotPassword,
  initialEmail = '',
  noticeMessage = '',
  onDismissNotice,
}: LoginPageProps = {}) {
  const [view, setView] = useState<AuthView>('login');
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [rememberDevice, setRememberDevice] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [resendMessage, setResendMessage] = useState('');

  const emailInputRef = useRef<HTMLInputElement>(null);
  const resetEmailInputRef = useRef<HTMLInputElement>(null);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (initialEmail) {
      setEmail(initialEmail);
    }
  }, [initialEmail]);

  useEffect(() => {
    if (view === 'forgot') {
      resetEmailInputRef.current?.focus();
    } else if (view === 'login') {
      emailInputRef.current?.focus();
    }
  }, [view]);

  const validateEmail = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed) {
      return 'Enter your work email address.';
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      return 'Enter a valid email address (for example, name@company.com).';
    }
    return undefined;
  };

  const handlePasswordKeyEvent = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof event.getModifierState === 'function') {
      setCapsLockActive(event.getModifierState('CapsLock'));
    }
  };

  const handleLoginSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const emailError = validateEmail(email);
    const passwordError = !password
      ? 'Enter your password.'
      : password.length < 6
        ? 'Password must be at least 6 characters.'
        : undefined;

    if (emailError || passwordError) {
      setErrors({ email: emailError, password: passwordError });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    submitTimerRef.current = window.setTimeout(() => {
      setIsSubmitting(false);
      if (onLoginSuccess) {
        onLoginSuccess(email.trim(), rememberDevice);
      } else {
        setView('signed_in');
      }
    }, 850);
  };

  const handleForgotSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const emailError = validateEmail(email);
    if (emailError) {
      setErrors({ email: emailError });
      return;
    }

    setErrors({});
    setResendMessage('');
    setIsSubmitting(true);

    submitTimerRef.current = window.setTimeout(() => {
      setIsSubmitting(false);
      setView('reset_sent');
    }, 750);
  };

  const handleResendReset = () => {
    if (isSubmitting) return;
    setResendMessage('');
    setIsSubmitting(true);

    submitTimerRef.current = window.setTimeout(() => {
      setIsSubmitting(false);
      setResendMessage('A new reset link has been sent to your inbox.');
    }, 600);
  };

  const switchToView = (nextView: AuthView) => {
    setErrors({});
    setResendMessage('');
    setShowPassword(false);
    setCapsLockActive(false);
    setView(nextView);
  };

  return (
    <div className="min-h-screen w-full bg-[#060B16] text-slate-50 grid grid-cols-1 lg:grid-cols-[1.12fr_0.88fr] overflow-x-clip">
      {/* Left Architectural Brand Showcase */}
      <aside className="relative hidden lg:flex flex-col justify-between p-12 xl:p-16 overflow-hidden border-r border-slate-800/70 bg-[#050A14]">
        {/* Generated backdrop with CSS gradient fallback */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_65%_42%,rgba(30,64,175,0.28),transparent_62%),radial-gradient(ellipse_at_20%_80%,rgba(29,78,216,0.16),transparent_55%)]"
          aria-hidden="true"
        />

        {!backdropFailed && (
          <img
            src={BACKDROP_IMAGE_URL}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-85 select-none pointer-events-none"
          />
        )}

        {/* Measured contrast scrim preserving unobstructed center artwork */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#050A14]/90 via-[#050A14]/30 to-[#050A14]/95 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#050A14]/70 via-transparent to-[#050A14]/75 pointer-events-none"
          aria-hidden="true"
        />

        {/* Top Brand Mark */}
        <header className="relative z-10 flex items-center">
          <CloudOptimaLogo size="md" />
        </header>

        {/* Bottom Editorial Value Proposition */}
        <div className="relative z-10 max-w-xl">
          <h1 className="font-display text-[clamp(2rem,3vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-slate-50 [text-wrap:balance]">
            Precision cost and performance control for AWS.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-300/90 max-w-[52ch]">
            Unify cloud spend monitoring, workload rightsizing, and capacity governance across every
            production account and AWS region.
          </p>

          <dl className="mt-9 pt-7 border-t border-slate-700/50 grid grid-cols-3 gap-6">
            {PLATFORM_PILLARS.map((pillar) => (
              <div key={pillar.title}>
                <dt className="text-[13px] font-medium text-slate-100 leading-snug">
                  {pillar.title}
                </dt>
                <dd className="mt-1.5 text-[12px] leading-relaxed text-slate-400">
                  {pillar.description}
                </dd>
              </div>
            ))}
          </dl>

          <footer className="mt-10 flex items-center gap-2.5 text-[12px] text-slate-400/90">
            <span>© 2026 CloudOptima</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>SOC 2 Type II</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>ISO 27001</span>
          </footer>
        </div>
      </aside>

      {/* Right Authentication Panel */}
      <main className="relative flex flex-col justify-between min-h-screen px-5 py-8 sm:px-10 sm:py-12 lg:px-12 xl:px-16 bg-[#070D1B]">
        {/* Restrained ambient cobalt depth */}
        <div
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.12),transparent_52%),radial-gradient(ellipse_at_bottom_left,rgba(15,23,42,0.7),transparent_60%)]"
          aria-hidden="true"
        />

        {/* Mobile / Tablet Brand Header */}
        <header className="relative z-10 flex items-center justify-center lg:hidden pt-2 pb-6">
          <CloudOptimaLogo size="md" />
        </header>

        {/* Centered Single-Elevation Form Container */}
        <div className="relative z-10 w-full max-w-[440px] mx-auto my-auto">
          <section
            aria-labelledby="auth-heading"
            className="w-full rounded-2xl bg-[#0B1426]/95 border border-slate-800/90 p-7 sm:p-10 shadow-2xl shadow-black/45"
          >
            {view === 'login' && (
              <div>
                <div className="mb-8">
                  <h2
                    id="auth-heading"
                    className="font-display text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight"
                  >
                    Sign in to CloudOptima
                  </h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-400">
                    Enter your credentials to access your AWS monitoring workspace.
                  </p>
                </div>

                {noticeMessage && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mb-5 flex items-start justify-between gap-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-3 text-[13px] leading-snug text-emerald-300"
                  >
                    <div className="flex items-start gap-2">
                      <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                      <span>{noticeMessage}</span>
                    </div>
                    {onDismissNotice && (
                      <button
                        type="button"
                        onClick={onDismissNotice}
                        aria-label="Dismiss message"
                        className="text-emerald-400/80 hover:text-emerald-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 rounded"
                      >
                        <X aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} noValidate className="space-y-5">
                  {/* Email Field */}
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-[13px] font-medium text-slate-200 mb-2"
                    >
                      Work email
                    </label>
                    <div className="relative">
                      <Mail
                        aria-hidden="true"
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[17px] w-[17px] text-slate-500 pointer-events-none"
                      />
                      <input
                        ref={emailInputRef}
                        id="login-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) {
                            setErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'login-email-error' : undefined}
                        className={`w-full h-11 pl-10 pr-4 rounded-lg bg-[#081020] text-[14px] text-slate-50 placeholder:text-slate-500 border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500 ${
                          errors.email
                            ? 'border-rose-500/80 focus-visible:border-rose-400 focus-visible:ring-rose-500/40'
                            : 'border-slate-700/80 hover:border-slate-600'
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p
                        id="login-email-error"
                        role="alert"
                        className="mt-2 flex items-center gap-1.5 text-[12.5px] text-rose-400"
                      >
                        <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  {/* Password Field */}
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <label
                        htmlFor="login-password"
                        className="block text-[13px] font-medium text-slate-200"
                      >
                        Password
                      </label>
                      <a
                        href="#/forgot-password"
                        onClick={(e) => {
                          e.preventDefault();
                          if (onForgotPassword) {
                            onForgotPassword(email.trim());
                          } else {
                            switchToView('forgot');
                          }
                        }}
                        className="text-[13px] font-medium text-blue-400 hover:text-blue-300 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:underline rounded-sm"
                      >
                        Forgot password?
                      </a>
                    </div>
                    <div className="relative">
                      <Lock
                        aria-hidden="true"
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[17px] w-[17px] text-slate-500 pointer-events-none"
                      />
                      <input
                        id="login-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (errors.password) {
                            setErrors((prev) => ({ ...prev, password: undefined }));
                          }
                        }}
                        onKeyUp={handlePasswordKeyEvent}
                        onKeyDown={handlePasswordKeyEvent}
                        onBlur={() => setCapsLockActive(false)}
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={
                          errors.password
                            ? 'login-password-error'
                            : capsLockActive
                              ? 'login-capslock-hint'
                              : undefined
                        }
                        className={`w-full h-11 pl-10 pr-11 rounded-lg bg-[#081020] text-[14px] text-slate-50 placeholder:text-slate-500 border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500 ${
                          errors.password
                            ? 'border-rose-500/80 focus-visible:border-rose-400 focus-visible:ring-rose-500/40'
                            : 'border-slate-700/80 hover:border-slate-600'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
                      >
                        {showPassword ? (
                          <EyeOff aria-hidden="true" className="h-[17px] w-[17px]" />
                        ) : (
                          <Eye aria-hidden="true" className="h-[17px] w-[17px]" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p
                        id="login-password-error"
                        role="alert"
                        className="mt-2 flex items-center gap-1.5 text-[12.5px] text-rose-400"
                      >
                        <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.password}</span>
                      </p>
                    )}
                    {!errors.password && capsLockActive && (
                      <p
                        id="login-capslock-hint"
                        className="mt-2 text-[12.5px] text-amber-300/90"
                      >
                        Caps Lock is turned on.
                      </p>
                    )}
                  </div>

                  {/* Remember Device Checkbox */}
                  <div className="pt-0.5">
                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none group">
                      <input
                        type="checkbox"
                        checked={rememberDevice}
                        onChange={(e) => setRememberDevice(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-600 bg-[#081020] accent-blue-600 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1426]"
                      />
                      <span className="text-[13px] text-slate-300 group-hover:text-slate-100 transition-colors duration-150">
                        Keep me signed in on this device
                      </span>
                    </label>
                  </div>

                  {/* Primary Login Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-2 w-full h-11 px-5 rounded-lg bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:bg-blue-600/70 disabled:cursor-not-allowed text-[14px] font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors duration-150 shadow-sm shadow-blue-950/50 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1426]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                        <span>Signing in…</span>
                      </>
                    ) : (
                      <>
                        <span>Sign in</span>
                        <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {view === 'forgot' && (
              <div>
                <button
                  type="button"
                  onClick={() => switchToView('login')}
                  className="mb-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-400 hover:text-slate-200 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:underline rounded-sm whitespace-nowrap"
                >
                  <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                  <span>Back to sign in</span>
                </button>

                <div className="mb-7">
                  <h2
                    id="auth-heading"
                    className="font-display text-[24px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight"
                  >
                    Reset your password
                  </h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-400">
                    Enter the email linked to your CloudOptima account and we will send recovery
                    instructions.
                  </p>
                </div>

                <form onSubmit={handleForgotSubmit} noValidate className="space-y-5">
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="block text-[13px] font-medium text-slate-200 mb-2"
                    >
                      Work email
                    </label>
                    <div className="relative">
                      <Mail
                        aria-hidden="true"
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[17px] w-[17px] text-slate-500 pointer-events-none"
                      />
                      <input
                        ref={resetEmailInputRef}
                        id="reset-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) {
                            setErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'reset-email-error' : undefined}
                        className={`w-full h-11 pl-10 pr-4 rounded-lg bg-[#081020] text-[14px] text-slate-50 placeholder:text-slate-500 border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500 ${
                          errors.email
                            ? 'border-rose-500/80 focus-visible:border-rose-400 focus-visible:ring-rose-500/40'
                            : 'border-slate-700/80 hover:border-slate-600'
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p
                        id="reset-email-error"
                        role="alert"
                        className="mt-2 flex items-center gap-1.5 text-[12.5px] text-rose-400"
                      >
                        <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-11 px-5 rounded-lg bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:bg-blue-600/70 disabled:cursor-not-allowed text-[14px] font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1426]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                        <span>Sending link…</span>
                      </>
                    ) : (
                      <span>Send reset link</span>
                    )}
                  </button>
                </form>
              </div>
            )}

            {view === 'reset_sent' && (
              <div className="py-2">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400 mb-5">
                  <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
                </div>

                <h2
                  id="auth-heading"
                  className="font-display text-[24px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight"
                >
                  Check your inbox
                </h2>
                <p className="mt-2.5 text-[14px] leading-relaxed text-slate-400">
                  If an account exists for{' '}
                  <span className="text-slate-100 font-medium break-all">{email.trim()}</span>, we
                  have sent instructions to reset your password.
                </p>

                {resendMessage && (
                  <p className="mt-4 text-[13px] text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span>{resendMessage}</span>
                  </p>
                )}

                <div className="mt-7 space-y-3">
                  <button
                    type="button"
                    onClick={() => switchToView('login')}
                    className="w-full h-11 px-5 rounded-lg bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-[14px] font-semibold text-white inline-flex items-center justify-center transition-colors duration-150 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1426]"
                  >
                    Return to sign in
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleResendReset}
                    className="w-full h-10 px-4 rounded-lg text-[13px] font-medium text-slate-300 hover:text-slate-50 hover:bg-slate-800/60 transition-colors duration-150 inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
                  >
                    {isSubmitting && <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />}
                    <span>Resend reset email</span>
                  </button>
                </div>
              </div>
            )}

            {view === 'signed_in' && (
              <div className="py-2">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 mb-5">
                  <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
                </div>

                <h2
                  id="auth-heading"
                  className="font-display text-[24px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight"
                >
                  Credentials verified
                </h2>
                <p className="mt-2.5 text-[14px] leading-relaxed text-slate-400">
                  Signed in as{' '}
                  <span className="text-slate-100 font-medium break-all">{email.trim()}</span>.
                  {rememberDevice ? ' This device will stay signed in.' : ''}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setPassword('');
                    switchToView('login');
                  }}
                  className="mt-7 w-full h-11 px-5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[14px] font-medium text-slate-100 border border-slate-700/80 inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
                >
                  <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                  <span>Back to sign in</span>
                </button>
              </div>
            )}
          </section>

          {/* Subtle Unboxed Security Note */}
          <p className="mt-6 flex items-center justify-center gap-2 text-[12.5px] text-slate-400 text-center">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-slate-500 shrink-0" />
            <span>Encrypted with TLS 1.3 · AWS IAM Read-Only Ready</span>
          </p>
        </div>

        {/* Mobile Footer */}
        <footer className="relative z-10 mt-8 pt-4 flex items-center justify-center gap-2.5 text-[12px] text-slate-500 lg:hidden">
          <span>© 2026 CloudOptima</span>
          <span aria-hidden="true" className="text-slate-700">
            ·
          </span>
          <span>SOC 2 Type II</span>
          <span aria-hidden="true" className="text-slate-700">
            ·
          </span>
          <span>ISO 27001</span>
        </footer>

        {/* Desktop Quiet Balance Spacer */}
        <div className="hidden lg:block" aria-hidden="true" />
      </main>
    </div>
  );
}
