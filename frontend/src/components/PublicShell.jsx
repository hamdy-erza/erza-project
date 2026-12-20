import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Icon from './Icon.jsx';
import { useI18n } from '../i18n.jsx';
import '../fonts.css';

/* ------------------------------------------------------------------
   The public shell.

   The laboratory's poster fixes the frame of every public page: the
   white header with the flask lockup on the right, the navigation and
   the two actions on the left, and the navy footer at the bottom. The
   home page and the inner pages all wear that same frame, so a visitor
   never feels they have left the site.
------------------------------------------------------------------- */

/* The navigation of the poster, right to left. */
export const NAV = [
  { href: '/#home', label: 'الرئيسية', active: true },
  { href: '/#services', label: 'خدماتنا' },
  { href: '/#packages', label: 'باقات الفحص' },
  { href: '/#tests', label: 'دليل التحاليل' },
  { href: '/about', label: 'عن المعمل' },
  { href: '/#contact', label: 'تواصل معنا' }
];

/* The brand: a flask holding a DNA helix, then the name in the language
   of the page, the small Latin line and the tagline under it. */
export function Lockup() {
  const { lang } = useI18n();
  const english = lang === 'en';
  return (
    <span className="lockup">
      <span className="lockup-mark" aria-hidden="true">
        <svg viewBox="0 0 44 44" width="44" height="44" fill="none">
          <path d="M15.4 6.5h13.2" stroke="#01306b" strokeWidth="3.4" strokeLinecap="round" />
          <path
            d="M17.6 6.5v9.9L9.4 30.2c-1.1 1.9.3 4.3 2.5 4.3h20.2c2.2 0 3.6-2.4 2.5-4.3l-8.2-13.8V6.5"
            stroke="#01306b"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path d="M17 19.5c3.6 2.2 6.4 2.2 10 0M17 24.5c3.6 2.2 6.4 2.2 10 0M17 29.5c3.6 2.2 6.4 2.2 10 0" stroke="#029bd5" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M22 15.5v19" stroke="#029bd5" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </span>
      <span className="lockup-text">
        <strong>{english ? 'Erza Lab' : 'إيـــــرزا لاب'}</strong>
        <small>{english ? 'Medical laboratory' : 'Erza Lab'}</small>
        <em>{english ? 'Accuracy .. Trust .. Better health' : 'دقة.. ثقة.. صحة أفضل'}</em>
      </span>
    </span>
  );
}

export function PublicHeader({ current }) {
  return (
    <header className="pl-head" id="home">
      <div className="pl-wrap pl-head-inner">
        <Link to="/" className="pl-brand" aria-label="إيـــــرزا لاب">
          <Lockup />
        </Link>

        <nav className="pl-nav">
          {NAV.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={current === link.label ? 'active' : ''}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="pl-head-actions">
          <Link className="pl-btn pl-btn-dark" to="/portal/login">
            <Icon name="file" size={17} />
            نتائج الفحوصات
          </Link>
          <Link className="pl-btn pl-btn-navy" to="/book">
            <Icon name="calendar" size={17} />
            احجز موعد
          </Link>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  const { user } = useAuth();
  return (
    <footer className="site-footer pl-footer" id="contact">
      <span id="about" />
      <div className="pl-wrap footer-grid">
        <div>
          <Lockup />
          <p className="footer-lead">معمل تحاليل طبية في مدينة نصر، القاهرة. سحب عينات من المنزل ونتائج موقّعة تصلك أونلاين.</p>
        </div>
        <div>
          <h4>روابط سريعة</h4>
          <a href="/packages"><span className="foot-ic"><Icon name="packages" size={13} /></span>باقات الفحص</a>
          <a href="/tests"><span className="foot-ic"><Icon name="tests" size={13} /></span>دليل التحاليل</a>
          <Link to="/portal/login"><span className="foot-ic"><Icon name="file" size={13} /></span>نتائج التحاليل</Link>
          {user ? <Link to="/"><span className="foot-ic"><Icon name="grid" size={13} /></span>الدخول للنظام</Link>
                : <Link to="/login"><span className="foot-ic"><Icon name="lock" size={13} /></span>دخول العاملين</Link>}
        </div>
        <div>
          <h4>تواصل معنا</h4>
          <p><span className="foot-ic"><Icon name="mapPin" size={13} /></span><span>18 شارع النصر، مدينة نصر، القاهرة</span></p>
          <p><span className="foot-ic"><Icon name="phone" size={13} /></span><span dir="ltr">+20 2 2261 4400</span></p>
          <p><span className="foot-ic"><Icon name="clock" size={13} /></span><span>السبت – الخميس 07:30 – 22:00</span></p>
        </div>
      </div>
      <div className="pl-wrap footer-base">
        <span>© 2026 إيـــــرزا لاب · معمل تحاليل طبية</span>
        <span>النتائج تخص العينة المفحوصة فقط.</span>
      </div>
    </footer>
  );
}
