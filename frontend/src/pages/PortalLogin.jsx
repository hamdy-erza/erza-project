import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, setToken } from '../api.js';
import BrandMark from '../components/BrandMark.jsx';
import PosterPage from '../components/PosterShell.jsx';
import { LanguageToggle } from '../i18n.jsx';

/* Patient sign-in: the phone number used when registering, and the password
   chosen on the registration form. */
export default function PortalLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await api('/portal/login', { method: 'POST', body: form });
      setToken(data.token);
      navigate('/portal', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <PosterPage
      title="دخول المرضى"
      sub="ادخل برقم الموبايل اللي سجلت بيه وكلمة المرور لتشوف مواعيدك ونتايجك"
      current="نتائج الفحوصات"
    >
      <div className="ps-wrap ps-narrow">
      <div className="owner-card ps-login-card">
        <div className="owner-brand">
          <span className="site-brand-mark"><BrandMark size={22} /></span>
          <div>
            <strong>إيـــــرزا لاب</strong>
            <small>Erza Lab</small>
          </div>
        </div>

        <div className="owner-lang"><LanguageToggle /></div>
        <h1>دخول المرضى</h1>
        <p className="owner-lead">ادخل برقم الموبايل اللي سجلت بيه وكلمة المرور اللي اخترتها. هتشوف مواعيدك ونتايجك.</p>

        {error && <div className="alert error">{error}</div>}

        <form onSubmit={submit} className="owner-form">
          <label className="field">
            <span>رقم الموبايل</span>
            <input
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              placeholder="01xxxxxxxxx"
              dir="ltr"
              inputMode="tel"
              autoComplete="username"
            />
          </label>
          <label className="field">
            <span>كلمة المرور</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              autoComplete="current-password"
              dir="ltr"
            />
          </label>
          <button className="btn primary block" type="submit" disabled={busy}>
            {busy ? '...' : 'دخول'}
          </button>
        </form>

        <p className="owner-lead" style={{ marginTop: 18 }}>
          لسه مسجلتش؟ <a href="/#register">احجز موعد من الموقع</a> وهيطلعلك حساب بنفس الرقم.
        </p>
        <p className="owner-lead">
          <Link to="/login">دخول العاملين بالمعمل</Link>
        </p>
      </div>
      </div>
    </PosterPage>
  );
}
