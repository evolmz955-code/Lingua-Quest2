import React from 'react';

interface SongbirdMascotProps {
  className?: string;
  label?: string;
}

export const SongbirdMascot: React.FC<SongbirdMascotProps> = ({
  className = 'h-full w-full rounded-xl',
  label = 'Melody Songbird',
}) => (
  <svg
    viewBox="0 0 160 160"
    role="img"
    aria-label={label}
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <radialGradient id="sb-bg" cx="50%" cy="38%" r="70%">
        <stop offset="0%" stopColor="#FFF8EE" />
        <stop offset="60%" stopColor="#EFE5FF" />
        <stop offset="100%" stopColor="#DFCFF9" />
      </radialGradient>
      <radialGradient id="sb-body" cx="42%" cy="32%" r="65%">
        <stop offset="0%" stopColor="#FFE17D" />
        <stop offset="55%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </radialGradient>
      <radialGradient id="sb-belly" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stopColor="#FFFDF5" />
        <stop offset="75%" stopColor="#FDE68A" />
        <stop offset="100%" stopColor="#F59E0B" />
      </radialGradient>
      <linearGradient id="sb-wing" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#9333EA" />
        <stop offset="100%" stopColor="#4C1D95" />
      </linearGradient>
      <linearGradient id="sb-gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>

    <rect width="160" height="160" rx="28" fill="url(#sb-bg)" />

    {/* Soft ambient sparkles */}
    <circle cx="30" cy="36" r="3" fill="#F59E0B" opacity="0.65" />
    <circle cx="132" cy="40" r="2.5" fill="#7C3AED" opacity="0.55" />
    <circle cx="126" cy="118" r="3.5" fill="#FBBF24" opacity="0.7" />
    <ellipse cx="80" cy="140" rx="34" ry="7" fill="#581C87" opacity="0.16" />

    {/* Tail feathers */}
    <path d="M52 108 C32 106, 22 92, 28 84 C36 86, 48 94, 58 102 Z" fill="url(#sb-wing)" />

    {/* Rounded plush body */}
    <ellipse cx="82" cy="96" rx="37" ry="40" fill="url(#sb-body)" />
    <ellipse cx="85" cy="106" rx="24" ry="26" fill="url(#sb-belly)" />

    {/* Royal purple wing */}
    <path
      d="M52 84 C42 96, 45 120, 62 122 C74 123, 81 108, 76 92 C72 82, 58 78, 52 84 Z"
      fill="url(#sb-wing)"
    />
    <path
      d="M56 91 C51 98, 53 111, 61 113"
      stroke="#DDD6FE"
      strokeWidth="2.5"
      strokeLinecap="round"
      fill="none"
      opacity="0.75"
    />

    {/* Crest feathers */}
    <path d="M74 41 C69 24, 83 20, 86 38 C91 25, 102 29, 94 44 Z" fill="#9333EA" />

    {/* Head */}
    <circle cx="84" cy="64" r="30" fill="url(#sb-body)" />

    {/* Headphone band & earcups */}
    <path
      d="M51 64 C51 39, 117 39, 117 64"
      stroke="#5B21B6"
      strokeWidth="6"
      strokeLinecap="round"
      fill="none"
    />
    <rect x="46" y="54" width="12" height="22" rx="6" fill="url(#sb-gold)" stroke="#5B21B6" strokeWidth="2.5" />
    <rect x="110" y="54" width="12" height="22" rx="6" fill="url(#sb-gold)" stroke="#5B21B6" strokeWidth="2.5" />

    {/* Expressive glossy eyes */}
    <circle cx="73" cy="62" r="8.5" fill="#FFFFFF" />
    <circle cx="96" cy="62" r="8.5" fill="#FFFFFF" />
    <circle cx="74.5" cy="62.5" r="5.5" fill="#2E1065" />
    <circle cx="97.5" cy="62.5" r="5.5" fill="#2E1065" />
    <circle cx="76.5" cy="60" r="2.2" fill="#FFFFFF" />
    <circle cx="99.5" cy="60" r="2.2" fill="#FFFFFF" />
    <circle cx="72" cy="65" r="1" fill="#FDE68A" />
    <circle cx="95" cy="65" r="1" fill="#FDE68A" />

    {/* Rosy cheeks */}
    <ellipse cx="63" cy="72" rx="5.5" ry="3.2" fill="#FB7185" opacity="0.55" />
    <ellipse cx="105" cy="72" rx="5.5" ry="3.2" fill="#FB7185" opacity="0.55" />

    {/* Cheerful singing beak */}
    <path d="M79 69 L90 69 L84.5 78 Z" fill="#F97316" stroke="#C2410C" strokeWidth="1" />
    <path d="M81 73 L88 73 L84.5 79 Z" fill="#FB7185" />

    {/* Feet */}
    <path d="M73 134 L70 141 M73 134 L76 141" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M93 134 L90 141 M93 134 L96 141" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />

    {/* Floating musical note */}
    <g transform="translate(122, 24)">
      <path d="M6 16 L6 3 L16 0 L16 13" stroke="#7C3AED" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="3.5" cy="17" r="3.5" fill="#7C3AED" />
      <circle cx="13.5" cy="14" r="3.5" fill="#7C3AED" />
    </g>
  </svg>
);
