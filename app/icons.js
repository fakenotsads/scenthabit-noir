// Inline SVG line icons (no emoji, no icon font/CDN). currentColor so
// gold active/hover states work; consistent 1.8 stroke, 24 viewBox.
const base = (size) => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
  stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round',
  strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
  style: { flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' },
});

export const IconUser = ({ size = 21 }) => (
  <svg {...base(size)}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" /></svg>
);
export const IconCart = ({ size = 21 }) => (
  <svg {...base(size)}><circle cx="9" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" /><path d="M2.5 3h2l2.6 12.2a1.6 1.6 0 0 0 1.6 1.3h7.9a1.6 1.6 0 0 0 1.6-1.3L20 7H6" /></svg>
);
export const IconHome = ({ size = 22 }) => (
  <svg {...base(size)}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M9.5 21v-6h5v6" /></svg>
);
export const IconBag = ({ size = 22 }) => (
  <svg {...base(size)}><path d="M5 8h14l-1.2 12.2a1.8 1.8 0 0 1-1.8 1.8H8a1.8 1.8 0 0 1-1.8-1.8L5 8Z" /><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" /></svg>
);
export const IconPackage = ({ size = 22 }) => (
  <svg {...base(size)}><path d="M12 2.7 21 7.5v9L12 21.3 3 16.5v-9L12 2.7Z" /><path d="M3.3 7.6 12 12l8.7-4.4M12 12v9" /></svg>
);
export const IconBell = ({ size = 18 }) => (
  <svg {...base(size)}><path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9" /><path d="M10 20a2.2 2.2 0 0 0 4 0" /></svg>
);
export const IconChart = ({ size = 16 }) => (
  <svg {...base(size)}><path d="M4 20V10M10 20V4M16 20v-8M21 20H3" /></svg>
);
export const IconLock = ({ size = 13 }) => (
  <svg {...base(size)}><rect x="5" y="11" width="14" height="9.5" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
);
export const IconAlert = ({ size = 16 }) => (
  <svg {...base(size)}><path d="M12 3.5 22 20H2L12 3.5Z" /><path d="M12 10v4.5M12 17.4v.1" /></svg>
);
export const IconCheck = ({ size = 15 }) => (
  <svg {...base(size)}><path d="m4.5 12.5 5 5 10-11" /></svg>
);
export const IconRefresh = ({ size = 15 }) => (
  <svg {...base(size)}><path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v4.5h-4.5" /></svg>
);
export const IconStar = ({ size = 15, filled = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false"
    fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8"
    strokeLinejoin="round" style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}>
    <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8L12 3Z" />
  </svg>
);
export const IconArrowRight = ({ size = 15 }) => (
  <svg {...base(size)}><path d="M4 12h15M13.5 5.5 20 12l-6.5 6.5" /></svg>
);
export const IconArrowLeft = ({ size = 15 }) => (
  <svg {...base(size)}><path d="M20 12H5M10.5 5.5 4 12l6.5 6.5" /></svg>
);
export const IconExternal = ({ size = 13 }) => (
  <svg {...base(size)}><path d="M14 4h6v6M20 4 11 13M9 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3" /></svg>
);
export const IconShield = ({ size = 16 }) => (
  <svg {...base(size)}><path d="M12 3 5 5.5v5c0 4.8 3 8.4 7 10.5 4-2.1 7-5.7 7-10.5v-5L12 3Z" /><path d="m9 11.5 2.2 2.2L15.5 9.5" /></svg>
);
export const IconTruck = ({ size = 16 }) => (
  <svg {...base(size)}><path d="M2.5 6h12v11h-12zM14.5 10h4l3 3.5V17h-7" /><circle cx="6.5" cy="17.8" r="1.9" /><circle cx="17.5" cy="17.8" r="1.9" /></svg>
);
export const IconCash = ({ size = 16 }) => (
  <svg {...base(size)}><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="3" /><path d="M6 9.5h.1M18 14.5h.1" /></svg>
);
export const IconSparkle = ({ size = 22 }) => (
  <svg {...base(size)}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" /></svg>
);
export const IconMars = ({ size = 22 }) => (
  <svg {...base(size)}><circle cx="10" cy="14" r="5.5" /><path d="M14 10 20.5 3.5M15 3.5h5.5V9" /></svg>
);
export const IconVenus = ({ size = 22 }) => (
  <svg {...base(size)}><circle cx="12" cy="8.5" r="5.5" /><path d="M12 14v7.5M8.5 18h7" /></svg>
);
export const IconDiamond = ({ size = 22 }) => (
  <svg {...base(size)}><path d="M7 3.5h10L21 9l-9 11.5L3 9l4-5.5Z" /><path d="M3 9h18M12 20.5 8.5 9l2-5.5M12 20.5 15.5 9l-2-5.5" /></svg>
);
export const IconAtomizer = ({ size = 22 }) => (
  <svg {...base(size)}>
    <rect x="9.5" y="11" width="6" height="10" rx="1.6" />
    <path d="M11.5 11V8.2h2V11M11.5 8.2H8.6V5.4h4.9v2.8" />
    <path d="M4.2 4.6h.1M5.6 7h.1M4.2 9.4h.1" />
  </svg>
);
// WhatsApp glyph (filled, brand shape) — white on the green float button.
export const IconWhatsApp = ({ size = 27 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"
    style={{ flexShrink: 0, display: 'block' }}>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0 0 12.04 2m0 18.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23m4.52-6.16c-.25-.13-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.13-1.05-.38-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.6.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28" />
  </svg>
);
