import React from 'react';

interface FirdawsLogoProps {
  className?: string;
  variant?: 'full' | 'emblem' | 'horizontal' | 'badge';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  lightMode?: boolean;
}

export const FirdawsLogo: React.FC<FirdawsLogoProps> = ({
  className = '',
  variant = 'horizontal',
  size = 'md',
  lightMode = false,
}) => {
  const sizeClasses = {
    sm: 'h-8',
    md: 'h-12',
    lg: 'h-16',
    xl: 'h-24 sm:h-28',
  }[size];

  // Emblem Vector replicating the uploaded fff.jpeg branding
  const Emblem = () => (
    <svg
      viewBox="0 0 200 200"
      className="w-full h-full drop-shadow-md overflow-visible"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Emerald Gradients */}
        <linearGradient id="emeraldHandGrad" x1="20" y1="180" x2="180" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#033526" />
          <stop offset="50%" stopColor="#064e3b" />
          <stop offset="100%" stopColor="#0d6a52" />
        </linearGradient>

        {/* Golden Sun & Dome Gradients */}
        <linearGradient id="goldArchGrad" x1="40" y1="30" x2="160" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f3d07a" />
          <stop offset="50%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#b68e27" />
        </linearGradient>

        <linearGradient id="goldHeartGrad" x1="85" y1="95" x2="115" y2="125" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffd875" />
          <stop offset="100%" stopColor="#c59827" />
        </linearGradient>
      </defs>

      {/* Outer Golden Crescent Arch */}
      <path
        d="M 100 15 C 145 15, 185 55, 185 100 C 185 130, 168 158, 142 172 C 146 160, 148 147, 148 135 C 148 100, 128 70, 95 62 C 90 40, 95 24, 100 15 Z"
        fill="url(#goldArchGrad)"
        opacity="0.9"
      />

      {/* Minaret Crescent & Star at Apex */}
      <g transform="translate(100, 26) scale(0.65)">
        <path
          d="M -3 -12 C 5 -12, 12 -5, 12 3 C 12 11, 5 18, -3 18 C 3 14, 5 8, 5 3 C 5 -2, 3 -8, -3 -12 Z"
          fill="#d4af37"
        />
        <circle cx="2" cy="3" r="2.5" fill="#f3d07a" />
      </g>

      {/* Islamic Arch / Dome Golden Peak */}
      <path
        d="M 100 38 C 108 52, 128 72, 138 95 C 132 92, 122 88, 114 90 C 106 72, 94 72, 86 90 C 78 88, 68 92, 62 95 C 72 72, 92 52, 100 38 Z"
        fill="url(#goldArchGrad)"
      />

      {/* Left Human Figure Head & Body (Emerald) */}
      <circle cx="73" cy="94" r="9" fill="#064e3b" />
      <path
        d="M 64 108 C 64 104, 76 104, 82 112 C 84 122, 70 138, 60 144 C 54 135, 58 120, 64 108 Z"
        fill="#064e3b"
      />

      {/* Right Human Figure Head & Body (Emerald) */}
      <circle cx="127" cy="94" r="9" fill="#064e3b" />
      <path
        d="M 136 108 C 136 104, 124 104, 118 112 C 116 122, 130 138, 140 144 C 146 135, 142 120, 136 108 Z"
        fill="#064e3b"
      />

      {/* Golden Heart in the center between the figures */}
      <path
        d="M 100 126 C 100 126, 84 114, 84 103 C 84 96, 90 91, 96 92 C 99 93, 100 96, 100 96 C 100 96, 101 93, 104 92 C 110 91, 116 96, 116 103 C 116 114, 100 126, 100 126 Z"
        fill="url(#goldHeartGrad)"
        filter="drop-shadow(0 2px 4px rgba(0,0,0,0.15))"
      />

      {/* Supportive Gentle Emerald Palm Hand Underneath */}
      <path
        d="M 32 122 C 30 148, 52 178, 88 184 C 124 190, 158 174, 172 146 C 158 156, 136 160, 112 156 C 82 152, 60 136, 48 118 C 42 110, 36 114, 32 122 Z"
        fill="url(#emeraldHandGrad)"
      />
      {/* Lower Hand Thumb & Palm Curve */}
      <path
        d="M 40 128 C 48 152, 74 168, 108 168 C 142 168, 166 150, 170 138 C 154 148, 126 152, 98 146 C 70 140, 50 126, 40 128 Z"
        fill="#085f47"
        opacity="0.85"
      />
    </svg>
  );

  if (variant === 'emblem') {
    return (
      <div className={`relative inline-flex items-center justify-center ${sizeClasses} aspect-square ${className}`}>
        <Emblem />
      </div>
    );
  }

  if (variant === 'badge') {
    return (
      <div
        className={`inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full ${
          lightMode
            ? 'bg-[#ffffff] border border-[#d1e7dd] text-[#064e3b] shadow-sm'
            : 'bg-[#0a2319]/90 border border-[#1d4d38] text-[#e8eee9] backdrop-blur-md shadow-lg shadow-black/30'
        } ${className}`}
      >
        <div className="w-6 h-6 shrink-0">
          <Emblem />
        </div>
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-[11px] sm:text-xs tracking-wider text-[#34d399] uppercase leading-none font-display">
              FIRDAWS
            </span>
            <span className="text-[9px] font-bold text-[#dfb15b] tracking-wider uppercase leading-none">
              CHARITY
            </span>
          </div>
          <span className="text-[7.5px] sm:text-[8.5px] tracking-[0.18em] text-[#8fa89b] uppercase leading-none mt-0.5">
            Empowering Lives • Shaping Futures
          </span>
        </div>
      </div>
    );
  }

  // Full Horizontal Lockup (Emblem + Typography as seen in uploaded fff.jpeg)
  return (
    <div className={`inline-flex items-center gap-3 sm:gap-4 ${sizeClasses} ${className}`}>
      {/* Emblem */}
      <div className="h-full aspect-square shrink-0">
        <Emblem />
      </div>

      {/* Divider */}
      <div className={`w-[1.5px] h-3/4 ${lightMode ? 'bg-[#064e3b]/30' : 'bg-[#285943]'}`} />

      {/* Typography */}
      <div className="flex flex-col text-left justify-center">
        <div className="relative">
          <h2
            className={`font-cinzel font-black tracking-[0.16em] uppercase leading-none text-xl sm:text-2xl md:text-3xl ${
              lightMode ? 'text-[#064e3b]' : 'gold-foil-text'
            }`}
          >
            FIRDAWS
          </h2>
          {/* Subtle gold flourish accent */}
          <div className="absolute top-1/2 left-[58%] -translate-y-1/2 w-8 sm:w-12 h-1 bg-gradient-to-r from-transparent via-[#d4af37] to-transparent opacity-80 rounded-full pointer-events-none" />
        </div>

        <div className="flex items-center gap-1.5 mt-0.5 sm:mt-1">
          <span className="font-montserrat font-extrabold text-[9px] sm:text-[11px] md:text-xs tracking-[0.25em] text-[#DFB15B] uppercase">
            CHARITY ORGANIZATION
          </span>
        </div>

        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="w-3 h-[1px] bg-[#d4af37]/60" />
          <span className={`text-[7.5px] sm:text-[9px] md:text-[10px] tracking-[0.18em] uppercase font-semibold font-sans ${
            lightMode ? 'text-[#064e3b]/80' : 'text-[#8fa89b]'
          }`}>
            EMPOWERING LIVES, SHAPING FUTURES
          </span>
          <span className="w-3 h-[1px] bg-[#d4af37]/60" />
        </div>
      </div>
    </div>
  );
};
