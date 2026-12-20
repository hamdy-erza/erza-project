/**
 * Icons
 * -----
 * One small set of line icons drawn as SVG paths so they stay sharp on any
 * screen density. Every icon uses `currentColor`, so the colour comes from CSS.
 *
 *   <Icon name="home" />            // 24 x 24, colour inherited
 *
 * The names map to the poster artwork: the five trust items, the five service
 * cards and the six navigation items.
 */

const PATHS = {
  /* navigation */
  home: 'M4 10.6 12 4l8 6.6V19a1.4 1.4 0 0 1-1.4 1.4h-3.7v-5.3h-5.8v5.3H5.4A1.4 1.4 0 0 1 4 19z',
  flask: 'M9.5 3.5h5M10.4 3.5v5.2L6.2 17a2.4 2.4 0 0 0 2.1 3.6h7.4a2.4 2.4 0 0 0 2.1-3.6l-4.2-8.3V3.5M7.9 14.6h8.2',
  packages: 'M12 3.2 20 7.4v9.2L12 20.8 4 16.6V7.4zM4 7.4l8 4.2 8-4.2M12 11.6v9.2',
  tests: 'M8 4h8M9 4v3.4c0 .6-.2 1.1-.6 1.5L5.8 11.6A2 2 0 0 0 7.2 15h9.6a2 2 0 0 0 1.4-3.4L15.6 8.9c-.4-.4-.6-.9-.6-1.5V4M9.6 12.4h4.8',
  about: 'M12 3.4a8.6 8.6 0 1 0 0 17.2 8.6 8.6 0 0 0 0-17.2zM12 10.8v6M12 7.6v.6',
  contact: 'M7.4 3.8 9.8 4c.5.1.9.5 1 1l.5 2.4c.1.5-.1 1-.5 1.3l-1.5 1a10.6 10.6 0 0 0 4.9 4.9l1-1.5c.3-.4.8-.6 1.3-.5l2.4.5c.5.1.9.5 1 1l.2 2.4c.1.6-.3 1.1-.9 1.2-1.2.2-2.4.2-3.6 0-5.1-.9-9.1-4.9-10-10-.2-1.2-.2-2.4 0-3.6.1-.6.6-1 1.2-.9z',

  /* trust strip */
  shieldCheck: 'M12 3.2 19 6v5.9c0 4.3-2.9 7.4-7 8.9-4.1-1.5-7-4.6-7-8.9V6zM9 11.9l2.2 2.2 4-4.2',
  shieldCross: 'M12 3.2 19 6v5.9c0 4.3-2.9 7.4-7 8.9-4.1-1.5-7-4.6-7-8.9V6zM12 9.2v5.4M9.3 11.9h5.4',
  speed: 'M12 4.4a7.4 7.4 0 1 0 0 14.8 7.4 7.4 0 0 0 0-14.8zM9.6 2.6h4.8M12 2.6v1.8M12 8.6v4l2.6 1.6',
  team: 'M9.4 11.4a2.9 2.9 0 1 0 0-5.8 2.9 2.9 0 0 0 0 5.8zM3.8 19.6c0-3 2.5-5.2 5.6-5.2s5.6 2.2 5.6 5.2M16 5.9a2.6 2.6 0 0 1 0 5.1M17.4 14.6c1.8.6 3 2.2 3 4.2',
  headset: 'M4.6 14v-2.2a7.4 7.4 0 0 1 14.8 0V14M4.6 13.4h1.8c.5 0 .9.4.9.9v3.2c0 .5-.4.9-.9.9H5.6a1 1 0 0 1-1-1zM17.6 13.4h1.8c.5 0 .9.4.9.9v3.2c0 .5-.4.9-.9.9h-.8a1 1 0 0 1-1-1zM17.6 18.4v.4a2.4 2.4 0 0 1-2.4 2.4h-2.4',

  /* band and about */
  pin: 'M12 21.4c4.2-4.2 6.6-7.4 6.6-10.6a6.6 6.6 0 1 0-13.2 0c0 3.2 2.4 6.4 6.6 10.6zM12 13a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8z',
  clock: 'M12 3.4a8.6 8.6 0 1 0 0 17.2 8.6 8.6 0 0 0 0-17.2zM12 7.4V12l3.2 2',
  lock: 'M7.6 10.4V8a4.4 4.4 0 0 1 8.8 0v2.4M5.4 10.4h13.2v10.2H5.4zM12 14.4v2.6',
  shield: 'M12 3.2 19 6v5.9c0 4.3-2.9 7.4-7 8.9-4.1-1.5-7-4.6-7-8.9V6z',

  /* service cards */
  stethoscope: 'M6.4 3.6v5.2a3.8 3.8 0 0 0 7.6 0V3.6M6.4 3.6H5.1M6.4 3.6h1.3M12.7 3.6h1.3M12.7 3.6h-1.3M10.2 12.6v2.6a4.2 4.2 0 0 0 8.4 0v-2.4M18.6 10.2a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z',
  heartbeat: 'M12 3.4a8.6 8.6 0 1 0 0 17.2 8.6 8.6 0 0 0 0-17.2zM6.6 12h2.8l1.7-3.4 2.5 6.8 1.7-3.4h2.6',
  droplet: 'M12 3.4c3 3.5 5.4 6.2 5.4 9.2a5.4 5.4 0 0 1-10.8 0c0-3 2.4-5.7 5.4-9.2z',
  bars: 'M5.2 20V10.4M9.7 20V4.6M14.3 20v-6.4M18.8 20V7.8',
  microscope: 'M9 20.6h9.4M11.4 20.6a5.4 5.4 0 0 0 1.2-10.6M7.6 4.2l3.6 1.6-2.2 5-3.6-1.6zM10.2 12.6l-1.4 3.2M8.6 16.4h3.2M12.2 8.4l1.8 4',
};

