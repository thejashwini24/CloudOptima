import React, { useState, useEffect, useRef } from 'react';
import {
  MailCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  RotateCw,
} from 'lucide-react';
import { AuthPageLayout } from './AuthPageLayout';

const RESEND_COOLDOWN_SECONDS = 10;

interface ResetConfirmationPageProps {
  email: string;
  onBackToLogin: () => void;
  onChangeEmail: () => void;
  onProceedToReset: () => void;
}

export function ResetConfirmationPage({
  email,
  onBackToLogin,
  onChangeEmail,
  onProceedToReset,
}: ResetConfirmationPageProps) {
  const [isResending, setIsResending] = useState(false);
  const [resendCount, setResendCount] = useState(0);
  const [resendMessage, setResendMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const intervalId = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [cooldown]);

  const handleResend = () => {
    if (isResending || cooldown > 0) return;
    setResendMessage('');
    setIsResending(true);

    timerRef.current = window.setTimeout(() => {
      setIsResending(false);
      setResendCount((prev) => prev + 1);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setResendMessage('A new password reset email has been sent to your inbox.');
    }, 600);
  };

  const displayEmail = email.trim() || 'your email address';

  return (
    <AuthPageLayout headingId="reset-confirmation-heading">
      <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 mb-6">
        <MailCheck aria-hidden="true" className="h-5 w-5" />
      </div>

      <h1
        id="reset-confirmation-heading"
        className="font-display text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight"
      >
        Password reset link sent
      </h1>
      <p className="mt-2.5 text-[14px] leading-relaxed text-slate-400">
        We have sent password recovery instructions to{' '}
        <span className="font-medium text-slate-100 break-all">{displayEmail}</span>. Follow the
        link in that message to choose a new password.
      </p>

      <div className="mt-5 rounded-xl bg-[#081020] border border-slate-800/80 p-4 text-[13px] leading-relaxed text-slate-300">
        <p>
          Preview mode: no external email service is connected. Use the button below to open the
          reset link and set a new password.
        </p>
      </div>

      {resendMessage && (
        <p
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center gap-2 text-[13px] text-emerald-400"
        >
          <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>
            {resendMessage}
            {resendCount > 1 ? ` (Sent ${resendCount + 1} times)` : ''}
          </span>
        </p>
      )}

      <div className="mt-6 space-y-3">
        <button
          type="button"
          onClick={onProceedToReset}
          className="w-full h-11 px-5 rounded-lg bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-[14px] font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors duration-150 shadow-sm shadow-blue-950/50 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1426]"
        >
          <span>Continue to Set New Password</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={handleResend}
          disabled={isResending || cooldown > 0}
          className="w-full h-11 px-5 rounded-lg bg-slate-900/80 hover:bg-slate-800/90 border border-slate-700/80 text-[13.5px] font-medium text-slate-200 inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
        >
          {isResending ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              <span>Resending email…</span>
            </>
          ) : cooldown > 0 ? (
            <>
              <RotateCw aria-hidden="true" className="h-4 w-4" />
              <span>Resend Reset Email ({cooldown}s)</span>
            </>
          ) : (
            <>
              <RotateCw aria-hidden="true" className="h-4 w-4" />
              <span>Resend Reset Email</span>
            </>
          )}
        </button>
      </div>

      <p className="mt-5 text-center text-[13px] text-slate-400">
        Entered the wrong address?{' '}
        <button
          type="button"
          onClick={onChangeEmail}
          className="font-medium text-blue-400 hover:text-blue-300 transition-colors cursor-pointer focus:outline-none focus-visible:underline rounded-sm"
        >
          Change email
        </button>
      </p>

      <div className="mt-6 pt-6 border-t border-slate-800/80 flex justify-center">
        <a
          href="#/login"
          onClick={(e) => {
            e.preventDefault();
            onBackToLogin();
          }}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-slate-300 hover:text-slate-100 transition-colors duration-150 whitespace-nowrap focus:outline-none focus-visible:underline rounded-sm"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Back to Login</span>
        </a>
      </div>
    </AuthPageLayout>
  );
}
