const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
};

export const SoundOn = () => (
  <svg {...base}><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" /><path d="M15.5 9a4.2 4.2 0 0 1 0 6" /><path d="M18 6.5a7.8 7.8 0 0 1 0 11" /></svg>
);
export const SoundOff = () => (
  <svg {...base}><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" /><path d="m16 9.5 5 5M21 9.5l-5 5" /></svg>
);
export const Orbit = () => (
  <svg {...base}><circle cx="12" cy="12" r="2.2" /><ellipse cx="12" cy="12" rx="9" ry="4.2" /><path d="M18.5 15.2 21 16l-.6-2.6" /></svg>
);
export const Follow = () => (
  <svg {...base}><rect x="3.5" y="7" width="12" height="10" rx="2" /><path d="m15.5 10.5 5-3v9l-5-3" /></svg>
);
export const Quality = () => (
  <svg {...base}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
);
export const Help = () => (
  <svg {...base}><circle cx="12" cy="12" r="9" /><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6" /><path d="M12 17.2h.01" /></svg>
);
export const TextList = () => (
  <svg {...base}><path d="M9 6.5h11M9 12h11M9 17.5h7" /><path d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" /></svg>
);
export const ArrowLeft = () => (
  <svg {...base}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
);
export const ArrowUpRight = () => (
  <svg {...base} width={15} height={15}><path d="M7 17 17 7M8 7h9v9" /></svg>
);
export const Close = () => (
  <svg {...base}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