/**
 * Every path above is drawn on the same 24 x 24 grid, but the glyphs inside
 * it do not cover the same amount of it: a flask is narrow, a stethoscope is
 * wide. Rendered straight from the grid they read as different sizes side by
 * side. NORMALISE scales every glyph to one common drawn height (18.6 of the
 * 24 grid), recentres it on the middle of the grid so all icons share the same
 * centre line, and divides the stroke by the same factor so the line weight
 * stays identical across the set.
 */
const NORMALISE = {
  home: { s: 1.134, cx: 12.0, cy: 12.2 },
  flask: { s: 1.088, cx: 12.0, cy: 12.05 },
  packages: { s: 1.057, cx: 12.0, cy: 12.0 },
  tests: { s: 1.374, cx: 12.0, cy: 9.5 },
  about: { s: 1.081, cx: 12.0, cy: 12.0 },
  contact: { s: 1.268, cx: 12.79, cy: 10.52 },
  shieldCheck: { s: 1.057, cx: 12.0, cy: 12.0 },
  shieldCross: { s: 1.057, cx: 12.0, cy: 12.0 },
  speed: { s: 1.12, cx: 12.0, cy: 10.9 },
  team: { s: 1.12, cx: 12.1, cy: 12.6 },
  headset: { s: 1.107, cx: 12.45, cy: 12.8 },
  pin: { s: 1.081, cx: 12.0, cy: 12.8 },
  clock: { s: 1.081, cx: 12.0, cy: 12.0 },
  lock: { s: 1.094, cx: 12.0, cy: 12.1 },
  shield: { s: 1.057, cx: 12.0, cy: 12.0 },
  stethoscope: { s: 1.177, cx: 12.65, cy: 11.5 },
  heartbeat: { s: 1.081, cx: 12.0, cy: 12.0 },
  droplet: { s: 1.274, cx: 12.0, cy: 10.7 },
  bars: { s: 1.208, cx: 12.0, cy: 12.3 },
  microscope: { s: 1.134, cx: 11.9, cy: 12.4 },
};

export function Icon({ name, size = 24, stroke = 2, className = '', style }) {
  const d = PATHS[name];
  if (!d) return null;
  const n = NORMALISE[name] || { s: 1, cx: 12, cy: 12 };
  return (
    <svg
      className={`ic ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={style}
    >
      <g transform={`translate(12 12) scale(${n.s}) translate(${-n.cx} ${-n.cy})`}>
        <path d={d} strokeWidth={stroke / n.s} />
      </g>
    </svg>
  );
}

/* the poster numbers its artwork 1-5; these map number to icon name */
export const STRIP_ICON = {
  1: 'shieldCheck',
  2: 'speed',
  3: 'team',
  4: 'shieldCross',
  5: 'headset',
};

export const CARD_ICON = {
  1: 'microscope',
  2: 'bars',
  3: 'droplet',
  4: 'heartbeat',
  5: 'stethoscope',
};

export const NAV_ICON = {
  '/': 'home',
  'الرئيسية': 'home',
  'خدماتنا': 'flask',
  'باقات الفحص': 'packages',
  'دليل التحاليل': 'tests',
  'عن المعمل': 'about',
  'تواصل معنا': 'contact',
};

export default Icon;
