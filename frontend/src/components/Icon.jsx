/* ------------------------------------------------------------------
   ERZA icon set.
   One family, drawn by hand on a 24 x 24 grid: line only, 1.75 stroke,
   round caps and joins, same optical size in every glyph. No icon font
   and no external CDN is used anywhere in the application.

   Sizes follow a fixed scale: 16 (inline with text), 20 (chips, lists,
   buttons) and 24 (feature blocks). Anything else is rounded to it.
------------------------------------------------------------------- */
const PATHS = {
  grid: 'M3.5 3.5h7v7h-7zM13.5 3.5h7v7h-7zM3.5 13.5h7v7h-7zM13.5 13.5h7v7h-7z',
  users: 'M9.5 11.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 19.5c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5M16.5 5.2a3 3 0 010 5.6M17.5 14.4c2.1.6 3.5 2.2 3.5 4.4',
  clipboard: 'M8.5 4.5H6.5A1.5 1.5 0 005 6v13.5A1.5 1.5 0 006.5 21h11a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5h-2M9 3.5h6v3H9zM8.5 11.5h7M8.5 15.5h4.5',
  drop: 'M12 3.5c0 0 6 6.1 6 9.7a6 6 0 01-12 0c0-3.6 6-9.7 6-9.7z',
  file: 'M13.5 3.5H7a1 1 0 00-1 1v15a1 1 0 001 1h10a1 1 0 001-1V8zM13.5 3.5V8H18M9 13h6M9 16.5h4',
  card: 'M3.5 6.5h17a1 1 0 011 1v9a1 1 0 01-1 1h-17a1 1 0 01-1-1v-9a1 1 0 011-1zM2.5 10.5h19M6 14.5h3',
  flask: 'M9 3.5h6M10.5 3.5v5.7l-4.4 8.4A1.8 1.8 0 007.7 20.5h8.6a1.8 1.8 0 001.6-2.9l-4.4-8.4V3.5M8 14.5h8',
  beaker: 'M6 3.5h12M8 3.5v13a4 4 0 008 0v-13M8 12.5h8',
  activity: 'M3 12h4l2.5-6 4 12 2.5-6h5',
  chart: 'M3.5 20.5h17M7.5 20.5v-6M12 20.5v-11M16.5 20.5v-8',
  clock: 'M12 20.5a8.5 8.5 0 100-17 8.5 8.5 0 000 17zM12 7.5V12l3.2 2',
  wallet: 'M3.5 8.5h17a1 1 0 011 1v8a1 1 0 01-1 1h-17a1 1 0 01-1-1v-8a1 1 0 011-1zM2.5 8.5L5 4.5h11.5l2 4M15.5 13.5h2',
  receipt: 'M6.5 3.5h11v17l-2.75-2-2.75 2-2.75-2-2.75 2zM9.5 8h5M9.5 11.5h5',
  search: 'M11 17.5a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.8 15.8L20.5 20.5',
  plus: 'M12 5v14M5 12h14',
  check: 'M4.5 12.5l5 5 10-11',
  arrowRight: 'M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5',
  arrowLeft: 'M19.5 12h-14M11 6.5L5.5 12l5.5 5.5',
  logout: 'M15 3.5h3.5a1 1 0 011 1v15a1 1 0 01-1 1H15M10 8l-4 4 4 4M6 12h9',
  calendar: 'M4.5 7.5h15a1 1 0 011 1v11.5a1 1 0 01-1 1h-15a1 1 0 01-1-1V8.5a1 1 0 011-1zM3.5 11.5h17M8 4v4M16 4v4',
  microscope: 'M9.5 20.5h11M12.5 20.5v-2.6a4.6 4.6 0 003.6-4.4M15.5 3.5h3.6M14.6 4.8l3.2 4.6-3.4 2.4-3.2-4.6zM9 15.5h4.6',
  target: 'M12 20.5a8.5 8.5 0 100-17 8.5 8.5 0 000 17zM12 16.2a4.2 4.2 0 100-8.4 4.2 4.2 0 000 8.4zM12 13.2a1.2 1.2 0 100-2.4 1.2 1.2 0 000 2.4',
  bolt: 'M13.6 3.5L6 13.6h5l-1.6 6.9 7.6-10.2h-5z',
  headset: 'M4.5 15.5v-3a7.5 7.5 0 0115 0v3M4.5 13.5h2a1 1 0 011 1v4a1 1 0 01-1 1h-2a1 1 0 01-1-1v-4a1 1 0 011-1zM19.5 13.5h-2a1 1 0 00-1 1v4a1 1 0 001 1h2a1 1 0 001-1v-4a1 1 0 00-1-1zM17.5 19v.5a2.5 2.5 0 01-2.5 2.5h-2.5',
  lock: 'M6.5 10.5h11a1 1 0 011 1v8a1 1 0 01-1 1h-11a1 1 0 01-1-1v-8a1 1 0 011-1zM8.5 10.5V7a3.5 3.5 0 017 0v3.5',
  user: 'M12 11.5a4 4 0 100-8 4 4 0 000 8zM4.5 20.5c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6',
  shield: 'M12 3.5l7 2.7v5.6c0 4.1-2.9 7.6-7 9.2-4.1-1.6-7-5.1-7-9.2V6.2z',
  print: 'M7 9V3.5h10V9M7 17H4.5V9.5h15V17H17M7.5 14h9v6.5h-9z',
  mail: 'M3.5 6.5h17a1 1 0 011 1v9a1 1 0 01-1 1h-17a1 1 0 01-1-1v-9a1 1 0 011-1zM3 7.5l9 6.5 9-6.5',
  phone: 'M6.5 3.5h3l1.5 4-2 1.5a11 11 0 006 6l1.5-2 4 1.5v3a1.5 1.5 0 01-1.5 1.5C11.4 19 5 12.6 5 5A1.5 1.5 0 016.5 3.5z',
  mapPin: 'M12 20.5s7-6.1 7-11a7 7 0 10-14 0c0 4.9 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  globe: 'M12 20.5a8.5 8.5 0 100-17 8.5 8.5 0 000 17zM3.5 12h17M12 3.5c2.4 2.3 3.8 5.3 3.8 8.5S14.4 18.2 12 20.5c-2.4-2.3-3.8-5.3-3.8-8.5S9.6 5.8 12 3.5z',
  info: 'M12 20.5a8.5 8.5 0 100-17 8.5 8.5 0 000 17zM12 11v5.5M12 7.8v.4'
};

const SIZES = [16, 20, 24];

export default function Icon({ name, size = 20, className = '' }) {
  const px = SIZES.includes(size) ? size : size <= 18 ? 16 : size <= 22 ? 20 : 24;
  return (
    <svg
      className={`icon ${className}`}
      viewBox="0 0 24 24"
      width={px}
      height={px}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name] || PATHS.grid} />
    </svg>
  );
}
