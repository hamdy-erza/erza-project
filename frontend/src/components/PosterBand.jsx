import { useEffect, useRef, useState } from 'react';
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
  { label: 'عن المعمل', r: 837, to: '/#about' },
  { label: 'تواصل معنا', r: 937, to: '/#contact' },
];

const TRUST = [
  { label: 'خدمة عملاء متميزة', icon: 5, to: '/#contact' },
  { label: 'دقة عالية في التحليل', icon: 4, to: '/#quality' },
  { label: 'فريق طبي متخصص', icon: 3, to: '/#about' },
  { label: 'سرعة في النتائج', icon: 2, to: '/portal/login' },
  { label: 'جودة مضمونة', icon: 1, to: '/#quality' },
];

const SERVICES_CARDS = [
  { title: 'التحاليل الروتينية', text: 'فحوصات شاملة وموثوقة', icon: 5, to: '/tests?group=روتيني' },
  { title: 'خدمات خاصة', text: 'تحاليل متخصصة ودقيقة', icon: 4, to: '/tests?group=خاصة' },
  { title: 'تحاليل الهرمونات', text: 'لصحة أفضل وحياة أعمق', icon: 3, to: '/tests?group=الهرمونات' },
  { title: 'باقات الفحص', text: 'باقات متنوعة تناسب احتياجاتك', icon: 2, to: '/packages' },
  { title: 'دليل التحاليل', text: 'كل التحاليل في مكان واحد', icon: 1, to: '/tests' },
];

// small line icons for the navy band
const BAND_ICONS = [
  'M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z M12 8v3l2 2',
  'M12 7v5l3 2 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  'M6 10V8a6 6 0 0 1 12 0v2 M5 10h14v10H5z',
  'M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6z M9 12l2 2 4-4',
];
const BAND_ITEMS = [
  { label: 'موقعنا المميز', to: '/#location' },
  { label: 'نتائج سريعة', to: '/portal/login' },
  { label: 'خصوصية تامة', to: '/#privacy' },
  { label: 'ثقة تدوم', to: '/#quality' },
];



/**
 * InfoSections - the real content behind the promises in the band. Each block
 * has its own anchor so the strip and the navy band can link straight to it.
 */
function InfoSections() {
  const blocks = [
    {
      id: 'about',
      title: 'عن المعمل',
      body: 'إيـــرزا لاب معمل تحاليل طبية في مدينة نصر، القاهرة. بيوصلك طلب الدكتور أو حجزك من الموقع، بنسحب العينة، والنتيجة بتطلع بعد مراجعة دكتور التحاليل وتوقيعه.',
    },
    {
      id: 'privacy',
      title: 'الخصوصية',
      body: 'بيانات المريض ونتايجه ما بتظهرش غير لصاحبها. كل حساب بيدخل برقمه السري، والنتيجة ما بتفتحش على البوابة غير بعد توقيع الدكتور، والملفات محفوظة على سيرفر المعمل وبيتعملها نسخة احتياطية يوميًا، وما بنشاركش أي بيانات مع أي طرف تالت.',
    },
    {
      id: 'quality',
      title: 'الجودة والدقة',
      body: 'كل نتيجة بتعدي على خطوتين: الفني بيدخل القيمة، ودكتور التحاليل بيراجعها ويوقّعها قبل ما تطلع. القيم اللي بره المعدل بتتعلّم تلقائيًا، والأجهزة بتتعاير بشكل دوري، وأي تعديل بعد التوقيع بيتسجل في سجل التغييرات.',
    },
    {
      id: 'location',
      title: 'موقعنا والتواصل',
      body: '18 شارع النصر، مدينة نصر، القاهرة. السبت للخميس من 07:30 الصبح لـ 22:00 بالليل.',
      contact: '+20 2 2261 4400',
    },
  ];
  return (
    <section className="pi" aria-label="عن المعمل">
      <div className="pi-wrap">
        {blocks.map((b) => (
          <article className="pi-card" id={b.id} key={b.id}>
            <h3>{b.title}</h3>
            <p>{b.body}</p>
            {b.contact && (
              <a className="pi-phone" id="contact" href="tel:+20222614400">{b.contact}</a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

/**
 * MobileBand - the phone layout of the same poster. The desktop canvas is a
 * fixed 1440 x 810 drawing, so on a narrow screen we render the same content
 * in normal flow at readable sizes instead of shrinking it.
 */
function MobileBand() {
  return (
    <div className="pm">
      <header className="pm-head">
        <Link to="/" className="pm-lockup" aria-label="إيـــرزا لاب">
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
        <h1>إيـــرزا لاب</h1>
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
        <strong><span>إيـــرزا لاب</span> .. لاختيارك الأول لصحة أفضل</strong>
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

  const cellW = 1356 / 5;
  const cardX = (i) => 49 + i * (255 + 17);

  return (
    <>
    <MobileBand />
    <div className="pst-outer" ref={wrap} style={{ height: 810 * k }}>
      <div className="pst-canvas" style={{ transform: `scale(${k})` }}>
        {/* white header sweeping down over the photo */}
        <svg className="pst-headcurve" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 H1440 V80 C1300 84 1180 87 1040 88 C880 88 700 87 520 88 C340 89 160 88 0 86 Z" fill="#fff" />
        </svg>

        {/* ---------- header ---------- */}
        <Link to="/" className="pst-lockup" aria-label="إيـــرزا لاب">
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

        {/* ---------- hero copy ---------- */}
        <div className="pst-copy">
          <h1 className="pst-h1">إيرزا لاب</h1>
          <p className="pst-h2">معمل تحاليل طبية متكامل</p>
          <p className="pst-tagline">
            <span className="pst-rule" />
            دقة في التحليل .. ثقة في النتيجة
            <span className="pst-rule" />
          </p>
        </div>

        <Link className="pst-cta" to="/#services">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
          اعرف المزيد
        </Link>

        {/* ---------- hero photo ---------- */}
        <div className="pst-photo" role="img" aria-label="فني تحاليل يعمل على الميكروسكوب في المعمل" />

        {/* ---------- trust strip ---------- */}
        <ul className="pst-strip">
          {TRUST.map((item) => (
            <li key={item.label} style={{ width: cellW }}>
              <Link to={item.to}>
                <Icon name={STRIP_ICON[item.icon]} size={30} />
                <span>{item.label}</span>
              </Link>
            </li>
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
            <span>إيرزا لاب</span> .. لاختيارك الأول لصحة أفضل
          </strong>
          <ul className="pst-band-list">
            {BAND_ITEMS.map((item, i) => (
              <li key={item.label}>
                <Link to={item.to}>
                  <span className="pst-band-badge" aria-hidden="true">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d={BAND_ICONS[i]} />
                    </svg>
                  </span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
    <InfoSections />
    </>
  );
}
