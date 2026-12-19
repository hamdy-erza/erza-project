import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Icon from '../components/Icon.jsx';
import { api } from '../api.js';
import BrandMark from '../components/BrandMark.jsx';
import { LanguageToggle, useI18n } from '../i18n.jsx';
import { TEST_INFO_EN } from '../testInfo.js';
import '../fonts.css';

/* ------------------------------------------------------------------
   Public website.
   Arabic-first, right to left. It is a separate layer from the
   application behind the sign-in: no prices are shown here, the test
   catalogue keeps those for billing inside the system.
------------------------------------------------------------------- */

const LINKS = [
  { href: '#featured', label: 'الفحوصات' },
  { href: '#tests', label: 'دليل التحاليل' },
  { href: '#about', label: 'عن المعمل' },
  { href: '#how', label: 'كيف نعمل' },
  { href: '#contact', label: 'تواصل معنا' }
];

const FEATURES = [
  { icon: 'activity', title: 'تتبع العينة خطوة بخطوة', text: 'رقم تسلسلي من السحب حتى النتيجة' },
  { icon: 'clipboard', title: 'باقات فحص شاملة', text: 'أهم التحاليل في زيارة واحدة' },
  { icon: 'file', title: 'نتائج موقّعة أونلاين', text: 'تصلك فور مراجعة الطبيب المختص' },
  { icon: 'mapPin', title: 'سحب عينات من المنزل', text: 'مندوب مختص يزورك في موعدك' }
];

// The four things a patient actually wants to know, in one quiet line.
const PROMISES = [
  { icon: 'file', label: 'نتائج موقّعة من الطبيب' },
  { icon: 'mapPin', label: 'سحب عينات من المنزل' },
  { icon: 'clipboard', label: 'باقات فحص شاملة' },
  { icon: 'activity', label: 'تتبع العينة خطوة بخطوة' }
];

// The tests patients ask for most, named the way the laboratory names them.
const FEATURED = [
  { code: 'CBC', icon: 'drop', name: 'صورة دم كاملة', covers: 'الأنيميا والالتهابات ومكونات الدم', hours: 4 },
  { code: 'LFT', icon: 'flask', name: 'وظائف الكبد', covers: 'إنزيمات وبروتينات الكبد', hours: 24 },
  { code: 'KFT', icon: 'beaker', name: 'وظائف الكلى', covers: 'الكرياتينين واليوريا ومعدل الترشيح', hours: 24 },
  { code: 'FBS', icon: 'clock', name: 'سكر صائم', covers: 'مستوى السكر بعد صيام ٨ ساعات', hours: 3 },
  { code: 'LIPID', icon: 'chart', name: 'دهون الدم', covers: 'الكوليسترول والدهون الثلاثية', hours: 24 },
  { code: 'TSH', icon: 'activity', name: 'وظائف الغدة الدرقية', covers: 'هرمون الغدة المنشط', hours: 24 }
];

const PACKAGES = [
  {
    title: 'الباقة الشاملة',
    text: 'فحص دوري يغطي أهم مؤشرات الصحة العامة في زيارة واحدة.',
    items: ['صورة دم كاملة', 'سكر صائم', 'وظائف كبد', 'وظائف كلى', 'دهون الدم', 'هرمون الغدة']
  },
  {
    title: 'باقة السكري',
    text: 'متابعة دقيقة لمستوى السكر على المدى القصير والطويل.',
    items: ['سكر صائم', 'السكر التراكمي', 'وظائف كلى', 'تحليل بول']
  },
  {
    title: 'باقة الغدة الدرقية',
    text: 'تقييم كامل لوظائف الغدة عند وجود أعراض أو متابعة علاج.',
    items: ['هرمون الغدة الدرقية', 'الثيروكسين الحر']
  },
  {
    title: 'باقة الفيتامينات',
    text: 'لمن يشكو من الإرهاق أو التساقط أو ضعف التركيز.',
    items: ['فيتامين د', 'فيتامين ب12', 'صورة دم كاملة']
  }
];

