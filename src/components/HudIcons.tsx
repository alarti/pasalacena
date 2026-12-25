import React from 'react';

export const TitleCrestSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 560 170"
    className={className}
    role="img"
    aria-label="Sobrevive a la Sobremesa"
  >
    {/* Ornate festive top sprig & star */}
    <g stroke="#e4bc62" strokeWidth="1.8" fill="none" strokeLinecap="round">
      <path d="M168 24 C205 24, 232 20, 260 15" opacity="0.85" />
      <path d="M392 24 C355 24, 328 20, 300 15" opacity="0.85" />
      <path d="M280 5 L284 15 L294 19 L284 23 L280 33 L276 23 L266 19 L276 15 Z" fill="#f1cf77" stroke="none" />
      {/* Holly berries */}
      <circle cx="246" cy="19" r="3" fill="#c82838" stroke="none" />
      <circle cx="314" cy="19" r="3" fill="#c82838" stroke="none" />
    </g>

    {/* Subtle upper small caps lead-in */}
    <text
      x="280"
      y="56"
      textAnchor="middle"
      fill="#ebd091"
      fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
      fontWeight="700"
      fontSize="14"
      letterSpacing="4.2"
    >
      EDICIÓN NOCHEBUENA
    </text>

    {/* Main Display Wordmark with crisp dark outer silhouette stroke */}
    <text
      x="280"
      y="108"
      textAnchor="middle"
      fill="#fdf5e6"
      stroke="#1e0b0e"
      strokeWidth="8"
      paintOrder="stroke fill"
      fontFamily="Fraunces, Georgia, serif"
      fontWeight="800"
      fontSize="47"
    >
      Sobrevive a la
    </text>
    <text
      x="280"
      y="154"
      textAnchor="middle"
      fill="#f4c96b"
      stroke="#1e0b0e"
      strokeWidth="9"
      paintOrder="stroke fill"
      fontFamily="Fraunces, Georgia, serif"
      fontWeight="800"
      fontSize="56"
    >
      Sobremesa
    </text>
  </svg>
);

export const WineGlassPip: React.FC<{ state: 'full' | 'cracked' | 'empty' }> = ({ state }) => (
  <svg
    viewBox="0 0 28 34"
    className="w-7 h-8 shrink-0"
    aria-hidden="true"
  >
    {/* Dark outer silhouette */}
    <path
      d="M7 3 H21 L20 13 C19.5 18 16.5 21 14 21 C11.5 21 8.5 18 8 13 Z"
      fill={state === 'empty' ? 'rgba(20, 10, 12, 0.72)' : '#251015'}
      stroke="#14080a"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Stem & Foot */}
    <path
      d="M14 21 V30 M9 30 H19"
      stroke={state === 'empty' ? 'rgba(214, 186, 134, 0.35)' : '#e7c36b'}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Wine fill */}
    {state === 'full' && (
      <>
        <path
          d="M8.6 10.5 H19.4 L18.8 13.5 C18.3 17.2 16 19.6 14 19.6 C12 19.6 9.7 17.2 9.2 13.5 Z"
          fill="#b81934"
        />
        <ellipse cx="14" cy="10.5" rx="5.2" ry="1.4" fill="#df344f" />
        {/* Crystal specular highlight */}
        <path
          d="M10.2 5.5 L10.7 14"
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </>
    )}
    {state === 'cracked' && (
      <path
        d="M11 6 L15 11 L12 14 L16 19"
        stroke="#f59e0b"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />
    )}
    {/* Gold rim */}
    <path
      d="M7 3 H21"
      stroke={state === 'empty' ? 'rgba(214, 186, 134, 0.35)' : '#f2cf7c'}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const SoundIcon: React.FC<{ muted: boolean }> = ({ muted }) => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor" fillOpacity="0.18" />
    {muted ? (
      <>
        <line x1="22" y1="9" x2="16" y2="15" />
        <line x1="16" y1="9" x2="22" y2="15" />
      </>
    ) : (
      <>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </>
    )}
  </svg>
);

export const PauseIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
    <rect x="6" y="4" width="4.5" height="16" rx="1" />
    <rect x="13.5" y="4" width="4.5" height="16" rx="1" />
  </svg>
);

export const RestartIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

export const ArrowLeftSvg: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5" />
    <path d="M12 19l-7-7 7-7" />
  </svg>
);

export const ArrowRightSvg: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="M12 5l7 7-7 7" />
  </svg>
);

export const TapBurstSvg: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4" fill="currentColor" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" />
  </svg>
);

export const HoldRingSvg: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <circle cx="12" cy="12" r="9" strokeDasharray="42 14" />
    <circle cx="12" cy="12" r="4.5" fill="currentColor" />
  </svg>
);
