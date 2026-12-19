/* A small, quiet icon set.

   One weight, one corner style, one size grid: 24x24, stroke 1.5, no fills,
   colour inherited from the text so an icon is always the same colour as the
   words beside it. Icons are used only where they help someone read faster,
   never as decoration and never as a wall of coloured tiles. */

const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
  focusable: 'false'
};

const Svg = ({ children, ...rest }) => <svg {...base} {...rest}>{children}</svg>;

/* what the laboratory promises */
export const IconResult = (p) => (
  <Svg {...p}><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /><path d="M9.5 14.5l2 2 3.5-4" /></Svg>
);

export const IconHomeVisit = (p) => (
  <Svg {...p}><path d="M4 11l8-6 8 6" /><path d="M6.5 9.5V20h11V9.5" /><path d="M12 12.5c1.2 1.4 1.8 2.3 1.8 3.1a1.8 1.8 0 1 1-3.6 0c0-.8.6-1.7 1.8-3.1z" /></Svg>
);

export const IconPackage = (p) => (
  <Svg {...p}><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M4 7.5l8 4.5 8-4.5" /><path d="M12 12v9" /></Svg>
);

export const IconTracking = (p) => (
  <Svg {...p}><circle cx="6" cy="6" r="2.2" /><circle cx="18" cy="18" r="2.2" /><path d="M8.2 6H14a3 3 0 0 1 0 6h-4a3 3 0 0 0 0 6h5.8" /></Svg>
);

/* test categories */
export const IconDrop = (p) => (
  <Svg {...p}><path d="M12 3.5c3 3.6 4.8 6.2 4.8 8.4a4.8 4.8 0 1 1-9.6 0c0-2.2 1.8-4.8 4.8-8.4z" /></Svg>
);

export const IconFlask = (p) => (
  <Svg {...p}><path d="M9 3h6" /><path d="M10 3v5.5L5.5 17a2 2 0 0 0 1.8 3h9.4a2 2 0 0 0 1.8-3L14 8.5V3" /><path d="M7.5 14h9" /></Svg>
);

export const IconHeart = (p) => (
  <Svg {...p}><path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9z" /></Svg>
);

export const IconMicroscope = (p) => (
  <Svg {...p}><path d="M9 20h10" /><path d="M12 20a5 5 0 0 0 5-5" /><path d="M8 15l4-4" /><path d="M10.5 4.5l3 3-4 4-3-3z" /><path d="M13.5 7.5l2-2" /></Svg>
);

/* contact block */
export const IconPhone = (p) => (
  <Svg {...p}><path d="M6 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4 5.7 2 2 0 0 1 6 3.5z" /></Svg>
);

export const IconMail = (p) => (
  <Svg {...p}><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="M4 7l8 6 8-6" /></Svg>
);

export const IconPin = (p) => (
  <Svg {...p}><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></Svg>
);

export const IconClock = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>
);

export const IconShield = (p) => (
  <Svg {...p}><path d="M12 3l7 2.5v6c0 4.2-2.9 7.6-7 9.5-4.1-1.9-7-5.3-7-9.5v-6z" /><path d="M9 12l2 2 4-4" /></Svg>
);

/* small marks used inside the tools */
export const IconSearch = (p) => (
  <Svg {...p}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></Svg>
);

export const IconPlus = (p) => (
  <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>
);

export const IconChevron = (p) => (
  <Svg {...p}><path d="M9 6l6 6-6 6" /></Svg>
);

export const IconDownload = (p) => (
  <Svg {...p}><path d="M12 4v11" /><path d="M8 11.5l4 4 4-4" /><path d="M5 20h14" /></Svg>
);

export const IconCheck = (p) => (
  <Svg {...p}><path d="M5 12.5l4.5 4.5L19 7" /></Svg>
);
