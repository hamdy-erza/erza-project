import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, setToken } from '../api.js';
import BrandMark from '../components/BrandMark.jsx';
import { LanguageToggle } from '../i18n.jsx';

/* Owner sign-in. Deliberately not linked from any public page: the address is
   shared with the owner only. */
export default function OwnerLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await api('/owner/login', { method: 'POST', body: form });
      setToken(data.token);
      navigate('/owner/accounts');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="owner-shell" dir="rtl" lang="ar">
      <div className="owner-card">
        <div className="owner-brand">
          <span className="site-brand-mark"><BrandMark size={22} /></span>
          <div>
            <strong>إيـــــرزا لاب</strong>
            <small>Erza Lab</small>
          </div>
        </div>

        <div className="owner-lang"><LanguageToggle /></div>

        <h1>دخول صاحب المعمل</h1>
        <p className="owner-lead">هذه الصفحة لصاحب المعمل فقط. منها تشوف كل حساب اتعمل على الموقع.</p>

        {error && <div className="alert error">{error}</div>}

        <form onSubmit={submit} className="owner-form">
          <label className="field">
            <span>اسم المستخدم</span>
            <input
              value={form.username}
              onChange={(event) => setForm({ ...form, username: event.target.value })}
              autoComplete="username"
              dir="ltr"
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
      </div>
    </div>
  );
}
