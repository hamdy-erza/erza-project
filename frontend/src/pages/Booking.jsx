import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import PosterPage from '../components/PosterShell.jsx';
import { api } from '../api.js';
import '../fonts.css';

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const YEARS = Array.from({ length: 91 }, (_, i) => 2016 - i);

/* Booking, in its own page so that the home page stays exactly the poster
   layout. A visitor leaves a name and a mobile number, gets a booking
   reference, and the reception desk calls to confirm. The page wears the
   same frame as the home page: the poster header, the pale blue band, the
   white cards and the navy footer. */

const TESTS = [
  'صورة دم كاملة', 'سكر صائم', 'السكر التراكمي', 'دهون الدم', 'وظائف الكبد',
  'وظائف الكلى', 'هرمون الغدة الدرقية', 'فيتامين د', 'فيتامين ب12', 'تحليل بول'
];

const PACKAGES = ['الباقة الشاملة', 'الفحص السنوي', 'باقة الغدة الدرقية', 'باقة الفيتامينات والمعادن'];

const EMPTY = {
  name: '', phone: '', gender: '', dob: '', email: '', test: '', note: '', password: ''
};

export default function Booking() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [ticket, setTicket] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const data = await api('/public/register', { method: 'POST', body: form });
      setTicket(data.reference);
      setForm(EMPTY);
    } catch (error) {
      setErrors(error.fields || { name: error.message });
    } finally {
      setBusy(false);
    }
  }

  const [dobParts, setDobParts] = useState(() => {
    const [y, m, d] = (form.dob || '').split('-');
    return { y: y || '', m: m ? String(Number(m)) : '', d: d ? String(Number(d)) : '' };
  });
  const setDob = (part, value) => {
    const next = { ...dobParts, [part]: value };
    setDobParts(next);
    const iso = next.y && next.m && next.d
      ? `${next.y}-${String(next.m).padStart(2, '0')}-${String(next.d).padStart(2, '0')}`
      : '';
    set('dob')({ target: { value: iso } });
  };

  return (
    <PosterPage
      title="حجز وتسجيل"
      sub="سجّل بياناتك وهنكلمك لتأكيد الميعاد أو ميعاد سحب العينة من البيت"
      current="احجز موعد"
    >
      <section className="pb-body">
        <div className="pl-wrap pb-grid">
          <div className="pb-card">
            {ticket ? (
              <div className="pb-done">
                <span className="pb-done-mark"><Icon name="check" size={26} /></span>
                <h2>تم التسجيل</h2>
                <p>وصلنا بياناتك، وهنكلمك على الرقم اللي كتبته لتأكيد الميعاد.</p>
                <p className="pb-ref">رقم الحجز <strong dir="ltr">{ticket}</strong></p>
                <p>بقى عندك حساب: ادخل بيه برقم الموبايل وكلمة المرور اللي اخترتها عشان تشوف مواعيدك ونتايجك.</p>
                <Link className="pb-submit pb-submit-link" to="/portal/login">دخول حسابي</Link>
                <button className="pb-ghost" type="button" onClick={() => setTicket(null)}>تسجيل شخص تاني</button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <h2 className="pb-card-title">بيانات التسجيل</h2>

                <label className="pb-field">
                  <span>الاسم بالكامل *</span>
                  <input value={form.name} onChange={set('name')} placeholder="مثال: أحمد مصطفى" />
                  {errors.name && <em className="pb-error">{errors.name}</em>}
                </label>

                <div className="pb-row">
                  <label className="pb-field">
                    <span>رقم الموبايل *</span>
                    <input value={form.phone} onChange={set('phone')} placeholder="01xxxxxxxxx" dir="ltr" inputMode="tel" />
                    {errors.phone && <em className="pb-error">{errors.phone}</em>}
                  </label>
                  <label className="pb-field">
                    <span>النوع *</span>
                    <select value={form.gender} onChange={set('gender')}>
                      <option value="">اختر</option>
                      <option value="Male">ذكر</option>
                      <option value="Female">أنثى</option>
                    </select>
                    {errors.gender && <em className="pb-error">{errors.gender}</em>}
                  </label>
                </div>

                <div className="pb-row">
                  <label className="pb-field">
                    <span>تاريخ الميلاد *</span>
                    <div className="pb-dob">
                      <select aria-label="اليوم" value={dobParts.d} onChange={(e) => setDob('d', e.target.value)}>
                        <option value="">يوم</option>
                        {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                      <select aria-label="الشهر" value={dobParts.m} onChange={(e) => setDob('m', e.target.value)}>
                        <option value="">شهر</option>
                        {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                      </select>
                      <select aria-label="السنة" value={dobParts.y} onChange={(e) => setDob('y', e.target.value)}>
                        <option value="">سنة</option>
                        {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                      </select>
                    </div>
                    {errors.dob && <em className="pb-error">{errors.dob}</em>}
                  </label>
                  <label className="pb-field">
                    <span>البريد الإلكتروني (اختياري)</span>
                    <input value={form.email} onChange={set('email')} placeholder="name@example.com" dir="ltr" />
                  </label>
                </div>

                <label className="pb-field">
                  <span>التحليل أو الباقة المطلوبة</span>
                  <select value={form.test} onChange={set('test')}>
                    <option value="">مش متأكد — استشارة</option>
                    {PACKAGES.map((name) => <option key={name} value={name}>{name}</option>)}
                    {TESTS.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                </label>

                <div className="pb-row">
                  <label className="pb-field">
                    <span>كلمة المرور *</span>
                    <input type="password" value={form.password} onChange={set('password')} placeholder="8 حروف على الأقل" dir="ltr" autoComplete="new-password" />
                    {errors.password && <em className="pb-error">{errors.password}</em>}
                  </label>
                  <label className="pb-field">
                    <span>ملاحظات (اختياري)</span>
                    <input value={form.note} onChange={set('note')} placeholder="مثال: عايز سحب من البيت" />
                  </label>
                </div>

                <button className="pb-submit" type="submit" disabled={busy}>
                  {busy ? '...' : 'تأكيد التسجيل'}
                </button>
                <small className="pb-note">بياناتك بتستخدم لتأكيد الميعاد فقط.</small>
              </form>
            )}
          </div>

          <aside className="pb-card pb-side">
            <h2>ميعاد يناسبك</h2>
            <p>
              ميعاد في نفس اليوم أو في أقرب وقت يناسبك، وسحب عينة من المنزل داخل مدينة نصر
              والمناطق المجاورة، ونتيجتك تصلك موقّعة من الطبيب المختص.
            </p>
            <ul>
              <li><Icon name="check" size={18} />التسجيل بياخد دقيقة، وبيوصلك رقم حجز تتابعه بيه.</li>
              <li><Icon name="check" size={18} />فريق الاستقبال بيتواصل معاك لتأكيد الميعاد.</li>
              <li><Icon name="check" size={18} />بعد التسجيل بيبقى عندك حساب تشوف بيه مواعيدك ونتايجك.</li>
            </ul>
            <p className="pb-phone">
              <Icon name="phone" size={17} />
              <span dir="ltr">+20 2 2261 4400</span>
            </p>
          </aside>
        </div>
      </section>

    </PosterPage>
  );
}
