import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Icon from '../components/Icon.jsx';
import { LanguageToggle, useI18n } from '../i18n.jsx';
import { TEST_INFO_EN } from '../testInfo.js';
import '../fonts.css';

/* ------------------------------------------------------------------
   Public website.

   Arabic first, right to left, with English one click away. The page is
   laid out the way a visitor expects a laboratory website: a thin contact
   bar, the header with the name and the two actions, the picture with the
   search, the three promises, the check-up packages, then the test guide.
   No price is shown anywhere on this side of the system: prices belong to
   billing inside the application.
------------------------------------------------------------------- */

const LINKS = [
  { href: '#about', label: 'عن المعمل' },
  { href: '#contact', label: 'فروعنا' },
  { href: '#book', label: 'خدمة السحب المنزلي' },
  { href: '#tests', label: 'دليل التحاليل' },
  { href: '#packages', label: 'باقات الفحص' },
  { href: '#home', label: 'الرئيسية', active: true }
];

/* The three things a visitor checks before booking anything. */
const TRUST = [
  { icon: 'shield', title: 'شهادات جودة معتمدة', text: 'أجهزة معايرة وكواشف مرخّصة في كل قسم' },
  { icon: 'file', title: 'نتائج التحاليل أونلاين', text: 'تصل على حسابك فور اعتماد الطبيب' },
  { icon: 'drop', title: 'سحب عينات منزلي', text: 'مندوب مختص يزورك في الميعاد' }
];

/* Check-up packages. Each one carries the group it belongs to and the tests
   it contains; the visitor opens it to see the detail before booking. */
const PACKAGES = [
  {
    slug: 'shamela',
    chip: 'فحص شامل',
    icon: 'clipboard',
    title: 'الباقة الشاملة',
    text: '٢٤ تحليلاً أساسياً لصورة كاملة عن حالتك الصحية',
    items: ['صورة دم كاملة', 'سكر صائم', 'وظائف كبد', 'وظائف كلى', 'دهون الدم', 'هرمون الغدة']
  },
  {
    slug: 'yearly',
    chip: 'فحص دوري',
    icon: 'activity',
    title: 'الفحص السنوي',
    text: 'فحص دوري للاطمئنان على وظائف الجسم الأساسية',
    items: ['صورة دم كاملة', 'سكر صائم', 'وظائف كلى', 'دهون الدم', 'تحليل بول']
  },
  {
    slug: 'thyroid',
    chip: 'الهرمونات',
    icon: 'beaker',
    title: 'باقة الغدة الدرقية',
    text: 'تقييم كامل لوظائف الغدة عند وجود أعراض أو متابعة علاج',
    items: ['هرمون الغدة المنشط TSH', 'الثيروكسين الحر FT4']
  },
  {
    slug: 'vitamins',
    chip: 'البروتينات',
    icon: 'flask',
    title: 'باقة الفيتامينات والمعادن',
    text: 'لمن يشكو من الإرهاق أو التساقط أو ضعف التركيز',
    items: ['فيتامين د', 'فيتامين ب12', 'صورة دم كاملة']
  }
];

/* The groups the test guide is filtered by. */
const GROUPS = ['الكل', 'الكيمياء', 'الهرمونات', 'الفيتامينات', 'وظائف الأعضاء', 'أمراض الدم'];

