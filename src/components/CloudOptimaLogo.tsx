interface CloudOptimaLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: { icon: 28, text: 'text-[17px]' },
  md: { icon: 34, text: 'text-[20px]' },
  lg: { icon: 40, text: 'text-[23px]' },
} as const;

export function CloudOptimaLogo({ className = '', size = 'md' }: CloudOptimaLogoProps) {
  const { icon, text } = SIZE_MAP[size];

  return (
    <div className={`inline-flex items-center gap-3 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="co-bg" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0F2963" />
          </linearGradient>
          <linearGradient id="co-cloud" x1="8" y1="12" x2="32" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#BFDBFE" />
          </linearGradient>
          <linearGradient id="co-stroke" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        <rect width="40" height="40" rx="10" fill="url(#co-bg)" />
        <rect
          x="0.75"
          y="0.75"
          width="38.5"
          height="38.5"
          rx="9.25"
          stroke="url(#co-stroke)"
          strokeWidth="1.25"
        />

        {/* Stylized cloud silhouette */}
        <path
          d="M12.75 27.5H27.4C30.05 27.5 32.2 25.43 32.2 22.87C32.2 20.52 30.39 18.58 28.05 18.29C27.51 14.73 24.36 12 20.55 12C17.07 12 14.13 14.27 13.19 17.39C10.17 17.63 7.8 20.08 7.8 23.09C7.8 25.53 10.02 27.5 12.75 27.5Z"
          fill="url(#co-cloud)"
          fillOpacity="0.96"
        />

        {/* Optimization upward chevron cut */}
        <path
          d="M15.4 22.6L19.45 18.55L22.05 21.15L25.6 17.6M25.6 17.6H22.8M25.6 17.6V20.4"
          stroke="#1E40AF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span className={`font-display font-semibold tracking-[-0.025em] leading-none text-slate-50 ${text}`}>
        Cloud<span className="text-blue-400">Optima</span>
      </span>
    </div>
  );
}
