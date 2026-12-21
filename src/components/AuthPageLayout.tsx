import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { CloudOptimaLogo } from './CloudOptimaLogo';

const BACKDROP_IMAGE_URL = '/src/assets/images/cloudoptima_navy_backdrop_1797834519089.jpg';

interface AuthPageLayoutProps {
  headingId: string;
  children: React.ReactNode;
}

export function AuthPageLayout({ headingId, children }: AuthPageLayoutProps) {
  const [backdropFailed, setBackdropFailed] = useState(false);

  return (
    <div className="relative min-h-screen w-full bg-[#060B16] text-slate-50 flex flex-col justify-between overflow-x-clip">
      {/* Ambient navy & cobalt atmospheric backdrop */}
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_50%_0%,rgba(37,99,235,0.16),transparent_55%),radial-gradient(ellipse_at_85%_90%,rgba(30,64,175,0.14),transparent_55%)]"
        aria-hidden="true"
      />

      {!backdropFailed && (
        <img
          src={BACKDROP_IMAGE_URL}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.14] select-none pointer-events-none"
        />
      )}

      <div
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#060B16]/85 via-[#070D1B]/80 to-[#050A14]/95"
        aria-hidden="true"
      />

      {/* Brand header */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-7 pb-4 flex items-center justify-center sm:justify-start">
        <CloudOptimaLogo size="md" />
      </header>

      {/* Main centered card */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-8 sm:px-8">
        <div className="w-full max-w-[460px]">
          <section
            aria-labelledby={headingId}
            className="w-full rounded-2xl bg-[#0B1426]/95 border border-slate-800/90 p-7 sm:p-10 shadow-2xl shadow-black/45"
          >
            {children}
          </section>

          <p className="mt-6 flex items-center justify-center gap-2 text-[12.5px] text-slate-400 text-center">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-slate-500 shrink-0" />
            <span>Encrypted with TLS 1.3 · CloudOptima Account Recovery</span>
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full px-5 pb-6 pt-2 flex items-center justify-center gap-2.5 text-[12px] text-slate-500">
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
    </div>
  );
}
