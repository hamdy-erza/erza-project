import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Icon from '../components/Icon.jsx';
import { LanguageToggle } from '../i18n.jsx';

const DEMO_ACCOUNTS = [
  { role: 'الاستقبال', username: 'reception', password: 'reception123', note: 'التسجيل والمدفوعات', icon: 'users' },
  { role: 'فني المعمل', username: 'lab', password: 'lab123', note: 'العينات والنتائج', icon: 'flask' },
  { role: 'الدكتور / المسؤول', username: 'doctor', password: 'doctor123', note: 'المراجعة والتقارير', icon: 'shield' }
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(username, password) {
    setBusy(true);
    setError('');
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page" dir="rtl">
      <section className="login-intro">
        <div className="brand">
          <span className="brand-mark">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3h8M9.5 3v5.5l-4 7.6A1.6 1.6 0 007 18.5h10a1.6 1.6 0 001.5-2.4l-4-7.6V3M8 12h8" />
            </svg>
          </span>
          <div>
            <strong>ERZA</strong>
            <small>ERZA LABORATORY</small>
          </div>
        </div>
        <h1>إدارة المعمل من الطلب لحد التقرير الموقّع.</h1>
        <p>
          نظام واحد للاستقبال والمعمل والطبيب: تسجيل المرضى، متابعة العينات، إدخال النتائج، المراجعة والتقارير والحسابات.
        </p>
        <ul className="login-points">
          <li><Icon name="check" size={16} />رقم تسلسلي وباركود لكل عينة</li>
          <li><Icon name="check" size={16} />مدى طبيعي لكل تحليل وتنبيه للقيم المرتفعة والمنخفضة</li>
          <li><Icon name="check" size={16} />تقارير موقّعة وسجل مدفوعات كامل</li>
        </ul>
        <div className="login-foot">
          <span>18 شارع النصر، مدينة نصر، القاهرة</span>
          <span>+20 2 2261 4400</span>
        </div>
      </section>

      <section className="login-panel">
        <div className="owner-lang"><LanguageToggle /></div>
        <div className="login-card">
          <h2>تسجيل الدخول</h2>
          <p className="muted">ادخل بحساب المعمل بتاعك.</p>
          <form onSubmit={(event) => { event.preventDefault(); submit(form.username, form.password); }}>
            <label className="field">
              <span>اسم المستخدم</span>
              <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} autoComplete="username" />
            </label>
            <label className="field">
              <span>كلمة المرور</span>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" />
            </label>
            {error && <div className="alert error">{error}</div>}
            <button className="btn primary block" disabled={busy}>{busy ? 'بيتم الدخول…' : 'دخول'}</button>
          </form>

          <div className="demo-accounts">
            <span className="muted small">حسابات للتجربة</span>
            {DEMO_ACCOUNTS.map((account) => (
              <button key={account.username} className="demo-row" disabled={busy} onClick={() => submit(account.username, account.password)}>
                <span className="demo-role">
                  <span className="chip"><Icon name={account.icon} size={20} /></span>
                  <span className="demo-text">
                    <strong>{account.role}</strong>
                    <small>{account.note}</small>
                  </span>
                </span>
                <span className="demo-user" data-no-i18n>{account.username} / {account.password}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
