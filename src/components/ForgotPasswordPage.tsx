import React, { useState, useRef, useEffect } from 'react';
import { Mail, ArrowLeft, AlertCircle, Loader2, KeyRound } from 'lucide-react';
import { AuthPageLayout } from './AuthPageLayout';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface ForgotPasswordPageProps {
  initialEmail?: string;
  onBackToLogin: () => void;
  onResetLinkSent: (email: string) => void;
}

export function ForgotPasswordPage({
  initialEmail = '',
  onBackToLogin,
  onResetLinkSent,
}: ForgotPasswordPageProps) {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailInputRef = useRef<HTMLInputElement>(null);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    emailInputRef.current?.focus();
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmed = email.trim();
    if (!trimmed) {
      setError('Enter your work email address.');
      emailInputRef.current?.focus();
      return;
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('Enter a valid email address (for example, name@company.com).');
      emailInputRef.current?.focus();
      return;
    }

    setError(undefined);
    setIsSubmitting(true);

    submitTimerRef.current = window.setTimeout(() => {
      setIsSubmitting(false);
      onResetLinkSent(trimmed);
    }, 650);
  };

  return (
    <AuthPageLayout headingId="forgot-password-heading">
      <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 border border-blue-500/20 text-blue-400 mb-6">
        <KeyRound aria-hidden="true" className="h-5 w-5" />
      </div>

      <div className="mb-7">
        <h1
          id="forgot-password-heading"
          className="font-display text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight"
        >
          Forgot your password?
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-slate-400">
          Enter the email address associated with your CloudOptima account and we will send you a
          password reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="forgot-email"
            className="block text-[13px] font-medium text-slate-200 mb-2"
          >
            Email address
          </label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[17px] w-[17px] text-slate-500 pointer-events-none"
            />
            <input
              ref={emailInputRef}
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(undefined);
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'forgot-email-error' : undefined}
              className={`w-full h-11 pl-10 pr-4 rounded-lg bg-[#081020] text-[14px] text-slate-50 placeholder:text-slate-500 border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500 ${
                error
                  ? 'border-rose-500/80 focus-visible:border-rose-400 focus-visible:ring-rose-500/40'
                  : 'border-slate-700/80 hover:border-slate-600'
              }`}
            />
          </div>
          {error && (
            <p
              id="forgot-email-error"
              role="alert"
              className="mt-2 flex items-center gap-1.5 text-[12.5px] text-rose-400"
            >
              <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 px-5 rounded-lg bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:bg-blue-600/70 disabled:cursor-not-allowed text-[14px] font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors duration-150 shadow-sm shadow-blue-950/50 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1426]"
        >
          {isSubmitting ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              <span>Sending reset link…</span>
            </>
          ) : (
            <span>Send Reset Link</span>
          )}
        </button>
      </form>

      <div className="mt-7 pt-6 border-t border-slate-800/80 flex justify-center">
        <a
          href="#/login"
          onClick={(e) => {
            e.preventDefault();
            onBackToLogin();
          }}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-blue-400 hover:text-blue-300 transition-colors duration-150 whitespace-nowrap focus:outline-none focus-visible:underline rounded-sm"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Back to Login</span>
        </a>
      </div>
    </AuthPageLayout>
  );
}
