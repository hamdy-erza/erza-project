import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, dateTime, clearToken } from '../api.js';
import { LanguageToggle } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';

/* Owner view: every account created on the site, newest first. */
export default function OwnerAccounts() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    api('/owner/accounts')
      .then(setData)
      .catch(() => navigate('/owner', { replace: true }));
  }, [navigate]);

  const accounts = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    if (!q) return data.accounts;
    return data.accounts.filter((account) =>
      `${account.name} ${account.phone || ''} ${account.email || ''} ${account.label || ''}`.toLowerCase().includes(q));
  }, [data, query]);

  async function signOut() {
    await api('/owner/logout', { method: 'POST' }).catch(() => {});
    clearToken();
    navigate('/owner', { replace: true });
  }

  return (
    <div className="owner-shell owner-wide" dir="rtl" lang="ar">
      <header className="owner-head">
        <div>
          <span className="owner-eyebrow">لوحة صاحب المعمل</span>
          <h1>حسابات الموقع</h1>
          <p className="owner-lead">كل حساب اتعمل على الموقع: المرضى اللي سجلوا، وملفات المرضى، وحسابات العاملين. الأحدث الأول.</p>
        </div>
        <div className="owner-head-actions">
          <span className="own-tag">المالك</span>
          <LanguageToggle />
          <Link className="btn small" to="/"><Icon name="globe" size={16} />الموقع</Link>
          <Link className="btn small" to="/owner/dashboard">لوحة المعمل</Link>
          <button className="btn small" type="button" onClick={signOut}>خروج</button>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      {data && (
        <div className="owner-stats">
          <div className="owner-stat"><strong>{data.counts.total}</strong><span>إجمالي الحسابات</span></div>
          <div className="owner-stat"><strong>{data.counts.patients}</strong><span>مرضى</span></div>
          <div className="owner-stat"><strong>{data.counts.staff}</strong><span>عاملون بالمعمل</span></div>
        </div>
      )}

      <div className="owner-toolbar">
        <div className="tests-search">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" />
          </svg>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث بالاسم أو رقم الموبايل"
            aria-label="بحث في الحسابات"
          />
        </div>
        <span className="tests-count">{accounts.length} حساب</span>
      </div>

      {!data && <p className="owner-lead">جاري التحميل…</p>}

      {data && (
        <div className="owner-table-wrap">
          <table className="table compact">
            <thead>
              <tr>
                <th>الاسم</th>
                <th>النوع</th>
                <th>رقم الموبايل</th>
                <th>تاريخ التسجيل</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => (
                <tr key={account.id}>
                  <td><strong>{account.name}</strong></td>
                  <td>
                    <span className={`kind-badge ${account.kind}`}>
                      {account.kind === 'staff' ? 'عامل بالمعمل' : 'مريض'}
                    </span>
                    <small className="kind-note">{account.label}</small>
                  </td>
                  <td dir="ltr">{account.phone || '-'}</td>
                  <td><span className="date">{dateTime(account.created_at)}</span></td>
                  <td className="center">
                    <Link className="btn small" to={`/owner/accounts/${account.id}`}>عرض</Link>
                  </td>
                </tr>
              ))}
              {accounts.length === 0 && (
                <tr><td colSpan={5}>لا يوجد حساب بهذا الاسم.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