// Every test offered by the laboratory, named the way the laboratory names it.
const TESTS = [
  { code: 'CBC', name: 'صورة دم كاملة', group: 'أمراض الدم', hours: 4 },
  { code: 'ESR', name: 'سرعة الترسيب', group: 'أمراض الدم', hours: 4 },
  { code: 'FBS', name: 'سكر صائم', group: 'الكيمياء', hours: 3 },
  { code: 'HBA1C', name: 'السكر التراكمي', group: 'الكيمياء', hours: 24 },
  { code: 'LIPID', name: 'دهون الدم', group: 'الكيمياء', hours: 24 },
  { code: 'LFT', name: 'وظائف الكبد', group: 'وظائف الأعضاء', hours: 24 },
  { code: 'KFT', name: 'وظائف الكلى', group: 'وظائف الأعضاء', hours: 24 },
  { code: 'ELEC', name: 'أملاح الدم', group: 'الكيمياء', hours: 12 },
  { code: 'TSH', name: 'هرمون الغدة الدرقية', group: 'الهرمونات', hours: 24 },
  { code: 'FT4', name: 'الثيروكسين الحر', group: 'الهرمونات', hours: 24 },
  { code: 'VITD', name: 'فيتامين د', group: 'الفيتامينات', hours: 48 },
  { code: 'B12', name: 'فيتامين ب12', group: 'الفيتامينات', hours: 48 },
  { code: 'CRP', name: 'بروتين سي التفاعلي', group: 'وظائف الأعضاء', hours: 6 },
  { code: 'URINE', name: 'تحليل بول', group: 'وظائف الأعضاء', hours: 4 },
  { code: 'STOOL', name: 'تحليل براز', group: 'وظائف الأعضاء', hours: 6 },
  { code: 'CULT', name: 'مزرعة بول وحساسية', group: 'وظائف الأعضاء', hours: 72 }
];

/* The brand: a flask holding a DNA helix, then the name in the language of
   the page, the small Latin line and the tagline under it. The mark always
   sits on the outer left edge of the lockup, in both directions. */
function Lockup() {
  const { lang } = useI18n();
  const english = lang === 'en';
  return (
    <span className="lockup">
      <span className="lockup-mark" aria-hidden="true">
        <svg viewBox="0 0 44 44" width="44" height="44" fill="none">
          {/* the flask */}
          <path d="M15.4 6.5h13.2" stroke="#0d2b52" strokeWidth="3.4" strokeLinecap="round" />
          <path
            d="M17.6 6.5v9.9L9.4 30.2c-1.1 1.9.3 4.3 2.5 4.3h20.2c2.2 0 3.6-2.4 2.5-4.3l-8.2-13.8V6.5"
            stroke="#0d2b52"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* the helix inside the flask */}
          <path d="M17 19.5c3.6 2.2 6.4 2.2 10 0M17 24.5c3.6 2.2 6.4 2.2 10 0M17 29.5c3.6 2.2 6.4 2.2 10 0" stroke="#0f9aa8" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M22 15.5v19" stroke="#0f9aa8" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </span>
      <span className="lockup-text">
        <strong>{english ? 'Erza Lab' : 'إيرزا لاب'}</strong>
        <small>{english ? 'Medical laboratory' : 'Erza Lab'}</small>
        <em>{english ? 'Accuracy .. Trust .. Better health' : 'دقة.. ثقة.. صحة أفضل'}</em>
      </span>
    </span>
  );
}

/* The navigation of the poster, right to left. */
const NAV = [
  { href: '#home', label: 'الرئيسية', active: true },
  { href: '#services', label: 'خدماتنا' },
  { href: '#packages', label: 'باقات الفحص' },
  { href: '#tests', label: 'دليل التحاليل' },
  { href: '#about', label: 'عن المعمل' },
  { href: '#contact', label: 'تواصل معنا' }
];

/* The white band that sits over the bottom of the hero. */
const FEATURES = [
  { icon: 'headset', title: 'خدمة عملاء متميزة' },
  { icon: 'target', title: 'دقة عالية في التحليل' },
  { icon: 'users', title: 'فريق طبي متخصص' },
  { icon: 'bolt', title: 'سرعة في النتائج' },
  { icon: 'shield', title: 'جودة مضمونة' }
];

/* خدماتنا: the five doors into the laboratory. */
const SERVICES = [
  {
    icon: 'clipboard',
    title: 'دليل التحاليل',
    text: 'كل التحاليل في مكان واحد',
    href: '#tests'
  },
  {
    icon: 'beaker',
    title: 'باقات الفحص',
    text: 'باقات متنوعة تناسب احتياجاتك',
    href: '#packages'
  },
  {
    icon: 'drop',
    title: 'تحاليل الهرمونات',
    text: 'لصحة أفضل وحياة أعمق',
    href: '#tests'
  },
  {
    icon: 'activity',
    title: 'خدمات خاصة',
    text: 'تحاليل متخصصة ودقيقة',
    href: '#tests'
  },
  {
    icon: 'microscope',
    title: 'التحاليل الروتينية',
    text: 'فحوصات شاملة وموثوقة',
    href: '#tests'
  }
];

