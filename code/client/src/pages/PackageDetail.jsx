import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { LanguageToggle, useI18n } from '../i18n.jsx';
import { TEST_INFO_EN } from '../testInfo.js';
import '../fonts.css';

/* One check-up package, for a visitor who clicked «أضف الباقة» on the home
   page. It shows what the package covers, test by test, what the visit
   involves, and how to book it. No price is shown on the public side. */

const PACKAGES = {
  shamela: {
    chip: 'فحص شامل',
    icon: 'clipboard',
    title: 'الباقة الشاملة',
    lead: '٢٤ تحليلاً أساسياً لصورة كاملة عن حالتك الصحية',
    about: 'الباقة الشاملة تجمع أهم التحاليل التي يطلبها الطبيب في الفحص الدوري، وتُسحب كلها من عينة واحدة في زيارة واحدة، ويراجع نتيجتها طبيب المعمل قبل صدورها.',
    hours: 24,
    tests: ['CBC', 'FBS', 'HBA1C', 'LFT', 'KFT', 'LIPID', 'TSH', 'URINE'],
    prep: ['الحضور صائماً من 8 إلى 12 ساعة، ويُسمح بشرب الماء.', 'إبلاغ الاستقبال بأي أدوية تُؤخذ بانتظام.', 'زيارة واحدة تكفي لسحب كل التحاليل.']
  },
  yearly: {
    chip: 'فحص دوري',
    icon: 'activity',
    title: 'الفحص السنوي',
    lead: 'فحص دوري للاطمئنان على وظائف الجسم الأساسية',
    about: 'الفحص السنوي هو الحد الأدنى الذي يطمئنك على وظائف الجسم الأساسية مرة كل سنة، ويصلح لمن لا يشكو من شيء ويريد متابعة منتظمة.',
    hours: 24,
    tests: ['CBC', 'FBS', 'KFT', 'LIPID', 'URINE'],
    prep: ['صيام من 8 ساعات قبل السحب.', 'يفضل الحضور في الصباح الباكر.', 'عينة البول تُؤخذ في المعمل.']
  },
  thyroid: {
    chip: 'الهرمونات',
    icon: 'beaker',
    title: 'باقة الغدة الدرقية',
    lead: 'تقييم كامل لوظائف الغدة عند وجود أعراض أو متابعة علاج',
    about: 'تقيس الباقة هرمون الغدة المنشط والثيروكسين الحر معاً، وهي المتابعة المعتادة لمن يتابع علاجاً للغدة أو يشكو من الإرهاق وزيادة الوزن أو تسارع النبض.',
    hours: 24,
    tests: ['TSH', 'FT4'],
    prep: ['يفضل السحب في الصباح.', 'أخبر الطبيب إذا كنت تتناول دواء للغدة، فبعض الحالات تُؤخذ بعد السحب.']
  },
  vitamins: {
    chip: 'البروتينات',
    icon: 'flask',
    title: 'باقة الفيتامينات والمعادن',
    lead: 'لمن يشكو من الإرهاق أو التساقط أو ضعف التركيز',
    about: 'تقيس الباقة فيتامين د وفيتامين ب12 مع صورة دم كاملة، وهي الثلاثة التي تفسّر غالباً الإرهاق وتساقط الشعر وضعف التركيز.',
    hours: 48,
    tests: ['VITD', 'B12', 'CBC'],
    prep: ['لا تحتاج تحضيراً خاصاً.', 'يمكن سحب العينة في أي وقت من اليوم.']
  }
};

const TEST_NAMES = {
  CBC: 'صورة دم كاملة', FBS: 'سكر صائم', HBA1C: 'السكر التراكمي', LFT: 'وظائف الكبد',
  KFT: 'وظائف الكلى', LIPID: 'دهون الدم', TSH: 'هرمون الغدة الدرقية', FT4: 'الثيروكسين الحر',
  VITD: 'فيتامين د', B12: 'فيتامين ب12', URINE: 'تحليل بول'
};

