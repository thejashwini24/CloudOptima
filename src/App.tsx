/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { LoginPage } from './components/LoginPage';
import { ForgotPasswordPage } from './components/ForgotPasswordPage';
import { ResetConfirmationPage } from './components/ResetConfirmationPage';
import { ResetPasswordPage } from './components/ResetPasswordPage';
import { DashboardShell } from './components/DashboardShell';

const REMEMBERED_EMAIL_KEY = 'cloudoptima_last_email';

type AuthPage = 'login' | 'forgot-password' | 'reset-confirmation' | 'reset-password';

interface UserSession {
  email: string;
  rememberDevice: boolean;
}

const AUTH_HASH_MAP: Record<AuthPage, string> = {
  login: '#/login',
  'forgot-password': '#/forgot-password',
  'reset-confirmation': '#/reset-confirmation',
  'reset-password': '#/reset-password',
};

const AUTH_TITLE_MAP: Record<AuthPage, string> = {
  login: 'Sign in · CloudOptima',
  'forgot-password': 'Forgot Password · CloudOptima',
  'reset-confirmation': 'Reset Link Sent · CloudOptima',
  'reset-password': 'Set New Password · CloudOptima',
};

function readAuthPageFromHash(): AuthPage {
  const hash = window.location.hash.toLowerCase();
  if (hash === '#/forgot-password' || hash === '#forgot-password') {
    return 'forgot-password';
  }
  if (hash === '#/reset-confirmation' || hash === '#reset-confirmation') {
    return 'reset-confirmation';
  }
  if (hash === '#/reset-password' || hash === '#reset-password') {
    return 'reset-password';
  }
  return 'login';
}

export default function App() {
  const [lastEmail, setLastEmail] = useState<string>(() => {
    try {
      return window.localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [session, setSession] = useState<UserSession | null>(null);
  const [authPage, setAuthPage] = useState<AuthPage>(() => {
    const initial = readAuthPageFromHash();
    return initial === 'reset-confirmation' ? 'forgot-password' : initial;
  });
  const [resetEmail, setResetEmail] = useState<string>('');
  const [loginNotice, setLoginNotice] = useState<string>('');

  const navigateToAuthPage = useCallback((page: AuthPage) => {
    setAuthPage(page);
    const targetHash = AUTH_HASH_MAP[page];
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      if (session) return;
      const next = readAuthPageFromHash();
      if (next === 'reset-confirmation' && !resetEmail) {
        navigateToAuthPage('forgot-password');
        return;
      }
      setAuthPage(next);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [session, resetEmail, navigateToAuthPage]);

  useEffect(() => {
    document.title = session ? 'Dashboard · CloudOptima' : AUTH_TITLE_MAP[authPage];
  }, [session, authPage]);

  const handleLoginSuccess = (email: string, rememberDevice: boolean) => {
    setLastEmail(email);
    setLoginNotice('');
    try {
      if (rememberDevice) {
        window.localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
      } else {
        window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
    setSession({ email, rememberDevice });
  };

  const handleSignOut = () => {
    setSession(null);
    setLoginNotice('');
    navigateToAuthPage('login');
  };

  const handleOpenForgotPassword = (currentEmail: string) => {
    setLoginNotice('');
    setResetEmail(currentEmail || lastEmail);
    navigateToAuthPage('forgot-password');
  };

  const handleResetLinkSent = (email: string) => {
    setResetEmail(email);
    navigateToAuthPage('reset-confirmation');
  };

  const handleProceedToResetPassword = () => {
    navigateToAuthPage('reset-password');
  };

  const handleBackToLogin = () => {
    navigateToAuthPage('login');
  };

  const handleResetComplete = (updatedEmail?: string) => {
    if (updatedEmail) {
      setLastEmail(updatedEmail);
      setResetEmail(updatedEmail);
    }
    setLoginNotice('Your password has been reset. Sign in with your new password.');
    navigateToAuthPage('login');
  };

  if (session) {
    return <DashboardShell userEmail={session.email} onSignOut={handleSignOut} />;
  }

  if (authPage === 'forgot-password') {
    return (
      <ForgotPasswordPage
        initialEmail={resetEmail || lastEmail}
        onBackToLogin={handleBackToLogin}
        onResetLinkSent={handleResetLinkSent}
      />
    );
  }

  if (authPage === 'reset-confirmation') {
    return (
      <ResetConfirmationPage
        email={resetEmail || lastEmail}
        onBackToLogin={handleBackToLogin}
        onChangeEmail={() => navigateToAuthPage('forgot-password')}
        onProceedToReset={handleProceedToResetPassword}
      />
    );
  }

  if (authPage === 'reset-password') {
    return (
      <ResetPasswordPage
        email={resetEmail || lastEmail}
        onBackToLogin={handleBackToLogin}
        onResetComplete={handleResetComplete}
      />
    );
  }

  return (
    <LoginPage
      initialEmail={resetEmail || lastEmail}
      onLoginSuccess={handleLoginSuccess}
      onForgotPassword={handleOpenForgotPassword}
      noticeMessage={loginNotice}
      onDismissNotice={() => setLoginNotice('')}
    />
  );
}
