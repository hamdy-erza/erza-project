import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LanguageToggle } from '../i18n.jsx';
import { Icon, STRIP_ICON, CARD_ICON, NAV_ICON } from './Icons.jsx';
import Lockup from './Lockup.jsx';

/**
 * PosterBand
 * ----------
 * The public home page opens with a single 1440 x 810 canvas that reproduces the
 * printed poster of the laboratory. Every position below was measured on the
 * poster artwork itself in a 1440 x 810 frame, so the block is laid out with
 * absolute coordinates instead of normal flow. Below 1440 px the canvas is scaled
 * down proportionally as one piece; the rest of the page keeps normal flow.
 *
 * Units: pixels inside the 1440 x 810 frame.
 */

const NAV = [
  { label: 'الرئيسية', r: 444, to: '/', active: true },
  { label: 'خدماتنا', r: 535, to: '/#services' },
  { label: 'باقات الفحص', r: 637, to: '/packages', caret: true },
  { label: 'دليل التحاليل', r: 754, to: '/tests' },
  { label: 'عن المعمل', r: 837, to: '/about' },
  { label: 'تواصل معنا', r: 937, to: '/about#contact' },
];

const TRUST = [
  { label: 'خدمة عملاء متميزة', icon: 5, to: '/about#contact' },
  { label: 'دقة عالية في التحليل', icon: 4, to: '/about#quality' },
  { label: 'فريق طبي متخصص', icon: 3, to: '/about#about' },
  { label: 'سرعة في النتائج', icon: 2, to: '/portal/login' },
  { label: 'جودة مضمونة', icon: 1, to: '/about#quality' },
];

const SERVICES_CARDS = [
  { title: 'التحاليل الروتينية', text: 'فحوصات شاملة وموثوقة', icon: 5, to: '/tests?group=روتيني' },
  { title: 'خدمات خاصة', text: 'تحاليل متخصصة ودقيقة', icon: 4, to: '/tests?group=خاصة' },
  { title: 'تحاليل الهرمونات', text: 'لصحة أفضل وحياة أعمق', icon: 3, to: '/tests?group=الهرمونات' },
  { title: 'باقات الفحص', text: 'باقات متنوعة تناسب احتياجاتك', icon: 2, to: '/packages' },
  { title: 'دليل التحاليل', text: 'كل التحاليل في مكان واحد', icon: 1, to: '/tests' },
];

// the navy band uses the shared icon set, so its badges match the strip and the cards
const BAND_ICONS = ['pin', 'clock', 'lock', 'shield'];
const BAND_ITEMS = [
  { label: 'موقعنا المميز', to: '/about#location' },
  { label: 'نتائج سريعة', to: '/portal/login' },
  { label: 'خصوصية تامة', to: '/about#privacy' },
  { label: 'ثقة تدوم', to: '/about#quality' },
];



/**
 * MobileBand - the phone layout of the same poster. The desktop canvas is a
 * fixed 1440 x 810 drawing, so on a narrow screen we render the same content
 * in normal flow at readable sizes instead of shrinking it.
 */