function Lockup() {
  const { lang } = useI18n();
  const english = lang === 'en';
  return (
    <span className="lockup">
      <span className="lockup-mark" aria-hidden="true">
        <svg viewBox="0 0 32 34" width="30" height="32" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3.5h8M13.6 3.5v7.2l-5.1 12.1A2.4 2.4 0 0010.7 26h10.6a2.4 2.4 0 002.2-3.2L18.4 10.7V3.5" />
          <path d="M10.2 17.4h11.6" />
          <path d="M26.6 6.6c0 0 2.1 2.4 2.1 3.7a2.1 2.1 0 11-4.2 0c0-1.3 2.1-3.7 2.1-3.7z" />
        </svg>
      </span>
      <span className="lockup-text">
        <strong>{english ? 'ERZA' : 'إيرزا'}</strong>
        <small>{english ? 'LABORATORY' : 'ERZA'}</small>
      </span>
    </span>
  );
}

export default function PackageDetail() {
  const { slug } = useParams();
  const { lang } = useI18n();
  const english = lang === 'en';
  const pack = PACKAGES[slug] || PACKAGES.shamela;

  return (
    <div className="site site-clone" dir="rtl" lang="ar">
      <header className="site-nav">
        <div className="site-wrap site-nav-inner">
          <Link to="/" className="site-brand"><Lockup /></Link>
          <nav className="site-links">
            <Link to="/">الرئيسية</Link>
            <Link to="/#packages">باقات الفحص</Link>
            <Link to="/#tests">دليل التحاليل</Link>
          </nav>
          <div className="site-actions">
            <LanguageToggle />
            <Link className="pill-outline" to="/portal/login">نتائج التحاليل</Link>
            <Link className="pill-solid" to="/#register">
              <Icon name="drop" size={16} />
              طلب سحب عينة من المنزل
            </Link>
          </div>
        </div>
      </header>

      <section className="pack-hero">
        <div className="site-wrap">
          <nav className="pack-crumbs">
            <Link to="/">الرئيسية</Link>
            <span>/</span>
            <Link to="/#packages">باقات الفحص</Link>
            <span>/</span>
            <em>{pack.title}</em>
          </nav>
          <span className="package-chip">{pack.chip}</span>
          <h1>{pack.title}</h1>
          <p>{pack.lead}</p>
        </div>
      </section>

      <section className="section clone-section">
        <div className="site-wrap pack-grid">
          <div>
            <h2 className="pack-h2">عن الباقة</h2>
            <p className="pack-text">{pack.about}</p>

            <h2 className="pack-h2">التحاليل داخل الباقة</h2>
            <ul className="pack-tests">
              {pack.tests.map((code) => (
                <li key={code}>
                  <Icon name="check" size={16} />
                  <span>{TEST_NAMES[code] || code}</span>
                  <em dir="ltr">{english && TEST_INFO_EN[code] ? TEST_INFO_EN[code].nameEn : code}</em>
                </li>
              ))}
            </ul>

            <h2 className="pack-h2">قبل الحضور</h2>
            <ul className="pack-prep">
              {pack.prep.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          <aside className="pack-side">
            <div className="pack-side-card">
              <div className="pack-side-row">
                <Icon name="clock" size={16} />
                <span>مدة النتيجة</span>
                <strong>خلال {pack.hours} ساعة</strong>
              </div>
              <div className="pack-side-row">
                <Icon name="flask" size={16} />
                <span>عدد التحاليل</span>
                <strong>{pack.tests.length} تحاليل</strong>
              </div>
              <div className="pack-side-row">
                <Icon name="mapPin" size={16} />
                <span>مكان السحب</span>
                <strong>في المعمل أو منزلك</strong>
              </div>
              <Link className="btn primary block" to="/#register">احجز هذه الباقة</Link>
              <a className="btn block pack-side-call" href="tel:+20222614400">
                <Icon name="phone" size={16} />
                اتصل بنا 19999
              </a>
              <small>الاستقبال يؤكد الميعاد ويشرح التحضير قبل الحضور.</small>
            </div>
          </aside>
        </div>
      </section>

      <footer className="site-footer">
        <div className="site-wrap footer-base">
          <span>© 2026 إيرزا · معمل تحاليل طبية</span>
          <span>النتائج تخص العينة المفحوصة فقط.</span>
        </div>
      </footer>
    </div>
  );
}
