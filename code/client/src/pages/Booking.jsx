import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { api } from '../api.js';
import { LanguageToggle, useI18n } from '../i18n.jsx';
import '../fonts.css';

/* Booking, in its own page so that the home page stays exactly the reference
   layout. A visitor leaves a name and a mobile number, gets a booking
   reference, and the reception desk calls to confirm. */

const TESTS = [
  'صورة دم كاملة', 'سكر صائم', 'السكر التراكمي', 'دهون الدم', 'وظائف الكبد',
  'وظائف الكلى', 'هرمون الغدة الدرقية', 'فيتامين د', 'فيتامين ب12', 'تحليل بول'
];

const PACKAGES = ['الباقة الشاملة', 'الفحص السنوي', 'باقة الغدة الدرقية', 'باقة الفيتامينات والمعادن'];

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

export default function Booking() {
  const [form, setForm] = useState({ name: '', phone: '', gender: '', dob: '', email: '', test: '', note: '', password: '' });
  const [errors, setErrors] = useState({});
  const [ticket, setTicket] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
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
            <Link className="pill-solid" to="/book">
              <Icon name="drop" size={16} />
              طلب سحب عينة من المنزل
            </Link>
          </div>
        </div>
      </header>

      <section className="pack-hero">
        <div className="site-wrap">
          <h1>حجز وتسجيل</h1>
          <p>سجّل بياناتك واحنا نتصل بيك لتأكيد الميعاد أو ميعاد سحب العينة من البيت.</p>
        </div>
      </section>

      <section className="section clone-section">
        <div className="site-wrap book-grid">
          <div>
            <h2 className="pack-h2">ميعاد يناسبك</h2>
            <p className="pack-text">ميعاد في نفس اليوم أو في أقرب وقت يناسبك، وسحب عينة من المنزل داخل مدينة نصر والمناطق المجاورة، ونتيجتك تصلك موقّعة من الطبيب المختص.</p>
            <ul className="pack-prep" style={{ marginTop: 14 }}>
              <li>التسجيل بياخد دقيقة، وبيوصلك رقم حجز تتابعه بيه.</li>
              <li>فريق الاستقبال بيتواصل معاك لتأكيد الميعاد.</li>
              <li>بعد التسجيل بيبقى عندك حساب تشوف بيه مواعيدك ونتايجك.</li>
            </ul>
            <p className="plain-contact" style={{ marginTop: 18 }}>
              <Icon name="phone" size={16} />
              <span dir="ltr">+20 2 2261 4400</span>
            </p>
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
              <form onSubmit={submit} noValidate>
                <h3>بيانات التسجيل</h3>
                <label className="field">
                  <span>الاسم بالكامل *</span>
                  <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="مثال: أحمد مصطفى" />
                  {errors.name && <em className="field-error">{errors.name}</em>}
                </label>
                <label className="field">
                  <span>رقم الموبايل *</span>
                  <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="01xxxxxxxxx" dir="ltr" inputMode="tel" />
                  {errors.phone && <em className="field-error">{errors.phone}</em>}
                </label>
                <label className="field">
                  <span>النوع *</span>
                  <select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}>
                    <option value="">اختر</option>
                    <option value="Male">ذكر</option>
                    <option value="Female">أنثى</option>
                  </select>
                  {errors.gender && <em className="field-error">{errors.gender}</em>}
                </label>
                <label className="field">
                  <span>تاريخ الميلاد *</span>
                  <input type="date" value={form.dob} onChange={(event) => setForm({ ...form, dob: event.target.value })} dir="ltr" />
                  {errors.dob && <em className="field-error">{errors.dob}</em>}
                </label>
                <label className="field">
                  <span>البريد الإلكتروني (اختياري)</span>
                  <input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="name@example.com" dir="ltr" />
                </label>
                <label className="field">
                  <span>التحليل أو الباقة المطلوبة</span>
                  <select value={form.test} onChange={(event) => setForm({ ...form, test: event.target.value })}>
                    <option value="">مش متأكد — استشارة</option>
                    {PACKAGES.map((name) => <option key={name} value={name}>{name}</option>)}
                    {TESTS.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>كلمة المرور *</span>
                  <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="8 حروف على الأقل" dir="ltr" autoComplete="new-password" />
                  {errors.password && <em className="field-error">{errors.password}</em>}
                </label>
                <label className="field">
                  <span>ملاحظات (اختياري)</span>
                  <input value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="مثال: عايز سحب من البيت" />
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

      <footer className="site-footer">
        <div className="site-wrap footer-base">
          <span>© 2026 إيرزا · معمل تحاليل طبية</span>
          <span>النتائج تخص العينة المفحوصة فقط.</span>
        </div>
      </footer>
    </div>
  );
}
