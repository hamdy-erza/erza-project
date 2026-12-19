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

/* The brand reads as one name in two scripts: the heavy name in the
   language of the page, with the small Latin line under it either way. */
function Lockup() {
  const { lang } = useI18n();
  const english = lang === 'en';
  return (
    <span className="lockup">
            <span className="lockup-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="38" height="38" fill="none">
          {/* the base and the arm of the microscope */}
          <path d="M9 34h22c0-2.6-2.2-4.4-5-4.4H14c-2.8 0-5 1.8-5 4.4z" fill="#0b2740" />
          <path d="M22.6 8.6c4.4 2.4 6.4 8.6 3.4 14.2-1.7 3.2-4.6 5.2-7.7 5.6" stroke="#0b2740" strokeWidth="3.4" strokeLinecap="round" />
          {/* the stage */}
          <path d="M12.5 20.5h11.5" stroke="#0b2740" strokeWidth="3" strokeLinecap="round" />
          {/* the tube, in teal, tilted the way a binocular head sits */}
          <path d="M23.8 5.2l6.6 4.4-5.4 8.2-6.6-4.4z" fill="#12a3a3" />
          <path d="M27.2 3.2l3.6 2.4-2 3.1-3.6-2.4z" fill="#0b2740" />
          {/* a drop of sample on the stage */}
          <circle cx="16.4" cy="17.2" r="1.6" fill="#12a3a3" />
        </svg>
      </span>
      <span className="lockup-text">
        <strong>{english ? 'ERZA' : 'إيرزا'}</strong>
        <small>{english ? 'LABORATORY' : 'Eirza Lab'}</small>
      </span>
    </span>
  );
}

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
    <div className="site site-clone" dir="rtl" lang="ar">
      {/* thin contact bar */}
      <div className="topbar">
        <div className="site-wrap topbar-inner">
          <div className="topbar-side">
            <a href="tel:+20222614400"><Icon name="phone" size={16} /><span>الخط الساخن <span dir="ltr">19999</span></span></a>
            <LanguageToggle />
            <span className="topbar-divider" />
            <Link className="topbar-portal" to="/portal/login">
              <Icon name="user" size={16} />
              بوابة المريض
              <span className="topbar-login">تسجيل الدخول</span>
            </Link>
          </div>
        </div>
      </div>

      <header className="site-nav" id="home">
        <div className="site-wrap site-nav-inner">
          <div className="site-actions">
            <Link className="pill-solid" to="/book">
              <Icon name="drop" size={16} />
              طلب سحب عينة من المنزل
            </Link>
            <Link className="pill-outline" to="/portal/login">
              <Icon name="file" size={16} />
              نتائج التحاليل
            </Link>
          </div>

          <nav className="site-links">
            {LINKS.map((link) => (
              <a key={link.label} href={link.href} className={link.active ? 'active' : ''}>{link.label}</a>
            ))}
          </nav>

          <Link to="/" className="site-brand"><Lockup /></Link>
        </div>
      </header>

      {/* hero: the picture on one side, the message on the other */}
      <section className="hero2">
        <div className="hero2-photo" role="img" aria-label="فني يحلل عينة في المعمل" />
        <div className="hero2-copy">
          <h1>
            دقة نتائجك أولويتنا.
            <span>رعاية مخبرية بمعايير عالمية</span>
          </h1>
          <p>أحدث الأجهزة لضمان صحتك، نتائج دقيقة معتمدة وسرعة</p>

          <form className="hero2-search" onSubmit={search}>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث عن تحليل، باقة أو خدمة طبية..."
              aria-label="ابحث عن تحليل، باقة أو خدمة طبية"
            />
            <button type="submit" aria-label="ابحث الآن">
              <Icon name="search" size={18} />
              <span>ابحث الآن</span>
            </button>
          </form>

          <div className="hero2-chips">
            <a href="#tests"><Icon name="drop" size={16} />صورة دم كاملة CBC</a>
            <a href="#packages"><Icon name="clipboard" size={16} />باقة الفحص الشامل</a>
            <a href="#tests"><Icon name="flask" size={16} />فيتامين د</a>
            <a href="#tests"><Icon name="activity" size={16} />السكر التراكمي</a>
          </div>

          <div className="hero2-actions">
            <Link className="btn primary" to="/book">
              <Icon name="drop" size={16} />
              طلب سحب عينة من المنزل
            </Link>
            <Link className="btn hero2-outline" to="/book">
              <Icon name="mapPin" size={16} />
              حجز موعد بالفرع
            </Link>
          </div>
        </div>
      </section>

      {/* the three promises, sitting on the edge of the picture */}
      <section className="trust-row">
        <div className="site-wrap trust-grid">
          {TRUST.map((item) => (
            <div className="trust-card" key={item.title}>
              <span className="trust-icon"><Icon name={item.icon} size={20} /></span>
              <div>
                <strong>{item.title}</strong>
                <small>{item.text}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* check-up packages */}
      <section className="section clone-section" id="packages">
        <div className="site-wrap">
          <div className="clone-head">
            <h2>باقات الفحص الشامل</h2>
            <p>اطمن على صحتك وامنح اسرتك بدايات دوره متكاملة</p>
          </div>

          <ul className="package-cards">
            {PACKAGES.map((item) => (
              <li key={item.slug}>
                <span className="package-chip">{item.chip}</span>
                <span className="package-icon"><Icon name={item.icon} size={20} /></span>
                <strong>{item.title}</strong>
                <small>{item.text}</small>
                <Link className="package-add" to={`/packages/${item.slug}`}>أضف الباقة</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* the test guide */}
      <section className="section clone-section" id="tests">
        <div className="site-wrap">
          <div className="clone-head">
            <h2>دليل التحاليل والفحوصات</h2>
            <p>أكثر من ١٢٠ تحليلاً معتمداً بدقة عالية</p>
          </div>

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

          <div className="clone-more">
            <a className="btn clone-outline" href="#tests">عرض جميع التحاليل (+١٢٠ تحليل)</a>
          </div>
        </div>
      </section>

      <footer className="site-footer" id="contact">
        <span id="about" />
        <div className="site-wrap footer-grid">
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
        <div className="site-wrap footer-base">
          <span>© 2026 إيرزا · معمل تحاليل طبية</span>
          <span>النتائج تخص العينة المفحوصة فقط.</span>
        </div>
      </footer>
    </div>
  );
}
