import { Link } from 'react-router-dom';
import { PublicFooter } from './PublicShell.jsx';
import { LanguageToggle } from '../i18n.jsx';
import { Icon, NAV_ICON } from './Icons.jsx';
import Lockup from './Lockup.jsx';

/**
 * PosterShell
 * -----------
 * The one page shell for the public site. Every public page (test guide,
 * packages, booking, portal) renders inside PosterPage, so the header, the
 * hero strip, the section heading, the cards, the navy band and the footer
 * can never drift apart from the home page's poster design.
 */

const NAV = [
  { label: 'الرئيسية', to: '/' },
  { label: 'خدماتنا', to: '/#services' },
  { label: 'باقات الفحص', to: '/packages' },
  { label: 'دليل التحاليل', to: '/tests' },
  { label: 'عن المعمل', to: '/about' },
  { label: 'تواصل معنا', to: '/about#contact' },
];

export function PosterHeader({ current }) {
  return (
    <header className="ps-head">
      <div className="ps-wrap ps-head-inner">
        <Link to="/" className="ps-lockup" aria-label="إيـــــرزا لاب">
          <Lockup size={60} />
        </Link>
        {/* On tablets the navigation folds into this menu so the header never crowds. */}
        <details className="ps-burger">
          <summary aria-label="القائمة"><span /><span /><span /></summary>
          <nav aria-label="التنقل الرئيسي">
            {NAV.map((item) => (
              <Link key={item.label} to={item.to} className={current === item.label ? 'is-active' : ''}>
                <Icon name={NAV_ICON[item.label] || 'about'} size={15} />
                {item.label}
              </Link>
            ))}
            <Link to="/portal/login">
              <Icon name="tests" size={15} />
              نتائج الفحوصات
            </Link>
          </nav>
        </details>
        <nav className="ps-nav" aria-label="التنقل الرئيسي">
          {NAV.map((item) => (
            <Link key={item.label} to={item.to} title={item.label} className={`ps-nav-item${current === item.label ? ' is-active' : ''}`}>
              <Icon name={NAV_ICON[item.label] || 'about'} size={15} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="ps-actions">
          <LanguageToggle />
          <Link className="ps-pill" to="/portal/login">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="6" y="4" width="12" height="17" rx="2" />
              <path d="M9 4V3h6v1M9 9h6M9 13h6M9 17h3" />
            </svg>
            نتائج الفحوصات
          </Link>
          <span className="ps-divider" aria-hidden="true" />
          <Link className="ps-pill" to="/book">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M8 3v4M16 3v4M3 10h18M8 14h2M14 14h2M8 17h2" />
            </svg>
            احجز موعد
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SectionTitle({ children }) {
  return (
    <h2 className="ps-sec-title">
      <span className="ps-sec-rule" />
      {children}
      <span className="ps-sec-rule" />
    </h2>
  );
}

export function PosterCard({ to, icon, title, text, meta }) {
  return (
    <li className="ps-card">
      <Link to={to}>
        <span className="ps-card-icon">{icon}</span>
        <span className="ps-card-title">{title}</span>
        {text && <span className="ps-card-text">{text}</span>}
        {meta && <span className="ps-card-meta">{meta}</span>}
        <span className="ps-card-go" aria-hidden="true">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </span>
      </Link>
    </li>
  );
}

export function NavyBand() {
  const items = [
    { label: 'موقعنا المميز', to: '/about#location' },
    { label: 'نتائج سريعة', to: '/portal/login' },
    { label: 'خصوصية تامة', to: '/about#privacy' },
    { label: 'ثقة تدوم', to: '/about#quality' },
  ];
  return (
    <section className="ps-band" aria-label="مزايا المعمل">
      <img className="ps-band-helix" src="/img/helix.svg" alt="" aria-hidden="true" />
      <strong className="ps-band-lead">
        <span>إيـــــرزا لاب</span> .. لاختيارك الأول لصحة أفضل
      </strong>
      <ul className="ps-band-list">
        {items.map((item) => (
          <li key={item.label}>
            <Link to={item.to}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function PosterPage({ title, sub, current, children, actions }) {
  return (
    <div className="ps-page" dir="rtl" lang="ar">
      <PosterHeader current={current} />
      <section className="ps-hero">
        <div className="ps-wrap">
          <h1 className="ps-hero-title">{title}</h1>
          {sub && <p className="ps-hero-sub">{sub}</p>}
          {actions}
        </div>
      </section>
      <main className="ps-main">{children}</main>
      <NavyBand />
      <PublicFooter />
    </div>
  );
}