// Every test offered by the laboratory. Names are the Arabic labels for
// the same catalogue the system uses for ordering and billing.
const TESTS = [
  { code: 'CBC', name: 'صورة دم كاملة', group: 'أمراض الدم', hours: 4 },
  { code: 'ESR', name: 'سرعة الترسيب', group: 'أمراض الدم', hours: 4 },
  { code: 'FBS', name: 'سكر صائم', group: 'الكيمياء الحيوية', hours: 3 },
  { code: 'HBA1C', name: 'السكر التراكمي', group: 'الكيمياء الحيوية', hours: 24 },
  { code: 'LIPID', name: 'دهون الدم', group: 'الكيمياء الحيوية', hours: 24 },
  { code: 'LFT', name: 'وظائف الكبد', group: 'الكيمياء الحيوية', hours: 24 },
  { code: 'KFT', name: 'وظائف الكلى', group: 'الكيمياء الحيوية', hours: 24 },
  { code: 'ELEC', name: 'أملاح الدم', group: 'الكيمياء الحيوية', hours: 12 },
  { code: 'TSH', name: 'هرمون الغدة الدرقية', group: 'الغدد الصماء', hours: 24 },
  { code: 'FT4', name: 'الثيروكسين الحر', group: 'الغدد الصماء', hours: 24 },
  { code: 'VITD', name: 'فيتامين د', group: 'الغدد الصماء', hours: 48 },
  { code: 'B12', name: 'فيتامين ب12', group: 'الغدد الصماء', hours: 48 },
  { code: 'CRP', name: 'بروتين سي التفاعلي', group: 'الأمصال والمناعة', hours: 6 },
  { code: 'URINE', name: 'تحليل بول', group: 'الباثولوجيا الإكلينيكية', hours: 4 },
  { code: 'STOOL', name: 'تحليل براز', group: 'الباثولوجيا الإكلينيكية', hours: 6 },
  { code: 'CULT', name: 'مزرعة بول وحساسية', group: 'الميكروبيولوجيا', hours: 72 }
];

const STEPS = [
  { icon: 'clipboard', title: 'احجز أو اطلب', text: 'احجز في المعمل أو اطلب سحب العينة من منزلك.' },
  { icon: 'drop', title: 'سحب العينة', text: 'نأخذ العينة ونمنحها رقم تسلسلي خاص بها.' },
  { icon: 'flask', title: 'التحليل', text: 'تُحلَّل العينة وتُراجع كل قيمة مقابل مداها الطبيعي.' },
  { icon: 'file', title: 'النتيجة', text: 'يراجع الطبيب النتيجة وتصلك نسخة موقعة.' }
];

