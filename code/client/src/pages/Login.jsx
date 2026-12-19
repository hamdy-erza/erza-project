import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Icon from '../components/Icon.jsx';

const DEMO_ACCOUNTS = [
  { role: 'Reception', username: 'reception', password: 'reception123', note: 'Registration & payments', icon: 'users' },
  { role: 'Laboratory technician', username: 'lab', password: 'lab123', note: 'Specimens & results', icon: 'flask' },
  { role: 'Doctor / Administrator', username: 'doctor', password: 'doctor123', note: 'Verification & reports', icon: 'shield' }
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
    <div className="login-page">
      <section className="login-intro">
        <div className="brand">
          <span className="brand-mark">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3h8M9.5 3v5.5l-4 7.6A1.6 1.6 0 007 18.5h10a1.6 1.6 0 001.5-2.4l-4-7.6V3M8 12h8" />
            </svg>
          </span>
          <div>
            <strong>ERZA</strong>
            <small>Clinical Laboratory</small>
          </div>
        </div>
        <h1>Laboratory management, from request to signed report.</h1>
        <p>
          One system for the reception desk, the bench and the pathologist: patient registration,
          specimen tracking, result entry, verification, reporting and billing.
        </p>
        <ul className="login-points">
          <li><Icon name="check" size={16} />Barcoded accession numbers for every specimen</li>
          <li><Icon name="check" size={16} />Reference ranges with automatic high and low flags</li>
          <li><Icon name="check" size={16} />Signed reports and a complete payment trail</li>
        </ul>
        <div className="login-foot">
          <span>18 El Nasr Street, Nasr City, Cairo</span>
          <span>+20 2 2261 4400</span>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <h2>Sign in</h2>
          <p className="muted">Use your laboratory account.</p>
          <form onSubmit={(event) => { event.preventDefault(); submit(form.username, form.password); }}>
            <label className="field">
              <span>Username</span>
              <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} autoComplete="username" />
            </label>
            <label className="field">
              <span>Password</span>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" />
            </label>
            {error && <div className="alert error">{error}</div>}
            <button className="btn primary block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>

          <div className="demo-accounts">
            <span className="muted small">Demo accounts</span>
            {DEMO_ACCOUNTS.map((account) => (
              <button key={account.username} className="demo-row" disabled={busy} onClick={() => submit(account.username, account.password)}>
                <span className="demo-role">
                  <span className="chip"><Icon name={account.icon} size={20} /></span>
                  <span className="demo-text">
                    <strong>{account.role}</strong>
                    <small>{account.note}</small>
                  </span>
                </span>
                <span className="demo-user">{account.username} / {account.password}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