/* The navy band above the footer. */
const FOOT_STRIP = [
  { icon: 'shield', title: 'ثقة تدوم' },
  { icon: 'lock', title: 'خصوصية تامة' },
  { icon: 'clock', title: 'نتائج سريعة' },
  { icon: 'mapPin', title: 'موقعنا المميز' }
];

export default function Landing() {
  const { lang } = useI18n();
  const english = lang === 'en';
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('الكل');

  const matches = useMemo(() => {
    const q = query.trim();
    return TESTS.filter((test) => {
      const inGroup = group === 'الكل' || test.group === group;
      const inQuery = !q || `${test.name} ${test.code} ${test.group}`.includes(q);
      return inGroup && inQuery;
    });
  }, [query, group]);

  const search = (event) => {
    event.preventDefault();
    document.getElementById('tests')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="site site-clone pl" dir="rtl" lang="ar">
      <header className="pl-head" id="home">
        <div className="pl-wrap pl-head-inner">
          <div className="pl-head-actions">
            <Link className="pl-btn pl-btn-navy" to="/book">
              <Icon name="calendar" size={17} />
              احجز موعد
            </Link>
            <Link className="pl-btn pl-btn-dark" to="/portal/login">
              <Icon name="file" size={17} />
              نتائج الفحوصات
            </Link>
          </div>

          <nav className="pl-nav">
            {NAV.map((link) => (
              <a key={link.label} href={link.href} className={link.active ? 'active' : ''}>
                {link.label}
              </a>
            ))}
          </nav>

          <Link to="/" className="pl-brand" aria-label="إيرزا لاب">
            <Lockup />
          </Link>
        </div>
      </header>

      <section className="pl-hero">
        <div className="pl-hero-art" aria-hidden="true" />
        <div className="pl-wrap pl-hero-inner">
          <div className="pl-hero-photo" role="img" aria-label="فني تحاليل يعمل على الميكروسكوب" />
          <div className="pl-hero-copy">
            <h1>إيرزا لاب</h1>
            <h2>معمل التحاليل الطبية المتكامل</h2>
            <p className="pl-hero-rule">
              <span className="pl-hero-line" />
              دقة في التحليل.. ثقة في النتيجة
              <span className="pl-hero-line" />
            </p>
            <Link className="pl-cta" to="/book">
              اعرف المزيد
              <Icon name="arrowLeft" size={17} />
            </Link>
          </div>
        </div>

        <div className="pl-wrap">
          <ul className="pl-features">
            {FEATURES.map((item) => (
              <li key={item.title}>
                <span className="pl-feature-icon"><Icon name={item.icon} size={26} /></span>
                <strong>{item.title}</strong>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pl-services" id="services">
        <div className="pl-wrap">
          <h2 className="pl-title"><span />خدماتنا<span /></h2>
          <ul className="pl-service-cards">
            {SERVICES.map((item) => (
              <li key={item.title}>
                <span className="pl-service-icon"><Icon name={item.icon} size={40} /></span>
                <strong>{item.title}</strong>
                <small>{item.text}</small>
                <a className="pl-service-go" href={item.href} aria-label={item.title}>
                  <Icon name="arrowLeft" size={15} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pl-search" id="search">
        <div className="pl-wrap pl-search-inner">
          <div className="pl-search-copy">
            <h2>ابحث عن تحليلك</h2>
            <p>اكتب اسم التحليل أو رمزه، أو اختر من دليل التحاليل بالأسفل.</p>
          </div>
          <form className="pl-search-form" onSubmit={search}>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث عن تحليل، باقة أو خدمة طبية..."
              aria-label="ابحث عن تحليل، باقة أو خدمة طبية"
            />
            <button type="submit">
              <Icon name="search" size={18} />
              <span>ابحث الآن</span>
            </button>
          </form>
        </div>
      </section>

      <section className="pl-section" id="packages">
        <div className="pl-wrap">
          <h2 className="pl-title"><span />باقات الفحص<span /></h2>
          <p className="pl-sub">باقات مختارة تجمع التحاليل التي يطلبها الطبيب في فحص واحد.</p>

          <ul className="package-cards">
            {PACKAGES.map((item) => (
              <li key={item.slug}>
                <span className="package-chip">{item.chip}</span>
                <span className="package-icon"><Icon name={item.icon} size={20} /></span>
                <strong>{item.title}</strong>
                <small>{item.text}</small>
                <Link className="package-add" to={`/packages/${item.slug}`}>تفاصيل الباقة</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pl-section" id="tests">
        <div className="pl-wrap">
          <h2 className="pl-title"><span />دليل التحاليل والفحوصات<span /></h2>
          <p className="pl-sub">أكثر من ١٢٠ تحليلاً معتمداً بدقة عالية</p>

          <div className="guide-chips">
            {GROUPS.map((name) => (
              <button
                key={name}
                type="button"
                className={group === name ? 'guide-chip active' : 'guide-chip'}
                onClick={() => setGroup(name)}
              >
                {name}
              </button>
            ))}
          </div>

          <ul className="guide-cards">
            {matches.map((test) => (
              <li key={test.code}>
                <Link to={`/tests/${test.code}`}>
                  <strong>
                    {english && TEST_INFO_EN[test.code] ? TEST_INFO_EN[test.code].nameEn : test.name}
                    <em dir="ltr">({english ? test.name : TEST_INFO_EN[test.code] ? TEST_INFO_EN[test.code].nameEn : test.code})</em>
                  </strong>
                  <small><Icon name="clock" size={16} />النتيجة خلال {test.hours} ساعة</small>
                </Link>
              </li>
            ))}
          </ul>

          <div className="pl-more">
            <a className="pl-cta pl-cta-ghost" href="#tests">عرض جميع التحاليل (+١٢٠ تحليل)</a>
          </div>
        </div>
      </section>

      <section className="pl-strip">
        <div className="pl-wrap pl-strip-inner">
          <strong className="pl-strip-lead">إيرزا لاب .. لاختيارك الأول لصحة أفضل</strong>
          <ul>
            {FOOT_STRIP.map((item) => (
              <li key={item.title}>
                <Icon name={item.icon} size={24} />
                <span>{item.title}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="site-footer pl-footer" id="contact">
        <span id="about" />
        <div className="pl-wrap footer-grid">
          <div>
            <Lockup />
            <p className="footer-lead">معمل تحاليل طبية في مدينة نصر، القاهرة. سحب عينات من المنزل ونتائج موقّعة تصلك أونلاين.</p>
          </div>
          <div>
            <h4>روابط سريعة</h4>
            <a href="#packages">باقات الفحص</a>
            <a href="#tests">دليل التحاليل</a>
            <Link to="/portal/login">نتائج التحاليل</Link>
            {user ? <Link to="/">الدخول للنظام</Link> : <Link to="/login">دخول العاملين</Link>}
          </div>
          <div>
            <h4>تواصل معنا</h4>
            <p><Icon name="mapPin" size={16} /><span>18 شارع النصر، مدينة نصر، القاهرة</span></p>
            <p><Icon name="phone" size={16} /><span dir="ltr">+20 2 2261 4400</span></p>
            <p><Icon name="clock" size={16} /><span>السبت – الخميس 07:30 – 22:00</span></p>
          </div>
        </div>
        <div className="pl-wrap footer-base">
          <span>© 2026 إيرزا لاب · معمل تحاليل طبية</span>
          <span>النتائج تخص العينة المفحوصة فقط.</span>
        </div>
      </footer>
    </div>
  );
}
