import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AR_TO_EN, EN_TO_AR as EN_TO_AR_HAND } from './i18n.dict.js';
import { EN_TO_AR_EXTRA } from './i18n.dict.auto.js';
import { STAFF_AR, STAFF_AR_MORE } from './i18n.staff.js';
import { STAFF_DATA_AR } from './i18n.data.js';
import { HOME_EN } from './i18n.home.js';
import { POSTER_EN } from './i18n.poster.js';
import { ABOUT_EN } from './i18n.about.js';
import { OWNER_EN } from './i18n.owner.js';

/* Hand-written pairs win; the generated ones fill in the rest so that English
   screens (the staff area) translate to Arabic as well as the other way. */
const EN_TO_AR = { ...EN_TO_AR_EXTRA, ...STAFF_DATA_AR, ...STAFF_AR, ...STAFF_AR_MORE, ...EN_TO_AR_HAND };

/* ------------------------------------------------------------------
   Interface language.

   Arabic is the language the laboratory works in, so the site opens in
   Arabic and English is one click away from the toggle in the header.
   The choice is remembered in the browser.

   Every piece of text on the page is kept as it was written, and the
   translation is applied on top of that original. Switching back therefore
   restores the page exactly, and switching again translates from the same
   original, so the two directions can never drift apart.
------------------------------------------------------------------- */

const STORAGE_KEY = 'erza.lang';

/* A key matches whole words only: not in the middle of a longer word.
   English keys ignore case, because the same label is written "Created" in
   the markup and "CREATED" in the stylesheet's uppercase columns. */
function buildTranslator(map, ignoreCase = false) {
  const table = ignoreCase
    ? Object.keys(map).reduce((acc, key) => { acc[key.toLowerCase()] = map[key]; return acc; }, {})
    : map;
  const keys = Object.keys(table).sort((a, b) => b.length - a.length);
  const pattern = keys
    .map((key) => key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const matcher = new RegExp(`(?<![\\u0600-\\u06FFA-Za-z])(${pattern})(?![\\u0600-\\u06FFA-Za-z])`, ignoreCase ? 'gi' : 'g');
  return (text) => {
    if (!text) return text;
    matcher.lastIndex = 0;
    if (!matcher.test(text)) return text;
    matcher.lastIndex = 0;
    return text.replace(matcher, (hit) => table[ignoreCase ? hit.toLowerCase() : hit] || hit);
  };
}

const toEnglish = buildTranslator({ ...AR_TO_EN, ...HOME_EN, ...POSTER_EN, ...ABOUT_EN, ...OWNER_EN });
const toArabicRaw = buildTranslator(EN_TO_AR, true);

/* English to Arabic is all or nothing for a piece of text.

   The staff screens are written in English, so a sentence that only half
   matches the table would come out as "العينة collected" - Arabic words with
   English left between them, which reads as a fault. A piece of text is
   therefore translated only when nothing is left behind: every word was in
   the table, or the word is a number, a code such as ORD-2026-0001, or an
   initials chip. Otherwise the English is left exactly as it was. */
const LEFT_BEHIND = /(?<!\S)[A-Za-z]{2,}(?!\S*\d)/;
const toArabic = (text) => {
  const translated = toArabicRaw(text);
  if (translated === text) return text;
  return LEFT_BEHIND.test(translated) ? text : translated;
};

/* What each text node said before we touched it, and what we last wrote. */
const textState = new WeakMap();
const attrState = new WeakMap();
const dirState = new WeakMap();
const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA']);

function translateText(value, lang) {
  return lang === 'en' ? toEnglish(value) : toArabic(value);
}

function applyToNode(node, lang) {
  const parent = node.parentNode;
  if (!parent || SKIP.has(parent.nodeName)) return;
  if (parent.closest && parent.closest('[data-no-i18n]')) return;
  const current = node.nodeValue;
  const record = textState.get(node);
  // If something else changed the text since we last wrote it (a re-render,
  // a new count, a new status) then that is the new original.
  const original = !record || record.applied !== current ? current : record.original;
  const next = translateText(original, lang);
  textState.set(node, { original, applied: next });
  if (current !== next) node.nodeValue = next;
}

function applyToAttribute(element, name, lang) {
  const current = element.getAttribute(name);
  if (current === null) return;
  let perElement = attrState.get(element);
  if (!perElement) {
    perElement = {};
    attrState.set(element, perElement);
  }
  const record = perElement[name];
  const original = !record || record.applied !== current ? current : record.original;
  const next = translateText(original, lang);
  perElement[name] = { original, applied: next };
  if (current !== next) element.setAttribute(name, next);
}

function applyDirection(lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[dir]').forEach((element) => {
    if (element === document.documentElement) return;
    const stored = dirState.get(element);
    if (!stored) dirState.set(element, element.getAttribute('dir'));
    const original = dirState.get(element);
    if (lang === 'en') {
      if (original === 'rtl') element.setAttribute('dir', 'ltr');
    } else if (element.getAttribute('dir') !== original) {
      element.setAttribute('dir', original);
    }
  });
}

function translatePage(lang) {
  if (!document.body) return;
  applyDirection(lang);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) applyToNode(walker.currentNode, lang);
  document.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach((element) => {
    ['placeholder', 'title', 'aria-label', 'alt'].forEach((name) => {
      if (element.hasAttribute(name)) applyToAttribute(element, name, lang);
    });
  });
  if (document.title) document.title = translateText(document.title, lang);
}

const I18nContext = createContext({ lang: 'ar', setLang: () => {}, t: (value) => value });

function readLang() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ar';
  } catch (error) {
    return 'ar';
  }
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(readLang);

  const setLang = useCallback((next) => {
    try { window.localStorage.setItem(STORAGE_KEY, next); } catch (error) { /* storage blocked */ }
    setLangState(next);
  }, []);

  // Translate as the page renders, and again whenever new content appears.
  useEffect(() => {
    let scheduled = false;
    const run = () => {
      scheduled = false;
      translatePage(lang);
    };
    run();
    const observer = new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(run);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'] });
    return () => observer.disconnect();
  }, [lang]);

  const value = useMemo(() => ({
    lang,
    setLang,
    toggle: () => setLang(lang === 'ar' ? 'en' : 'ar'),
    t: (text) => translateText(text, lang),
    isArabic: lang === 'ar'
  }), [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);

/** Translate a single piece of text for the current language. */
export function translate(text, lang) {
  return translateText(text, lang);
}

/** The switch that appears in the site header and the staff top bar. */
export function LanguageToggle({ className = '' }) {
  const { lang, setLang } = useI18n();
  return (
    <button
      type="button"
      className={`lang-toggle ${className}`.trim()}
      onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
      data-no-i18n
      aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
    >
      {lang === 'ar' ? 'EN' : 'ع'}
    </button>
  );
}
