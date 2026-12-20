/**
 * Lockup
 * ------
 * The laboratory lockup, built from live elements instead of a cropped picture:
 * the mark is SVG, the name is real text in the site's own font, so it sits on
 * whatever background it is given with no box behind it and stays sharp at any
 * zoom or screen density.
 *
 * Brand lines are marked data-no-i18n: the name keeps its kashida and the
 * English line stays English in both languages, exactly like the artwork did.
 */
import { useLayoutEffect, useRef } from 'react';

export function LogoMark({ size = 56 }) {
  return (
    <svg className="lk-mark" width={size * (56 / 66)} height={size} viewBox="0 0 56 66" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="lk-flask">
          <path d="M23.6 17.5 11.4 48.2A6.2 6.2 0 0 0 17.2 56.6h21.6a6.2 6.2 0 0 0 5.8-8.4L32.4 17.5z" />
        </clipPath>
      </defs>
      {/* neck */}
      <path d="M23.4 5.2h9.2" stroke="#01306b" strokeWidth="5" strokeLinecap="round" />
      {/* flask outline */}
      <path
        d="M23.6 6.6v10.9L11.4 48.2A6.2 6.2 0 0 0 17.2 56.6h21.6a6.2 6.2 0 0 0 5.8-8.4L32.4 17.5V6.6"
        stroke="#01306b"
        strokeWidth="4.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* helix inside the flask */}
      <g clipPath="url(#lk-flask)">
        <path d="M22.5 20c9.5 4.6 9.5 11.4 0 16s-9.5 11.4 0 16" stroke="#0d9ac9" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M33.5 20c-9.5 4.6-9.5 11.4 0 16s9.5 11.4 0 16" stroke="#0d9ac9" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M24 26.6h8M22.4 33.4h11.2M22.4 40.2h11.2M22.4 47h11.2M24 52.6h8" stroke="#01306b" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function Lockup({ size = 70, className = '', tagline = true }) {
  const scale = size / 70;
  const nameRef = useRef(null);
  const enRef = useRef(null);

  /* Track the English line so it ends exactly where the Arabic name ends:
     the gap between the two words stays a normal word space and the extra
     width is carried by letter-spacing across both words. */
  useLayoutEffect(() => {
    const fit = () => {
      const name = nameRef.current;
      const en = enRef.current;
      if (!name || !en) return;
      en.style.letterSpacing = '0px';
      en.style.marginRight = '0px';
      const nameW = name.getBoundingClientRect().width;
      const enW = en.getBoundingClientRect().width;
      const chars = (en.textContent || '').length;
      if (!nameW || !enW || chars < 2 || nameW <= enW) return;
      const ls = (nameW - enW) / chars;
      en.style.letterSpacing = `${ls.toFixed(2)}px`;
      en.style.marginRight = `${(-ls).toFixed(2)}px`;
    };
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit).catch(() => {});
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [size]);

  return (
    <span className={`lk ${className}`} style={{ height: size }} data-no-i18n>
      <LogoMark size={Math.round(66 * scale)} />
      <span className="lk-text">
        <strong className="lk-name" ref={nameRef} style={{ fontSize: `${28 * scale}px` }}>إيـــــرزا لاب</strong>
        <span className="lk-en" ref={enRef} style={{ fontSize: `${20 * scale}px` }}>Erza Lab</span>
        {tagline && <span className="lk-tag" style={{ fontSize: `${9.5 * scale}px` }}>دقة .. ثقة .. صحة .. أفضل</span>}
      </span>
    </span>
  );
}