export default function Landing() {
  const { lang } = useI18n();
  const english = lang === 'en';
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', gender: '', dob: '', email: '', test: '', note: '', password: '' });
  const [errors, setErrors] = useState({});
  const [ticket, setTicket] = useState(null);
  const [busy, setBusy] = useState(false);

  async function register(event) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const data = await api('/public/register', { method: 'POST', body: form });
      setTicket(data.reference);
      setForm({ name: '', phone: '', gender: '', dob: '', email: '', test: '', note: '', password: '' });
    } catch (error) {
      setErrors(error.fields || { name: error.message });
    } finally {
      setBusy(false);
    }
  }

  const matches = useMemo(() => {
    const q = query.trim();
    if (!q) return TESTS;
    return TESTS.filter((test) => `${test.name} ${test.code} ${test.group}`.includes(q));
  }, [query]);

  const goToResults = (event) => {
    event.preventDefault();
    document.getElementById('tests')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="site" dir="rtl" lang="ar">
      <header className="site-nav">
        <div className="site-wrap site-nav-inner">
          <Link to="/" className="site-brand">
            <span className="site-brand-mark">
              <BrandMark size={22} />
            </span>
            <span className="site-brand-text">
              <strong>إيرزا</strong>
              <small>ERZA LABORATORY</small>
            </span>
          </Link>

          <nav className="site-links">
            {LINKS.map((link) => (
              <a key={link.href} href={link.href}>{link.label}</a>
            ))}
          </nav>

          <div className="site-actions">
            <LanguageToggle />
            <a className="site-phone" href="tel:+20222614400">
              <Icon name="phone" size={16} />
              <span dir="ltr">19000</span>
            </a>
            <a className="btn site-outline" href="#register">احجز موعد</a>
            {user
              ? <Link className="btn primary" to="/">الدخول للنظام</Link>
              : <Link className="btn primary" to="/portal/login">دخول المرضى</Link>}
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="hero-media" role="img" aria-label="طبيب بمعطف أبيض وسماعة طبية في المعمل" />
        <div className="hero-overlay" />
        <div className="site-wrap hero-inner">
          <span className="hero-eyebrow">معمل تحاليل طبية · مدينة نصر، القاهرة</span>
          <h1>دقة نتائجك أولويتنا..<br />رعاية مخبرية بأعلى المعايير العالمية</h1>
          <p>أحدث أجهزة التحاليل وأدق الكواشف، مع سحب عينات من منزلك ونتائج موقّعة تصلك فور صدورها.</p>

          <form className="hero-search" onSubmit={goToResults}>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث عن تحليل أو باقة.. مثال: صورة دم كاملة، فيتامين د"
              aria-label="ابحث عن تحليل"
            />
            <button type="submit" className="hero-search-btn" aria-label="بحث">
              <Icon name="search" size={20} />
            </button>
          </form>

          <div className="hero-actions">
            <a className="btn primary large" href="#register">احجز موعد الآن</a>
            <a className="btn hero-outline large" href="#register">اطلب سحب عينة من المنزل</a>
          </div>

        </div>
      </section>

      <section className="promise-bar">
        <div className="site-wrap">
          <ul className="hero-promises">
            {PROMISES.map((item) => (
              <li key={item.label}>
                <Icon name={item.icon} size={20} />
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="featured">
        <div className="site-wrap">
          <div className="section-head">
            <span className="section-eyebrow">الفحوصات</span>
            <h2>الفحوصات الأكثر طلباً</h2>
            <p>كل فحص باسمه الطبي ومدة نتيجته. اختر ما تحتاجه، وتُسحب العينة في زيارة واحدة.</p>
          </div>
          <ul className="test-cards">
            {FEATURED.map((item) => (
              <li key={item.code}>
                <span className="test-card-icon"><Icon name={item.icon} size={20} /></span>
                <strong>{item.name}</strong>
                <em>{item.code}</em>
                <span className="test-card-covers">{item.covers}</span>
                <small>{english
                  ? `Result in ${item.hours} hours · Price on request`
                  : `النتيجة خلال ${item.hours} ساعة · السعر حسب الطلب`}</small>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section divided" id="tests">
        <div className="site-wrap">
          <div className="section-head">
            <span className="section-eyebrow">دليل التحاليل</span>
            <h2>التحاليل المتوفرة</h2>
            <p>ابحث بالاسم أو بالرمز، وستجد مدة النتيجة لكل تحليل. للاستفسار عن أي تحليل غير مذكور اتصل بنا.</p>
          </div>

          <div className="tests-toolbar">
            <div className="tests-search">
              <Icon name="search" size={20} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ابحث عن تحليل.. مثال: صورة دم كاملة أو CBC"
                aria-label="ابحث في دليل التحاليل"
              />
            </div>
            <span className="tests-count">{matches.length} تحليل</span>
          </div>

          <ul className="plain-rows">
            {matches.map((test) => (
              <li key={test.code}>
                <Link className="plain-row-link-main" to={`/tests/${test.code}`}>
                  <strong>{english ? (TEST_INFO_EN[test.code] ? TEST_INFO_EN[test.code].nameEn : test.name) : test.name}</strong>
                  <span>{english ? test.code : test.group}</span>
                </Link>
                <span className="plain-row-meta">{test.hours} ساعة · {test.code}</span>
              </li>
            ))}
          </ul>
          {matches.length === 0 && <p className="tests-empty">لا يوجد تحليل بهذا الاسم. اتصل بنا على 19000 ونساعدك في اختيار التحليل المناسب.</p>}
        </div>
      </section>

      <section className="section soft" id="about">
        <div className="site-wrap narrow">
          <span className="section-eyebrow">عن المعمل</span>
          <h2>دقة في كل خطوة، من سحب العينة حتى التقرير</h2>
          <p>يعمل المعمل على نظام واحد يربط كل عينة بطلبها ونتيجتها وتقريرها. يراجع أطباؤنا كل نتيجة ويوقّعونها قبل خروجها، وتصدر التقارير بالعربية والإنجليزية، وتُطبع أو تُرسل إلى طبيبك.</p>
          <p>العينة تُسحب وتُحلَّل داخل المعمل نفسه، ولكل عينة رقم تسلسلي واحد من السحب حتى التقرير، مع مدى طبيعي لكل تحليل وتنبيه للقيم المرتفعة والمنخفضة. مواعيد العمل: السبت – الخميس 07:30 – 22:00، والجمعة 10:00 – 18:00.</p>
        </div>
      </section>

      <section className="section" id="how">
        <div className="site-wrap">
          <div className="section-head">
            <span className="section-eyebrow">كيف نعمل</span>
            <h2>أربع خطوات من الحجز حتى النتيجة</h2>
          </div>
          <ol className="plain-steps">
            {STEPS.map((step) => (
              <li key={step.title}>
                <span className="step-mark"><Icon name={step.icon} size={20} /></span>
                <div><strong>{step.title}</strong><span>{step.text}</span></div>
              </li>
            ))}
          </ol>
        </div>
      </section>


      <section className="section" id="register">
        <div className="site-wrap register-grid">
          <div>
            <span className="section-eyebrow">حجز وتسجيل</span>
            <h2>سجّل بياناتك واحنا نتصل بيك</h2>
            <p>سيب اسمك ورقم موبايلك، وفريق الاستقبال هيتواصل معاك لتأكيد الميعاد أو ميعاد سحب العينة من البيت. التسجيل بياخد دقيقة، وبيوصلك رقم حجز تتابعه بيه.</p>
            <p className="plain-note">ميعاد في نفس اليوم أو في أقرب وقت يناسبك، وسحب عينة من المنزل داخل مدينة نصر والمناطق المجاورة، ونتيجتك تصلك موقّعة من الطبيب المختص.</p>
          </div>

          <div className="register-card">
            {ticket ? (
              <div className="register-done">
                <span className="register-done-mark"><Icon name="check" size={22} /></span>
                <h3>تم التسجيل</h3>
                <p>وصلنا بياناتك، وهنكلمك على الرقم اللي كتبته لتأكيد الميعاد.</p>
                <p className="register-ref">رقم الحجز: <strong dir="ltr">{ticket}</strong></p>
                <p>بقى عندك حساب: ادخل بيه برقم الموبايل وكلمة المرور اللي اخترتها عشان تشوف مواعيدك ونتايجك.</p>
                <Link className="btn primary block" to="/portal/login" style={{ marginBottom: 10 }}>دخول حسابي</Link>
                <button className="btn" type="button" onClick={() => setTicket(null)}>تسجيل شخص تاني</button>
              </div>
            ) : (
              <form onSubmit={register} noValidate>
                <h3>بيانات التسجيل</h3>
                <label className="field">
                  <span>الاسم بالكامل *</span>
                  <input
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    placeholder="مثال: أحمد مصطفى"
                  />
                  {errors.name && <em className="field-error">{errors.name}</em>}
                </label>
                <label className="field">
                  <span>رقم الموبايل *</span>
                  <input
                    value={form.phone}
                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    placeholder="01xxxxxxxxx"
                    dir="ltr"
                    inputMode="tel"
                  />
                  {errors.phone && <em className="field-error">{errors.phone}</em>}
                </label>
                <label className="field">
                  <span>النوع *</span>
                  <select
                    value={form.gender}
                    onChange={(event) => setForm({ ...form, gender: event.target.value })}
                  >
                    <option value="">اختر</option>
                    <option value="Male">ذكر</option>
                    <option value="Female">أنثى</option>
                  </select>
                  {errors.gender && <em className="field-error">{errors.gender}</em>}
                </label>
                <label className="field">
                  <span>تاريخ الميلاد *</span>
                  <input
                    type="date"
                    value={form.dob}
                    onChange={(event) => setForm({ ...form, dob: event.target.value })}
                    dir="ltr"
                  />
                  {errors.dob && <em className="field-error">{errors.dob}</em>}
                </label>
                <label className="field">
                  <span>البريد الإلكتروني (اختياري)</span>
                  <input
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    placeholder="name@example.com"
                    dir="ltr"
                  />
                </label>
                <label className="field">
                  <span>التحليل أو الباقة المطلوبة</span>
                  <select
                    value={form.test}
                    onChange={(event) => setForm({ ...form, test: event.target.value })}
                  >
                    <option value="">مش متأكد — استشارة</option>
                    {PACKAGES.map((item) => <option key={item.title} value={item.title}>{item.title}</option>)}
                    {TESTS.map((test) => <option key={test.code} value={test.name}>{test.name}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>كلمة المرور *</span>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                    placeholder="8 حروف على الأقل"
                    dir="ltr"
                    autoComplete="new-password"
                  />
                  {errors.password && <em className="field-error">{errors.password}</em>}
                </label>
                <label className="field">
                  <span>ملاحظات (اختياري)</span>
                  <input
                    value={form.note}
                    onChange={(event) => setForm({ ...form, note: event.target.value })}
                    placeholder="مثال: عايز سحب من البيت"
                  />
                </label>
                <button className="btn primary block" type="submit" disabled={busy}>
                  {busy ? '...' : 'تأكيد التسجيل'}
                </button>
                <small className="register-note">بياناتك بتستخدم لتأكيد الميعاد فقط.</small>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="section soft" id="contact">
        <div className="site-wrap contact-grid">
          <div>
            <span className="section-eyebrow">تواصل معنا</span>
            <h2>18 شارع النصر، مدينة نصر</h2>
            <p className="contact-lead">الدور الأرضي، بجوار البوابة الخلفية للمبنى. يوجد انتظار داخل المعمل.</p>
            <div className="plain-contact">
              <p><Icon name="clock" size={16} /><span>السبت – الخميس: 07:30 – 22:00 · الجمعة: 10:00 – 18:00</span></p>
              <p><Icon name="phone" size={16} /><span dir="ltr">+20 2 2261 4400</span></p>
              <p><Icon name="mail" size={16} /><span dir="ltr">reports@erza-lab.com</span></p>
              <p><Icon name="mapPin" size={16} /><span>مدينة نصر، القاهرة، مصر</span></p>
            </div>
          </div>
          <div className="contact-card">
            <h3>دخول العاملين بالمعمل</h3>
            <p>أطباء المعمل والفنيون وموظفو الاستقبال يدخلون إلى نظام إدارة المعمل من هنا.</p>
            <Link className="btn primary block" to={user ? '/' : '/login'}>
              {user ? 'الدخول للنظام' : 'تسجيل الدخول'}
              <Icon name="arrowLeft" size={16} />
            </Link>
            <small>المرضى يستلمون النتائج من الاستقبال أو من الطبيب المعالج.</small>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="site-wrap site-footer-inner">
          <span>© 2026 إيرزا · معمل تحاليل طبية</span>
          <span>النتائج تخص العينة المفحوصة فقط.</span>
        </div>
      </footer>
    </div>
  );
}