function MobileBand() {
  return (
    <div className="pm">
      <header className="pm-head">
        <Link to="/" className="pm-lockup" aria-label="إيـــــرزا لاب">
          <Lockup size={44} />
        </Link>
        <details className="pm-menu">
          <summary aria-label="القائمة">
            <span /><span /><span />
          </summary>
          <nav>
            {NAV.map((item) => (
              <Link key={item.label} to={item.to}>
                <Icon name={NAV_ICON[item.label] || 'about'} size={18} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </details>
        <LanguageToggle className="pm-lang" />
        <Link className="pm-pill" to="/book">احجز موعد</Link>
      </header>

      <div className="pm-photo" role="img" aria-label="فني تحاليل يعمل على الميكروسكوب في المعمل" />

      <div className="pm-copy">
        <h1>إيـــــرزا لاب</h1>
        <p className="pm-sub">معمل تحاليل طبية متكامل</p>
        <p className="pm-tag"><span />دقة في التحليل .. ثقة في النتيجة<span /></p>
        <Link className="pm-cta" to="/#services">اعرف المزيد</Link>
      </div>

      <ul className="pm-strip">
        {TRUST.map((item) => (
          <li key={item.label}>
            <Link to={item.to}>
              <Icon name={STRIP_ICON[item.icon]} size={26} />
              <span>{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="pm-sec">خدماتنا</h2>

      <ul className="pm-cards">
        {SERVICES_CARDS.map((card) => (
          <li key={card.title}>
            <Link to={card.to}>
              <Icon name={CARD_ICON[card.icon]} size={26} className="pm-card-icon" />
              <span className="pm-card-copy">
                <strong>{card.title}</strong>
                <small>{card.text}</small>
              </span>
              <span className="pm-go" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="pm-band">
        <strong><span>إيـــــرزا لاب</span> .. لاختيارك الأول لصحة أفضل</strong>
        <ul>
          {BAND_ITEMS.map((item) => (
            <li key={item.label}><Link to={item.to}>{item.label}</Link></li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function PosterBand() {
  const wrap = useRef(null);
  const [k, setK] = useState(1);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const fit = () => setK(el.clientWidth / 1440);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // one frame for the whole poster: content runs from 100 to 1340
  const cardX = (i) => 100 + i * (232 + 20);

  return (
    <>
    <MobileBand />
    <div className="pst-outer" ref={wrap} style={{ height: 963.53 * k }}>
      <div className="pst-canvas" style={{ transform: `scale(${k})` }}>
        {/* a soft white fade at the very top, so the navigation keeps its
            contrast over the photograph; it has no edge of its own */}
        <div className="pst-topfade" aria-hidden="true" />


        {/* ---------- header ---------- */}
        <Link to="/" className="pst-lockup" aria-label="إيـــــرزا لاب">
          <Lockup size={70} />
        </Link>

        <nav className="pst-nav" aria-label="التنقل الرئيسي">
          {NAV.map((item) => (
            <Link key={item.label} to={item.to} className={`pst-nav-item${item.active ? ' is-active' : ''}`}>
              <Icon name={NAV_ICON[item.label] || 'about'} size={15} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <span className="pst-divider" aria-hidden="true" />
        <span className="pst-lang"><LanguageToggle /></span>

        <Link className="pst-pill" to="/portal" style={{ left: 1038, top: 26, width: 152, height: 41 }}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="6" y="4" width="12" height="17" rx="2" />
            <path d="M9 4V3h6v1M9 9h6M9 13h6M9 17h3" />
          </svg>
          نتائج الفحوصات
        </Link>
        <Link className="pst-pill" to="/book" style={{ left: 1265, top: 26, width: 142, height: 41 }}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M8 3v4M16 3v4M3 10h18M8 14h2M14 14h2M8 17h2" />
          </svg>
          احجز موعد
        </Link>

        {/* ---------- hero: the photograph fills the band, the copy sits on it ---------- */}
        <div className="pst-hero">
          <div className="pst-photo" role="img" aria-label="فني تحاليل يعمل على الميكروسكوب في المعمل" />
          <div className="pst-hero-copy">
            <h1 className="pst-h1">إيـــــرزا لاب</h1>
            <p className="pst-h2">معمل تحاليل طبية متكامل</p>
            <p className="pst-tagline">
              <span className="pst-rule" />
              دقة في التحليل .. ثقة في النتيجة
              <span className="pst-rule" />
            </p>
            <Link className="pst-cta" to="/#services">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
              اعرف المزيد
            </Link>
          </div>
        </div>

        {/* ---------- trust strip ---------- */}
        <ul className="pst-strip">
          {TRUST.map((item, i) => (
            <Fragment key={item.label}>
              {i > 0 && <li className="pst-strip-sep" aria-hidden="true" />}
              <li>
                <Link to={item.to}>
                  <Icon name={STRIP_ICON[item.icon]} size={30} />
                  <span>{item.label}</span>
                </Link>
              </li>
            </Fragment>
          ))}
        </ul>

        {/* ---------- services ---------- */}
        <h2 className="pst-services-title" id="services">
          <span className="pst-svc-rule" />
          خدماتنا
          <span className="pst-svc-rule" />
        </h2>

        <ul className="pst-cards">
          {SERVICES_CARDS.map((card, i) => (
            <li key={card.title} className="pst-card" style={{ left: cardX(i) }}>
              <Link to={card.to}>
                <Icon name={CARD_ICON[card.icon]} size={30} className="pst-card-icon" />
                <span className="pst-card-title">{card.title}</span>
                <span className="pst-card-text">{card.text}</span>
                <span className="pst-card-go" aria-hidden="true">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {/* ---------- navy band ---------- */}
        <section className="pst-band" aria-label="مزايا المعمل">
          <svg className="pst-band-wave" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 78 C110 34 230 0 330 0 H1440 V100 H0 Z" fill="#012e6a" />
          </svg>
          <img className="pst-band-helix" src="/img/helix.svg" alt="" aria-hidden="true" />
          <strong className="pst-band-lead">
            <span>إيـــــرزا لاب</span> .. لاختيارك الأول لصحة أفضل
          </strong>
          <ul className="pst-band-list">
            {BAND_ITEMS.map((item, i) => (
              <li key={item.label}>
                <Link to={item.to}>
                  <span className="pst-band-badge" aria-hidden="true">
                    <Icon name={BAND_ICONS[i]} size={19} stroke={1.7} />
                  </span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
    </>
  );
}
