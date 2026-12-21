import React, { useState, useRef, useEffect } from 'react';
import {
  Lock,
  Eye,
  EyeOff,
  Check,
  Circle,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { AuthPageLayout } from './AuthPageLayout';

interface PasswordRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
}

const PASSWORD_RULES: PasswordRule[] = [
  { id: 'length', label: 'At least 8 characters long', test: (v) => v.length >= 8 },
  { id: 'upper', label: 'Contains an uppercase letter (A-Z)', test: (v) => /[A-Z]/.test(v) },
  { id: 'lower', label: 'Contains a lowercase letter (a-z)', test: (v) => /[a-z]/.test(v) },
  { id: 'number', label: 'Contains a number (0-9)', test: (v) => /[0-9]/.test(v) },
  {
    id: 'special',
    label: 'Contains a special character (!@#$%^&*)',
    test: (v) => /[^A-Za-z0-9]/.test(v),
  },
];

interface FieldErrors {
  password?: string;
  confirmPassword?: string;
}

interface ResetPasswordPageProps {
  email?: string;
  onBackToLogin: () => void;
  onResetComplete: (email?: string) => void;
}

export function ResetPasswordPage({
  email = '',
  onBackToLogin,
  onResetComplete,
}: ResetPasswordPageProps) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const newPasswordRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isSuccess) {
      newPasswordRef.current?.focus();
    }
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [isSuccess]);

  const handleKeyEvent = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof event.getModifierState === 'function') {
      setCapsLockActive(event.getModifierState('CapsLock'));
    }
  };

  const failedRules = PASSWORD_RULES.filter((rule) => !rule.test(newPassword));
  const passwordsMatch = confirmPassword.length > 0 && newPassword === confirmPassword;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors: FieldErrors = {};

    if (!newPassword) {
      nextErrors.password = 'Enter a new password.';
    } else if (failedRules.length > 0) {
      nextErrors.password = 'Your new password must meet all requirements below.';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your new password.';
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match. Re-enter the same password.';
    }

    if (nextErrors.password || nextErrors.confirmPassword) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    timerRef.current = window.setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 700);
  };

  if (isSuccess) {
    return (
      <AuthPageLayout headingId="reset-success-heading">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 mb-6">
          <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
        </div>

        <h1
          id="reset-success-heading"
          className="font-display text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight"
        >
          Password updated successfully
        </h1>
        <p className="mt-2.5 text-[14px] leading-relaxed text-slate-400">
          {email.trim() ? (
            <>
              The password for{' '}
              <span className="font-medium text-slate-100 break-all">{email.trim()}</span> has been
              reset. You can now sign in with your new credentials.
            </>
          ) : (
            'Your CloudOptima password has been reset. You can now sign in with your new credentials.'
          )}
        </p>

        <button
          type="button"
          onClick={() => onResetComplete(email.trim() || undefined)}
          className="mt-7 w-full h-11 px-5 rounded-lg bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-[14px] font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors duration-150 shadow-sm shadow-blue-950/50 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1426]"
        >
          <span>Sign in to CloudOptima</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </AuthPageLayout>
    );
  }

  return (
    <AuthPageLayout headingId="new-password-heading">
      <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 border border-blue-500/20 text-blue-400 mb-6">
        <ShieldCheck aria-hidden="true" className="h-5 w-5" />
      </div>

      <div className="mb-7">
        <h1
          id="new-password-heading"
          className="font-display text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight"
        >
          Set a new password
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-slate-400">
          {email.trim() ? (
            <>
              Choose a strong password for{' '}
              <span className="font-medium text-slate-200 break-all">{email.trim()}</span>.
            </>
          ) : (
            'Choose a strong, unique password to secure your CloudOptima account.'
          )}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* New Password */}
        <div>
          <label
            htmlFor="new-password"
            className="block text-[13px] font-medium text-slate-200 mb-2"
          >
            New password
          </label>
          <div className="relative">
            <Lock
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[17px] w-[17px] text-slate-500 pointer-events-none"
            />
            <input
              ref={newPasswordRef}
              id="new-password"
              name="newPassword"
              type={showNewPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (errors.password || errors.confirmPassword) {
                  setErrors((prev) => ({
                    password: undefined,
                    confirmPassword:
                      prev.confirmPassword && confirmPassword === e.target.value
                        ? undefined
                        : prev.confirmPassword,
                  }));
                }
              }}
              onKeyDown={handleKeyEvent}
              onKeyUp={handleKeyEvent}
              onBlur={() => setCapsLockActive(false)}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'new-password-error' : 'password-requirements'}
              className={`w-full h-11 pl-10 pr-11 rounded-lg bg-[#081020] text-[14px] text-slate-50 placeholder:text-slate-500 border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500 ${
                errors.password
                  ? 'border-rose-500/80 focus-visible:border-rose-400 focus-visible:ring-rose-500/40'
                  : 'border-slate-700/80 hover:border-slate-600'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowNewPassword((prev) => !prev)}
              aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
              aria-pressed={showNewPassword}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
            >
              {showNewPassword ? (
                <EyeOff aria-hidden="true" className="h-[17px] w-[17px]" />
              ) : (
                <Eye aria-hidden="true" className="h-[17px] w-[17px]" />
              )}
            </button>
          </div>
          {errors.password && (
            <p
              id="new-password-error"
              role="alert"
              className="mt-2 flex items-center gap-1.5 text-[12.5px] text-rose-400"
            >
              <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>{errors.password}</span>
            </p>
          )}
          {!errors.password && capsLockActive && (
            <p className="mt-2 text-[12.5px] text-amber-300/90">Caps Lock is turned on.</p>
          )}
        </div>

        {/* Live Password Requirements */}
        <div
          id="password-requirements"
          className="rounded-xl bg-[#081020] border border-slate-800/80 p-3.5"
        >
          <p className="text-[12px] font-medium text-slate-300 mb-2.5">Password requirements</p>
          <ul className="space-y-1.5">
            {PASSWORD_RULES.map((rule) => {
              const met = rule.test(newPassword);
              return (
                <li
                  key={rule.id}
                  className={`flex items-center gap-2 text-[12.5px] transition-colors duration-150 ${
                    met ? 'text-emerald-400' : 'text-slate-400'
                  }`}
                >
                  {met ? (
                    <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Circle aria-hidden="true" className="h-3 w-3 shrink-0 text-slate-600" />
                  )}
                  <span>{rule.label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Confirm Password */}
        <div>
          <label
            htmlFor="confirm-password"
            className="block text-[13px] font-medium text-slate-200 mb-2"
          >
            Confirm password
          </label>
          <div className="relative">
            <Lock
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[17px] w-[17px] text-slate-500 pointer-events-none"
            />
            <input
              id="confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (errors.confirmPassword) {
                  setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }
              }}
              onKeyDown={handleKeyEvent}
              onKeyUp={handleKeyEvent}
              onBlur={() => setCapsLockActive(false)}
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
              className={`w-full h-11 pl-10 pr-11 rounded-lg bg-[#081020] text-[14px] text-slate-50 placeholder:text-slate-500 border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500 ${
                errors.confirmPassword
                  ? 'border-rose-500/80 focus-visible:border-rose-400 focus-visible:ring-rose-500/40'
                  : passwordsMatch
                    ? 'border-emerald-500/60'
                    : 'border-slate-700/80 hover:border-slate-600'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              aria-pressed={showConfirmPassword}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
            >
              {showConfirmPassword ? (
                <EyeOff aria-hidden="true" className="h-[17px] w-[17px]" />
              ) : (
                <Eye aria-hidden="true" className="h-[17px] w-[17px]" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p
              id="confirm-password-error"
              role="alert"
              className="mt-2 flex items-center gap-1.5 text-[12.5px] text-rose-400"
            >
              <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>{errors.confirmPassword}</span>
            </p>
          )}
          {!errors.confirmPassword && passwordsMatch && (
            <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-emerald-400">
              <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>Passwords match.</span>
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
              <span>Updating password…</span>
            </>
          ) : (
            <span>Reset Password</span>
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
