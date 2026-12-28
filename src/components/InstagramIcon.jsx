import { useId } from 'react';

export default function InstagramIcon({ className = 'w-10 h-10 shrink-0', badge = false }) {
  const uid = useId().replace(/:/g, '');
  const warmGradId = `igWarm-${uid}`;
  const coolGradId = `igCool-${uid}`;
  const sheenGradId = `igSheen-${uid}`;

  if (badge) {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        <defs>
          <radialGradient id={warmGradId} cx="28%" cy="106%" r="135%">
            <stop offset="0%" stopColor="#FDF497" />
            <stop offset="10%" stopColor="#FDF497" />
            <stop offset="35%" stopColor="#FD5949" />
            <stop offset="68%" stopColor="#D6249F" />
            <stop offset="100%" stopColor="#285AEB" />
          </radialGradient>
          <radialGradient id={coolGradId} cx="14%" cy="6%" r="72%">
            <stop offset="0%" stopColor="#4168C9" stopOpacity="0.82" />
            <stop offset="55%" stopColor="#8F3AC2" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#8F3AC2" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={sheenGradId} x1="32" y1="2" x2="32" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Rounded squircle badge */}
        <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${warmGradId})`} />
        <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${coolGradId})`} />
        {/* Soft upper glass sheen */}
        <rect x="3" y="3" width="58" height="28" rx="15" fill={`url(#${sheenGradId})`} />
        {/* Subtle inner rim */}
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="15"
          stroke="#FFFFFF"
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />

        {/* Crisp white Instagram camera glyph */}
        <rect
          x="15.5"
          y="15.5"
          width="33"
          height="33"
          rx="9.5"
          stroke="#FFFFFF"
          strokeWidth="3.8"
        />
        <circle cx="32" cy="32" r="7.8" stroke="#FFFFFF" strokeWidth="3.8" />
        <circle cx="41.4" cy="22.6" r="2.3" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
